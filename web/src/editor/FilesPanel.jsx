import { useRef, useState } from 'react'

const MAX_BYTES = 1_600_000
const MAX_ASSETS = 12

const readFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error || new Error('Could not read that file'))
    reader.readAsDataURL(file)
  })

const makeId = () => `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export default function FilesPanel({ assets, onChange }) {
  const [error, setError] = useState('')
  const imageInput = useRef(null)
  const soundInput = useRef(null)

  const addFiles = async (fileList, kind) => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    setError('')
    const next = [...assets]
    for (const file of files) {
      if (next.length >= MAX_ASSETS) {
        setError(`You can keep ${MAX_ASSETS} files per project.`)
        break
      }
      if (file.size > MAX_BYTES) {
        setError(`“${file.name}” is over 1.5 MB — try a smaller file.`)
        continue
      }
      try {
        const dataUrl = await readFile(file)
        next.push({
          id: makeId(),
          kind,
          name: file.name.replace(/\.[^.]+$/, ''),
          mime: file.type,
          dataUrl,
        })
      } catch (cause) {
        setError(cause.message)
      }
    }
    onChange(next)
  }

  const remove = (id) => onChange(assets.filter((asset) => asset.id !== id))

  return (
    <div className="files">
      <p className="files__lead">
        Bring your own pictures and sounds. Images appear in <strong>switch costume to</strong>, audio in the
        sound blocks.
      </p>

      <div className="files__buttons">
        <button type="button" className="btn btn--ghost btn--full" onClick={() => imageInput.current?.click()}>
          ＋ Add an image
        </button>
        <button type="button" className="btn btn--ghost btn--full" onClick={() => soundInput.current?.click()}>
          ＋ Add a sound
        </button>
      </div>

      <input
        ref={imageInput}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/svg+xml,image/webp"
        multiple
        hidden
        onChange={(event) => {
          addFiles(event.target.files, 'costume')
          event.target.value = ''
        }}
      />
      <input
        ref={soundInput}
        type="file"
        accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4"
        multiple
        hidden
        onChange={(event) => {
          addFiles(event.target.files, 'sound')
          event.target.value = ''
        }}
      />

      {error && <div className="files__error">{error}</div>}

      {assets.length === 0 ? (
        <div className="files__empty">No files yet. The built-in dance frames and six boogie tracks are always available.</div>
      ) : (
        <ul className="file-list">
          {assets.map((asset) => (
            <li key={asset.id} className="file-row">
              <span className={`file-row__kind file-row__kind--${asset.kind}`}>
                {asset.kind === 'sound' ? '♪' : '▣'}
              </span>
              <div className="file-row__body">
                <strong>{asset.name}</strong>
                <span>{asset.kind === 'sound' ? 'sound' : 'image'}</span>
              </div>
              <button type="button" className="icon-btn" onClick={() => remove(asset.id)} aria-label={`Remove ${asset.name}`}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
