import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProject, decodeShareProject } from '../api.js'
import { Runtime } from '../editor/runtime.js'
import SpriteStage from '../editor/SpriteStage.jsx'
import { programsFromState } from '../editor/compile.js'
import { normalizeProject } from '../editor/model.js'

function ReadOnlyBlock({ block }) {
  if (!block) return null
  return <div className="readonly-block">
    <strong>{String(block.type || 'block').replace(/_/g, ' ')}</strong>
    {Object.entries(block.fields || {}).map(([key, value]) => <span className="readonly-block__field" key={key}>{key}: {Array.isArray(value) ? value[0] : String(value)}</span>)}
    {Object.entries(block.inputs || {}).map(([key, input]) => <div className="readonly-block__nested" key={key}><small>{key}</small>{input?.block && <ReadOnlyBlock block={input.block} />}{input?.shadow && <ReadOnlyBlock block={input.shadow} />}</div>)}
    {block.next?.block && <ReadOnlyBlock block={block.next.block} />}
  </div>
}
export default function ProjectViewPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [error, setError] = useState('')
  const [fullscreen, setFullscreen] = useState(false)
  const [visibleVariables, setVisibleVariables] = useState([])
  const [showInside, setShowInside] = useState(false)
  const [insideSpriteId, setInsideSpriteId] = useState('')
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
      setInsideSpriteId(normalized.sprites[0]?.id || '')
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

  const declaredVariables = (project?.sprites || []).flatMap((sprite) =>
    Array.isArray(sprite.blocks?.variables) ? sprite.blocks.variables.map((variable) => variable.name).filter(Boolean) : [],
  )
  const variableNames = [...new Set([...declaredVariables, ...Object.keys(snap.vars || {}), ...visibleVariables])]
  return (
    <main className="share-page">
      <header className="share-header">
        <div>
          <h1 className="share-title">{project?.name || 'Shared project'}</h1>
          <p className="share-subtitle">Elfcode Studio · Public view · Anyone with this link can play, but cannot edit</p>
        </div>
        <div className="share-header__actions"><button className="btn btn--ghost" type="button" onClick={() => setShowInside((value) => !value)}>{showInside ? "Back to project" : "View inside"}</button><Link to="/" className="btn btn--ghost">Elfcode Studio</Link></div>
      </header>
      {error && <div className="banner banner--error share-error">{error}</div>}
      {showInside && project ? (
        <section className="project-inspector">
          <h2>Inside this project</h2>
          <p>Explore the sprites and their code. This is read-only — you cannot edit the project here.</p>
          <div className="project-inspector__layout">
            <nav className="project-inspector__sprites">{project.sprites.map((sprite) => <button type="button" key={sprite.id} className={insideSpriteId === sprite.id ? "is-active" : ""} onClick={() => setInsideSpriteId(sprite.id)}>{sprite.name}</button>)}</nav>
            <div className="project-inspector__code">{(() => { const sprite = project.sprites.find((item) => item.id === insideSpriteId) || project.sprites[0]; const blocks = sprite?.blocks?.blocks?.blocks || sprite?.blocks?.blocks || []; return <><h3>{sprite?.name} — code</h3>{blocks.length ? blocks.map((block, index) => <ReadOnlyBlock key={block.id || index} block={block} />) : <p>This sprite has no code blocks yet.</p>}</> })()}</div>
          </div>
        </section>
      ) : (
      <section className="share-stage-panel" ref={panelRef}>
        <div className="share-controls">
          <button className="btn btn--primary" type="button" onClick={run} disabled={!project}>Run project</button>
          <button className="btn btn--ghost" type="button" onClick={() => runtime.stop()} disabled={!snap.running}>Stop</button>
          <button className="btn btn--ghost" type="button" onClick={toggleFullscreen}>{fullscreen ? 'Exit fullscreen' : 'Fullscreen'}</button>
        </div>
        <SpriteStage runtime={runtime} selectedId={null} onSelect={() => {}} playMode overlay={
          visibleVariables.length ? (
            <div className="variable-monitors" aria-label="Visible project variables">
              {visibleVariables.map((key) => (
                <div className="variable-monitor" key={key}><span>{key}</span><strong>{String(snap.vars?.[key] ?? 0)}</strong></div>
              ))}
            </div>
          ) : null
        } />
        {variableNames.length > 0 && (
          <div className="share-variable-choices" aria-label="Choose variables to show">
            <span>Show on stage:</span>
            {variableNames.map((key) => (
              <label className="variable-toggle" key={key}>
                <input type="checkbox" checked={visibleVariables.includes(key)} onChange={(event) => setVisibleVariables((current) => event.target.checked ? [...current, key] : current.filter((item) => item !== key))} />
                <span>{key}</span>
              </label>
            ))}
          </div>
        )}
      </section>
      )}
    </main>
  )
}
