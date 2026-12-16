import { newSprite, EMPTY_BLOCKS } from './editor/model.js'

const STORAGE_PREFIX = 'elfcode:project:'
const INDEX_KEY = 'elfcode:projects:index'
const remoteSaveQueues = new Map()

const safeRead = (key) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const safeWrite = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.warn('[elfcode] local project backup could not be written', error)
    return false
  }
}

const readIndex = () => {
  const index = safeRead(INDEX_KEY)
  return Array.isArray(index) ? index : []
}

const writeLocal = (project) => {
  if (!project || !project.id) return false
  const savedAt = new Date().toISOString()
  const next = { ...project, updatedAt: savedAt, localSavedAt: savedAt }
  const ok = safeWrite(STORAGE_PREFIX + project.id, next)
  if (ok) {
    const index = readIndex().filter((entry) => entry.id !== project.id)
    index.unshift({
      id: next.id,
      name: next.name || 'Untitled project',
      updatedAt: savedAt,
      blockCount: countBlocks(next),
      assetCount: Array.isArray(next.assets) ? next.assets.length : 0,
    })
    safeWrite(INDEX_KEY, index)
  }
  return ok
}

export const saveProjectLocally = (project) => writeLocal(project)

const readLocal = (id) => safeRead(STORAGE_PREFIX + id)

const readAllLocal = () =>
  readIndex()
    .map((entry) => readLocal(entry.id))
    .filter(Boolean)

const countBlocks = (project) => {
  const sprites = Array.isArray(project.sprites) ? project.sprites : []
  return sprites.reduce((total, sprite) => {
    const blocks = sprite.blocks?.blocks?.blocks || sprite.blocks?.blocks || []
    return total + (Array.isArray(blocks) ? blocks.length : 0)
  }, 0)
}

const request = async (path, options = {}) => {
  const response = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!response.ok) {
    let detail = {}
    try {
      detail = await response.json()
    } catch {
      detail = {}
    }
    throw new Error(detail.error || `Request failed (${response.status})`)
  }
  if (response.status === 204) return null
  return response.json()
}

export async function listProjects() {
  const local = readAllLocal()
  try {
    const remote = await request('/projects')
    const remoteList = Array.isArray(remote) ? remote : remote?.projects || []
    const merged = new Map(remoteList.map((project) => [project.id, project]))
    // Migrate projects created locally while the server/database was unavailable.
    // Keep their original IDs so existing editor and share links continue to work.
    for (const project of local) {
      const serverProject = merged.get(project.id)
      const localTime = new Date(project.localSavedAt || project.updatedAt || 0).getTime()
      const serverTime = new Date(serverProject?.updatedAt || 0).getTime()
      if (!serverProject) {
        try {
          const uploaded = await request('/projects', {
            method: 'POST',
            body: JSON.stringify(project),
          })
          merged.set(uploaded.id, uploaded)
          continue
        } catch {
          // Keep the browser copy visible if its upload fails.
        }
      } else if (localTime > serverTime) {
        try {
          await request(`/projects/${encodeURIComponent(project.id)}`, {
            method: 'PUT',
            body: JSON.stringify(project),
          })
        } catch {
          // Keep the newer browser copy visible if syncing fails.
        }
      }
      if (!serverProject || localTime >= serverTime) merged.set(project.id, project)
    }
    return [...merged.values()].sort(
      (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime(),
    )
  } catch {
    return local.sort(
      (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime(),
    )
  }
}

export async function getProject(id) {
  const local = readLocal(id)
  try {
    const remote = await request(`/projects/${encodeURIComponent(id)}`)
    if (!local) {
      writeLocal(remote)
      return remote
    }
    const localTime = new Date(local.localSavedAt || local.updatedAt || 0).getTime()
    const remoteTime = new Date(remote.updatedAt || 0).getTime()
    if (localTime >= remoteTime) return local
    writeLocal(remote)
    return remote
  } catch (error) {
    if (local) return local
    throw error
  }
}

export async function createProject(payload = {}) {
  let project
  try {
    project = await request('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch {
    const id = `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    project = {
      id,
      name: payload.name || 'Untitled project',
      sprites: [newSprite('Sprite1')],
      backdrops: ['plain'],
      backdrop: 'plain',
      assets: [],
      blocks: payload.blocks || EMPTY_BLOCKS,
      createdAt: new Date().toISOString(),
    }
  }
  writeLocal(project)
  return project
}

export async function updateProject(id, payload) {
  const previous = readLocal(id) || {}
  const localProject = {
    ...previous,
    ...payload,
    id,
    name: payload.name || previous.name || 'Untitled project',
  }
  const saved = writeLocal(localProject)
  const localSnapshot = readLocal(id) || localProject
  let task
  try {
    // Local storage is updated immediately; only the network request is queued.
    const previous = remoteSaveQueues.get(id) || Promise.resolve()
    task = previous.catch(() => {}).then(() => request(`/projects/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }))
    remoteSaveQueues.set(id, task)
    const remote = await task
    if (remoteSaveQueues.get(id) === task) remoteSaveQueues.delete(id)
    const latest = readLocal(id)
    if (latest && latest.localSavedAt !== localSnapshot.localSavedAt) return latest
    if (latest && remote?.updatedAt) {
      safeWrite(STORAGE_PREFIX + id, { ...latest, remoteUpdatedAt: remote.updatedAt, syncError: null })
    }
    return latest || remote || localProject
  } catch (error) {
    if (task && remoteSaveQueues.get(id) === task) remoteSaveQueues.delete(id)
    if (saved) return { ...localSnapshot, localOnly: true, syncError: error.message }
    throw new Error(`Could not save locally or online: ${error.message}`)
  }
}

export async function deleteProject(id) {
  try {
    localStorage.removeItem(STORAGE_PREFIX + id)
    safeWrite(INDEX_KEY, readIndex().filter((entry) => entry.id !== id))
  } catch {
    // Keep going with the server deletion if browser storage is unavailable.
  }
  try {
    return await request(`/projects/${encodeURIComponent(id)}`, { method: 'DELETE' })
  } catch {
    return null
  }
}


// A share link carries a read-only snapshot in its URL, so it works on another
// device without relying on the temporary server filesystem.
const bytesToBase64Url = (bytes) => {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}
const base64UrlToBytes = (value) => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64 + '='.repeat((4 - base64.length % 4) % 4)
  const binary = atob(padded)
  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

export async function encodeShareProject(project) {
  const snapshot = {
    id: project.id,
    name: project.name || 'Shared project',
    sprites: project.sprites || [],
    backdrops: project.backdrops || [],
    backdrop: project.backdrop,
    assets: project.assets || [],
  }
  const raw = new TextEncoder().encode(JSON.stringify(snapshot))
  let bytes = raw
  let compressed = false
  if (typeof CompressionStream !== 'undefined') {
    try {
      const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))
      bytes = new Uint8Array(await new Response(stream).arrayBuffer())
      compressed = true
    } catch {
      bytes = raw
    }
  }
  return `${compressed ? 'z' : 'j'}.${bytesToBase64Url(bytes)}`
}

export async function decodeShareProject(hash) {
  const match = String(hash || '').match(/(?:^#|&)share=([^&]+)/)
  if (!match) return null
  try {
    const [, payload] = match
    const [kind, encoded] = payload.split('.', 2)
    let bytes = base64UrlToBytes(encoded)
    if (kind === 'z') {
      if (typeof DecompressionStream === 'undefined') return null
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
      bytes = new Uint8Array(await new Response(stream).arrayBuffer())
    } else if (kind !== 'j') return null
    const project = JSON.parse(new TextDecoder().decode(bytes))
    return project && project.id ? project : null
  } catch {
    return null
  }
}
