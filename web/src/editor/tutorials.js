// Tutorial content. Each tutorial carries a finished program (so a learner can
// load it in one click) plus steps that hand over ready-made blocks.
//
// Workspace states here are Blockly serialization JSON. Variables are declared
// in the state's `variables` section and referenced by a stable id, so loading
// a tutorial into an empty project always works.

const state = (blocks, vars = []) => ({
  blocks: {
    languageVersion: 0,
    blocks,
    variables: vars.map((name) => ({ name, id: `v_${name}` })),
  },
})

const stack = (items) => {
  let next
  for (let index = items.length - 1; index >= 0; index -= 1) {
    const item = { ...items[index] }
    if (next) item.next = { block: next }
    next = item
  }
  return next
}

const numberField = (name, value) => ({ shadow: { type: 'math_number', fields: { NUM: value } } })
const textField = (value) => ({ shadow: { type: 'text', fields: { TEXT: value } } })

const num = (value) => ({ shadow: { type: 'math_number', fields: { NUM: value } } })
const word = (value) => ({ shadow: { type: 'text', fields: { TEXT: value } } })

const varField = (name) => ({ id: `v_${name}`, name })
const varGet = (name) => ({ block: { type: 'variables_get', fields: { VAR: varField(name) } } })
const keyPressed = (key) => ({ block: { type: 'sensing_keypressed', fields: { KEY: key } } })
const timerValue = () => ({ block: { type: 'sensing_timer' } })
const currentValue = (unit) => ({ block: { type: 'sensing_current', fields: { UNIT: unit } } })
const loudness = () => ({ block: { type: 'sensing_loudness' } })
const mouseX = () => ({ block: { type: 'sensing_mousex' } })
const mouseY = () => ({ block: { type: 'sensing_mousey' } })
const touchingEdge = () => ({ block: { type: 'sensing_touchingedge' } })
const compare = (a, op, b) => ({
  block: { type: 'logic_compare', fields: { OP: op }, inputs: { A: a, B: b } },
})
const join = (a, b) => ({
  block: { type: 'text_join', extraState: { itemCount: 2 }, inputs: { ADD0: a, ADD1: b } },
})

const hat = (type, body, extra = {}) => {
  const block = { type, x: 60, y: 60, ...extra }
  if (body) block.inputs = { DO: { block: stack(body) } }
  return block
}

const whenFlag = (body, extra) => hat('event_whenflagclicked', body, extra)
const whenKey = (key, body, y = 60) =>
  hat('event_whenkeypressed', body, { fields: { KEY: key }, y })
const whenClicked = (body, y = 60) => hat('event_whenthisspriteclicked', body, { y })

const dance = (move) => ({ type: 'dance_move', fields: { MOVE: move } })
const pose = (move) => ({ type: 'dance_pose', fields: { POSE: move } })
const loopSound = (sound) => ({ type: 'sound_loop', fields: { SOUND: sound } })
const playSound = (sound) => ({ type: 'sound_play', fields: { SOUND: sound } })
const switchCostume = (costume) => ({ type: 'looks_switchcostumeto', fields: { COSTUME: costume } })
const switchBackdrop = (backdrop) => ({ type: 'looks_switchbackdrop', fields: { BACKDROP: backdrop } })
const say = (text, secs) => ({
  type: 'looks_sayforsecs',
  inputs: { MESSAGE: textField(text), SECS: numberField('SECS', secs) },
})
const sayValue = (value, secs) => ({
  type: 'looks_sayforsecs',
  inputs: { MESSAGE: value, SECS: numberField('SECS', secs) },
})
const wait = (secs) => ({ type: 'control_wait', inputs: { SECS: numberField('SECS', secs) } })
const repeat = (times, body) => ({
  type: 'controls_repeat_ext',
  inputs: { TIMES: numberField('TIMES', times), DO: { block: stack(body) } },
})
const forever = (body) => ({ type: 'controls_forever', inputs: { DO: { block: stack(body) } } })
const ifThen = (condition, body) => ({
  type: 'control_if',
  inputs: { CONDITION: condition, DO: { block: stack(body) } },
})
const ifElse = (condition, body, alternate) => ({
  type: 'control_if_else',
  inputs: { CONDITION: condition, DO: { block: stack(body) }, ELSE: { block: stack(alternate) } },
})
const repeatUntil = (condition, body) => ({
  type: 'control_repeat_until',
  inputs: { CONDITION: condition, DO: { block: stack(body) } },
})
const waitUntil = (condition) => ({ type: 'control_waituntil', inputs: { CONDITION: condition } })
const setVar = (name, value) => ({
  type: 'variables_set',
  fields: { VAR: varField(name) },
  inputs: { VALUE: value },
})
const changeVar = (name, delta) => ({
  type: 'math_change',
  fields: { VAR: varField(name) },
  inputs: { DELTA: delta },
})
const setSize = (value) => ({ type: 'looks_setsizeto', inputs: { SIZE: num(value) } })
const changeSize = (value) => ({ type: 'looks_changesizeby', inputs: { CHANGE: num(value) } })
const glide = (secs, x, y) => ({
  type: 'motion_glidesecstoxy',
  inputs: { SECS: num(secs), X: num(x), Y: num(y) },
})
const glideTo = (secs, x, y) => ({
  type: 'motion_glidesecstoxy',
  inputs: { SECS: num(secs), X: x, Y: y },
})
const setSizeTo = (value) => ({ type: 'looks_setsizeto', inputs: { SIZE: value } })
const goTo = (x, y) => ({ type: 'motion_gotoxy', inputs: { X: num(x), Y: num(y) } })
const move = (steps) => ({ type: 'motion_movesteps', inputs: { STEPS: num(steps) } })
const pointDir = (degrees) => ({ type: 'motion_pointindirection', inputs: { DEGREES: num(degrees) } })
const hide = () => ({ type: 'looks_hide' })
const show = () => ({ type: 'looks_show' })
const randomX = () => ({
  block: { type: 'math_random_int', inputs: { FROM: num(-200), TO: num(200) } },
})
const stopAll = () => ({ type: 'control_stopall' })

// ---------------------------------------------------------------- routines

const CLICKER_STATE = state(
  [
    whenFlag([setVar('score', num(0)), switchCostume('cookie'), switchBackdrop('sky'), say('Click the cookie to score.', 2)]),
    whenClicked(
      [
        changeVar('score', num(1)),
        playSound('pop'),
        changeSize(-4),
        setSize(100),
        sayValue(join(word('Score: '), varGet('score')), 0.6),
      ],
      320,
    ),
  ],
  ['score'],
)

const ANIMAL_BAND_STATE = state([
  whenKey('a', [switchCostume('sheep'), playSound('sheep'), say('Baa!', 1)], 60),
  whenKey('b', [switchCostume('cow'), playSound('cow'), say('Moo!', 1)], 240),
  whenKey('c', [switchCostume('pig'), playSound('pig'), say('Oink!', 1)], 420),
  whenKey('d', [switchCostume('duck'), playSound('duck'), say('Quack!', 1)], 600),
])

const CHASE_STATE = state([
  whenFlag([
    switchCostume('bird'),
    switchBackdrop('forest'),
    pointDir(90),
    forever([glideTo(0.6, mouseX(), mouseY())]),
  ]),
])

const ELF_DANCE_ROUTINE = whenFlag([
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
  say('That is my boogie!', 2),
])

const ELF_DANCE_STATE = state([ELF_DANCE_ROUTINE])

const CARD_STATE = state([
  whenFlag([
    switchBackdrop('snow'),
    switchCostume('santa'),
    loopSound('funk-pop'),
    setSize(120),
    say('Happy holidays!', 2),
    repeat(3, [changeSize(-10), changeSize(10)]),
    say('Made with Blockwave.', 2),
  ]),
])

const IF_STATE = state([
  whenFlag([switchCostume('stick-stand'), say('Press the arrow keys.', 1)]),
  whenKey(
    'up arrow',
    [ifElse(keyPressed('up arrow'), [say('You pressed up!', 1)], [say('Nothing yet.', 1)])],
    240,
  ),
])

const STOPWATCH_STATE = state([
  whenFlag([setVar('seconds', num(0)), say('Timer running. Press space to stop.', 1)]),
  whenKey(
    'space',
    [
      setVar('seconds', timerValue()),
      sayValue(join(word('You waited '), varGet('seconds')), 2),
    ],
    240,
  ),
])

const NOISE_STATE = state([
  whenFlag([switchCostume('balloon'), switchBackdrop('stage'), setSize(60), say('Turn the microphone on, then be loud!', 2)]),
  forever([setSizeTo(loudness()), wait(0.1)]),
])

const SNOW_STATE = state([
  whenFlag([
    switchCostume('snowflake'),
    switchBackdrop('night'),
    forever([goTo(0, 160), glideTo(2, randomX(), num(-150)), wait(0.2)]),
  ]),
])

const COUNTDOWN_STATE = state([
  whenFlag([
    switchCostume('rocket'),
    switchBackdrop('space'),
    say('Countdown!', 1),
    repeat(3, [changeSize(10), wait(0.5)]),
    glide(1, 0, 150),
    say('Blast off!', 2),
  ]),
])

const SOUNDBOARD_STATE = state([
  whenKey('a', [switchCostume('star'), playSound('drum'), changeSize(-8), changeSize(8)], 60),
  whenKey('s', [switchCostume('star'), playSound('snare'), changeSize(-8), changeSize(8)], 220),
  whenKey('d', [switchCostume('star'), playSound('hihat'), changeSize(-8), changeSize(8)], 380),
  whenKey('f', [switchCostume('star'), playSound('cymbal'), changeSize(-8), changeSize(8)], 540),
])

const TIME_STATE = state([
  whenFlag([
    switchCostume('bell'),
    sayValue(join(word('The hour is '), currentValue('HOUR')), 2),
    sayValue(join(word('The minute is '), currentValue('MINUTE')), 2),
  ]),
])

// --------------------------------------------------------------- tutorials

export const TUTORIALS = [
  {
    id: 'clicker-game',
    title: 'Make a clicker game',
    blurb: 'A cookie you click, a score that goes up, a pop every time.',
    minutes: 5,
    accent: '#FF8C1A',
    level: 'Beginner',
    state: CLICKER_STATE,
    routineLabel: 'Load the clicker game',
    intro:
      'Every game needs a score. You will make a variable, add points when the sprite is clicked, and show the total on the stage.',
    steps: [
      {
        title: 'Pick a sprite',
        body: 'Open the Sprites tab and choose the cookie. The stage is your game screen.',
        snippet: null,
      },
      {
        title: 'Make a score variable',
        body: 'In Variables, drag “set score to 0” under the start hat. A variable is a box that remembers a number.',
        snippet: state([setVar('score', num(0))], ['score']),
      },
      {
        title: 'Add a click event',
        body: '“when this sprite clicked” starts a second stack. Under it, “change score by 1” adds a point per click.',
        snippet: state([whenClicked([changeVar('score', num(1))])], ['score']),
      },
      {
        title: 'Show the score',
        body: 'Use “say” with a join block: the words “Score: ” plus the variable. Every click now shows the total.',
        snippet: state([sayValue(join(word('Score: '), varGet('score')), 1)], ['score']),
      },
      {
        title: 'Add a pop',
        body: 'Drop “play sound pop until done” into the click stack. Sound makes a click feel real.',
        snippet: state([playSound('pop')]),
      },
    ],
    challenges: [
      'Add a second sprite that gives 10 points.',
      'Play the coin sound every 10th point using an if block.',
      'Make the cookie shrink a little on every click.',
    ],
  },
  {
    id: 'animal-band',
    title: 'Animal sound band',
    blurb: 'Four keys, four animals, four noises.',
    minutes: 4,
    accent: '#59C059',
    level: 'Beginner',
    state: ANIMAL_BAND_STATE,
    routineLabel: 'Load the animal band',
    intro:
      'Each key press can start its own stack. You will build a little band: A is a sheep, B a cow, C a pig, D a duck.',
    steps: [
      {
        title: 'One key, one animal',
        body: 'Add “when a key pressed”. Under it, switch the costume to the sheep and play the sheep sound.',
        snippet: state([whenKey('a', [switchCostume('sheep'), playSound('sheep')])]),
      },
      {
        title: 'Add the cow',
        body: 'Make a second stack with the B key, the cow sprite and the moo sound.',
        snippet: state([whenKey('b', [switchCostume('cow'), playSound('cow')])]),
      },
      {
        title: 'Keep going',
        body: 'Pig on C, duck on D. The sound library lives in the Sound category — open the dropdown to browse animals, drums and effects.',
        snippet: state([whenKey('c', [switchCostume('pig'), playSound('pig')])]),
      },
      {
        title: 'Make it say something',
        body: 'Add a speech bubble after each sound so the animal introduces itself.',
        snippet: state([whenKey('d', [switchCostume('duck'), playSound('duck'), say('Quack!', 1)])]),
      },
    ],
    challenges: [
      'Add the horse neigh on the E key.',
      'Make a drum kit with the four number keys.',
      'Switch the backdrop to the forest so the band has a stage.',
    ],
  },
  {
    id: 'chase-mouse',
    title: 'Chase the mouse',
    blurb: 'A sprite that follows your pointer around the stage.',
    minutes: 4,
    accent: '#4C97FF',
    level: 'Beginner',
    state: CHASE_STATE,
    routineLabel: 'Load the chase game',
    intro:
      'A forever loop plus the mouse position is the start of most arcade games. This sprite never stops following you.',
    steps: [
      {
        title: 'A loop that never ends',
        body: '“forever” repeats everything inside it until you press stop. That is the engine of a game.',
        snippet: state([forever([])]),
      },
      {
        title: 'Glide to the pointer',
        body: 'Inside the loop, glide to “mouse x” and “mouse y”. The sprite chases the pointer smoothly.',
        snippet: state([forever([glideTo(0.6, mouseX(), mouseY())])]),
      },
      {
        title: 'Choose a sprite',
        body: 'The bird is a good chaser. Pick any sprite in the Sprites tab.',
        snippet: null,
      },
    ],
    challenges: [
      'Make the sprite grow every second it stays close to the pointer.',
      'Add a second key stack that makes it run away instead.',
      'Add a score that goes up while you keep the pointer still.',
    ],
  },
  {
    id: 'elf-dance',
    title: 'Make the elf dance',
    blurb: 'The Code Boogie routine: music on, then a run of moves.',
    minutes: 5,
    accent: '#E64BA0',
    level: 'Fun',
    state: ELF_DANCE_STATE,
    routineLabel: 'Load the dance routine',
    intro:
      'The elf is one of the built-in sprites. Its dance blocks are timed to the music, so the moves land on the beat.',
    steps: [
      {
        title: 'Grab a start hat',
        body: 'Everything starts when the start block is clicked. Add the hat, then press Run.',
        snippet: state([whenFlag([])]),
      },
      {
        title: 'Turn the music on',
        body: '“start sound … on a loop” plays a Code Boogie track. The elf dances in time with it.',
        snippet: state([loopSound('boogie-120')]),
      },
      {
        title: 'Add a dance move',
        body: '“dance clap” plays one move — exactly four beats long. Drag it under the sound block.',
        snippet: state([dance('clap')]),
      },
      {
        title: 'Repeat it',
        body: 'Wrap a move in “repeat 4” to keep it going. Try changing 4 to 8.',
        snippet: state([repeat(4, [dance('jump')])]),
      },
      {
        title: 'Press Run',
        body: 'Every stack with a start hat runs together, so the music and the moves stay in sync.',
        snippet: null,
      },
    ],
    challenges: [
      'Swap clap for splits or mc hammer.',
      'Add “wait for next beat” between two moves to lock onto the music.',
      'Try “hold pose point left” and watch the elf freeze mid-move.',
    ],
  },
  {
    id: 'christmas-card',
    title: 'Make a Christmas card',
    blurb: 'A backdrop, a sprite and a message that plays itself.',
    minutes: 4,
    accent: '#E53935',
    level: 'Fun',
    state: CARD_STATE,
    routineLabel: 'Load the card',
    intro:
      'Cards are the easiest project to finish: pick a backdrop, pick a sprite, then say something nice.',
    steps: [
      {
        title: 'Choose a backdrop',
        body: 'Open Backdrops and pick the snowy hills. Backdrops fill the whole stage.',
        snippet: state([switchBackdrop('snow')]),
      },
      {
        title: 'Choose a sprite',
        body: 'Santa, the tree, the snowman, the reindeer and the gift are all in the Sprites tab.',
        snippet: state([switchCostume('santa')]),
      },
      {
        title: 'Add a message',
        body: '“say … for 2 seconds” shows a speech bubble. Change the words to your own.',
        snippet: state([say('Happy holidays!', 2)]),
      },
      {
        title: 'Add music',
        body: 'Loop a track so the card plays music as soon as it starts.',
        snippet: state([loopSound('funk-pop')]),
      },
    ],
    challenges: [
      'Add a second sprite that waves after two seconds.',
      'Make the snowflake fall in a forever loop.',
      'Use the loudness block so the card reacts when you clap.',
    ],
  },
  {
    id: 'if-then',
    title: 'If this, then that',
    blurb: 'Decisions with the if and if/else blocks.',
    minutes: 4,
    accent: '#FFAB19',
    level: 'Beginner',
    state: IF_STATE,
    routineLabel: 'Load the example',
    intro:
      'Programs get interesting when they can choose. The if block runs its contents only when the condition is true.',
    steps: [
      {
        title: 'A condition',
        body: '“key up arrow pressed?” is either true or false — a hexagon block. Those fit into if blocks.',
        snippet: state([keyPressed('up arrow')]),
      },
      {
        title: 'Wrap blocks in if',
        body: 'Drop the condition into “if … then”. Anything inside runs only when it is true.',
        snippet: state([ifThen(keyPressed('up arrow'), [say('You pressed up!', 1)])]),
      },
      {
        title: 'Add an else',
        body: '“if … then … else” gives you a second path for when the condition is false.',
        snippet: state([
          ifElse(keyPressed('up arrow'), [say('Up!', 1)], [say('Not up.', 1)]),
        ]),
      },
      {
        title: 'Compare numbers',
        body: 'Use the operators category to compare the score, the timer or a variable.',
        snippet: state([ifThen(compare(varGet('score'), 'GT', num(10)), [playSound('powerup')])], ['score']),
      },
    ],
    challenges: [
      'Show a different message for each arrow key.',
      'Award 10 points only when the timer is under 5 seconds.',
      'Make a “too loud” alarm with the loudness block.',
    ],
  },
  {
    id: 'stopwatch',
    title: 'Build a stopwatch',
    blurb: 'Timer blocks, variables and a result you can show.',
    minutes: 4,
    accent: '#5CB1D6',
    level: 'Intermediate',
    state: STOPWATCH_STATE,
    routineLabel: 'Load the stopwatch',
    intro:
      'The timer block counts seconds since the program started. Save it into a variable to show the result later.',
    steps: [
      {
        title: 'Read the timer',
        body: '“timer” reports seconds. Put it in a speech bubble to watch it run.',
        snippet: state([sayValue(timerValue(), 2)]),
      },
      {
        title: 'Store it',
        body: '“set seconds to timer” keeps the value so you can use it after the moment has passed.',
        snippet: state([setVar('seconds', timerValue())], ['seconds']),
      },
      {
        title: 'Stop on a key',
        body: 'A second stack with “when space key pressed” records the final time.',
        snippet: state([whenKey('space', [setVar('seconds', timerValue())])], ['seconds']),
      },
      {
        title: 'Reset',
        body: '“reset timer” puts the clock back to zero for the next round.',
        snippet: state([{ type: 'sensing_resettimer' }]),
      },
    ],
    challenges: [
      'Show “Too slow!” when the time is over 10 seconds.',
      'Make a countdown from 10 using repeat until.',
      'Show the current hour with the current time block.',
    ],
  },
  {
    id: 'noise-meter',
    title: 'Make a noise meter',
    blurb: 'The microphone turns loudness into movement.',
    minutes: 3,
    accent: '#CF63CF',
    level: 'Intermediate',
    state: NOISE_STATE,
    routineLabel: 'Load the noise meter',
    intro:
      'The loudness block reads the microphone. Turn the mic on from the stage header, then watch the sprite react to your voice.',
    steps: [
      {
        title: 'Turn the mic on',
        body: 'Press the Mic button above the stage and allow the browser prompt. Without it, loudness stays at zero.',
        snippet: null,
      },
      {
        title: 'Read the level',
        body: '“loudness” reports 0 to 100. Put it inside “set size to …” to grow the sprite as you get louder.',
        snippet: state([setSizeTo(loudness())]),
      },
      {
        title: 'Keep checking',
        body: 'A forever loop with a short wait updates the size continuously.',
        snippet: state([forever([setSizeTo(loudness()), wait(0.1)])]),
      },
    ],
    challenges: [
      'Play a drum when the loudness goes above 60.',
      'Switch costume to a bigger sprite as it gets louder.',
      'Make a screaming contest with a score variable.',
    ],
  },
  {
    id: 'falling-snow',
    title: 'Falling snow',
    blurb: 'Random positions and glides make a snowstorm.',
    minutes: 4,
    accent: '#5CB1D6',
    level: 'Beginner',
    state: SNOW_STATE,
    routineLabel: 'Load the snowfall',
    intro:
      'Random numbers make a scene feel alive. Each flake starts at the top and drifts to a different place.',
    steps: [
      {
        title: 'Start at the top',
        body: 'Go to y 160 — the top of the stage — and x 0.',
        snippet: state([goTo(0, 160)]),
      },
      {
        title: 'Drift down',
        body: 'Glide to a random x and y -150. Every run lands somewhere new.',
        snippet: state([glideTo(2, randomX(), num(-150))]),
      },
      {
        title: 'Repeat forever',
        body: 'Wrap both blocks in forever and the snow never stops.',
        snippet: state([forever([goTo(0, 160), glideTo(2, randomX(), num(-150))])]),
      },
    ],
    challenges: [
      'Change the glide time to make the snow heavier or lighter.',
      'Switch the backdrop to the starry night.',
      'Add a drum hit every time a flake lands.',
    ],
  },
  {
    id: 'countdown',
    title: 'Rocket countdown',
    blurb: 'Sizes, glides and a launch sequence.',
    minutes: 4,
    accent: '#FFBF00',
    level: 'Fun',
    state: COUNTDOWN_STATE,
    routineLabel: 'Load the launch',
    intro:
      'Sequencing is what blocks are best at: grow the rocket, wait, then fly it off the top of the stage.',
    steps: [
      {
        title: 'Set the scene',
        body: 'Deep space as the backdrop and the rocket as the sprite.',
        snippet: state([switchBackdrop('space'), switchCostume('rocket')]),
      },
      {
        title: 'Grow the rocket',
        body: 'Repeat “change size by 10” a few times with a wait in between.',
        snippet: state([repeat(3, [changeSize(10), wait(0.5)])]),
      },
      {
        title: 'Launch',
        body: 'Glide up the stage, then say the message.',
        snippet: state([glide(1, 0, 150), say('Blast off!', 2)]),
      },
    ],
    challenges: [
      'Add a drum roll with the clap sound before launch.',
      'Count down out loud using a repeat loop and a variable.',
      'Land the rocket on the moon backdrop afterwards.',
    ],
  },
  {
    id: 'sound-board',
    title: 'Drum machine',
    blurb: 'Four keys, four drums, one beat.',
    minutes: 3,
    accent: '#59C059',
    level: 'Fun',
    state: SOUNDBOARD_STATE,
    routineLabel: 'Load the drum machine',
    intro:
      'Every sound in the library is made with the browser itself, so a drum kit needs no downloads.',
    steps: [
      {
        title: 'Pick a drum',
        body: 'In the Sound category, open the dropdown and pick Kick drum.',
        snippet: state([playSound('drum')]),
      },
      {
        title: 'Put it on a key',
        body: 'Wrap the sound in “when a key pressed”. A, S, D and F are good drum keys.',
        snippet: state([whenKey('a', [playSound('drum')])]),
      },
      {
        title: 'Add a visual',
        body: 'Change the size down and back up so the sprite looks like it is being hit.',
        snippet: state([whenKey('s', [playSound('snare'), changeSize(-8), changeSize(8)])]),
      },
    ],
    challenges: [
      'Add a hi-hat on every key press.',
      'Play the cymbal when the timer passes 10 seconds.',
      'Make a song by putting four sounds in a repeat loop.',
    ],
  },
  {
    id: 'clock',
    title: 'Read the clock',
    blurb: 'The current hour, minute and second.',
    minutes: 3,
    accent: '#9966FF',
    level: 'Intermediate',
    state: TIME_STATE,
    routineLabel: 'Load the clock',
    intro:
      'The current time block reports the real clock on your computer. Join it with words to build a sentence.',
    steps: [
      {
        title: 'Read the hour',
        body: 'Pick “current hour” from the dropdown. It reports a number from 0 to 23.',
        snippet: state([sayValue(join(word('The hour is '), currentValue('HOUR')), 2)]),
      },
      {
        title: 'Add minutes',
        body: 'Repeat with the minute block to make a proper time.',
        snippet: state([sayValue(join(word('The minute is '), currentValue('MINUTE')), 2)]),
      },
      {
        title: 'A greeting',
        body: 'Use an if block: when the hour is under 12, say good morning.',
        snippet: state([
          ifThen(compare(currentValue('HOUR'), 'LT', num(12)), [say('Good morning!', 2)]),
        ]),
      },
    ],
    challenges: [
      'Show the day of the week.',
      'Build a digital clock that updates in a forever loop.',
      'Say “goodnight” after 8pm.',
    ],
  },
]

export const findTutorial = (id) => TUTORIALS.find((tutorial) => tutorial.id === id)

export const NEW_PROJECT_STATE = state([whenFlag([])])

export const STARTER_STATE = CLICKER_STATE

export { ELF_DANCE_ROUTINE, ELF_DANCE_STATE }
