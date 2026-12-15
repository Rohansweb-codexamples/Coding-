import express from 'express'
import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

const PORT = Number(process.env.PORT || 8000)
const DATA_DIR = process.env.DATA_DIR || '/tmp/elfcode-data'
const PROJECTS_DIR = path.join(DATA_DIR, 'projects')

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

// Vercel functions have a writable but temporary /tmp directory.
// Create the directory lazily so a read-only deployment filesystem cannot crash startup.
await fs.mkdir(PROJECTS_DIR, { recursive: true })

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
  const raw = await fs.readFile(fileFor(id), 'utf8')
  return JSON.parse(raw)
}

async function writeProject(project) {
  const target = fileFor(project.id)
  const tmp = `${target}.${process.pid}.tmp`
  await fs.writeFile(tmp, JSON.stringify(project))
  await fs.rename(tmp, target)
}

async function listProjects() {
  let entries = []
  try {
    entries = await fs.readdir(PROJECTS_DIR)
  } catch {
    return []
  }
  const projects = []
  for (const entry of entries) {
    if (!entry.endsWith('.json')) continue
    try {
      const project = JSON.parse(await fs.readFile(path.join(PROJECTS_DIR, entry), 'utf8'))
      projects.push({
        id: project.id,
        name: project.name,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
        blockCount: Array.isArray(project.sprites)
          ? project.sprites.reduce((total, sprite) => total + countBlocks(sprite && sprite.blocks), 0)
          : countBlocks(project.blocks),
        assetCount: Array.isArray(project.assets) ? project.assets.length : 0,
      })
    } catch {
      // Ignore a project file that cannot be parsed rather than failing the list.
    }
  }
  return projects.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, projects: PROJECTS_DIR })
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
      id: randomUUID().replace(/-/g, '').slice(0, 20),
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
    await fs.rm(fileFor(id), { force: true })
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
