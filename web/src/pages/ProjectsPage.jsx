import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createProject, deleteProject, listProjects } from '../api.js'
import { Runtime } from '../editor/runtime.js'
import SpriteStage from '../editor/SpriteStage.jsx'
import { ELF_DANCE_ROUTINE } from '../editor/tutorials.js'

function relativeTime(iso) {
  if (!iso) return 'just now'
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`
  return new Date(iso).toLocaleDateString()
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const visibleProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  const demo = useMemo(() => new Runtime({}), [])
  useEffect(() => {
    demo.syncSprites([{ id: 'demo', name: 'Elf', costume: 'elf', costumes: ['elf'] }], 'plain')
    demo.running = true
    const sprite = demo.sprites.get('demo')
    if (sprite) demo.freestyle(sprite).catch(() => {})
    return () => demo.dispose()
  }, [demo])

  useEffect(() => {
    let alive = true
    listProjects()
      .then((list) => {
        if (alive) setProjects(list)
      })
      .catch((cause) => {
        if (alive) setError(cause.message)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const start = async (withRoutine) => {
    setBusy(true)
    setError('')
    try {
      const project = await createProject({
        name: withRoutine ? 'Elf Dance' : 'Untitled dance',
        blocks: withRoutine
          ? { blocks: { languageVersion: 0, blocks: [ELF_DANCE_ROUTINE] } }
          : undefined,
      })
      navigate(`/project/${project.id}`)
    } catch (cause) {
      setError(cause.message)
      setBusy(false)
    }
  }

  const remove = async (project) => {
    if (!window.confirm(`Delete “${project.name}”? This cannot be undone.`)) return
    setProjects((list) => list.filter((item) => item.id !== project.id))
    try {
      await deleteProject(project.id)
    } catch (cause) {
      setError(cause.message)
      listProjects().then(setProjects).catch(() => {})
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand__mark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="brand__name">Elfcode</span>
          <span className="brand__tag">Studio</span>
        </Link>
        <div className="topbar__actions">
          <button className="btn btn--ghost" onClick={() => start(false)} disabled={busy}>
            Blank project
          </button>
          <button className="btn btn--primary" onClick={() => start(true)} disabled={busy}>
            New project
          </button>
        </div>
      </header>

      <main className="projects">
        <section className="hero">
          <div className="hero__copy">
            <span className="eyebrow">Block coding studio</span>
            <h1>
              Code a dance.
              <br />
              <span className="grad">Press run.</span>
            </h1>
            <p>
              Snap blocks together to move sprites, change costumes, play sounds and switch backdrops. The
              Code Boogie elf dances in time with real music from Google&apos;s Santa Tracker.
            </p>
            <div className="hero__actions">
              <button className="btn btn--primary btn--lg" onClick={() => start(true)} disabled={busy}>
                Start the Elf Dance
              </button>
              <button className="btn btn--ghost btn--lg" onClick={() => start(false)} disabled={busy}>
                Blank project
              </button>
            </div>
            <ul className="hero__facts">
              <li>
                <strong>15</strong> dance moves
              </li>
              <li>
                <strong>6</strong> boogie tracks
              </li>
              <li>
                <strong>40+</strong> blocks
              </li>
              <li>
                <strong>Sprites</strong> costumes, sounds, backdrops
              </li>
            </ul>
          </div>
          <div className="hero__stage">
            <SpriteStage runtime={demo} />
            <div className="hero__stage-note">live preview</div>
          </div>
        </section>

        {error && <div className="banner banner--error">{error}</div>}

        <section className="projects__list">
          <div className="section-head">
            <h2>Your projects</h2>
            <div className="projects-tools">
              <input
                className="project-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find a project…"
                aria-label="Find a project"
              />
              <span className="muted">{projects.length} saved</span>
            </div>
          </div>

          {loading ? (
            <div className="empty">Loading your projects…</div>
          ) : projects.length === 0 ? (
            <div className="empty">
              <p>No projects yet. Start with the Elf Dance routine — it is already coded.</p>
              <button className="btn btn--primary" onClick={() => start(true)} disabled={busy}>
                Create my first project
              </button>
            </div>
          ) : visibleProjects.length === 0 ? (
            <div className="empty">No projects match “{search}”.</div>
          ) : (
            <div className="project-grid">
              {visibleProjects.map((project) => (
                <Link key={project.id} to={`/project/${project.id}`} className="project-card">
                  <div className="project-card__head">
                    <span className="chip">{project.blockCount} blocks</span>
                    <button
                      type="button"
                      className="icon-btn icon-btn--text"
                      aria-label={`Delete ${project.name}`}
                      onClick={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        remove(project)
                      }}
                    >
                      Delete
                    </button>
                  </div>
                  <h3>{project.name}</h3>
                  <p className="project-card__meta">
                    {relativeTime(project.updatedAt)}
                    {project.assetCount ? ` · ${project.assetCount} file${project.assetCount === 1 ? '' : 's'}` : ''}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <footer className="credits">
          Elf dance frames and music come from{' '}
          <a href="https://github.com/google/santa-tracker-web" target="_blank" rel="noreferrer">
            Google Santa Tracker&apos;s Code Boogie
          </a>{' '}
          (CC-BY 4.0). Blocks powered by Blockly.
        </footer>
      </main>
    </div>
  )
}
