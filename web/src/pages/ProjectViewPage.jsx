import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProject, decodeShareProject } from '../api.js'
import { Runtime } from '../editor/runtime.js'
import SpriteStage from '../editor/SpriteStage.jsx'
import { programsFromState } from '../editor/compile.js'
import { normalizeProject } from '../editor/model.js'

export default function ProjectViewPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [error, setError] = useState('')
  const [fullscreen, setFullscreen] = useState(false)
  const [visibleVariables, setVisibleVariables] = useState([])
  const panelRef = useRef(null)
  const runtime = useMemo(() => new Runtime({ onError: (cause) => setError(cause?.message || String(cause)) }), [])
  const [snap, setSnap] = useState(() => runtime.snapshot())

  useEffect(() => runtime.subscribe(setSnap), [runtime])
  useEffect(() => () => runtime.dispose(), [runtime])
  useEffect(() => {
    let alive = true
    Promise.resolve().then(async () => (await decodeShareProject(window.location.hash)) || getProject(id)).then((data) => {
      if (!alive) return
      const normalized = normalizeProject(data)
      setProject(normalized)
      runtime.setAssets(normalized.assets || [])
      runtime.syncSprites(normalized.sprites, normalized.backdrop)
    }).catch((cause) => { if (alive) setError(cause.message || 'This project could not be loaded.') })
    return () => { alive = false }
  }, [id, runtime])
  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === panelRef.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  const run = () => {
    if (!project) return
    setError('')
    const entries = project.sprites.map((sprite) => ({
      spriteId: sprite.id,
      programs: programsFromState(sprite.blocks),
    }))
    runtime.run(entries)
  }
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement === panelRef.current) await document.exitFullscreen()
      else await panelRef.current?.requestFullscreen?.()
    } catch (cause) { setError(cause.message || 'Fullscreen is not available.') }
  }

  const variableNames = [...new Set([...Object.keys(snap.vars || {}), ...visibleVariables])]
  return (
    <main className="share-page">
      <header className="share-header">
        <div>
          <h1 className="share-title">{project?.name || 'Shared project'}</h1>
          <p className="share-subtitle">Elfcode Studio · Public view · Anyone with this link can play, but cannot edit</p>
        </div>
        <Link to="/" className="btn btn--ghost">Elfcode Studio</Link>
      </header>
      {error && <div className="banner banner--error share-error">{error}</div>}
      <section className="share-stage-panel" ref={panelRef}>
        <div className="share-controls">
          <button className="btn btn--primary" type="button" onClick={run} disabled={!project}>Run project</button>
          <button className="btn btn--ghost" type="button" onClick={() => runtime.stop()} disabled={!snap.running}>Stop</button>
          <button className="btn btn--ghost" type="button" onClick={toggleFullscreen}>{fullscreen ? 'Exit fullscreen' : 'Fullscreen'}</button>
        </div>
        <SpriteStage runtime={runtime} selectedId={null} onSelect={() => {}} playMode overlay={
          variableNames.length ? (
            <div className="variable-monitors" aria-label="Project variables">
              {variableNames.map((key) => (
                <label className="variable-monitor variable-monitor--toggle" key={key}>
                  <input type="checkbox" checked={visibleVariables.includes(key)} onChange={(event) => setVisibleVariables((current) => event.target.checked ? [...current, key] : current.filter((item) => item !== key))} />
                  <span>{key}</span><strong>{String(snap.vars?.[key] ?? 0)}</strong>
                </label>
              ))}
            </div>
          ) : null
        } />
      </section>
    </main>
  )
}
