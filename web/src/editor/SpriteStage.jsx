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

function SpriteArt({ runtime, sprite, selected, onSelect }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    runtime.attachCanvas(sprite.id, canvas)
    return () => runtime.detachCanvas(sprite.id)
  }, [runtime, sprite.id])

  const anchorLeft = `calc(50% + ${sprite.x}px)`
  const groundBottom = sprite.y + FLOOR_LIFT
  const sizeFactor = sprite.size / 100

  return (
    <>
      <div
        className="sprite-shadow"
        style={{ left: anchorLeft, bottom: `${groundBottom}px`, opacity: sprite.visible ? 1 : 0 }}
      />
      <div
        className="sprite"
        data-selected={selected}
        data-sprite-id={sprite.id}
        style={{
          left: anchorLeft,
          bottom: `${groundBottom}px`,
          transform: `translateX(-50%) rotate(${sprite.dir - 90}deg) scale(${sizeFactor})`,
          opacity: sprite.visible ? 1 : 0,
        }}
        onClick={(event) => {
          event.stopPropagation()
          runtime.onSpriteClick(sprite.id)
          onSelect(sprite.id)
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
      {sprite.bubble && (
        <div
          className={`bubble bubble--${sprite.bubble.kind}`}
          style={{ left: anchorLeft, bottom: `${groundBottom + HEAD_ROOM * sizeFactor}px` }}
        >
          {sprite.bubble.text}
        </div>
      )}
    </>
  )
}

export default function SpriteStage({ runtime, className = '', selectedId, onSelect, onPositionChange, playMode = false, overlay = null }) {
  const wrapRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [stageOffset, setStageOffset] = useState({ x: 0, y: 0 })
  const [snap, setSnap] = useState(() => runtime.snapshot())
  const draggingRef = useRef(null)

  useEffect(() => runtime.subscribe(setSnap), [runtime])

  useLayoutEffect(() => {
    const element = wrapRef.current
    if (!element) return undefined
    const measure = () => {
      const width = element.clientWidth
      const height = element.clientHeight
      if (width && height) {
        const nextScale = Math.min(width / 480, height / 360)
        setScale(nextScale)
        setStageOffset({
          x: Math.max(0, (width - 480 * nextScale) / 2),
          y: Math.max(0, (height - 360 * nextScale) / 2),
        })
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const { backdropSrc, sprites } = snap

  const stagePoint = (event) => {
    const element = wrapRef.current
    if (!element) return { x: 0, y: 0 }
    const rect = element.getBoundingClientRect()
    return {
      x: Math.max(-240, Math.min(240, (event.clientX - rect.left - stageOffset.x) / scale - 240)),
      y: Math.max(-180, Math.min(180, 180 - (event.clientY - rect.top - stageOffset.y) / scale)),
    }
  }

  const handlePointerDown = (event) => {
    if (playMode) return
    const spriteElement = event.target.closest('[data-sprite-id]')
    if (!spriteElement || event.button !== 0) return
    const spriteId = spriteElement.dataset.spriteId
    const point = stagePoint(event)
    const sprite = snap.sprites.find((entry) => entry.id === spriteId)
    if (!sprite) return
    draggingRef.current = {
      id: spriteId,
      offsetX: sprite.x - point.x,
      offsetY: sprite.y - point.y,
      moved: false,
      last: { x: sprite.x, y: sprite.y },
    }
    if (wrapRef.current?.setPointerCapture) wrapRef.current.setPointerCapture(event.pointerId)
    onSelect?.(spriteId)
  }

  const handlePointerMove = (event) => {
    const point = stagePoint(event)
    runtime.setPointer(point.x, point.y)
    const drag = draggingRef.current
    if (drag) {
      drag.moved = true
      drag.last = { x: point.x + drag.offsetX, y: point.y + drag.offsetY }
      runtime.setSpritePosition(drag.id, drag.last.x, drag.last.y)
    }
  }

  const handlePointerUp = () => {
    const drag = draggingRef.current
    if (!drag) return
    draggingRef.current = null
    if (drag.moved && onPositionChange) onPositionChange(drag.id, drag.last)
  }

  return (
    <div
      ref={wrapRef}
      className={`stage ${className}`}
      data-backdrop={backdropSrc ? 'true' : 'false'}
      data-play-mode={playMode ? 'true' : 'false'}
      style={{ touchAction: 'none', cursor: !playMode && draggingRef.current ? 'grabbing' : 'default' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div className="stage-inner" style={{ left: stageOffset.x, top: stageOffset.y, transform: `scale(${scale})` }}>
        {backdropSrc && (
          <div className="stage-backdrop" style={{ backgroundImage: `url("${backdropSrc}")` }} />
        )}
        <div className="stage-glow stage-glow--pink" data-active={snap.running} />
        <div className="stage-glow stage-glow--cyan" data-active={snap.running} />
        <div className="stage-floor" />
        <div className="stage-beam stage-beam--one" data-active={snap.running} />
        <div className="stage-beam stage-beam--two" data-active={snap.running} />

        {sprites.map((sprite) => (
          <SpriteArt
            key={sprite.id}
            runtime={runtime}
            sprite={sprite}
            selected={sprite.id === selectedId}
            onSelect={onSelect || (() => {})}
          />
        ))}

        {!snap.ready && <div className="stage-loading">Loading dance moves…</div>}
        {overlay}
      </div>
    </div>
  )
}
