// Reads a local file into a project asset (data URL) — no server round trip.

import { useRef, useState } from 'react'

const MAX_BYTES = 1_600_000
const MAX_ASSETS = 24

const readFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error || new Error('Could not read that file'))
    reader.readAsDataURL(file)
  })

const makeId = () => `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export default function UploadButton({ kind, label, assets, onChange, onAdded }) {
  const inputRef = useRef(null)
  const [error, setError] = useState('')

  const add = async (fileList) => {
    const files = Array.from(fileList || [])
    if (!files.length) return
    setError('')
    const next = [...assets]
    let lastId = ''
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
        lastId = makeId()
        next.push({
          id: lastId,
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
    if (lastId && onAdded) onAdded(lastId)
  }

  return (
    <>
      <button type="button" className="btn btn--ghost btn--tiny" onClick={() => inputRef.current?.click()}>
        {label}
      </button>
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={kind === 'sound' ? 'audio/mpeg,audio/wav,audio/ogg,audio/mp4' : 'image/png,image/jpeg,image/gif,image/svg+xml,image/webp'}
        multiple
        onChange={(event) => {
          add(event.target.files)
          event.target.value = ''
        }}
      />
      {error && <p className="files__error">{error}</p>}
    </>
  )
}
