// Sounds for the selected sprite.

import { useState } from 'react'
import AssetPicker from './AssetPicker.jsx'
import LibraryModal from './LibraryModal.jsx'
import UploadButton from './UploadButton.jsx'
import { soundLabel } from './assets.js'
import { SOUNDS, isSynthSound, startSynth } from './sounds.js'
import { TRACKS } from './assets.js'

const preview = (id, assets) => {
  if (isSynthSound(id)) {
    startSynth(id)
    return
  }
  const track = TRACKS[id]
  const asset = assets.find((item) => item.kind === 'sound' && item.id === id)
  const src = track ? track.src : asset ? asset.dataUrl : null
  if (!src) return
  const audio = new Audio(src)
  audio.volume = 0.7
  audio.loop = Boolean(track?.loop)
  audio.play().catch(() => {})
}

export default function SoundPanel({ sprite, assets, onChange, onUpload }) {
  const [picking, setPicking] = useState(false)
  const sounds = sprite.sounds || []

  const addSound = (id) => {
    if (sounds.includes(id)) return
    onChange({ sounds: [...sounds, id] })
  }

  return (
    <div className="asset-panel">
      <div className="asset-panel__head">
        <div>
          <h3>{sprite.name}</h3>
          <p className="muted">
            {sounds.length} sound{sounds.length === 1 ? '' : 's'} — they appear in the sound blocks and play until done.
          </p>
        </div>
        <div className="asset-panel__buttons">
          <UploadButton
            kind="sound"
            label="Upload"
            assets={assets}
            onChange={(next) => onUpload(next)}
            onAdded={(id) => addSound(id)}
          />
          <button type="button" className="btn btn--tiny btn--primary" onClick={() => setPicking((open) => !open)}>
            {picking ? 'Close library' : 'Choose a sound'}
          </button>
        </div>
      </div>

      {picking && (
        <LibraryModal title="Sound library" onClose={() => setPicking(false)}>
          <AssetPicker
            mode="sounds"
            assets={assets}
            activeIds={sounds}
            lead="Click a sound to hear it and add it to this sprite."
            onPick={addSound}
          />
        </LibraryModal>
      )}

      {sounds.length === 0 ? (
        <div className="files__empty">
          No sounds yet. Add music tracks, drum hits or animal noises from the library above.
        </div>
      ) : (
        <ul className="asset-list">
          {sounds.map((id) => (
            <li key={id} className="asset-row">
              <button type="button" className="asset-row__main" onClick={() => preview(id, assets)}>
                <span className="asset-row__art asset-row__art--sound" aria-hidden="true" />
                <span className="asset-row__body">
                  <strong>{soundLabel(id, assets)}</strong>
                  <span>{SOUNDS[id] ? `${SOUNDS[id].group === 'Music' ? '8s soundtrack' : `${SOUNDS[id].dur.toFixed(1)}s effect`}` : TRACKS[id] ? `${TRACKS[id].bpm} bpm` : 'upload'}</span>
                </span>
              </button>
              <button
                type="button"
                className="icon-btn icon-btn--text"
                onClick={() => onChange({ sounds: sounds.filter((entry) => entry !== id) })}
                aria-label={`Remove ${soundLabel(id, assets)}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
