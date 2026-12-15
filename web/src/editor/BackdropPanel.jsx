// Backdrops for the stage.

import { useState } from 'react'
import AssetPicker from './AssetPicker.jsx'
import UploadButton from './UploadButton.jsx'
import { backdropChoiceLabel } from './assets.js'
import { BACKDROPS } from './sprites.js'

export default function BackdropPanel({ backdrops, current, assets, onChange, onUpload }) {
  const [picking, setPicking] = useState(false)

  const addBackdrop = (id) => {
    if (backdrops.includes(id)) {
      onChange({ backdrop: id })
      return
    }
    onChange({ backdrops: [...backdrops, id], backdrop: id })
  }

  const removeBackdrop = (id) => {
    if (backdrops.length < 2) return
    const next = backdrops.filter((entry) => entry !== id)
    onChange({ backdrops: next, backdrop: current === id ? next[0] : current })
  }

  return (
    <div className="asset-panel">
      <div className="asset-panel__head">
        <div>
          <h3>Stage</h3>
          <p className="muted">
            {backdrops.length} backdrop{backdrops.length === 1 ? '' : 's'} — switch them with the looks blocks.
          </p>
        </div>
        <div className="asset-panel__buttons">
          <UploadButton
            kind="costume"
            label="Upload"
            assets={assets}
            onChange={(next) => onUpload(next)}
            onAdded={(id) => addBackdrop(id)}
          />
          <button type="button" className="btn btn--tiny btn--primary" onClick={() => setPicking((open) => !open)}>
            {picking ? 'Close library' : 'Choose a backdrop'}
          </button>
        </div>
      </div>

      {picking && (
        <div className="asset-panel__picker">
          <AssetPicker
            mode="backdrops"
            assets={assets}
            activeIds={backdrops}
            lead="Click a backdrop to add it to the stage."
            onPick={addBackdrop}
          />
        </div>
      )}

      <ul className="asset-list">
        {backdrops.map((id) => (
          <li key={id} className={id === current ? 'asset-row asset-row--on' : 'asset-row'}>
            <button type="button" className="asset-row__main" onClick={() => onChange({ backdrop: id })}>
              <span
                className="asset-row__art"
                style={{ backgroundImage: `url("${(BACKDROPS[id] && BACKDROPS[id].svg) || (assets.find((item) => item.id === id) || {}).dataUrl || ''}")` }}
              />
              <span className="asset-row__body">
                <strong>{backdropChoiceLabel(id, assets)}</strong>
                <span>{id === current ? 'on the stage' : 'use this backdrop'}</span>
              </span>
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--text"
              onClick={() => removeBackdrop(id)}
              disabled={backdrops.length < 2}
              aria-label={`Remove ${backdropChoiceLabel(id, assets)}`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
