import { useEffect } from 'react'

export default function LibraryModal({ title, onClose, children }) {
  useEffect(() => {
    const close = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [onClose])

  return (
    <div className="library-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="library-modal" role="dialog" aria-modal="true" aria-label={title}>
        <header className="library-modal__head"><div><span className="eyebrow">Elfcode asset library</span><h2>{title}</h2><p>Choose an item to add it to your project.</p></div><button type="button" className="btn btn--ghost" onClick={onClose}>Close</button></header>
        <div className="library-modal__body">{children}</div>
      </section>
    </div>
  )
}
