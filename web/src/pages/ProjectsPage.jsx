import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createProject, deleteProject, listProjects } from '../api.js'

function relativeTime(iso) {
  if (!iso) return 'Saved on this device'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Saved on this device'
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000))
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  return date.toLocaleDateString()
}

const projectBlockCount = (project) => {
  if (Number.isFinite(project.blockCount)) return project.blockCount
  return (project.sprites || []).reduce((total, sprite) => {
    const blocks = sprite.blocks?.blocks?.blocks || sprite.blocks?.blocks || []
    return total + (Array.isArray(blocks) ? blocks.length : 0)
  }, 0)
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const visibleProjects = useMemo(
    () => projects.filter((project) => (project.name || 'Untitled project').toLowerCase().includes(search.trim().toLowerCase())),
    [projects, search],
  )

  const refresh = () => listProjects().then(setProjects).catch((cause) => setError(cause.message))

  useEffect(() => {
    let alive = true
    listProjects()
      .then((list) => { if (alive) setProjects(list) })
      .catch((cause) => { if (alive) setError(cause.message) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  const start = async () => {
    setBusy(true)
    setError('')
    try {
      const project = await createProject({ name: 'Untitled project' })
      navigate(`/project/${project.id}`)
    } catch (cause) {
      setError(cause.message)
      setBusy(false)
    }
  }

  const remove = async (project) => {
    if (!window.confirm(`Delete “${project.name}”? This cannot be undone.`)) return
    setProjects((list) => list.filter((item) => item.id !== project.id))
    await deleteProject(project.id)
    refresh()
  }

  return (
    <div className="page page--projects">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand__mark" aria-hidden="true"><i /><i /><i /></span>
          <span className="brand__name">Elfcode</span>
          <span className="brand__tag">Studio</span>
        </Link>
        <div className="topbar__actions">
          <span className="projects-save-note">Projects save automatically on this device</span>
          <button className="btn btn--primary" onClick={start} disabled={busy}>
            {busy ? 'Creating…' : '＋ New project'}
          </button>
        </div>
      </header>

      <main className="projects projects--library">
        <section className="projects-heading">
          <div>
            <span className="eyebrow">Your coding workspace</span>
            <h1>My projects</h1>
            <p>Create games, animations and interactive stories. Open a project to keep building.</p>
          </div>
          <button className="btn btn--primary btn--lg" onClick={start} disabled={busy}>
            ＋ Create project
          </button>
        </section>

        {error && <div className="banner banner--error">{error}</div>}

        <section className="projects__list">
          <div className="section-head">
            <h2>All projects</h2>
            <div className="projects-tools">
              <input className="project-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects…" aria-label="Search projects" />
              <span className="muted">{projects.length} project{projects.length === 1 ? '' : 's'}</span>
            </div>
          </div>

          {loading ? (
            <div className="empty">Loading projects…</div>
          ) : projects.length === 0 ? (
            <div className="projects-empty">
              <div className="projects-empty__mark">＋</div>
              <h2>Your first project starts here</h2>
              <p>Make a game, animation or anything you can imagine.</p>
              <button className="btn btn--primary btn--lg" onClick={start} disabled={busy}>Create your first project</button>
            </div>
          ) : visibleProjects.length === 0 ? (
            <div className="empty">No projects match “{search}”.</div>
          ) : (
            <div className="project-grid">
              {visibleProjects.map((project) => (
                <article className="project-card" key={project.id}>
                  <Link to={`/project/${project.id}`} className="project-card__open">
                    <div className="project-card__preview">
                      <span className="project-card__preview-mark">{"</>"}</span>
                    </div>
                    <div className="project-card__body">
                      <span className="chip">{projectBlockCount(project)} blocks</span>
                      <h3>{project.name || 'Untitled project'}</h3>
                      <p className="project-card__meta">{relativeTime(project.localSavedAt || project.updatedAt)}</p>
                    </div>
                  </Link>
                  <button type="button" className="project-card__delete" onClick={() => remove(project)}>Delete</button>
                </article>
              ))}
            </div>
          )}
        </section>
        <footer className="credits">Elfcode Studio · Build something brilliant.</footer>
      </main>
    </div>
  )
}
