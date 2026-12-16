// Pickers for the built-in sprite, costume, backdrop and sound libraries.

import { useState } from 'react'
import { BACKDROPS, BACKDROP_GROUPS, SPRITES, SPRITE_GROUPS } from './sprites.js'
import { SOUNDS, SOUND_GROUPS, isSynthSound, startSynth } from './sounds.js'
import { TRACKS, spriteArtStyle, uploadsOf } from './assets.js'

const spriteTileStyle = (id, assets) => spriteArtStyle(id, assets)

let previewAudio = []

function stopPreview() {
  previewAudio.forEach((audio) => { audio.pause(); audio.currentTime = 0 })
  previewAudio = []
}

function playPreview(id, assets, mix = { bass: true, drums: true }) {
  stopPreview()
  if (isSynthSound(id)) {
    startSynth(id)
    return
  }
  const track = TRACKS[id]
  const asset = assets.find((item) => item.kind === 'sound' && item.id === id)
  const src = track ? track.src : asset ? asset.dataUrl : null
  if (!src) return
  const audio = new Audio(src)
  audio.volume = 0.78
  audio.loop = Boolean(track?.loop)
  audio.playbackRate = track?.group === 'Music' ? 1 : 1
  previewAudio.push(audio)
  audio.play().catch(() => {})
  if (track?.group === 'Music') {
    const bpmRate = Math.max(0.75, Math.min(1.35, (track.bpm || 120) / 120))
    const layers = [
      mix.bass && 'santa-bass-loop',
      mix.drums && 'santa-drums-loop',
    ].filter(Boolean)
    layers.forEach((layerId) => {
      const layer = TRACKS[layerId]
      if (!layer) return
      const stem = new Audio(layer.src)
      stem.loop = true
      stem.volume = layer.group === 'Bass' ? 0.52 : 0.42
      stem.playbackRate = bpmRate
      previewAudio.push(stem)
      stem.play().catch(() => {})
    })
  }
}

export default function AssetPicker({ mode, assets = [], activeIds = [], onPick, lead }) {
  const [mix, setMix] = useState({ bass: true, drums: true })
  const isActive = (id) => activeIds.includes(id)

  if (mode === 'sprites' || mode === 'costumes') {
    return (
      <div className="library">
        {lead && <p className="library__lead">{lead}</p>}
        {SPRITE_GROUPS.map((group) => (
          <section key={group} className="library__group">
            <h4>{group}</h4>
            <div className="sprite-grid">
              {Object.entries(SPRITES)
                .filter(([, sprite]) => sprite.group === group)
                .map(([id, sprite]) => (
                  <button
                    type="button"
                    key={id}
                    className={isActive(id) ? 'sprite-tile sprite-tile--on' : 'sprite-tile'}
                    onClick={() => onPick(id)}
                    title={sprite.label}
                  >
                    <span className="sprite-tile__art" style={spriteTileStyle(id, assets)} />
                    <span className="sprite-tile__label">{sprite.label}</span>
                  </button>
                ))}
            </div>
          </section>
        ))}

        {uploadsOf(assets, 'costume').length > 0 && (
          <section className="library__group">
            <h4>Your images</h4>
            <div className="sprite-grid">
              {uploadsOf(assets, 'costume').map((asset) => (
                <button
                  type="button"
                  key={asset.id}
                  className={isActive(asset.id) ? 'sprite-tile sprite-tile--on' : 'sprite-tile'}
                  onClick={() => onPick(asset.id)}
                  title={asset.name}
                >
                  <span
                    className="sprite-tile__art sprite-tile__art--image"
                    style={{ backgroundImage: `url("${asset.dataUrl}")` }}
                  />
                  <span className="sprite-tile__label">{asset.name}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    )
  }

  if (mode === 'backdrops') {
    return (
      <div className="library">
        {lead && <p className="library__lead">{lead}</p>}
        {BACKDROP_GROUPS.map((group) => (
          <section key={group} className="library__group">
            <h4>{group}</h4>
            <div className="backdrop-grid">
              {Object.entries(BACKDROPS)
                .filter(([, backdrop]) => backdrop.group === group)
                .map(([id, backdrop]) => (
                  <button
                    type="button"
                    key={id}
                    className={isActive(id) ? 'backdrop-tile backdrop-tile--on' : 'backdrop-tile'}
                    onClick={() => onPick(id)}
                    title={backdrop.label}
                  >
                    <span className="backdrop-tile__art" style={{ backgroundImage: `url("${backdrop.svg}")` }} />
                    <span className="backdrop-tile__label">{backdrop.label}</span>
                  </button>
                ))}
            </div>
          </section>
        ))}

        {uploadsOf(assets, 'costume').length > 0 && (
          <section className="library__group">
            <h4>Your images</h4>
            <div className="backdrop-grid">
              {uploadsOf(assets, 'costume').map((asset) => (
                <button
                  type="button"
                  key={asset.id}
                  className={isActive(asset.id) ? 'backdrop-tile backdrop-tile--on' : 'backdrop-tile'}
                  onClick={() => onPick(asset.id)}
                  title={asset.name}
                >
                  <span className="backdrop-tile__art" style={{ backgroundImage: `url("${asset.dataUrl}")` }} />
                  <span className="backdrop-tile__label">{asset.name}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    )
  }

  return (
    <div className="library">
      {lead && <p className="library__lead">{lead}</p>}

      <section className="library__group">
        <h4>Try music</h4>
        <p className="library__lead">Choose a full track. Bass and drums are mixed in while you preview it.</p>
        <div className="music-mix-controls">
          <button type="button" className={mix.bass ? 'music-mix-toggle music-mix-toggle--on' : 'music-mix-toggle'} onClick={() => setMix((value) => ({ ...value, bass: !value.bass }))}>Bass {mix.bass ? 'ON' : 'OFF'}</button>
          <button type="button" className={mix.drums ? 'music-mix-toggle music-mix-toggle--on' : 'music-mix-toggle'} onClick={() => setMix((value) => ({ ...value, drums: !value.drums }))}>Drums {mix.drums ? 'ON' : 'OFF'}</button>
          <button type="button" className="music-mix-toggle" onClick={stopPreview}>Stop preview</button>
        </div>
        <ul className="sound-list">
          {Object.entries(TRACKS).filter(([, track]) => track.group === 'Music').map(([id, track]) => (
            <li key={id}>
              <button
                type="button"
                className={isActive(id) ? 'sound-row sound-row--on' : 'sound-row'}
                onClick={() => {
                  playPreview(id, assets, mix)
                  onPick(id)
                }}
              >
                <span className="sound-row__play" aria-hidden="true" />
                <span className="sound-row__name">{track.label}</span>
                <span className="sound-row__meta">{track.bpm} bpm</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {['Bass', 'Drums'].map((group) => (
        <section key={group} className="library__group">
          <h4>{group} loops</h4>
          <ul className="sound-list">
            {Object.entries(TRACKS).filter(([, track]) => track.group === group).map(([id, track]) => (
              <li key={id}>
                <button type="button" className={isActive(id) ? 'sound-row sound-row--on' : 'sound-row'} onClick={() => { playPreview(id, assets, { bass: false, drums: false }); onPick(id) }}>
                  <span className="sound-row__play" aria-hidden="true" />
                  <span className="sound-row__name">{track.label}</span>
                  <span className="sound-row__meta">{track.bpm} bpm · loop</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {SOUND_GROUPS.map((group) => (
        <section key={group} className="library__group">
          <h4>{group}</h4>
          <ul className="sound-list">
            {Object.entries(SOUNDS)
              .filter(([, sound]) => sound.group === group)
              .map(([id, sound]) => (
                <li key={id}>
                  <button
                    type="button"
                    className={isActive(id) ? 'sound-row sound-row--on' : 'sound-row'}
                    onClick={() => {
                      playPreview(id, assets)
                      onPick(id)
                    }}
                  >
                    <span className="sound-row__play" aria-hidden="true" />
                    <span className="sound-row__name">{sound.label}</span>
                    <span className="sound-row__meta">{sound.dur.toFixed(1)}s</span>
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}

      {uploadsOf(assets, 'sound').length > 0 && (
        <section className="library__group">
          <h4>Your sounds</h4>
          <ul className="sound-list">
            {uploadsOf(assets, 'sound').map((asset) => (
              <li key={asset.id}>
                <button
                  type="button"
                  className={isActive(asset.id) ? 'sound-row sound-row--on' : 'sound-row'}
                  onClick={() => {
                    playPreview(asset.id, assets)
                    onPick(asset.id)
                  }}
                >
                  <span className="sound-row__play" aria-hidden="true" />
                  <span className="sound-row__name">{asset.name}</span>
                  <span className="sound-row__meta">upload</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
