import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProject, updateProject, saveProjectLocally, encodeShareProject } from '../api.js'
import { Runtime } from '../editor/runtime.js'
import SpriteStage from '../editor/SpriteStage.jsx'
import BlockEditor from '../editor/BlockEditor.jsx'
import TutorialPanel from '../editor/TutorialPanel.jsx'
import SpritePanel from '../editor/SpritePanel.jsx'
import CostumePanel from '../editor/CostumePanel.jsx'
import SoundPanel from '../editor/SoundPanel.jsx'
import BackdropPanel from '../editor/BackdropPanel.jsx'
import { setAssetSource, setBlockScope } from '../editor/blocks.js'
import { newSprite, normalizeProject, uniqueName } from '../editor/model.js'
import { programsFromState } from '../editor/compile.js'
import { DEFAULT_SPRITE } from '../editor/sprites.js'

const TABS = [
  { id: 'code', label: 'Code' },
  { id: 'costumes', label: 'Costumes' },
  { id: 'sounds', label: 'Sounds' },
  { id: 'backdrops', label: 'Backdrops' },
]

export default function EditorPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [name, setName] = useState('')
  const [status, setStatus] = useState('saved')
  const [tab, setTab] = useState('code')
  const [showCode, setShowCode] = useState(false)
  const [runError, setRunError] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [code, setCode] = useState('')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [publishedUrl, setPublishedUrl] = useState('')
  const [publishOpen, setPublishOpen] = useState(false)
  const [publishMessage, setPublishMessage] = useState('')
  const [publishing, setPublishing] = useState(false)
  const [availableVariables, setAvailableVariables] = useState([])
  const [visibleVariables, setVisibleVariables] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`elfcode:variables:${id}`) || '[]') } catch { return [] }
  })
  const selectedIdRef = useRef(null)
  const editorSpriteIdRef = useRef(null)
  const saveRevisionRef = useRef(0)
  const editRevisionRef = useRef(0)
  const dirtyRef = useRef(false)

  const editorRef = useRef(null)
  const stagePanelRef = useRef(null)
  const nameRef = useRef('')
  const projectRef = useRef(null)
  const saveTimer = useRef(0)

  const runtime = useMemo(
    () =>
      new Runtime({
        onError: (error) => setRunError(error && error.message ? error.message : String(error)),
      }),
    [],
  )

  const [snap, setSnap] = useState(() => runtime.snapshot())
  useEffect(() => runtime.subscribe(setSnap), [runtime])
  useEffect(() => () => runtime.dispose(), [runtime])

  projectRef.current = project

  useEffect(() => {
    try { localStorage.setItem(`elfcode:variables:${id}`, JSON.stringify(visibleVariables)) } catch { /* optional display preference */ }
  }, [id, visibleVariables])

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === stagePanelRef.current)
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  useEffect(() => {
    let alive = true
    setProject(null)
    getProject(id)
      .then((loaded) => {
        if (!alive) return
        const next = normalizeProject(loaded)
        projectRef.current = next
        setProject(next)
        setLoadError('')
        setName(next.name)
        nameRef.current = next.name
        selectedIdRef.current = next.sprites[0].id
        setSelectedId(next.sprites[0].id)
        runtime.setAssets(next.assets)
        runtime.syncSprites(next.sprites, next.backdrop)
      })
      .catch((cause) => {
        if (alive) setLoadError(cause.message)
      })
    return () => {
      alive = false
    }
  }, [id, runtime])

  const sprite = useMemo(() => {
    if (!project) return null
    return project.sprites.find((entry) => entry.id === selectedId) || project.sprites[0] || null
  }, [project, selectedId])

  // Keep the block dropdowns and the stage in step with the project.
  useEffect(() => {
    if (!project) return
    const current = project.sprites.find((entry) => entry.id === selectedId) || project.sprites[0]
    setAssetSource(() => project.assets)
    setBlockScope({
      sprites: project.sprites.map((entry) => entry.name),
      sounds: current ? current.sounds : [],
      costumes: current ? current.costumes : [],
      backdrops: project.backdrops,
    })
    runtime.syncSprites(project.sprites, project.backdrop)
  }, [project, selectedId, runtime])

  const persist = useCallback(() => {
    const current = projectRef.current
    if (!current) return Promise.resolve()
    const activeId = selectedIdRef.current || selectedId
    const active = current.sprites.find((entry) => entry.id === activeId) || current.sprites[0]
    let sprites = current.sprites
    // Read Blockly's live workspace at save time, so a pending React update or
    // a quick tab/sprite switch cannot leave the most recent blocks behind.
    if (editorRef.current && editorSpriteIdRef.current === active?.id && active) {
      try {
        const liveBlocks = editorRef.current.getState()
        sprites = current.sprites.map((entry) =>
          entry.id === active.id ? { ...entry, blocks: liveBlocks } : entry,
        )
      } catch {
        // Keep the last serialized workspace if Blockly is being disposed.
      }
    }
    const payload = {
      name: nameRef.current || current.name,
      sprites,
      backdrops: current.backdrops,
      backdrop: current.backdrop,
      assets: current.assets,
      blocks: active ? (sprites.find((entry) => entry.id === active.id)?.blocks) : undefined,
    }
    const snapshot = { ...current, ...payload }
    projectRef.current = snapshot
    setProject(snapshot)
    const revision = ++saveRevisionRef.current
    const editRevision = editRevisionRef.current
    setStatus('saving')
    // updateProject writes to localStorage synchronously before its first await.
    const task = updateProject(current.id, payload)
    return task.then((result) => {
      if (editRevision === editRevisionRef.current) dirtyRef.current = false
      if (revision === saveRevisionRef.current && editRevision === editRevisionRef.current) {
        setStatus(result?.localOnly ? 'local' : 'saved')
      } else if (revision === saveRevisionRef.current) {
        setStatus('unsaved')
      }
      return result
    }).catch((cause) => {
      if (revision === saveRevisionRef.current) {
        setStatus('error')
        setRunError(cause.message)
      }
    })
  }, [selectedId])

  const persistRef = useRef(persist)
  persistRef.current = persist

  useEffect(() => {
    const flush = () => {
      clearTimeout(saveTimer.current)
      persistRef.current()
    }
    const periodic = window.setInterval(() => {
      if (dirtyRef.current) persistRef.current()
    }, 30000)
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      window.clearInterval(periodic)
      clearTimeout(saveTimer.current)
      if (dirtyRef.current) persistRef.current()
    }
  }, [])

  const scheduleSave = useCallback(() => {
    editRevisionRef.current += 1
    dirtyRef.current = true
    clearTimeout(saveTimer.current)
    setStatus('unsaved')

    // Make a browser backup immediately, without waiting for the network save.
    const current = projectRef.current
    if (current) {
      const activeId = selectedIdRef.current
      const active = current.sprites.find((entry) => entry.id === activeId)
      let sprites = current.sprites
      if (active && editorRef.current && editorSpriteIdRef.current === active.id) {
        try {
          const liveBlocks = editorRef.current.getState()
          sprites = current.sprites.map((entry) =>
            entry.id === active.id ? { ...entry, blocks: liveBlocks } : entry,
          )
        } catch {
          // The last saved block state remains in the project snapshot.
        }
      }
      saveProjectLocally({
        ...current,
        name: nameRef.current || current.name,
        sprites,
      })
    }
    saveTimer.current = setTimeout(() => persistRef.current(), 450)
  }, [])

  const commitProject = useCallback((updater) => {
    const current = projectRef.current
    const next = typeof updater === 'function' ? updater(current) : updater
    if (!next) return current
    projectRef.current = next
    setProject(next)
    return next
  }, [])

  const patchSprite = useCallback((spriteId, patch) => {
    commitProject((current) => current && ({
      ...current,
      sprites: current.sprites.map((entry) => (entry.id === spriteId ? { ...entry, ...patch } : entry)),
    }))
    scheduleSave()
  }, [commitProject, scheduleSave])

  const patchStage = useCallback((patch) => {
    commitProject((current) => current && ({ ...current, ...patch }))
    scheduleSave()
  }, [commitProject, scheduleSave])

  const setAssets = useCallback((assets) => {
    commitProject((current) => current && ({ ...current, assets }))
    runtime.setAssets(assets)
    scheduleSave()
  }, [commitProject, runtime, scheduleSave])

  const handleChange = useCallback((spriteId) => (blocks, nextCode) => {
    commitProject((current) => current && ({
      ...current,
      sprites: current.sprites.map((entry) => (entry.id === spriteId ? { ...entry, blocks } : entry)),
    }))
    if (typeof nextCode === 'string') setCode(nextCode)
    scheduleSave()
  }, [commitProject, scheduleSave])

  const handleName = (event) => {
    setName(event.target.value)
    nameRef.current = event.target.value
    commitProject((current) => current && ({ ...current, name: event.target.value }))
    scheduleSave()
  }

  const selectSprite = (spriteId) => {
    if (!spriteId || spriteId === selectedId) return
    if (editorRef.current && sprite) {
      const blocks = editorRef.current.getState()
      patchSprite(sprite.id, { blocks })
    }
    selectedIdRef.current = spriteId
    setSelectedId(spriteId)
  }

  const addSprite = (costume = DEFAULT_SPRITE) => {
    const current = projectRef.current
    if (!current) return
    const created = newSprite(uniqueName(current.sprites, 'Sprite'), costume)
    const next = { ...current, sprites: [...current.sprites, created] }
    projectRef.current = next
    setProject(next)
    selectedIdRef.current = created.id
    setSelectedId(created.id)
    setTab('code')
    scheduleSave()
  }

  const duplicateSprite = (spriteId) => {
    const current = projectRef.current
    if (!current) return
    const source = current.sprites.find((entry) => entry.id === spriteId)
    if (!source) return
    const copy = {
      ...source,
      id: newSprite('tmp').id,
      name: uniqueName(current.sprites, source.name.replace(/\d+$/, '') || 'Sprite'),
      blocks: source.blocks ? JSON.parse(JSON.stringify(source.blocks)) : null,
      costumes: [...source.costumes],
      sounds: [...source.sounds],
    }
    const next = { ...current, sprites: [...current.sprites, copy] }
    projectRef.current = next
    setProject(next)
    selectedIdRef.current = copy.id
    setSelectedId(copy.id)
    setTab('code')
    scheduleSave()
  }

  const deleteSprite = (spriteId) => {
    const current = projectRef.current
    if (!current || current.sprites.length < 2) return
    const next = current.sprites.filter((entry) => entry.id !== spriteId)
    const updated = { ...current, sprites: next }
    projectRef.current = updated
    setProject(updated)
    selectedIdRef.current = next[0].id
    setSelectedId(next[0].id)
    scheduleSave()
  }

  const run = () => {
    setRunError('')
    const current = projectRef.current
    if (!current) return
    const active = editorRef.current && sprite && editorSpriteIdRef.current === sprite.id ? editorRef.current.getState() : null
    const entries = current.sprites.map((entry) => ({
      spriteId: entry.id,
      programs: programsFromState(entry.id === (sprite && sprite.id) && active ? active : entry.blocks),
    }))
    runtime.run(entries)
  }

  const stop = () => runtime.stop()

  const enterFullscreen = async () => {
    const panel = stagePanelRef.current
    if (!panel) return
    try {
      if (document.fullscreenElement === panel) {
        await document.exitFullscreen()
      } else if (panel.requestFullscreen) {
        await panel.requestFullscreen()
      }
    } catch (cause) {
      setRunError(cause.message || 'Fullscreen is not available in this browser.')
    }
  }

  const playFullscreen = () => {
    run()
    enterFullscreen()
  }

  const publishProject = async () => {
    setPublishOpen(true)
    if (publishing) return
    setPublishing(true)
    setPublishMessage('Saving the latest changes…')
    try {
      // Capture the live Blockly workspace before saving the public project.
      clearTimeout(saveTimer.current)
      const current = projectRef.current || project
      if (!current) throw new Error('The project is not ready yet.')
      const activeId = selectedIdRef.current || selectedId
      const active = current.sprites.find((entry) => entry.id === activeId) || current.sprites[0]
      let sprites = current.sprites
      if (active && editorRef.current && editorSpriteIdRef.current === active.id) {
        try {
          const liveBlocks = editorRef.current.getState()
          sprites = current.sprites.map((entry) => entry.id === active.id ? { ...entry, blocks: liveBlocks } : entry)
        } catch {
          // Use the last React-saved blocks if the workspace is switching.
        }
      }
      const snapshot = {
        ...current,
        name: nameRef.current || current.name || 'Untitled project',
        sprites,
      }
      projectRef.current = snapshot
      setProject(snapshot)
      if (!saveProjectLocally(snapshot)) {
        throw new Error('Your browser could not save this project. Check that site storage is available, then try again.')
      }
      const saved = await updateProject(id, {
        name: snapshot.name,
        sprites: snapshot.sprites,
        backdrops: snapshot.backdrops,
        backdrop: snapshot.backdrop,
        assets: snapshot.assets,
        blocks: active ? snapshot.sprites.find((entry) => entry.id === active.id)?.blocks : undefined,
      })
      if (saved?.localOnly) throw new Error('The latest version is saved on this device, but could not reach the online database. Please try again before sharing.')
      // Stable URL: it always loads the latest saved version from the database.
      const shareUrl = new URL(`/view/${encodeURIComponent(id)}`, window.location.origin)
      setPublishedUrl(shareUrl.href)
      setPublishMessage('Published! This link stays the same. Future saved changes will appear at this link automatically.')
    } catch (cause) {
      const message = cause?.message || 'Could not publish this project.'
      setPublishMessage(message)
      setRunError(message)
    } finally {
      setPublishing(false)
    }
  }

  const copyPublishedLink = async () => {
    if (!publishedUrl) return
    try {
      await navigator.clipboard.writeText(publishedUrl)
      setPublishMessage('Link copied. Share it with anyone!')
    } catch {
      setPublishMessage('Select and copy the link below.')
    }
  }

  const insertSnippet = (snippet) => {
    if (editorRef.current) editorRef.current.appendSnippet(snippet)
  }

  const loadRoutine = (state) => {
    if (editorRef.current) {
      editorRef.current.replaceState(state)
      setTab('code')
    }
  }

  const saveLabel =
    status === 'saving'
      ? 'Saving…'
      : status === 'saved'
        ? 'All changes saved'
        : status === 'local'
          ? 'Saved on this device'
          : status === 'error'
            ? 'Could not save'
            : 'Unsaved changes'

  if (loadError) {
    return (
      <div className="page page--editor">
        <div className="banner banner--error">
          {loadError} — <Link to="/projects">back to projects</Link>
        </div>
      </div>
    )
  }

  const liveSprite = sprite ? snap.sprites.find((entry) => entry.id === sprite.id) : null
  const varEntries = [...new Set([...availableVariables, ...Object.keys(snap.vars || {})])].map((key) => [key, snap.vars?.[key] ?? 0])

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
          <button type="button" className="btn btn--primary publish-button" onClick={() => publishedUrl ? setPublishOpen(true) : publishProject()} disabled={publishing || !project}>
            {publishedUrl ? 'Published link' : 'Publish'}
          </button>
          <Link to="/projects" className="btn btn--ghost editor-projects-link">Projects</Link>
          <span className={`save-state save-state--${status}`}>{saveLabel}</span>
          <button type="button" className="btn btn--ghost" onClick={stop}>
            Stop
          </button>
          <button type="button" className="btn btn--primary" onClick={run}>
            Run
          </button>
        </div>
      </header>

      {publishOpen && (
        <div className="publish-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPublishOpen(false) }}>
          <section className="publish-modal" role="dialog" aria-modal="true" aria-labelledby="publish-modal-title">
            <div className="publish-modal__head">
              <div>
                <span className="eyebrow">Share your project</span>
                <h2 id="publish-modal-title">{publishedUrl ? 'Your project is published' : 'Publish project'}</h2>
                <p>{publishedUrl ? 'This is your permanent link. It always opens the latest version saved to your account.' : 'Publish a playable, read-only version with one link.'}</p>
              </div>
              <button type="button" className="btn btn--ghost" onClick={() => setPublishOpen(false)} aria-label="Close publish dialog">Close</button>
            </div>
            {publishMessage && <p className={publishedUrl ? 'publish-modal__status' : 'publish-modal__status publish-modal__status--error'} role="status">{publishMessage}</p>}
            {publishedUrl && (
              <>
                <input className="publish-modal__link" aria-label="Published project link" readOnly value={publishedUrl} onFocus={(event) => event.target.select()} />
                <div className="publish-modal__actions">
                  <button type="button" className="btn btn--primary" onClick={copyPublishedLink}>Copy link</button>
                  <a className="btn btn--ghost" href={publishedUrl} target="_blank" rel="noreferrer">Open project</a>
                </div>
              </>
            )}
            {!publishedUrl && (
              <div className="publish-modal__actions">
                <button type="button" className="btn btn--primary" onClick={publishProject} disabled={publishing || !project}>{publishing ? 'Publishing…' : 'Publish now'}</button>
              </div>
            )}
          </section>
        </div>
      )}

      <div className="editor-body">
        <div className="editor-left">
          <section className="panel tabs-panel">
            <div className="tabs">
              {TABS.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={tab === entry.id ? 'tab tab--on' : 'tab'}
                  onClick={() => setTab(entry.id)}
                >
                  {entry.label}
                  {entry.id === 'costumes' && sprite && (
                    <span className="tab__count">{sprite.costumes.length}</span>
                  )}
                  {entry.id === 'sounds' && sprite && <span className="tab__count">{sprite.sounds.length}</span>}
                  {entry.id === 'backdrops' && (
                    <span className="tab__count">{project ? project.backdrops.length : 0}</span>
                  )}
                </button>
              ))}
              <span className="tabs__spacer" />
              {sprite && <span className="tabs__sprite">{sprite.name}</span>}
              <button type="button" className="btn btn--tiny btn--ghost" onClick={() => setShowCode((value) => !value)}>
                {showCode ? 'Hide code' : 'Show code'}
              </button>
            </div>

            <div className={tab === 'code' ? 'tab-body tab-body--workspace' : 'tab-body'}>
              {tab === 'code' && (
                <div className="workspace-body">
                  {project && sprite ? (
                    <BlockEditor
                      key={`${project.id}:${sprite.id}`}
                      initialState={sprite.blocks}
                      onChange={handleChange(sprite.id)}
                      onVariablesChange={setAvailableVariables}
                      onReady={(api) => {
                        editorRef.current = api
                        setAvailableVariables(api.getVariables())
                        editorSpriteIdRef.current = sprite.id
                        setCode(api.getCode())
                      }}
                      onClose={() => {
                        editorRef.current = null
                        editorSpriteIdRef.current = null
                      }}
                    />
                  ) : (
                    <div className="workspace-loading">Opening project…</div>
                  )}
                </div>
              )}
              {tab === 'costumes' && sprite && project && (
                <CostumePanel
                  sprite={sprite}
                  assets={project.assets}
                  onChange={(patch) => patchSprite(sprite.id, patch)}
                  onUpload={setAssets}
                />
              )}
              {tab === 'sounds' && sprite && project && (
                <SoundPanel
                  sprite={sprite}
                  assets={project.assets}
                  onChange={(patch) => patchSprite(sprite.id, patch)}
                  onUpload={setAssets}
                />
              )}
              {tab === 'backdrops' && project && (
                <BackdropPanel
                  backdrops={project.backdrops}
                  current={project.backdrop}
                  assets={project.assets}
                  onChange={patchStage}
                  onUpload={setAssets}
                />
              )}
            </div>
          </section>

          {showCode && (
            <section className="panel code-panel">
              <div className="panel__head">
                <h2>Generated code</h2>
                <span className="muted">read-only · this is what the blocks compile to</span>
              </div>
              <pre className="code-block">{code || '// this sprite has no blocks yet'}</pre>
            </section>
          )}
        </div>

        <aside className="editor-right">
          <section className="panel stage-panel" ref={stagePanelRef}>
            <div className="panel__head">
              <h2>Stage</h2>
              <div className="stage-actions">
                <button type="button" className="btn btn--primary stage-publish-button" onClick={() => publishedUrl ? setPublishOpen(true) : publishProject()} disabled={publishing || !project}>
                  {publishedUrl ? 'Published link' : 'Publish'}
                </button>
                <button
                  type="button"
                  className="stage-btn stage-btn--fullscreen"
                  onClick={playFullscreen}
                  title={isFullscreen ? "Exit fullscreen" : "Play game fullscreen"}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Play game fullscreen"}
                />
                <button
                  type="button"
                  className="stage-btn stage-btn--flag"
                  onClick={run}
                  title="Run the project"
                  aria-label="Run the project"
                />
                <button
                  type="button"
                  className="stage-btn stage-btn--stop"
                  onClick={stop}
                  title="Stop"
                  aria-label="Stop"
                />
                <button
                  type="button"
                  className={snap.mic ? 'stage-btn stage-btn--mic stage-btn--on' : 'stage-btn stage-btn--mic'}
                  onClick={() => (snap.mic ? runtime.disableMic() : runtime.enableMic())}
                  title={snap.mic ? 'Turn the microphone off' : 'Use the microphone for loudness'}
                  aria-label="Microphone"
                />
              </div>
            </div>
            <SpriteStage
              runtime={runtime}
              selectedId={sprite ? sprite.id : null}
              onSelect={selectSprite}
              onPositionChange={(spriteId, position) => patchSprite(spriteId, position)}
              playMode={isFullscreen}
              overlay={visibleVariables.length > 0 ? (
                <div className="variable-monitors" aria-label="Visible variables">
                  {visibleVariables.map((key) => (
                    <div className="variable-monitor" key={key}><span>{key}</span><strong>{String(snap.vars?.[key] ?? 0)}</strong></div>
                  ))}
                </div>
              ) : null}
            />
            <div className="sprite-strip">
              <span className="sprite-strip__name">{sprite ? sprite.name : 'No sprite'}</span>
              {liveSprite && (
                <>
                  <span>x {Math.round(liveSprite.x)}</span>
                  <span>y {Math.round(liveSprite.y)}</span>
                  <span>size {Math.round(liveSprite.size)}%</span>
                </>
              )}
              <div className="variable-toggles" aria-label="Choose variables to show on the stage">
                {varEntries.map(([key]) => (
                  <label key={key} className="variable-toggle">
                    <input type="checkbox" checked={visibleVariables.includes(key)} onChange={(event) => setVisibleVariables((current) => event.target.checked ? [...current, key] : current.filter((entry) => entry !== key))} />
                    <span>{key}</span>
                  </label>
                ))}
              </div>
              {snap.music && <span className="sprite-strip__music">{snap.music}</span>}
            </div>
          </section>

          <SpritePanel
            sprites={project ? project.sprites : []}
            selectedId={sprite ? sprite.id : null}
            assets={project ? project.assets : []}
            live={Object.fromEntries(snap.sprites.map((entry) => [entry.id, entry]))}
            onSelect={selectSprite}
            onAdd={addSprite}
            onDuplicate={duplicateSprite}
            onDelete={deleteSprite}
            onRename={(spriteId, value) => patchSprite(spriteId, { name: value })}
          />

          <section className="panel tutorials-panel">
            <div className="panel__head">
              <h2>Tutorials</h2>
            </div>
            <div className="tab-body">
              <TutorialPanel onInsert={insertSnippet} onLoadState={loadRoutine} />
            </div>
          </section>
        </aside>
      </div>

      {runError && (
        <div className="toast" role="status">
          <span>{runError}</span>
          <button type="button" onClick={() => setRunError('')} aria-label="Dismiss">
            Close
          </button>
        </div>
      )}
    </div>
  )
}
