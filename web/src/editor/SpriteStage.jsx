import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CANVAS_W, CANVAS_H, FLOOR_Y } from './elfFrames.js'

const SPRITE_SCALE = 0.58
const CANVAS_CSS_W = CANVAS_W * SPRITE_SCALE
const CANVAS_CSS_H = CANVAS_H * SPRITE_SCALE
const FLOOR_OFFSET = (CANVAS_H - FLOOR_Y) * SPRITE_SCALE
const HEAD_ROOM = 220
// Scratch y=0 is the sprite's ground line; lift it a little so the elf stands
// on the stage floor instead of the very bottom edge.
const FLOOR_LIFT = 26

export default function SpriteStage({ runtime, className = '', onSpriteClick }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [snap, setSnap] = useState(() => runtime.snapshot())

  useEffect(() => runtime.subscribe(setSnap), [runtime])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    runtime.attachCanvas(canvas)
    return () => runtime.detachCanvas()
  }, [runtime])

  useLayoutEffect(() => {
    const element = wrapRef.current
    if (!element) return undefined
    const measure = () => {
      const width = element.clientWidth
      if (width) setScale(width / 480)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const { sprite, say, backdropSrc } = snap
  const anchorLeft = `calc(50% + ${sprite.x}px)`
  const groundBottom = sprite.y + FLOOR_LIFT
  const sizeFactor = sprite.size / 100

  const handlePointer = (event) => {
    const element = wrapRef.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    const x = (event.clientX - rect.left) / scale - 240
    const y = 180 - (event.clientY - rect.top) / scale
    runtime.setPointer(x, y)
  }

  return (
    <div
      ref={wrapRef}
      className={`stage ${className}`}
      data-backdrop={backdropSrc ? 'true' : 'false'}
      onMouseMove={handlePointer}
      onTouchMove={handlePointer}
    >
      <div className="stage-inner" style={{ transform: `scale(${scale})` }}>
        {backdropSrc && (
          <div className="stage-backdrop" style={{ backgroundImage: `url("${backdropSrc}")` }} />
        )}
        <div className="stage-glow stage-glow--pink" data-active={snap.running} />
        <div className="stage-glow stage-glow--cyan" data-active={snap.running} />
        <div className="stage-floor" />
        <div className="stage-beam stage-beam--one" data-active={snap.running} />
        <div className="stage-beam stage-beam--two" data-active={snap.running} />

        <div
          className="sprite-shadow"
          style={{ left: anchorLeft, bottom: `${groundBottom}px`, opacity: sprite.visible ? 1 : 0 }}
        />
        <div
          className="sprite"
          style={{
            left: anchorLeft,
            bottom: `${groundBottom}px`,
            transform: `translateX(-50%) rotate(${sprite.dir - 90}deg) scale(${sizeFactor})`,
            opacity: sprite.visible ? 1 : 0,
            cursor: 'pointer',
          }}
          onClick={() => {
            runtime.onSpriteClick()
            if (onSpriteClick) onSpriteClick()
          }}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            style={{
              width: CANVAS_CSS_W,
              height: CANVAS_CSS_H,
              left: -CANVAS_CSS_W / 2,
              bottom: -FLOOR_OFFSET,
            }}
          />
        </div>

        {say && (
          <div
            className={`bubble bubble--${say.kind}`}
            style={{ left: anchorLeft, bottom: `${groundBottom + HEAD_ROOM * sizeFactor}px` }}
          >
            {say.text}
          </div>
        )}

        {!snap.ready && <div className="stage-loading">Loading dance moves…</div>}
      </div>
    </div>
  )
}
