import express from 'express'
import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

const PORT = Number(process.env.PORT || 8000)
const DATA_DIR = process.env.DATA_DIR || '/tmp/elfcode-data'
const PROJECTS_DIR = path.join(DATA_DIR, 'projects')
const SUPABASE_URL = String(process.env.SUPABASE_URL || '').replace(/\/$/, '')
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
const HAS_PERSISTENT_DB = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY)
const IS_VERCEL = Boolean(process.env.VERCEL)

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '32mb' }))

// A friendly root route makes the standalone server URL useful to open in a
// browser and confirms that the deployment is alive.
app.get('/', (_req, res) => {
  res.json({
    name: 'Elfcode Studio API',
    ok: true,
    status: 'online',
    endpoints: {
      health: '/api/health',
      projects: '/api/projects',
    },
  })
})

// Local development can use files. Vercel must use the configured persistent
// Supabase database; never silently treat its temporary /tmp disk as permanent.
if (!IS_VERCEL) await fs.mkdir(PROJECTS_DIR, { recursive: true })

async function supabaseRequest(resource, options = {}) {
  if (!HAS_PERSISTENT_DB) {
    throw new Error('Persistent storage is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to the Vercel server project.')
  }
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${resource}`, {
    ...options,
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })
  const body = await response.text()
  if (!response.ok) throw new Error(`Persistent database request failed (${response.status}): ${body.slice(0, 300)}`)
  return body ? JSON.parse(body) : null
}

const idOk = (id) => typeof id === 'string' && /^[a-z0-9-]{6,40}$/.test(id)
const fileFor = (id) => path.join(PROJECTS_DIR, `${id}.json`)

function countBlocks(state) {
  const blocks = state && state.blocks && Array.isArray(state.blocks.blocks) ? state.blocks.blocks : []
  let total = 0
  const walk = (list) => {
    for (const block of list) {
      if (!block || typeof block !== 'object') continue
      total += 1
      if (block.inputs) {
        for (const input of Object.values(block.inputs)) {
          if (input && input.block) walk([input.block])
        }
      }
      if (block.next && block.next.block) walk([block.next.block])
    }
  }
  walk(blocks)
  return total
}

async function readProject(id) {
  if (HAS_PERSISTENT_DB) {
    const rows = await supabaseRequest(`projects?select=project&id=eq.${encodeURIComponent(id)}&limit=1`)
    return rows[0]?.project || null
  }
  if (IS_VERCEL) throw new Error('Persistent storage is not configured. The temporary Vercel filesystem is disabled for project data.')
  const raw = await fs.readFile(fileFor(id), 'utf8')
  return JSON.parse(raw)
}

async function writeProject(project) {
  if (HAS_PERSISTENT_DB) {
    const now = new Date().toISOString()
    const row = {
      id: project.id,
      name: project.name,
      project,
      created_at: project.createdAt || now,
      updated_at: project.updatedAt || now,
    }
    await supabaseRequest('projects?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(row),
    })
    return
  }
  if (IS_VERCEL) throw new Error('Persistent storage is not configured. Add the Supabase environment variables in Vercel.')
  const target = fileFor(project.id)
  const tmp = `${target}.${process.pid}.tmp`
  await fs.writeFile(tmp, JSON.stringify(project))
  await fs.rename(tmp, target)
}

async function listProjects() {
  if (HAS_PERSISTENT_DB) {
    const rows = await supabaseRequest('projects?select=id,name,project,created_at,updated_at&order=updated_at.desc')
    return rows.map((row) => {
      const project = row.project || {}
      return {
        id: row.id,
        name: row.name || project.name,
        createdAt: row.created_at || project.createdAt,
        updatedAt: row.updated_at || project.updatedAt,
        blockCount: Array.isArray(project.sprites)
          ? project.sprites.reduce((total, sprite) => total + countBlocks(sprite && sprite.blocks), 0)
          : countBlocks(project.blocks),
        assetCount: Array.isArray(project.assets) ? project.assets.length : 0,
      }
    })
  }
  if (IS_VERCEL) throw new Error('Persistent storage is not configured. Add the Supabase environment variables in Vercel.')
  let entries = []
  try { entries = await fs.readdir(PROJECTS_DIR) } catch { return [] }
  const projects = []
  for (const entry of entries) {
    if (!entry.endsWith('.json')) continue
    try {
      const project = JSON.parse(await fs.readFile(path.join(PROJECTS_DIR, entry), 'utf8'))
      projects.push({
        id: project.id, name: project.name, createdAt: project.createdAt, updatedAt: project.updatedAt,
        blockCount: Array.isArray(project.sprites)
          ? project.sprites.reduce((total, sprite) => total + countBlocks(sprite && sprite.blocks), 0)
          : countBlocks(project.blocks),
        assetCount: Array.isArray(project.assets) ? project.assets.length : 0,
      })
    } catch { /* Ignore malformed local project files. */ }
  }
  return projects.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
}

async function deleteProject(id) {
  if (HAS_PERSISTENT_DB) {
    await supabaseRequest(`projects?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } })
    return
  }
  if (IS_VERCEL) throw new Error('Persistent storage is not configured.')
  await fs.rm(fileFor(id), { force: true })
}

app.get('/api/health', (_req, res) => {
  const durable = HAS_PERSISTENT_DB
  res.status(IS_VERCEL && !durable ? 503 : 200).json({
    ok: !IS_VERCEL || durable,
    storage: durable ? 'supabase-persistent' : (IS_VERCEL ? 'not-configured' : 'local-development'),
    durable,
    message: durable ? 'Projects are stored in the persistent database.' : (IS_VERCEL ? 'Configure Supabase environment variables before saving projects.' : 'Local development uses local files.'),
  })
})

app.get('/api/projects', async (_req, res, next) => {
  try {
    res.json(await listProjects())
  } catch (error) {
    next(error)
  }
})

app.post('/api/projects', async (req, res, next) => {
  try {
    const now = new Date().toISOString()
    const name = String(req.body?.name || 'Untitled project').slice(0, 80)
    const project = {
      id: idOk(req.body?.id) ? req.body.id : randomUUID().replace(/-/g, '').slice(0, 20),
      name,
      blocks: req.body?.blocks ?? { blocks: { languageVersion: 0, blocks: [] } },
      sprites: Array.isArray(req.body?.sprites) ? req.body.sprites : [],
      backdrops: Array.isArray(req.body?.backdrops) ? req.body.backdrops : [],
      backdrop: typeof req.body?.backdrop === 'string' ? req.body.backdrop : undefined,
      assets: Array.isArray(req.body?.assets) ? req.body.assets : [],
      createdAt: now,
      updatedAt: now,
    }
    await writeProject(project)
    res.status(201).json(project)
  } catch (error) {
    next(error)
  }
})

app.get('/api/projects/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    if (!idOk(id)) return res.status(400).json({ error: 'Bad project id' })
    try {
      res.json(await readProject(id))
    } catch (error) {
      if (error.code === 'ENOENT') return res.status(404).json({ error: 'Project not found' })
      throw error
    }
  } catch (error) {
    next(error)
  }
})

app.put('/api/projects/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    if (!idOk(id)) return res.status(400).json({ error: 'Bad project id' })
    let existing
    try {
      existing = await readProject(id)
    } catch (error) {
      if (error.code === 'ENOENT') return res.status(404).json({ error: 'Project not found' })
      throw error
    }
    const updated = {
      ...existing,
      name: typeof req.body?.name === 'string' ? req.body.name.slice(0, 80) : existing.name,
      blocks: req.body?.blocks ?? existing.blocks,
      sprites: Array.isArray(req.body?.sprites) ? req.body.sprites : existing.sprites,
      backdrops: Array.isArray(req.body?.backdrops) ? req.body.backdrops : existing.backdrops,
      backdrop: typeof req.body?.backdrop === 'string' ? req.body.backdrop : existing.backdrop,
      assets: Array.isArray(req.body?.assets) ? req.body.assets : existing.assets,
      updatedAt: new Date().toISOString(),
    }
    await writeProject(updated)
    res.json({
      id: updated.id,
      name: updated.name,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    })
  } catch (error) {
    next(error)
  }
})

app.delete('/api/projects/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    if (!idOk(id)) return res.status(400).json({ error: 'Bad project id' })
    await deleteProject(id)
    res.status(204).end()
  } catch (error) {
    next(error)
  }
})

app.use((error, _req, res, _next) => {
  console.error('[elfcode] request failed:', error.message)
  res.status(500).json({ error: 'Something went wrong on the server' })
})

if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[elfcode] project API listening on ${PORT} (data: ${PROJECTS_DIR})`)
  })
}

export default app
