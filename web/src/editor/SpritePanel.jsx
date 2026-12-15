// The sprite list under the stage: pick which sprite you are editing.

import { useState } from 'react'
import AssetPicker from './AssetPicker.jsx'
import LibraryModal from './LibraryModal.jsx'
import { spriteArtStyle } from './assets.js'

export default function SpritePanel({
  sprites,
  selectedId,
  assets,
  live = {},
  onSelect,
  onAdd,
  onDuplicate,
  onDelete,
  onRename,
}) {
  const [picking, setPicking] = useState(false)
  const selected = sprites.find((sprite) => sprite.id === selectedId) || sprites[0] || null

  return (
    <section className="panel sprite-panel">
      <div className="panel__head">
        <h2>Sprites</h2>
        <div className="sprite-panel__actions">
          <button type="button" className="btn btn--tiny btn--primary" onClick={() => setPicking((open) => !open)}>
            {picking ? 'Close library' : 'Add sprite'}
          </button>
        </div>
      </div>

      {picking && (
        <LibraryModal title="Sprite library" onClose={() => setPicking(false)}>
          <AssetPicker
            mode="sprites"
            assets={assets}
            activeIds={sprites.map((sprite) => sprite.costume)}
            lead="Pick a look for the new sprite."
            onPick={(costume) => {
              onAdd(costume)
              setPicking(false)
            }}
          />
        </LibraryModal>
      )}

      {selected && (
        <div className="sprite-panel__name">
          <label htmlFor="sprite-name">Name</label>
          <input
            id="sprite-name"
            value={selected.name}
            maxLength={24}
            onChange={(event) => onRename(selected.id, event.target.value)}
          />
        </div>
      )}

      <ul className="sprite-list">
        {sprites.map((sprite) => {
          const position = live[sprite.id]
          return (
            <li key={sprite.id}>
              <button
                type="button"
                className={sprite.id === selectedId ? 'sprite-card sprite-card--on' : 'sprite-card'}
                onClick={() => onSelect(sprite.id)}
                title={`${sprite.name} — x ${Math.round(position ? position.x : sprite.x)}, y ${Math.round(
                  position ? position.y : sprite.y,
                )}`}
              >
                <span className="sprite-card__art" style={spriteArtStyle(sprite.costume, assets)} />
                <span className="sprite-card__meta">
                  <strong>{sprite.name}</strong>
                  <span>
                    x {Math.round(position ? position.x : sprite.x)} · y {Math.round(position ? position.y : sprite.y)}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {selected && (
        <div className="sprite-panel__tools">
          <button type="button" className="btn btn--tiny btn--ghost" onClick={() => onDuplicate(selected.id)}>
            Duplicate
          </button>
          <button
            type="button"
            className="btn btn--tiny btn--ghost"
            onClick={() => onDelete(selected.id)}
            disabled={sprites.length < 2}
          >
            Delete
          </button>
        </div>
      )}
    </section>
  )
}
