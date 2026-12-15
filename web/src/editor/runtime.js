// The sprite runtime that generated block code talks to.
//
// Every program runs as `async (rt) => { ... }` so primitives can await real
// time. Each green-flag press bumps `epoch`; the facade handed to a program
// throws StopSignal as soon as its epoch goes stale, which is how "stop all"
// unwinds any script still running.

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
  'nextCostume',
  'pose',
  'dance',
  'freestyle',
  'stopDancing',
  'waitBeat',
  'playSound',
  'loopSound',
  'stopSounds',
  'keyPressed',
  'touchingEdge',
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
  constructor({ assets = [], onError } = {}) {
    this.assets = assets
    this.onError = onError
    this.listeners = new Set()

    this.epoch = 0
    this.running = false
    this.handlers = { key: {}, click: [] }

    this.sprite = { x: 0, y: 0, dir: 90, size: 100, visible: true, costume: DEFAULT_SPRITE }
    this.baseCostume = DEFAULT_SPRITE
    this.backdrop = DEFAULT_BACKDROP
    this.bubble = null
    this.vars = {}
    this.pointer = { x: 0, y: 0 }
    this.keys = new Set()
    this.mouseIsDown = false
    this.startedAt = performance.now()
    this.micAnalyser = null
    this.micStream = null
    this.micData = null
    this.synthLoop = null

    this.anim = { move: 'idle', bpm: 120, startedAt: performance.now(), paused: false, loop: true }
    this.music = null
    this.audioCache = new Map()
    this.customImages = new Map()

    this.canvas = null
    this.ctx = null
    this.raf = 0
    this.ready = false

    this.onKeyDown = (event) => {
      const target = event.target
      if (target && /^(input|textarea|select)$/i.test(target.tagName)) return
      if (target && target.isContentEditable) return
      this.keys.add(event.key)
      const handler = this.handlers.key[event.key]
      if (handler) this.exec(handler)
    }
    this.onKeyUp = (event) => this.keys.delete(event.key)
    this.onPointerDown = () => {
      this.mouseIsDown = true
    }
    this.onPointerUp = () => {
      this.mouseIsDown = false
    }

    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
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
    window.removeEventListener('pointerdown', this.onPointerDown)
    window.removeEventListener('pointerup', this.onPointerUp)
    cancelAnimationFrame(this.raf)
    this.stopSounds()
    this.disableMic()
    this.listeners.clear()
  }

  setAssets(assets) {
    this.assets = assets
  }

  // The look the project opens with: a sprite from the library and a backdrop.
  setStage({ costume, backdrop } = {}) {
    if (costume) this.baseCostume = costume
    if (backdrop) this.backdrop = backdrop
    this.resetSprite()
  }

  stageState() {
    return { costume: this.baseCostume, backdrop: this.backdrop }
  }

  // ---------------------------------------------------------------- state

  snapshot() {
    return {
      sprite: { ...this.sprite },
      say: this.bubble,
      ready: this.ready,
      running: this.running,
      music: this.music ? this.music.dataset.name || '' : this.synthLoop ? SOUNDS[this.synthLoop.id].label : '',
      backdrop: this.backdrop,
      backdropSrc: this.backdropUrl(),
      vars: { ...this.vars },
      mic: Boolean(this.micAnalyser),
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

  facade(epoch) {
    const rt = {}
    for (const name of API) {
      // Bind to the prototype method so an instance field can never shadow it.
      const method = Runtime.prototype[name]
      rt[name] = (...args) => {
        this.guard(epoch)
        return method.apply(this, args)
      }
    }
    return rt
  }

  // ------------------------------------------------------------- animation

  attachCanvas(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    cancelAnimationFrame(this.raf)
    const loop = () => {
      this.draw()
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
  }

  detachCanvas() {
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.canvas = null
    this.ctx = null
  }

  currentBpm() {
    const music = this.music
    if (music && !music.paused) return Number(music.dataset.bpm) || 120
    return 120
  }

  startAnim(move, { bpm, paused = false, loop = false } = {}) {
    this.anim = {
      move: MOVES[move] ? move : 'idle',
      bpm: bpm || this.currentBpm(),
      startedAt: performance.now(),
      paused,
      loop,
    }
  }

  frameIndex() {
    const anim = this.anim
    const total = (MOVES[anim.move] || MOVES.idle).frames
    if (anim.paused) return 0
    const frameDuration = (1000 / 24) * (120 / anim.bpm)
    const elapsed = performance.now() - anim.startedAt
    const index = Math.floor(elapsed / frameDuration)
    return anim.loop ? index % total : Math.min(index, total - 1)
  }

  draw() {
    const ctx = this.ctx
    if (!ctx) return
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H)

    const custom = this.customImageFor(this.sprite.costume)
    if (custom) {
      if (!custom.width || !custom.height) return
      const maxHeight = 300
      const scale = Math.min(maxHeight / custom.height, 380 / custom.width)
      const width = custom.width * scale
      const height = custom.height * scale
      ctx.drawImage(custom, CANVAS_W / 2 - width / 2, FLOOR_Y - height, width, height)
      return
    }

    const frame = frameFor(this.anim.move, this.frameIndex())
    const image = frameImages[frame.sprite]
    if (!image) return
    ctx.drawImage(image, frame.sx, frame.sy, frame.w, frame.h, frame.dx, frame.dy, frame.w, frame.h)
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

  makePrograms(programs) {
    const epoch = ++this.epoch
    const rt = this.facade(epoch)
    this.handlers = { key: {}, click: [] }
    const wrapped = []
    for (const program of programs) {
      const run = () => this.exec(program.body, rt)
      wrapped.push({ type: program.type, key: program.key, run })
      if (program.type === 'event_whenkeypressed') {
        const key = KEY_ALIASES[program.key] || program.key
        this.handlers.key[key] = run
      } else if (program.type === 'event_whenthisspriteclicked') {
        this.handlers.click.push(run)
      }
    }
    return wrapped
  }

  async run(programs) {
    this.stopSounds()
    this.resetSprite()
    this.startedAt = performance.now()
    const wrapped = this.makePrograms(programs)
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
    this.resetSprite()
    this.emit()
  }

  resetSprite() {
    this.sprite = { x: 0, y: 0, dir: 90, size: 100, visible: true, costume: this.baseCostume }
    this.bubble = null
    this.startAnim('idle', { loop: true })
    this.emit()
  }

  onSpriteClick() {
    for (const handler of this.handlers.click) handler()
  }

  setPointer(x, y) {
    this.pointer = { x, y }
  }

  // ------------------------------------------------------------- primitives

  wait(seconds) {
    const ms = Math.max(0, Number(seconds) || 0) * 1000
    if (ms < 1) return Promise.resolve()
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  tick() {
    return new Promise((resolve) => setTimeout(resolve, 0))
  }

  nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(() => resolve()))
  }

  async animateTo(targetX, targetY, seconds) {
    const epoch = this.epoch
    const startX = this.sprite.x
    const startY = this.sprite.y
    const duration = Math.max(0.08, seconds) * 1000
    const startedAt = performance.now()
    for (;;) {
      this.checkAlive(epoch)
      const progress = Math.min(1, (performance.now() - startedAt) / duration)
      this.sprite.x = startX + (targetX - startX) * progress
      this.sprite.y = startY + (targetY - startY) * progress
      this.emit()
      if (progress >= 1) break
      await this.nextFrame()
    }
    this.sprite.x = clamp(this.sprite.x, -240, 240)
    this.sprite.y = clamp(this.sprite.y, -180, 180)
    this.emit()
  }

  async move(steps) {
    const radians = (this.sprite.dir * Math.PI) / 180
    const distance = Number(steps) || 0
    const targetX = this.sprite.x + Math.cos(radians) * distance
    const targetY = this.sprite.y + Math.sin(radians) * distance
    await this.animateTo(targetX, targetY, Math.min(0.5, Math.max(0.15, Math.abs(distance) / 150)))
  }

  async turn(degrees) {
    this.sprite.dir = (((this.sprite.dir + Number(degrees)) % 360) + 360) % 360
    this.emit()
    await this.nextFrame()
  }

  async point(degrees) {
    this.sprite.dir = (((Number(degrees) || 0) % 360) + 360) % 360
    this.emit()
    await this.nextFrame()
  }

  async goto(x, y) {
    this.sprite.x = clamp(Number(x) || 0, -240, 240)
    this.sprite.y = clamp(Number(y) || 0, -180, 180)
    this.emit()
    await this.nextFrame()
  }

  async glide(seconds, x, y) {
    await this.animateTo(clamp(Number(x) || 0, -240, 240), clamp(Number(y) || 0, -180, 180), Number(seconds) || 0)
  }

  changeX(delta) {
    this.sprite.x = clamp(this.sprite.x + (Number(delta) || 0), -240, 240)
    this.emit()
  }

  setX(value) {
    this.sprite.x = clamp(Number(value) || 0, -240, 240)
    this.emit()
  }

  changeY(delta) {
    this.sprite.y = clamp(this.sprite.y + (Number(delta) || 0), -180, 180)
    this.emit()
  }

  setY(value) {
    this.sprite.y = clamp(Number(value) || 0, -180, 180)
    this.emit()
  }

  async bounce() {
    if (Math.abs(this.sprite.x) >= 235) this.sprite.dir = 180 - this.sprite.dir
    if (Math.abs(this.sprite.y) >= 170) this.sprite.dir = -this.sprite.dir
    this.sprite.dir = ((this.sprite.dir % 360) + 360) % 360
    this.sprite.x = clamp(this.sprite.x, -240, 240)
    this.sprite.y = clamp(this.sprite.y, -180, 180)
    this.emit()
    await this.nextFrame()
  }

  async say(message, seconds) {
    this.bubble = { text: String(message ?? ''), kind: 'say' }
    this.emit()
    if (seconds !== undefined && seconds !== null && seconds !== '') {
      await this.wait(seconds)
      this.bubble = null
      this.emit()
    }
  }

  async think(message, seconds) {
    this.bubble = { text: String(message ?? ''), kind: 'think' }
    this.emit()
    if (seconds !== undefined && seconds !== null && seconds !== '') {
      await this.wait(seconds)
      this.bubble = null
      this.emit()
    }
  }

  clearSay() {
    this.bubble = null
    this.emit()
  }

  show() {
    this.sprite.visible = true
    this.emit()
  }

  hide() {
    this.sprite.visible = false
    this.emit()
  }

  setSize(value) {
    this.sprite.size = clamp(Number(value) || 100, 20, 220)
    this.emit()
  }

  changeSize(delta) {
    this.sprite.size = clamp(this.sprite.size + (Number(delta) || 0), 20, 220)
    this.emit()
  }

  switchCostume(name) {
    if (!name || name === ELF_COSTUME) {
      this.sprite.costume = ELF_COSTUME
      this.startAnim('idle', { loop: true })
    } else {
      this.sprite.costume = name
    }
    this.emit()
  }

  switchBackdrop(id) {
    this.backdrop = id || DEFAULT_BACKDROP
    this.emit()
  }

  nextCostume() {
    const choices = costumeChoices(this.assets).map((entry) => entry[1])
    const index = choices.indexOf(this.sprite.costume)
    this.switchCostume(choices[(index + 1) % choices.length])
  }

  pose(move) {
    this.sprite.costume = ELF_COSTUME
    this.startAnim(move, { paused: true })
    this.emit()
  }

  async quantize() {
    const music = this.music
    if (!music || music.paused) return
    const beat = 60 / this.currentBpm()
    const toNext = beat - (music.currentTime % beat)
    if (toNext < 0.16) await this.wait(toNext + 0.005)
  }

  async dance(move) {
    const epoch = this.epoch
    const name = MOVES[move] ? move : 'idle'
    const bpm = this.currentBpm()
    await this.quantize()
    this.checkAlive(epoch)
    const duration = ((MOVES[name].frames * 1000) / 24) * (120 / bpm)
    this.sprite.costume = ELF_COSTUME
    this.startAnim(name, { bpm, loop: false })
    this.emit()
    await this.wait(duration / 1000)
    this.checkAlive(epoch)
    this.startAnim('idle', { bpm, loop: true })
  }

  async freestyle() {
    const epoch = this.epoch
    while (true) {
      this.checkAlive(epoch)
      const move = DANCE_MOVES[Math.floor(Math.random() * DANCE_MOVES.length)]
      await this.dance(move)
      await this.tick()
    }
  }

  stopDancing() {
    this.startAnim('idle', { loop: true })
    this.emit()
  }

  async waitBeat() {
    const music = this.music
    const beat = 60 / this.currentBpm()
    const toNext = music && !music.paused ? beat - (music.currentTime % beat) : beat
    await this.wait(toNext)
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

  async playSound(name) {
    if (isSynthSound(name)) {
      await playSynth(name)
      return
    }
    const audio = this.audioFor(name)
    if (!audio) return
    if (TRACKS[name]) {
      // Music tracks take over the stage; effects play on top of them.
      this.stopSounds()
      audio.loop = false
      audio.currentTime = 0
      this.music = audio
      this.emit()
      audio.play().catch(() => {})
      while (this.music === audio && !audio.paused && !audio.ended) {
        await this.wait(0.05)
      }
      return
    }
    audio.loop = false
    audio.currentTime = 0
    audio.play().catch(() => {})
    while (!audio.paused && !audio.ended) {
      await this.wait(0.05)
    }
  }

  loopSound(name) {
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

  // ---------------------------------------------------------------- sensing

  keyPressed(key) {
    const normalised = KEY_ALIASES[key] || key
    return this.keys.has(normalised)
  }

  touchingEdge() {
    return Math.abs(this.sprite.x) >= 232 || Math.abs(this.sprite.y) >= 172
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

  current(unit) {
    const now = new Date()
    switch (unit) {
      case 'YEAR':
        return now.getFullYear()
      case 'MONTH':
        return now.getMonth() + 1
      case 'DATE':
        return now.getDate()
      case 'DAY':
        return now.getDay() + 1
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
      console.warn('[blockwave] microphone not available', error)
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

  setVar(name, value) {
    this.vars[name] = value
    this.emit()
  }

  changeVar(name, delta) {
    const current = Number(this.vars[name]) || 0
    this.vars[name] = current + (Number(delta) || 0)
    this.emit()
  }

  getVar(name) {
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
