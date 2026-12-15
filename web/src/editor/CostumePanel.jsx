// Costumes for the selected sprite.

import { useState } from 'react'
import AssetPicker from './AssetPicker.jsx'
import LibraryModal from './LibraryModal.jsx'
import UploadButton from './UploadButton.jsx'
import { costumeLabel, spriteArtStyle } from './assets.js'

export default function CostumePanel({ sprite, assets, onChange, onUpload }) {
  const [picking, setPicking] = useState(false)
  const costumes = sprite.costumes || []

  const addCostume = (id) => {
    if (costumes.includes(id)) {
      onChange({ costume: id })
      return
    }
    onChange({ costumes: [...costumes, id], costume: id })
  }

  const removeCostume = (id) => {
    if (costumes.length < 2) return
    const next = costumes.filter((entry) => entry !== id)
    onChange({ costumes: next, costume: sprite.costume === id ? next[0] : sprite.costume })
  }

  return (
    <div className="asset-panel">
      <div className="asset-panel__head">
        <div>
          <h3>{sprite.name}</h3>
          <p className="muted">
            {costumes.length} costume{costumes.length === 1 ? '' : 's'} — the first one is the sprite’s resting look.
          </p>
        </div>
        <div className="asset-panel__buttons">
          <UploadButton
            kind="costume"
            label="Upload"
            assets={assets}
            onChange={(next) => onUpload(next)}
            onAdded={(id) => addCostume(id)}
          />
          <button type="button" className="btn btn--tiny btn--primary" onClick={() => setPicking((open) => !open)}>
            {picking ? 'Close library' : 'Choose a costume'}
          </button>
        </div>
      </div>

      {picking && (
        <LibraryModal title="Costume library" onClose={() => setPicking(false)}>
          <AssetPicker
            mode="costumes"
            assets={assets}
            activeIds={costumes}
            lead="Click a look to add it to this sprite."
            onPick={addCostume}
          />
        </LibraryModal>
      )}

      <ul className="asset-list">
        {costumes.map((id) => (
          <li key={id} className={id === sprite.costume ? 'asset-row asset-row--on' : 'asset-row'}>
            <button type="button" className="asset-row__main" onClick={() => onChange({ costume: id })}>
              <span className="asset-row__art" style={spriteArtStyle(id, assets)} />
              <span className="asset-row__body">
                <strong>{costumeLabel(id, assets)}</strong>
                <span>{id === sprite.costume ? 'in use' : 'use this costume'}</span>
              </span>
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--text"
              onClick={() => removeCostume(id)}
              disabled={costumes.length < 2}
              aria-label={`Remove ${costumeLabel(id, assets)}`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
