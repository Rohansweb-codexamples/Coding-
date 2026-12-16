// The built-in sound library.
//
// Every effect is synthesised with the Web Audio API, so the library needs no
// audio files: the runtime can play a pop, a moo or a drum without a download.

export const SOUND_GROUPS = ['Effects', 'Animals', 'Drums']

let context = null

export function audioContext() {
  if (typeof window === 'undefined') return null
  if (!context) {
    const Ctor = window.AudioContext || window.webkitAudioContext
    if (!Ctor) return null
    context = new Ctor()
  }
  if (context.state === 'suspended') context.resume().catch(() => {})
  return context
}

const envelope = (ctx, at, dur, peak) => {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + Math.min(0.02, dur * 0.3))
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  gain.connect(ctx.destination)
  return gain
}

function tone(
  ctx,
  {
    type = 'sine',
    from = 440,
    to = from,
    dur = 0.15,
    gain = 0.22,
    at = 0,
    vibrato = 0,
    vibratoRate = 6,
    tremolo = 0,
    tremoloRate = 12,
    filter = 0,
  } = {},
) {
  const start = at
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(from, start)
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + dur)

  let out = osc
  if (filter) {
    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.setValueAtTime(filter, start)
    osc.connect(lowpass)
    out = lowpass
  }

  const level = envelope(ctx, start, dur, gain)
  out.connect(level)

  if (vibrato) {
    const lfo = ctx.createOscillator()
    const depth = ctx.createGain()
    lfo.frequency.value = vibratoRate
    depth.gain.value = vibrato
    lfo.connect(depth)
    depth.connect(osc.frequency)
    lfo.start(start)
    lfo.stop(start + dur)
  }

  if (tremolo) {
    const lfo = ctx.createOscillator()
    const depth = ctx.createGain()
    lfo.frequency.value = tremoloRate
    depth.gain.value = tremolo
    lfo.connect(depth)
    depth.connect(level.gain)
    lfo.start(start)
    lfo.stop(start + dur)
  }

  osc.start(start)
  osc.stop(start + dur + 0.02)
}

function noise(ctx, { dur = 0.3, gain = 0.25, at = 0, freq = 1200, q = 1, type = 'bandpass' } = {}) {
  const length = Math.max(1, Math.ceil(ctx.sampleRate * dur))
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let index = 0; index < length; index += 1) data[index] = Math.random() * 2 - 1
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.frequency.value = freq
  filter.Q.value = q
  const level = envelope(ctx, at, dur, gain)
  source.connect(filter)
  filter.connect(level)
  source.start(at)
  source.stop(at + dur)
}


export const SOUNDS = {
  // ---------------------------------------------------------------- effects
  pop: { label: 'Pop', group: 'Effects', dur: 0.14, play: (c, t) => tone(c, { type: 'sine', from: 420, to: 900, dur: 0.1, gain: 0.28, at: t }) },
  click: { label: 'Click', group: 'Effects', dur: 0.06, play: (c, t) => tone(c, { type: 'square', from: 1400, dur: 0.04, gain: 0.1, at: t }) },
  coin: {
    label: 'Coin',
    group: 'Effects',
    dur: 0.4,
    play: (c, t) => {
      tone(c, { type: 'square', from: 988, dur: 0.07, gain: 0.16, at: t })
      tone(c, { type: 'square', from: 1319, dur: 0.3, gain: 0.14, at: t + 0.07 })
    },
  },
  jump: { label: 'Jump', group: 'Effects', dur: 0.22, play: (c, t) => tone(c, { type: 'sine', from: 280, to: 760, dur: 0.18, gain: 0.24, at: t }) },
  laser: { label: 'Laser', group: 'Effects', dur: 0.3, play: (c, t) => tone(c, { type: 'sawtooth', from: 1400, to: 120, dur: 0.25, gain: 0.16, at: t, filter: 3000 }) },
  powerup: {
    label: 'Power up',
    group: 'Effects',
    dur: 0.6,
    play: (c, t) => {
      ;[523, 659, 784, 1046].forEach((note, index) =>
        tone(c, { type: 'triangle', from: note, dur: 0.14, gain: 0.18, at: t + index * 0.1 }),
      )
    },
  },
  explosion: {
    label: 'Explosion',
    group: 'Effects',
    dur: 0.6,
    play: (c, t) => {
      noise(c, { dur: 0.5, gain: 0.32, at: t, freq: 700, type: 'lowpass' })
      tone(c, { type: 'sine', from: 120, to: 40, dur: 0.5, gain: 0.3, at: t })
    },
  },
  boing: { label: 'Boing', group: 'Effects', dur: 0.4, play: (c, t) => tone(c, { type: 'triangle', from: 520, to: 180, dur: 0.35, gain: 0.2, at: t, vibrato: 40, vibratoRate: 18 }) },
  whoosh: { label: 'Whoosh', group: 'Effects', dur: 0.4, play: (c, t) => noise(c, { dur: 0.35, gain: 0.18, at: t, freq: 600, q: 0.6 }) },
  ding: { label: 'Ding', group: 'Effects', dur: 0.6, play: (c, t) => tone(c, { type: 'sine', from: 1568, dur: 0.55, gain: 0.18, at: t }) },
  error: {
    label: 'Wrong',
    group: 'Effects',
    dur: 0.4,
    play: (c, t) => {
      tone(c, { type: 'square', from: 220, dur: 0.14, gain: 0.14, at: t })
      tone(c, { type: 'square', from: 165, dur: 0.18, gain: 0.14, at: t + 0.16 })
    },
  },
  magic: {
    label: 'Magic',
    group: 'Effects',
    dur: 0.6,
    play: (c, t) => {
      ;[880, 1108, 1318, 1760].forEach((note, index) =>
        tone(c, { type: 'sine', from: note, dur: 0.18, gain: 0.14, at: t + index * 0.07 }),
      )
    },
  },
  step: { label: 'Footstep', group: 'Effects', dur: 0.14, play: (c, t) => noise(c, { dur: 0.1, gain: 0.2, at: t, freq: 320, type: 'lowpass' }) },
  splash: { label: 'Splash', group: 'Effects', dur: 0.4, play: (c, t) => noise(c, { dur: 0.35, gain: 0.24, at: t, freq: 1800, q: 0.5 }) },

  // ---------------------------------------------------------------- animals
  sheep: {
    label: 'Sheep (baa)',
    group: 'Animals',
    dur: 0.7,
    play: (c, t) =>
      tone(c, {
        type: 'sawtooth',
        from: 360,
        to: 290,
        dur: 0.6,
        gain: 0.18,
        at: t,
        vibrato: 26,
        vibratoRate: 7,
        tremolo: 0.05,
        tremoloRate: 7,
        filter: 1500,
      }),
  },
  cow: {
    label: 'Cow (moo)',
    group: 'Animals',
    dur: 1.05,
    play: (c, t) =>
      tone(c, {
        type: 'sawtooth',
        from: 165,
        to: 96,
        dur: 0.95,
        gain: 0.24,
        at: t,
        vibrato: 5,
        vibratoRate: 5,
        filter: 760,
      }),
  },
  pig: {
    label: 'Pig (oink)',
    group: 'Animals',
    dur: 0.45,
    play: (c, t) => {
      tone(c, { type: 'square', from: 240, to: 150, dur: 0.14, gain: 0.14, at: t, filter: 1200 })
      tone(c, { type: 'square', from: 230, to: 140, dur: 0.16, gain: 0.14, at: t + 0.2, filter: 1200 })
    },
  },
  cat: {
    label: 'Cat (meow)',
    group: 'Animals',
    dur: 0.8,
    play: (c, t) => {
      tone(c, { type: 'triangle', from: 500, to: 820, dur: 0.32, gain: 0.18, at: t, vibrato: 18, vibratoRate: 8 })
      tone(c, { type: 'triangle', from: 820, to: 380, dur: 0.4, gain: 0.18, at: t + 0.32, vibrato: 18, vibratoRate: 8 })
    },
  },
  dog: {
    label: 'Dog (woof)',
    group: 'Animals',
    dur: 0.4,
    play: (c, t) => {
      noise(c, { dur: 0.14, gain: 0.2, at: t, freq: 500, q: 0.8 })
      tone(c, { type: 'square', from: 210, to: 105, dur: 0.2, gain: 0.18, at: t, filter: 900 })
    },
  },
  duck: {
    label: 'Duck (quack)',
    group: 'Animals',
    dur: 0.4,
    play: (c, t) => {
      tone(c, { type: 'square', from: 420, to: 340, dur: 0.14, gain: 0.14, at: t, tremolo: 0.09, tremoloRate: 34, filter: 1600 })
      tone(c, { type: 'square', from: 400, to: 320, dur: 0.16, gain: 0.14, at: t + 0.2, tremolo: 0.09, tremoloRate: 34, filter: 1600 })
    },
  },
  bird: {
    label: 'Bird (tweet)',
    group: 'Animals',
    dur: 0.4,
    play: (c, t) => {
      tone(c, { type: 'sine', from: 1900, to: 2600, dur: 0.09, gain: 0.14, at: t })
      tone(c, { type: 'sine', from: 2400, to: 2000, dur: 0.1, gain: 0.14, at: t + 0.14 })
    },
  },
  horse: {
    label: 'Horse (neigh)',
    group: 'Animals',
    dur: 0.9,
    play: (c, t) =>
      tone(c, {
        type: 'sawtooth',
        from: 520,
        to: 220,
        dur: 0.8,
        gain: 0.18,
        at: t,
        tremolo: 0.08,
        tremoloRate: 22,
        filter: 1800,
      }),
  },

  // ------------------------------------------------------------------ drums
  drum: { label: 'Kick drum', group: 'Drums', dur: 0.3, play: (c, t) => tone(c, { type: 'sine', from: 140, to: 52, dur: 0.26, gain: 0.4, at: t }) },
  snare: {
    label: 'Snare',
    group: 'Drums',
    dur: 0.24,
    play: (c, t) => {
      noise(c, { dur: 0.18, gain: 0.24, at: t, freq: 1800, q: 0.7 })
      tone(c, { type: 'triangle', from: 190, dur: 0.1, gain: 0.14, at: t })
    },
  },
  hihat: { label: 'Hi-hat', group: 'Drums', dur: 0.1, play: (c, t) => noise(c, { dur: 0.06, gain: 0.14, at: t, freq: 7000, q: 0.6 }) },
  cymbal: { label: 'Cymbal', group: 'Drums', dur: 0.9, play: (c, t) => noise(c, { dur: 0.85, gain: 0.18, at: t, freq: 5000, q: 0.4 }) },
  clap: {
    label: 'Clap',
    group: 'Drums',
    dur: 0.4,
    play: (c, t) => {
      ;[0, 0.12, 0.24].forEach((offset) => noise(c, { dur: 0.09, gain: 0.18, at: t + offset, freq: 1300, q: 1.4 }))
    },
  },

}

export function isSynthSound(id) {
  return Boolean(SOUNDS[id])
}

export function synthDuration(id) {
  return (SOUNDS[id] && SOUNDS[id].dur) || 0
}

// Fires the sound and returns immediately — the runtime uses this for loops.
export function startSynth(id) {
  const sound = SOUNDS[id]
  const ctx = audioContext()
  if (!sound || !ctx) return 0
  try {
    sound.play(ctx, ctx.currentTime + 0.02)
  } catch (error) {
    console.warn('[blockwave] could not play sound', id, error)
  }
  return sound.dur
}

export async function playSynth(id) {
  const duration = startSynth(id)
  if (!duration) return
  await new Promise((resolve) => setTimeout(resolve, duration * 1000))
}

export const SOUND_CHOICES = SOUND_GROUPS.flatMap((group) =>
  Object.entries(SOUNDS)
    .filter(([, sound]) => sound.group === group)
    .map(([id, sound]) => [sound.label, id]),
)
