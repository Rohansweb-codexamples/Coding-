// The sprite runtime that generated block code talks to.
//
// Every program runs as `async (rt) => { ... }` so primitives can await real
// time. Each green-flag press bumps `epoch`; the facade handed to a program
// throws StopSignal as soon as its epoch goes stale, which is how "stop all"
// unwinds any script still running.
//
// A project can hold several sprites. Each one keeps its own position, look and
// animation, and the facade a script receives is bound to the sprite that owns
// it, so two sprites can run at the same time without stepping on each other.

import { MOVES, DANCE_MOVES, FRAME_SOURCES, CANVAS_W, CANVAS_H, FLOOR_Y, frameFor } from './elfFrames.js'
import { TRACKS, ELF_COSTUME, costumeChoices } from './assets.js'
import { spriteImage, backdropImage, DEFAULT_SPRITE, DEFAULT_BACKDROP } from './sprites.js'
import { isSynthSound, playSynth, startSynth, synthDuration, audioContext, SOUNDS } from './sounds.js'

export class StopSignal extends Error {
  constructor() {
    super('stopped')
    this.name = 'StopSignal'
  }
}

const STOP = new StopSignal()

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const KEY_ALIASES = {
  space: ' ',
  'up arrow': 'ArrowUp',
  'down arrow': 'ArrowDown',
  'left arrow': 'ArrowLeft',
  'right arrow': 'ArrowRight',
  enter: 'Enter',
}

const frameImages = {}
let framesPromise = null

export function loadFrames() {
  if (framesPromise) return framesPromise
  framesPromise = Promise.all(
    FRAME_SOURCES.map(
      (src) =>
        new Promise((resolve) => {
          const image = new Image()
          const key = src.slice(src.lastIndexOf('/') + 1).replace('.png', '')
          image.onload = () => {
            frameImages[key] = image
            resolve()
          }
          image.onerror = () => resolve()
          image.src = src
        }),
    ),
  )
  return framesPromise
}

const idleAnim = (bpm = 120) => ({
  move: 'idle',
  bpm,
  startedAt: performance.now(),
  paused: false,
  loop: true,
})

// Every entry is a method a block can call. The facade passes the owning sprite
// as the first argument, so these methods never touch "the current sprite".
const API = [
  'wait',
  'tick',
  'move',
  'turn',
  'point',
  'goto',
  'glide',
  'changeX',
  'setX',
  'changeY',
  'setY',
  'bounce',
  'say',
  'think',
  'clearSay',
  'show',
  'hide',
  'setSize',
  'changeSize',
  'switchCostume',
  'switchBackdrop',
  'switchBackdropAndWait',
  'nextCostume',
  'pose',
  'dance',
  'freestyle',
  'stopDancing',
  'waitBeat',
  'playSound',
  'loopSound',
  'stopSounds',
  'setVolume',
  'changeVolume',
  'keyPressed',
  'touchingEdge',
  'touchingSprite',
  'distanceTo',
  'mouseDown',
  'mouseX',
  'mouseY',
  'timer',
  'resetTimer',
  'current',
  'loudness',
  'setVar',
  'changeVar',
  'getVar',
  'stopAll',
]

export class Runtime {
  constructor({ onError } = {}) {
    this.onError = onError
    this.listeners = new Set()

    this.epoch = 0
    this.running = false
    this.handlers = { key: {}, click: {} }

    this.assets = []
    this.sprites = new Map()
    this.backdrop = DEFAULT_BACKDROP
    this.vars = {}
    this.pointer = { x: 0, y: 0 }
    this.keys = new Set()
    this.mouseIsDown = false
    this.startedAt = performance.now()
    this.volume = 100
    this.micAnalyser = null
    this.micStream = null
    this.micData = null
    this.synthLoop = null

    this.music = null
    this.audioCache = new Map()
    this.customImages = new Map()

    this.canvases = new Map()
    this.contexts = new Map()
    this.raf = 0
    this.ready = false

    this.onKeyDown = (event) => {
      const target = event.target
      if (target && /^(input|textarea|select)$/i.test(target.tagName)) return
      if (target && target.isContentEditable) return
      this.keys.add(event.key)
      const handler = this.handlers.key[event.key]
      if (handler) handler()
    }
    this.onKeyUp = (event) => this.keys.delete(event.key)
    this.onBlur = () => {
      this.keys.clear()
      this.mouseIsDown = false
    }
    this.onPointerDown = () => {
      this.mouseIsDown = true
    }
    this.onPointerUp = () => {
      this.mouseIsDown = false
    }

    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
    window.addEventListener('blur', this.onBlur)
    window.addEventListener('pointerdown', this.onPointerDown)
    window.addEventListener('pointerup', this.onPointerUp)

    loadFrames().then(() => {
      this.ready = true
      this.emit()
    })
  }

  dispose() {
    this.epoch += 1
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
    window.removeEventListener('blur', this.onBlur)
    window.removeEventListener('pointerdown', this.onPointerDown)
    window.removeEventListener('pointerup', this.onPointerUp)
    cancelAnimationFrame(this.raf)
    this.stopSounds()
    this.disableMic()
    this.listeners.clear()
  }

  // ------------------------------------------------------------- project

  setAssets(assets) {
    this.assets = Array.isArray(assets) ? assets : []
    this.customImages.clear()
    this.emit()
  }

  makeSpriteState(sprite) {
    const costumes = Array.isArray(sprite.costumes) && sprite.costumes.length ? sprite.costumes : [sprite.costume || DEFAULT_SPRITE]
    const costume = costumes.includes(sprite.costume) ? sprite.costume : costumes[0]
    return {
      id: sprite.id,
      name: sprite.name,
      x: Number(sprite.x) || 0,
      y: Number(sprite.y) || 0,
      homeX: Number(sprite.x) || 0,
      homeY: Number(sprite.y) || 0,
      dir: Number(sprite.dir) || 90,
      homeDir: Number(sprite.dir) || 90,
      size: Number(sprite.size) || 100,
      homeSize: Number(sprite.size) || 100,
      visible: sprite.visible !== false,
      homeVisible: sprite.visible !== false,
      costume,
      baseCostume: costume,
      costumes,
      anim: idleAnim(),
      bubble: null,
    }
  }

  // Called whenever the editor's sprite list changes. Live positions survive,
  // and a costume picked in the editor becomes the sprite's resting look.
  syncSprites(list, backdrop) {
    const next = new Map()
    for (const sprite of list || []) {
      const existing = this.sprites.get(sprite.id)
      if (existing) {
        existing.name = sprite.name
        existing.homeX = Number(sprite.x) || 0
        existing.homeY = Number(sprite.y) || 0
        existing.homeDir = Number(sprite.dir) || 90
        existing.homeSize = Number(sprite.size) || 100
        existing.homeVisible = sprite.visible !== false
        if (!this.running) {
          existing.x = existing.homeX
          existing.y = existing.homeY
          existing.dir = existing.homeDir
          existing.size = existing.homeSize
          existing.visible = existing.homeVisible
        }
        const costumes = Array.isArray(sprite.costumes) && sprite.costumes.length ? sprite.costumes : existing.costumes
        existing.costumes = costumes
        if (sprite.costume && sprite.costume !== existing.baseCostume) {
          existing.baseCostume = sprite.costume
          if (!this.running) {
            existing.costume = sprite.costume
            existing.anim = idleAnim()
          }
        }
        if (!costumes.includes(existing.costume)) existing.costume = costumes[0]
        next.set(sprite.id, existing)
      } else {
        next.set(sprite.id, this.makeSpriteState(sprite))
      }
    }
    this.sprites = next
    if (backdrop) this.backdrop = backdrop
    this.emit()
  }

  spriteByName(name) {
    for (const sprite of this.sprites.values()) {
      if (sprite.name === name) return sprite
    }
    return null
  }

  // ---------------------------------------------------------------- state

  snapshot() {
    return {
      sprites: [...this.sprites.values()].map((sprite) => ({
        id: sprite.id,
        name: sprite.name,
        x: sprite.x,
        y: sprite.y,
        dir: sprite.dir,
        size: sprite.size,
        visible: sprite.visible,
        costume: sprite.costume,
        bubble: sprite.bubble,
      })),
      ready: this.ready,
      running: this.running,
      music: this.music ? this.music.dataset.name || '' : this.synthLoop ? SOUNDS[this.synthLoop.id].label : '',
      backdrop: this.backdrop,
      backdropSrc: this.backdropUrl(),
      vars: { ...this.vars },
      mic: Boolean(this.micAnalyser),
      volume: this.volume,
    }
  }

  subscribe(listener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  emit() {
    const snap = this.snapshot()
    for (const listener of this.listeners) listener(snap)
  }

  guard(epoch) {
    if (epoch !== undefined && this.epoch !== epoch) throw STOP
  }

  // Internal loops (glides, dances, freestyle) live outside the facade, so they
  // capture the epoch themselves and unwind as soon as a run is superseded.
  checkAlive(epoch) {
    this.guard(epoch)
  }

  facade(epoch, sprite) {
    const rt = {}
    for (const name of API) {
      // Bind to the prototype method so an instance field can never shadow it.
      const method = Runtime.prototype[name]
      rt[name] = (...args) => {
        this.guard(epoch)
        return method.apply(this, [sprite, ...args])
      }
    }
    return rt
  }

  // ------------------------------------------------------------- animation

  attachCanvas(spriteId, canvas) {
    this.canvases.set(spriteId, canvas)
    this.contexts.set(spriteId, canvas.getContext('2d'))
    if (!this.raf) {
      const loop = () => {
        this.draw()
        this.raf = requestAnimationFrame(loop)
      }
      this.raf = requestAnimationFrame(loop)
    }
  }

  detachCanvas(spriteId) {
    this.canvases.delete(spriteId)
    this.contexts.delete(spriteId)
    if (!this.canvases.size) {
      cancelAnimationFrame(this.raf)
      this.raf = 0
    }
  }

  currentBpm() {
    const music = this.music
    if (music && !music.paused) return Number(music.dataset.bpm) || 120
    return 120
  }

  startAnim(sprite, move, { bpm, paused = false, loop = false } = {}) {
    sprite.anim = {
      move: MOVES[move] ? move : 'idle',
      bpm: bpm || this.currentBpm(),
      startedAt: performance.now(),
      paused,
      loop,
    }
  }

  frameIndex(sprite) {
    const anim = sprite.anim
    const total = (MOVES[anim.move] || MOVES.idle).frames
    if (anim.paused) return 0
    const frameDuration = (1000 / 24) * (120 / anim.bpm)
    const elapsed = performance.now() - anim.startedAt
    const index = Math.floor(elapsed / frameDuration)
    return anim.loop ? index % total : Math.min(index, total - 1)
  }

  draw() {
    for (const [id, canvas] of this.canvases) {
      const sprite = this.sprites.get(id)
      const ctx = this.contexts.get(id)
      if (!sprite || !ctx) continue
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H)

      const custom = this.customImageFor(sprite.costume)
      if (custom) {
        if (!custom.width || !custom.height) continue
        const maxHeight = 300
        const scale = Math.min(maxHeight / custom.height, 380 / custom.width)
        const width = custom.width * scale
        const height = custom.height * scale
        ctx.drawImage(custom, CANVAS_W / 2 - width / 2, FLOOR_Y - height, width, height)
        continue
      }

      const frame = frameFor(sprite.anim.move, this.frameIndex(sprite))
      const image = frameImages[frame.sprite]
      if (!image) continue
      ctx.drawImage(image, frame.sx, frame.sy, frame.w, frame.h, frame.dx, frame.dy, frame.w, frame.h)
    }
  }

  customImageFor(costumeId) {
    if (!costumeId || costumeId === ELF_COSTUME) return null
    if (this.customImages.has(costumeId)) return this.customImages.get(costumeId)
    const builtIn = spriteImage(costumeId)
    const asset = builtIn ? null : this.assets.find((item) => item.kind === 'costume' && item.id === costumeId)
    if (!builtIn && !asset) return null
    const image = new Image()
    image.src = builtIn || asset.dataUrl
    this.customImages.set(costumeId, image)
    return image
  }

  // Built-in backdrops are inline SVG; uploads resolve to their stored data URL.
  backdropUrl() {
    const builtIn = backdropImage(this.backdrop)
    if (builtIn) return builtIn
    const asset = this.assets.find((item) => item.id === this.backdrop)
    return asset ? asset.dataUrl : null
  }

  // ------------------------------------------------------------- execution

  makePrograms(entries) {
    const epoch = ++this.epoch
    this.handlers = { key: {}, click: {} }
    const wrapped = []
    for (const entry of entries || []) {
      const sprite = this.sprites.get(entry.spriteId)
      if (!sprite) continue
      const rt = this.facade(epoch, sprite)
      for (const program of entry.programs || []) {
        const run = () => this.exec(program.body, rt)
        wrapped.push({ spriteId: sprite.id, type: program.type, key: program.key, run })
        if (program.type === 'event_whenkeypressed') {
          const key = KEY_ALIASES[program.key] || program.key
          this.handlers.key[key] = run
        } else if (program.type === 'event_whenthisspriteclicked') {
          if (!this.handlers.click[sprite.id]) this.handlers.click[sprite.id] = []
          this.handlers.click[sprite.id].push(run)
        }
      }
    }
    return wrapped
  }

  async run(entries) {
    this.stopSounds()
    this.resetSprites()
    this.startedAt = performance.now()
    const wrapped = this.makePrograms(entries)
    this.running = true
    this.emit()
    const starters = wrapped.filter((program) => program.type === 'event_whenflagclicked')
    await Promise.all(starters.map((program) => program.run()))
    if (this.running) {
      this.running = false
      this.emit()
    }
  }

  async exec(body, rt) {
    try {
      await body(rt)
    } catch (error) {
      if (error === STOP || error instanceof StopSignal) return
      console.error('[elfcode] script error', error)
      if (this.onError) this.onError(error)
    }
  }

  stop() {
    this.epoch += 1
    this.running = false
    this.stopSounds()
    this.resetSprites()
    this.emit()
  }

  resetSprites() {
    for (const sprite of this.sprites.values()) {
      sprite.x = sprite.homeX ?? 0
      sprite.y = sprite.homeY ?? 0
      sprite.dir = sprite.homeDir ?? 90
      sprite.size = sprite.homeSize ?? 100
      sprite.visible = sprite.homeVisible ?? true
      sprite.costume = sprite.baseCostume
      sprite.bubble = null
      sprite.anim = idleAnim()
    }
    this.emit()
  }

  onSpriteClick(spriteId) {
    const handlers = this.handlers.click[spriteId] || []
    for (const handler of handlers) handler()
  }

  setPointer(x, y) {
    this.pointer = { x, y }
  }

  setSpritePosition(spriteId, x, y) {
    const sprite = this.sprites.get(spriteId)
    if (!sprite) return
    sprite.x = clamp(Number(x) || 0, -240, 240)
    sprite.y = clamp(Number(y) || 0, -180, 180)
    this.emit()
  }

  // ------------------------------------------------------------- primitives

  sleep(seconds) {
    const ms = Math.max(0, Number(seconds) || 0) * 1000
    if (ms < 1) return Promise.resolve()
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  yieldTick() {
    return new Promise((resolve) => setTimeout(resolve, 0))
  }

  nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(() => resolve()))
  }

  wait(_sprite, seconds) {
    return this.sleep(seconds)
  }

  tick() {
    return this.yieldTick()
  }

  async animateTo(sprite, targetX, targetY, seconds) {
    const epoch = this.epoch
    const startX = sprite.x
    const startY = sprite.y
    const duration = Math.max(0.08, seconds) * 1000
    const startedAt = performance.now()
    for (;;) {
      this.checkAlive(epoch)
      const progress = Math.min(1, (performance.now() - startedAt) / duration)
      sprite.x = startX + (targetX - startX) * progress
      sprite.y = startY + (targetY - startY) * progress
      this.emit()
      if (progress >= 1) break
      await this.nextFrame()
    }
    sprite.x = clamp(sprite.x, -240, 240)
    sprite.y = clamp(sprite.y, -180, 180)
    this.emit()
  }

  async move(sprite, steps) {
    const radians = (sprite.dir * Math.PI) / 180
    const distance = Number(steps) || 0
    const targetX = sprite.x + Math.cos(radians) * distance
    const targetY = sprite.y + Math.sin(radians) * distance
    await this.animateTo(sprite, targetX, targetY, Math.min(0.5, Math.max(0.15, Math.abs(distance) / 150)))
  }

  async turn(sprite, degrees) {
    sprite.dir = (((sprite.dir + Number(degrees)) % 360) + 360) % 360
    this.emit()
    await this.nextFrame()
  }

  async point(sprite, degrees) {
    sprite.dir = (((Number(degrees) || 0) % 360) + 360) % 360
    this.emit()
    await this.nextFrame()
  }

  async goto(sprite, x, y) {
    sprite.x = clamp(Number(x) || 0, -240, 240)
    sprite.y = clamp(Number(y) || 0, -180, 180)
    this.emit()
    await this.nextFrame()
  }

  async glide(sprite, seconds, x, y) {
    await this.animateTo(sprite, clamp(Number(x) || 0, -240, 240), clamp(Number(y) || 0, -180, 180), Number(seconds) || 0)
  }

  changeX(sprite, delta) {
    sprite.x = clamp(sprite.x + (Number(delta) || 0), -240, 240)
    this.emit()
  }

  setX(sprite, value) {
    sprite.x = clamp(Number(value) || 0, -240, 240)
    this.emit()
  }

  changeY(sprite, delta) {
    sprite.y = clamp(sprite.y + (Number(delta) || 0), -180, 180)
    this.emit()
  }

  setY(sprite, value) {
    sprite.y = clamp(Number(value) || 0, -180, 180)
    this.emit()
  }

  async bounce(sprite) {
    if (Math.abs(sprite.x) >= 235) sprite.dir = 180 - sprite.dir
    if (Math.abs(sprite.y) >= 170) sprite.dir = -sprite.dir
    sprite.dir = ((sprite.dir % 360) + 360) % 360
    sprite.x = clamp(sprite.x, -240, 240)
    sprite.y = clamp(sprite.y, -180, 180)
    this.emit()
    await this.nextFrame()
  }

  async say(sprite, message, seconds) {
    sprite.bubble = { text: String(message ?? ''), kind: 'say' }
    this.emit()
    if (seconds !== undefined && seconds !== null && seconds !== '') {
      await this.sleep(seconds)
      sprite.bubble = null
      this.emit()
    }
  }

  async think(sprite, message, seconds) {
    sprite.bubble = { text: String(message ?? ''), kind: 'think' }
    this.emit()
    if (seconds !== undefined && seconds !== null && seconds !== '') {
      await this.sleep(seconds)
      sprite.bubble = null
      this.emit()
    }
  }

  clearSay(sprite) {
    sprite.bubble = null
    this.emit()
  }

  show(sprite) {
    sprite.visible = true
    this.emit()
  }

  hide(sprite) {
    sprite.visible = false
    this.emit()
  }

  setSize(sprite, value) {
    sprite.size = clamp(Number(value) || 100, 20, 220)
    this.emit()
  }

  changeSize(sprite, delta) {
    sprite.size = clamp(sprite.size + (Number(delta) || 0), 20, 220)
    this.emit()
  }

  switchCostume(sprite, name) {
    if (!name || name === ELF_COSTUME) {
      sprite.costume = ELF_COSTUME
      this.startAnim(sprite, 'idle', { loop: true })
    } else {
      sprite.costume = name
    }
    this.emit()
  }

  switchBackdrop(_sprite, id) {
    this.backdrop = id || DEFAULT_BACKDROP
    this.emit()
  }

  async switchBackdropAndWait(sprite, id) {
    this.switchBackdrop(sprite, id)
    await this.sleep(0.35)
  }

  nextCostume(sprite) {
    const choices = sprite.costumes.length ? sprite.costumes : costumeChoices(this.assets).map((entry) => entry[1])
    const index = choices.indexOf(sprite.costume)
    this.switchCostume(sprite, choices[(index + 1) % choices.length])
  }

  pose(sprite, move) {
    sprite.costume = ELF_COSTUME
    this.startAnim(sprite, move, { paused: true })
    this.emit()
  }

  async quantize() {
    const music = this.music
    if (!music || music.paused) return
    const beat = 60 / this.currentBpm()
    const toNext = beat - (music.currentTime % beat)
    if (toNext < 0.16) await this.sleep(toNext + 0.005)
  }

  async dance(sprite, move) {
    const epoch = this.epoch
    const name = MOVES[move] ? move : 'idle'
    const bpm = this.currentBpm()
    await this.quantize()
    this.checkAlive(epoch)
    const duration = ((MOVES[name].frames * 1000) / 24) * (120 / bpm)
    sprite.costume = ELF_COSTUME
    this.startAnim(sprite, name, { bpm, loop: false })
    this.emit()
    await this.sleep(duration / 1000)
    this.checkAlive(epoch)
    this.startAnim(sprite, 'idle', { bpm, loop: true })
  }

  async freestyle(sprite) {
    const epoch = this.epoch
    while (true) {
      this.checkAlive(epoch)
      const move = DANCE_MOVES[Math.floor(Math.random() * DANCE_MOVES.length)]
      await this.dance(sprite, move)
      await this.yieldTick()
    }
  }

  stopDancing(sprite) {
    this.startAnim(sprite, 'idle', { loop: true })
    this.emit()
  }

  async waitBeat() {
    const music = this.music
    const beat = 60 / this.currentBpm()
    const toNext = music && !music.paused ? beat - (music.currentTime % beat) : beat
    await this.sleep(toNext)
  }

  // ------------------------------------------------------------------ audio

  audioFor(name) {
    const asset = this.assets.find((item) => item.kind === 'sound' && item.id === name)
    if (asset) {
      const key = `asset:${name}`
      if (!this.audioCache.has(key)) {
        const audio = new Audio(asset.dataUrl)
        audio.preload = 'auto'
        audio.dataset.bpm = '120'
        audio.dataset.name = asset.name
        this.audioCache.set(key, audio)
      }
      return this.audioCache.get(key)
    }
    const track = TRACKS[name]
    if (!track) return null
    if (!this.audioCache.has(name)) {
      const audio = new Audio(track.src)
      audio.preload = 'auto'
      audio.dataset.bpm = String(track.bpm)
      audio.dataset.name = track.label
      this.audioCache.set(name, audio)
    }
    return this.audioCache.get(name)
  }

  async playSound(_sprite, name) {
    if (isSynthSound(name)) {
      await playSynth(name)
      return
    }
    const audio = this.audioFor(name)
    if (!audio) return
    audio.volume = this.volume / 100
    if (TRACKS[name]) {
      // Music tracks take over the stage; effects play on top of them.
      this.stopSounds()
      audio.loop = false
      audio.currentTime = 0
      this.music = audio
      this.emit()
      audio.play().catch(() => {})
      while (this.music === audio && !audio.paused && !audio.ended) {
        await this.sleep(0.05)
      }
      return
    }
    audio.loop = false
    audio.currentTime = 0
    audio.play().catch(() => {})
    while (!audio.paused && !audio.ended) {
      await this.sleep(0.05)
    }
  }

  loopSound(_sprite, name) {
    this.stopSounds()
    if (isSynthSound(name)) {
      const gap = Math.max(180, synthDuration(name) * 1000)
      startSynth(name)
      this.synthLoop = { id: name, timer: setInterval(() => startSynth(name), gap) }
      this.emit()
      return
    }
    const audio = this.audioFor(name)
    if (!audio) return
    audio.loop = true
    audio.currentTime = 0
    audio.volume = this.volume / 100
    this.music = audio
    this.emit()
    audio.play().catch(() => {})
  }

  stopSounds() {
    if (this.synthLoop) {
      clearInterval(this.synthLoop.timer)
      this.synthLoop = null
    }
    for (const audio of this.audioCache.values()) {
      audio.pause()
      audio.loop = false
    }
    this.music = null
    this.emit()
  }

  setVolume(_sprite, value) {
    this.volume = clamp(Math.round(Number(value) || 0), 0, 100)
    for (const audio of this.audioCache.values()) audio.volume = this.volume / 100
    this.emit()
  }

  changeVolume(_sprite, delta) {
    this.setVolume(null, this.volume + (Number(delta) || 0))
  }

  // ---------------------------------------------------------------- sensing

  keyPressed(_sprite, key) {
    const normalised = KEY_ALIASES[key] || key
    return this.keys.has(normalised)
  }

  touchingEdge(sprite) {
    return Math.abs(sprite.x) >= 232 || Math.abs(sprite.y) >= 172
  }

  touchingSprite(sprite, name) {
    const other = this.spriteByName(name)
    if (!other || other === sprite) return false
    return Math.abs(other.x - sprite.x) < 70 && Math.abs(other.y - sprite.y) < 90
  }

  distanceTo(sprite, name) {
    const other = this.spriteByName(name)
    if (!other) return 10000
    return Math.round(Math.hypot(other.x - sprite.x, other.y - sprite.y))
  }

  mouseX() {
    return Math.round(this.pointer.x)
  }

  mouseY() {
    return Math.round(this.pointer.y)
  }

  mouseDown() {
    return this.mouseIsDown
  }

  timer() {
    return Number(((performance.now() - this.startedAt) / 1000).toFixed(2))
  }

  resetTimer() {
    this.startedAt = performance.now()
  }

  current(_sprite, unit) {
    const now = new Date()
    switch (unit) {
      case 'YEAR':
        return now.getFullYear()
      case 'MONTH':
        return now.getMonth() + 1
      case 'DATE':
        return now.getDate()
      case 'DAY':
        return now.getDay()
      case 'HOUR':
        return now.getHours()
      case 'MINUTE':
        return now.getMinutes()
      case 'SECOND':
        return now.getSeconds()
      default:
        return 0
    }
  }

  async enableMic() {
    if (this.micAnalyser) return true
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const ctx = audioContext()
      if (!ctx) return false
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      source.connect(analyser)
      this.micStream = stream
      this.micAnalyser = analyser
      this.micData = new Uint8Array(analyser.fftSize)
      this.emit()
      return true
    } catch (error) {
      console.warn('[elfcode] microphone not available', error)
      return false
    }
  }

  disableMic() {
    if (this.micStream) {
      for (const track of this.micStream.getTracks()) track.stop()
    }
    this.micStream = null
    this.micAnalyser = null
    this.micData = null
    this.emit()
  }

  loudness() {
    if (!this.micAnalyser || !this.micData) return 0
    this.micAnalyser.getByteTimeDomainData(this.micData)
    let sum = 0
    for (const value of this.micData) {
      const centred = (value - 128) / 128
      sum += centred * centred
    }
    const rms = Math.sqrt(sum / this.micData.length)
    return Math.min(100, Math.round(rms * 220))
  }

  // -------------------------------------------------------------- variables

  setVar(_sprite, name, value) {
    this.vars[name] = value
    this.emit()
  }

  changeVar(_sprite, name, delta) {
    const current = Number(this.vars[name]) || 0
    this.vars[name] = current + (Number(delta) || 0)
    this.emit()
  }

  getVar(_sprite, name) {
    return this.vars[name] ?? 0
  }

  // ------------------------------------------------------------------ stop

  stopAll() {
    this.epoch += 1
    this.running = false
    this.stopSounds()
    throw STOP
  }
}
