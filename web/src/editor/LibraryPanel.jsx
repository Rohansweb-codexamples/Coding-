// Pickers for the built-in sprite, backdrop and sound libraries.

import { BACKDROPS, BACKDROP_GROUPS, SPRITES, SPRITE_GROUPS } from './sprites.js'
import { SOUNDS, SOUND_GROUPS, isSynthSound, startSynth } from './sounds.js'
import { TRACKS, uploadsOf } from './assets.js'

const elfSheet = '/frames/green/idle_0.png'

function spriteTileStyle(id) {
  const sprite = SPRITES[id]
  if (sprite && sprite.svg) return { backgroundImage: `url("${sprite.svg}")` }
  return {
    backgroundImage: `url("${elfSheet}")`,
    backgroundSize: '2400% auto',
    backgroundPosition: 'left top',
  }
}

function playPreview(id) {
  if (isSynthSound(id)) {
    startSynth(id)
    return
  }
  const track = TRACKS[id]
  if (track) {
    const audio = new Audio(track.src)
    audio.volume = 0.7
    audio.play().catch(() => {})
  }
}

export default function LibraryPanel({ mode, assets = [], stage, onStage }) {
  if (mode === 'sprites') {
    return (
      <div className="library">
        <p className="library__lead">
          Pick the look of your sprite. Every one can move, talk, change size and react to clicks.
        </p>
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
                    className={stage.costume === id ? 'sprite-tile sprite-tile--on' : 'sprite-tile'}
                    onClick={() => onStage({ costume: id })}
                    title={sprite.label}
                  >
                    <span className="sprite-tile__art" style={spriteTileStyle(id)} />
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
                  className={stage.costume === asset.id ? 'sprite-tile sprite-tile--on' : 'sprite-tile'}
                  onClick={() => onStage({ costume: asset.id })}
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
        <p className="library__lead">
          Backdrops fill the stage behind your sprite. Switch them with blocks while the program runs.
        </p>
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
                    className={stage.backdrop === id ? 'backdrop-tile backdrop-tile--on' : 'backdrop-tile'}
                    onClick={() => onStage({ backdrop: id })}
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
                  className={stage.backdrop === asset.id ? 'backdrop-tile backdrop-tile--on' : 'backdrop-tile'}
                  onClick={() => onStage({ backdrop: asset.id })}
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
      <p className="library__lead">
        Tap any sound to hear it. Effects and animals are generated in the browser; the tracks are the
        Code Boogie music.
      </p>

      <section className="library__group">
        <h4>Music tracks</h4>
        <ul className="sound-list">
          {Object.entries(TRACKS).map(([id, track]) => (
            <li key={id}>
              <button type="button" className="sound-row" onClick={() => playPreview(id)}>
                <span className="sound-row__play" aria-hidden="true" />
                <span className="sound-row__name">{track.label}</span>
                <span className="sound-row__meta">{track.bpm} bpm</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {SOUND_GROUPS.map((group) => (
        <section key={group} className="library__group">
          <h4>{group}</h4>
          <ul className="sound-list">
            {Object.entries(SOUNDS)
              .filter(([, sound]) => sound.group === group)
              .map(([id, sound]) => (
                <li key={id}>
                  <button type="button" className="sound-row" onClick={() => playPreview(id)}>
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
                  className="sound-row"
                  onClick={() => {
                    const audio = new Audio(asset.dataUrl)
                    audio.play().catch(() => {})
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
