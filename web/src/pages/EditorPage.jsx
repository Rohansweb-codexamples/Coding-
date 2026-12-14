import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProject, updateProject } from '../api.js'
import { Runtime } from '../editor/runtime.js'
import SpriteStage from '../editor/SpriteStage.jsx'
import BlockEditor from '../editor/BlockEditor.jsx'
import TutorialPanel from '../editor/TutorialPanel.jsx'
import FilesPanel from '../editor/FilesPanel.jsx'
import { setAssetSource } from '../editor/blocks.js'

function SpriteReadout({ runtime }) {
  const [snap, setSnap] = useState(() => runtime.snapshot())
  useEffect(() => runtime.subscribe(setSnap), [runtime])
  return (
    <div className="sprite-strip">
      <span className="sprite-strip__name">Sprite1</span>
      <span>x {Math.round(snap.sprite.x)}</span>
      <span>y {Math.round(snap.sprite.y)}</span>
      <span>size {Math.round(snap.sprite.size)}%</span>
      {snap.music && <span className="sprite-strip__music">♪ {snap.music}</span>}
    </div>
  )
}

export default function EditorPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [name, setName] = useState('')
  const [assets, setAssets] = useState([])
  const [code, setCode] = useState('')
  const [status, setStatus] = useState('saved')
  const [tab, setTab] = useState('tutorials')
  const [showCode, setShowCode] = useState(false)
  const [runError, setRunError] = useState('')

  const editorRef = useRef(null)
  const blocksRef = useRef(null)
  const nameRef = useRef('')
  const assetsRef = useRef([])
  const saveTimer = useRef(0)

  const runtime = useMemo(
    () =>
      new Runtime({
        onError: (error) => setRunError(error && error.message ? error.message : String(error)),
      }),
    [],
  )

  useEffect(() => () => runtime.dispose(), [runtime])

  useEffect(() => {
    let alive = true
    setProject(null)
    getProject(id)
      .then((loaded) => {
        if (!alive) return
        setProject(loaded)
        setName(loaded.name)
        nameRef.current = loaded.name
        const loadedAssets = Array.isArray(loaded.assets) ? loaded.assets : []
        setAssets(loadedAssets)
        assetsRef.current = loadedAssets
        setAssetSource(() => loadedAssets)
        runtime.setAssets(loadedAssets)
      })
      .catch((cause) => {
        if (alive) setLoadError(cause.message)
      })
    return () => {
      alive = false
    }
  }, [id, runtime])

  const persist = useCallback(async () => {
    if (!project || !blocksRef.current) return
    setStatus('saving')
    try {
      await updateProject(project.id, {
        name: nameRef.current,
        blocks: blocksRef.current,
        assets: assetsRef.current,
      })
      setStatus('saved')
    } catch (cause) {
      setStatus('error')
      setRunError(cause.message)
    }
  }, [project])

  const persistRef = useRef(persist)
  persistRef.current = persist

  useEffect(
    () => () => {
      clearTimeout(saveTimer.current)
    },
    [],
  )

  const scheduleSave = useCallback(() => {
    clearTimeout(saveTimer.current)
    setStatus('unsaved')
    saveTimer.current = setTimeout(() => persistRef.current(), 1000)
  }, [])

  const handleChange = useCallback(
    (blocks, nextCode) => {
      blocksRef.current = blocks
      setCode(nextCode)
      scheduleSave()
    },
    [scheduleSave],
  )

  const handleName = (event) => {
    setName(event.target.value)
    nameRef.current = event.target.value
    scheduleSave()
  }

  const handleAssets = (next) => {
    setAssets(next)
    assetsRef.current = next
    setAssetSource(() => next)
    runtime.setAssets(next)
    scheduleSave()
  }

  const run = () => {
    setRunError('')
    const api = editorRef.current
    if (!api) return
    runtime.run(api.getPrograms())
  }

  const stop = () => runtime.stop()

  const insertSnippet = (snippet) => {
    if (editorRef.current) editorRef.current.appendSnippet(snippet)
  }

  const loadRoutine = (state) => {
    if (editorRef.current) {
      editorRef.current.replaceState(state)
      setTab('tutorials')
    }
  }

  const saveLabel = status === 'saving' ? 'Saving…' : status === 'saved' ? 'All changes saved' : status === 'error' ? 'Could not save' : 'Unsaved changes'

  if (loadError) {
    return (
      <div className="page page--editor">
        <div className="banner banner--error">
          {loadError} — <Link to="/">back to projects</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page page--editor">
      <header className="topbar">
        <Link to="/" className="brand brand--small">
          <span className="brand__mark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="brand__name">Elfcode</span>
        </Link>
        <input
          className="project-name"
          value={name}
          onChange={handleName}
          onBlur={() => persistRef.current()}
          aria-label="Project name"
          maxLength={80}
        />
        <div className="topbar__actions">
          <span className={`save-state save-state--${status}`}>{saveLabel}</span>
          <button type="button" className="btn btn--ghost" onClick={stop}>
            ⏹ Stop
          </button>
          <button type="button" className="btn btn--primary" onClick={run}>
            ▶ Run
          </button>
        </div>
      </header>

      <div className="editor-body">
        <div className="editor-left">
          <section className="panel workspace-card">
            <div className="panel__head">
              <h2>Blocks</h2>
              <button type="button" className="btn btn--tiny" onClick={() => setShowCode((value) => !value)}>
                {showCode ? 'Hide code' : 'Show code'}
              </button>
            </div>
            <div className="workspace-body">
              {project ? (
                <BlockEditor
                  key={project.id}
                  initialState={project.blocks}
                  onChange={handleChange}
                  onReady={(api) => {
                    editorRef.current = api
                    setCode(api.getCode())
                  }}
                />
              ) : (
                <div className="workspace-loading">Opening project…</div>
              )}
            </div>
          </section>

          {showCode && (
            <section className="panel code-panel">
              <div className="panel__head">
                <h2>Generated code</h2>
                <span className="muted">read-only · this is what the blocks compile to</span>
              </div>
              <pre className="code-block">{code}</pre>
            </section>
          )}
        </div>

        <aside className="editor-right">
          <section className="panel stage-panel">
            <div className="panel__head">
              <h2>Stage</h2>
              <div className="stage-actions">
                <button type="button" className="stage-btn stage-btn--flag" onClick={run} title="Run">
                  🏁
                </button>
                <button type="button" className="stage-btn stage-btn--stop" onClick={stop} title="Stop">
                  ⏹
                </button>
              </div>
            </div>
            <SpriteStage runtime={runtime} />
            <SpriteReadout runtime={runtime} />
          </section>

          <section className="panel tabs-panel">
            <div className="tabs">
              <button
                type="button"
                className={tab === 'tutorials' ? 'tab tab--on' : 'tab'}
                onClick={() => setTab('tutorials')}
              >
                Tutorials
              </button>
              <button
                type="button"
                className={tab === 'files' ? 'tab tab--on' : 'tab'}
                onClick={() => setTab('files')}
              >
                Files {assets.length ? <span className="tab__count">{assets.length}</span> : null}
              </button>
            </div>
            <div className="tab-body">
              {tab === 'tutorials' ? (
                <TutorialPanel onInsert={insertSnippet} onLoadRoutine={loadRoutine} />
              ) : (
                <FilesPanel assets={assets} onChange={handleAssets} />
              )}
            </div>
          </section>
        </aside>
      </div>

      {runError && (
        <div className="toast" role="status">
          <span>{runError}</span>
          <button type="button" onClick={() => setRunError('')} aria-label="Dismiss">
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
