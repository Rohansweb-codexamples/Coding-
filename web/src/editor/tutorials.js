// Tutorial content. Each step can hand the learner a ready-made block to drag
// into place, and each tutorial can also be loaded as a complete program.

const state = (blocks) => ({ blocks: { languageVersion: 0, blocks } })

const stack = (items) => {
  let next
  for (let index = items.length - 1; index >= 0; index -= 1) {
    const item = { ...items[index] }
    if (next) item.next = { block: next }
    next = item
  }
  return next
}

const numberField = (name, value) => ({
  shadow: { type: 'math_number', fields: { NUM: value } },
})
const textField = (value) => ({ shadow: { type: 'text', fields: { TEXT: value } } })

const program = (steps, { x = 60, y = 60 } = {}) => {
  const body = stack(steps)
  const block = { type: 'event_whenflagclicked', x, y }
  if (body) block.inputs = { DO: { block: body } }
  return block
}

const dance = (move) => ({ type: 'dance_move', fields: { MOVE: move } })
const pose = (move) => ({ type: 'dance_pose', fields: { POSE: move } })
const loopSound = (sound) => ({ type: 'sound_loop', fields: { SOUND: sound } })
const say = (text, secs) => ({
  type: 'looks_sayforsecs',
  inputs: { MESSAGE: textField(text), SECS: numberField('SECS', secs) },
})
const wait = (secs) => ({ type: 'control_wait', inputs: { SECS: numberField('SECS', secs) } })
const repeat = (times, body) => ({
  type: 'controls_repeat_ext',
  inputs: { TIMES: numberField('TIMES', times), DO: { block: stack(body) } },
})
const freestyle = () => ({ type: 'dance_freestyle' })
const stopAll = () => ({ type: 'control_stopall' })

export const ELF_DANCE_ROUTINE = program([
  loopSound('boogie-120'),
  pose('idle'),
  wait(1),
  dance('pointLeft'),
  dance('pointRight'),
  dance('hip'),
  dance('clap'),
  repeat(2, [dance('jump')]),
  dance('floss'),
  dance('splits'),
  say("That's my boogie! 🕺", 2),
])

export const NEW_PROJECT_STATE = state([
  { type: 'event_whenflagclicked', x: 60, y: 60, inputs: { DO: { block: stack([]) } } },
])

export const TUTORIALS = [
  {
    id: 'elf-dance',
    title: 'Make an elf dance',
    blurb: 'The full Code Boogie routine: music on, then a run of moves.',
    minutes: 5,
    accent: '#E64BA0',
    intro:
      'Every stack starts with a hat block. Snap blocks under it and the elf follows your code, one step at a time.',
    routine: ELF_DANCE_ROUTINE,
    routineLabel: 'Load the whole routine',
    steps: [
      {
        title: 'Grab a green flag',
        body: 'Everything starts when the flag is clicked. Add the hat block, then press ▶ Run.',
        snippet: state([{ type: 'event_whenflagclicked', x: 60, y: 60 }]),
      },
      {
        title: 'Turn the music on',
        body: 'Snap “start sound … on a loop” under the flag. The elf dances in time with the track.',
        snippet: state([{ type: 'sound_loop', x: 60, y: 220, fields: { SOUND: 'boogie-120' } }]),
      },
      {
        title: 'Add a dance move',
        body: '“dance clap” plays one move — exactly four beats long. Drag it under the sound block.',
        snippet: state([{ type: 'dance_move', x: 60, y: 330, fields: { MOVE: 'clap' } }]),
      },
      {
        title: 'Repeat it',
        body: 'Wrap a move in “repeat 4” to keep it going. Try changing 4 to 8.',
        snippet: state([
          {
            type: 'controls_repeat_ext',
            x: 60,
            y: 430,
            inputs: {
              TIMES: numberField('TIMES', 4),
              DO: { block: stack([dance('jump')]) },
            },
          },
        ]),
      },
      {
        title: 'Make it say something',
        body: 'Speech bubbles are a block too. Drop a “say … for 2 seconds” at the end of the stack.',
        snippet: state([
          {
            type: 'looks_sayforsecs',
            x: 60,
            y: 620,
            inputs: { MESSAGE: textField('Watch me go!'), SECS: numberField('SECS', 2) },
          },
        ]),
      },
      {
        title: 'Press Run',
        body: 'Hit ▶ Run in the stage header. Every stack with a green flag hat starts together.',
        snippet: null,
      },
    ],
    challenges: [
      'Swap “clap” for “splits” or “mc hammer”.',
      'Add “wait for next beat” between two moves to lock onto the music.',
      'Try “hold pose point left” and watch the elf freeze mid-move.',
    ],
  },
  {
    id: 'say-hello',
    title: 'Say hello',
    blurb: 'Three blocks, one friendly elf.',
    minutes: 2,
    accent: '#9966FF',
    intro: 'The quickest possible program: a hat, a speech bubble, and a wave.',
    routine: program([say('Hello, I am an elf!', 2), pose('clap'), wait(1), say('Nice to meet you.', 2)]),
    routineLabel: 'Load the hello program',
    steps: [
      {
        title: 'Add a hat',
        body: 'Blocks only run when something starts them. A green flag hat is the usual start.',
        snippet: state([{ type: 'event_whenflagclicked', x: 60, y: 60 }]),
      },
      {
        title: 'Say hello',
        body: 'Snap “say Hello! for 2 seconds” underneath, then press Run.',
        snippet: state([
          {
            type: 'looks_sayforsecs',
            x: 60,
            y: 220,
            inputs: { MESSAGE: textField('Hello!'), SECS: numberField('SECS', 2) },
          },
        ]),
      },
      {
        title: 'Change the words',
        body: 'Click the white text bubble inside the block and type your own message.',
        snippet: null,
      },
    ],
    challenges: ['Make the elf say three things in a row.', 'Add a “next costume” between two says.'],
  },
  {
    id: 'freestyle',
    title: 'Freestyle party',
    blurb: 'One block, endless dancing.',
    minutes: 2,
    accent: '#FFBF00',
    intro: 'This is the shortest way to a party: music, then freestyle forever.',
    routine: program([loopSound('funk-pop'), freestyle()]),
    routineLabel: 'Load the party',
    steps: [
      {
        title: 'Start a track',
        body: 'Pick a Code Boogie track in the sound block. Each one has its own tempo.',
        snippet: state([{ type: 'sound_loop', x: 60, y: 60, fields: { SOUND: 'funk-pop' } }]),
      },
      {
        title: 'Go freestyle',
        body: '“dance freestyle until stopped” keeps picking moves. Press ⏹ Stop to end it.',
        snippet: state([{ type: 'dance_freestyle', x: 60, y: 180 }]),
      },
      {
        title: 'Stop on demand',
        body: 'Add “when space key pressed → stop all scripts” for a panic button.',
        snippet: state([
          {
            type: 'event_whenkeypressed',
            x: 60,
            y: 280,
            fields: { KEY: 'space' },
            inputs: { DO: { block: stack([stopAll()]) } },
          },
        ]),
      },
    ],
    challenges: ['Trigger freestyle from a key press instead of the flag.', 'Add a “play sound” one-shot on top.'],
  },
]

export const findTutorial = (id) => TUTORIALS.find((tutorial) => tutorial.id === id)
