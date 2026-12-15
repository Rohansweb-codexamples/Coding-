// Block definitions, the toolbox and the workspace theme.

import * as Blockly from 'blockly'
import 'blockly/blocks'
import { MOVES, DANCE_MOVES, POSES } from './elfFrames.js'
import { costumeChoices, soundChoices, backdropChoices } from './assets.js'

export const COLORS = {
  events: '#FFBF00',
  motion: '#4C97FF',
  looks: '#9966FF',
  sound: '#CF63CF',
  control: '#FFAB19',
  sensing: '#5CB1D6',
  operators: '#59C059',
  variables: '#FF8C1A',
  dance: '#E64BA0',
}

const moveOptions = DANCE_MOVES.map((id) => [MOVES[id].label, id])
const poseOptions = POSES.map((id) => [MOVES[id].label, id])

const keyOptions = [
  ['space', 'space'],
  ['up arrow', 'up arrow'],
  ['down arrow', 'down arrow'],
  ['left arrow', 'left arrow'],
  ['right arrow', 'right arrow'],
  ['a', 'a'],
  ['b', 'b'],
  ['c', 'c'],
  ['d', 'd'],
  ['s', 's'],
  ['w', 'w'],
  ['x', 'x'],
  ['z', 'z'],
  ['enter', 'enter'],
]

const currentOptions = [
  ['year', 'YEAR'],
  ['month', 'MONTH'],
  ['date', 'DATE'],
  ['day of week', 'DAY'],
  ['hour', 'HOUR'],
  ['minute', 'MINUTE'],
  ['second', 'SECOND'],
]

// Dynamic dropdowns: the options function is re-evaluated every time the menu
// opens, so newly uploaded files show up without redefining blocks.
let assetSource = () => []

export function setAssetSource(source) {
  assetSource = source
}

// The dropdowns follow the selected sprite: its own costumes, sounds and the
// names of the sprites it can sense.
let blockScope = { sprites: ['Sprite1'], sounds: [], costumes: [], backdrops: [] }

export function setBlockScope(scope) {
  blockScope = { ...blockScope, ...scope }
}

const spriteOptions = () => blockScope.sprites.map((name) => [name, name])
const costumeOptions = () => costumeChoices(assetSource(), blockScope.costumes)
const backdropOptions = () => backdropChoices(assetSource(), blockScope.backdrops)
const soundOptions = () => soundChoices(assetSource(), blockScope.sounds)

Blockly.common.defineBlocksWithJsonArray([
  // ------------------------------------------------------------- events
  {
    type: 'event_whenflagclicked',
    message0: 'when %1 clicked',
    args0: [{ type: 'field_label', name: 'START', text: 'start' }],
    message1: '%1',
    args1: [{ type: 'input_statement', name: 'DO' }],
    colour: COLORS.events,
    tooltip: 'Starts this stack when the start button is pressed.',
  },
  {
    type: 'event_whenkeypressed',
    message0: 'when %1 key pressed',
    args0: [{ type: 'field_dropdown', name: 'KEY', options: keyOptions }],
    message1: '%1',
    args1: [{ type: 'input_statement', name: 'DO' }],
    colour: COLORS.events,
  },
  {
    type: 'event_whenthisspriteclicked',
    message0: 'when this sprite clicked',
    message1: '%1',
    args1: [{ type: 'input_statement', name: 'DO' }],
    colour: COLORS.events,
  },

  // ------------------------------------------------------------- motion
  {
    type: 'motion_movesteps',
    message0: 'move %1 steps',
    args0: [{ type: 'input_value', name: 'STEPS' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.motion,
  },
  {
    type: 'motion_turnright',
    message0: 'turn right %1 degrees',
    args0: [{ type: 'input_value', name: 'DEGREES' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.motion,
  },
  {
    type: 'motion_turnleft',
    message0: 'turn left %1 degrees',
    args0: [{ type: 'input_value', name: 'DEGREES' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.motion,
  },
  {
    type: 'motion_pointindirection',
    message0: 'point in direction %1',
    args0: [{ type: 'input_value', name: 'DEGREES' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.motion,
    tooltip: '90 points right, 0 points up, 180 points left.',
  },
  {
    type: 'motion_gotoxy',
    message0: 'go to x: %1 y: %2',
    args0: [
      { type: 'input_value', name: 'X' },
      { type: 'input_value', name: 'Y' },
    ],
    inputsInline: true,
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.motion,
  },
  {
    type: 'motion_glidesecstoxy',
    message0: 'glide %1 secs to x: %2 y: %3',
    args0: [
      { type: 'input_value', name: 'SECS' },
      { type: 'input_value', name: 'X' },
      { type: 'input_value', name: 'Y' },
    ],
    inputsInline: true,
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.motion,
  },
  {
    type: 'motion_changexby',
    message0: 'change x by %1',
    args0: [{ type: 'input_value', name: 'DX' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.motion,
  },
  {
    type: 'motion_setx',
    message0: 'set x to %1',
    args0: [{ type: 'input_value', name: 'X' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.motion,
  },
  {
    type: 'motion_changeyby',
    message0: 'change y by %1',
    args0: [{ type: 'input_value', name: 'DY' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.motion,
  },
  {
    type: 'motion_sety',
    message0: 'set y to %1',
    args0: [{ type: 'input_value', name: 'Y' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.motion,
  },
  {
    type: 'motion_ifonedgebounce',
    message0: 'if on edge, bounce',
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.motion,
  },

  // -------------------------------------------------------------- looks
  {
    type: 'looks_sayforsecs',
    message0: 'say %1 for %2 seconds',
    args0: [
      { type: 'input_value', name: 'MESSAGE' },
      { type: 'input_value', name: 'SECS' },
    ],
    inputsInline: true,
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.looks,
  },
  {
    type: 'looks_say',
    message0: 'say %1',
    args0: [{ type: 'input_value', name: 'MESSAGE' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.looks,
  },
  {
    type: 'looks_thinkforsecs',
    message0: 'think %1 for %2 seconds',
    args0: [
      { type: 'input_value', name: 'MESSAGE' },
      { type: 'input_value', name: 'SECS' },
    ],
    inputsInline: true,
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.looks,
  },
  {
    type: 'looks_show',
    message0: 'show',
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.looks,
  },
  {
    type: 'looks_hide',
    message0: 'hide',
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.looks,
  },
  {
    type: 'looks_setsizeto',
    message0: 'set size to %1 %%',
    args0: [{ type: 'input_value', name: 'SIZE' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.looks,
  },
  {
    type: 'looks_changesizeby',
    message0: 'change size by %1',
    args0: [{ type: 'input_value', name: 'CHANGE' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.looks,
  },
  {
    type: 'looks_nextcostume',
    message0: 'next costume',
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.looks,
  },
  {
    type: 'looks_switchbackdroptoandwait',
    message0: 'switch backdrop to %1 and wait',
    args0: [{ type: 'field_dropdown', name: 'BACKDROP', options: () => backdropOptions() }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.looks,
    tooltip: 'Changes the stage backdrop, then carries on.',
  },

  // -------------------------------------------------------------- sound
  {
    type: 'sound_play',
    message0: 'play sound %1 until done',
    args0: [{ type: 'field_dropdown', name: 'SOUND', options: () => soundOptions() }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.sound,
  },
  {
    type: 'sound_loop',
    message0: 'start sound %1 on a loop',
    args0: [{ type: 'field_dropdown', name: 'SOUND', options: () => soundOptions() }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.sound,
  },
  {
    type: 'sound_stopallsounds',
    message0: 'stop all sounds',
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.sound,
  },
  {
    type: 'sound_setvolume',
    message0: 'set volume to %1 %%',
    args0: [{ type: 'input_value', name: 'VOLUME' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.sound,
  },
  {
    type: 'sound_changevolume',
    message0: 'change volume by %1',
    args0: [{ type: 'input_value', name: 'CHANGE' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.sound,
  },

  // ------------------------------------------------------------ control
  {
    type: 'control_wait',
    message0: 'wait %1 seconds',
    args0: [{ type: 'input_value', name: 'SECS' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.control,
  },
  {
    type: 'control_if',
    message0: 'if %1 then',
    args0: [{ type: 'input_value', name: 'CONDITION', check: 'Boolean' }],
    message1: 'then %1',
    args1: [{ type: 'input_statement', name: 'DO' }],
    inputsInline: false,
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.control,
    tooltip: 'Runs the blocks inside only when the condition is true.',
  },
  {
    type: 'control_if_else',
    message0: 'if %1 then',
    args0: [{ type: 'input_value', name: 'CONDITION', check: 'Boolean' }],
    message1: 'then %1',
    args1: [{ type: 'input_statement', name: 'DO' }],
    message2: 'else %1',
    args2: [{ type: 'input_statement', name: 'ELSE' }],
    inputsInline: false,
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.control,
    tooltip: 'Picks one of two paths, depending on the condition.',
  },
  {
    type: 'control_waituntil',
    message0: 'wait until %1',
    args0: [{ type: 'input_value', name: 'CONDITION', check: 'Boolean' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.control,
  },
  {
    type: 'control_repeat_until',
    message0: 'repeat until %1',
    args0: [{ type: 'input_value', name: 'CONDITION', check: 'Boolean' }],
    message1: '%1',
    args1: [{ type: 'input_statement', name: 'DO' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.control,
  },
  {
    type: 'control_stopall',
    message0: 'stop all scripts',
    previousStatement: null,
    colour: COLORS.control,
    tooltip: 'Stops every script, like the stop button.',
  },

  {
    type: 'control_forever',
    message0: 'forever',
    message1: '%1',
    args1: [{ type: 'input_statement', name: 'DO' }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.control,
    tooltip: 'Repeats the blocks inside until the stop button is pressed.',
  },

  // ------------------------------------------------------------ sensing
  {
    type: 'sensing_keypressed',
    message0: 'key %1 pressed?',
    args0: [{ type: 'field_dropdown', name: 'KEY', options: keyOptions }],
    output: 'Boolean',
    colour: COLORS.sensing,
  },
  {
    type: 'sensing_mousedown',
    message0: 'mouse down?',
    output: 'Boolean',
    colour: COLORS.sensing,
  },
  {
    type: 'sensing_touchingedge',
    message0: 'touching edge?',
    output: 'Boolean',
    colour: COLORS.sensing,
  },
  {
    type: 'sensing_touchingsprite',
    message0: 'touching %1 ?',
    args0: [{ type: 'field_dropdown', name: 'TARGET', options: () => spriteOptions() }],
    output: 'Boolean',
    colour: COLORS.sensing,
    tooltip: 'True when this sprite overlaps another sprite on the stage.',
  },
  {
    type: 'sensing_distance',
    message0: 'distance to %1',
    args0: [{ type: 'field_dropdown', name: 'TARGET', options: () => spriteOptions() }],
    output: 'Number',
    colour: COLORS.sensing,
  },
  {
    type: 'sensing_mousex',
    message0: 'mouse x',
    output: 'Number',
    colour: COLORS.sensing,
  },
  {
    type: 'sensing_mousey',
    message0: 'mouse y',
    output: 'Number',
    colour: COLORS.sensing,
  },
  {
    type: 'sensing_timer',
    message0: 'timer',
    output: 'Number',
    colour: COLORS.sensing,
    tooltip: 'Seconds since the last start or reset.',
  },
  {
    type: 'sensing_resettimer',
    message0: 'reset timer',
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.sensing,
  },
  {
    type: 'sensing_current',
    message0: 'current %1',
    args0: [{ type: 'field_dropdown', name: 'UNIT', options: currentOptions }],
    output: 'Number',
    colour: COLORS.sensing,
  },
  {
    type: 'sensing_loudness',
    message0: 'loudness',
    output: 'Number',
    colour: COLORS.sensing,
    tooltip: 'How loud it is right now. Needs the microphone button on the stage.',
  },

  // -------------------------------------------------------------- dance
  {
    type: 'dance_move',
    message0: 'dance %1',
    args0: [{ type: 'field_dropdown', name: 'MOVE', options: moveOptions }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.dance,
    tooltip: 'The elf performs one move — exactly four beats long.',
  },
  {
    type: 'dance_freestyle',
    message0: 'dance freestyle until stopped',
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.dance,
    tooltip: 'Keeps throwing random moves until the stop button.',
  },
  {
    type: 'dance_stop',
    message0: 'stop dancing',
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.dance,
  },
  {
    type: 'dance_pose',
    message0: 'hold pose %1',
    args0: [{ type: 'field_dropdown', name: 'POSE', options: poseOptions }],
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.dance,
  },
  {
    type: 'dance_waitbeat',
    message0: 'wait for next beat',
    previousStatement: null,
    nextStatement: null,
    colour: COLORS.dance,
    tooltip: 'Lines your code up with the music.',
  },
])

// Costume and backdrop dropdowns are defined by hand because their options are
// dynamic — they list every built-in sprite plus the project's own uploads.
Blockly.common.defineBlocks({
  looks_switchcostumeto: {
    init() {
      this.jsonInit({
        type: 'looks_switchcostumeto',
        message0: 'switch costume to %1',
        args0: [
          {
            type: 'field_dropdown',
            name: 'COSTUME',
            options: () => costumeOptions(),
          },
        ],
        previousStatement: null,
        nextStatement: null,
        colour: COLORS.looks,
        tooltip: 'Changes the sprite to any look in the sprite library.',
      })
    },
  },
  looks_switchbackdrop: {
    init() {
      this.jsonInit({
        type: 'looks_switchbackdrop',
        message0: 'switch backdrop to %1',
        args0: [
          {
            type: 'field_dropdown',
            name: 'BACKDROP',
            options: () => backdropOptions(),
          },
        ],
        previousStatement: null,
        nextStatement: null,
        colour: COLORS.looks,
      })
    },
  },
})

export const theme = Blockly.Theme.defineTheme('blockwave', {
  base: Blockly.Themes.Classic,
  componentStyles: {
    workspaceBackgroundColour: '#f7f8fd',
    toolboxBackgroundColour: '#111731',
    toolboxForegroundColour: '#eef2ff',
    flyoutBackgroundColour: '#1b2242',
    flyoutForegroundColour: '#eef2ff',
    flyoutOpacity: 1,
    scrollbarColour: '#b7c0dc',
    scrollbarOpacity: 0.6,
    insertionMarkerColour: '#ff4fa3',
    insertionMarkerOpacity: 0.45,
    cursorColour: '#ff4fa3',
  },
  fontStyle: { family: 'Nunito, system-ui, sans-serif', weight: '700' },
})

const number = (value) => ({ shadow: { type: 'math_number', fields: { NUM: value } } })
const word = (value) => ({ shadow: { type: 'text', fields: { TEXT: value } } })

export const toolbox = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: '◉ Events',
      colour: COLORS.events,
      contents: [
        { kind: 'block', type: 'event_whenflagclicked' },
        { kind: 'block', type: 'event_whenkeypressed' },
        { kind: 'block', type: 'event_whenthisspriteclicked' },
      ],
    },
    {
      kind: 'category',
      name: '➤ Motion',
      colour: COLORS.motion,
      contents: [
        { kind: 'block', type: 'motion_movesteps', inputs: { STEPS: number(10) } },
        { kind: 'block', type: 'motion_turnright', inputs: { DEGREES: number(15) } },
        { kind: 'block', type: 'motion_turnleft', inputs: { DEGREES: number(15) } },
        { kind: 'block', type: 'motion_pointindirection', inputs: { DEGREES: number(90) } },
        { kind: 'block', type: 'motion_gotoxy', inputs: { X: number(0), Y: number(0) } },
        {
          kind: 'block',
          type: 'motion_glidesecstoxy',
          inputs: { SECS: number(1), X: number(100), Y: number(0) },
        },
        { kind: 'block', type: 'motion_changexby', inputs: { DX: number(10) } },
        { kind: 'block', type: 'motion_setx', inputs: { X: number(0) } },
        { kind: 'block', type: 'motion_changeyby', inputs: { DY: number(10) } },
        { kind: 'block', type: 'motion_sety', inputs: { Y: number(0) } },
        { kind: 'block', type: 'motion_ifonedgebounce' },
      ],
    },
    {
      kind: 'category',
      name: '✦ Looks',
      colour: COLORS.looks,
      contents: [
        { kind: 'block', type: 'looks_sayforsecs', inputs: { MESSAGE: word('Hello!'), SECS: number(2) } },
        { kind: 'block', type: 'looks_say', inputs: { MESSAGE: word('Hello!') } },
        { kind: 'block', type: 'looks_thinkforsecs', inputs: { MESSAGE: word('Hmm…'), SECS: number(2) } },
        { kind: 'block', type: 'looks_switchcostumeto' },
        { kind: 'block', type: 'looks_nextcostume' },
        { kind: 'block', type: 'looks_switchbackdrop' },
        { kind: 'block', type: 'looks_switchbackdroptoandwait' },
        { kind: 'block', type: 'looks_setsizeto', inputs: { SIZE: number(100) } },
        { kind: 'block', type: 'looks_changesizeby', inputs: { CHANGE: number(10) } },
        { kind: 'block', type: 'looks_show' },
        { kind: 'block', type: 'looks_hide' },
      ],
    },
    {
      kind: 'category',
      name: '♫ Sound',
      colour: COLORS.sound,
      contents: [
        { kind: 'block', type: 'sound_play' },
        { kind: 'block', type: 'sound_loop' },
        { kind: 'block', type: 'sound_stopallsounds' },
        { kind: 'block', type: 'sound_setvolume', inputs: { VOLUME: number(100) } },
        { kind: 'block', type: 'sound_changevolume', inputs: { CHANGE: number(-10) } },
      ],
    },
    {
      kind: 'category',
      name: '↻ Control',
      colour: COLORS.control,
      contents: [
        { kind: 'block', type: 'control_wait', inputs: { SECS: number(1) } },
        { kind: 'sep', gap: 20 },
        { kind: 'block', type: 'controls_repeat', fields: { TIMES: 4 } },
        { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: number(4) } },
        { kind: 'sep', gap: 28 },
        { kind: 'block', type: 'control_if' },
        { kind: 'sep', gap: 34 },
        { kind: 'block', type: 'control_if_else' },
        { kind: 'sep', gap: 28 },
        { kind: 'block', type: 'control_waituntil' },
        { kind: 'block', type: 'control_repeat_until' },
        { kind: 'block', type: 'controls_whileUntil' },
        { kind: 'sep', gap: 28 },
        { kind: 'block', type: 'control_forever' },
        { kind: 'block', type: 'control_stopall' },
      ],
    },
    {
      kind: 'category',
      name: '⌕ Sensing',
      colour: COLORS.sensing,
      contents: [
        { kind: 'block', type: 'sensing_keypressed' },
        { kind: 'block', type: 'sensing_mousedown' },
        { kind: 'block', type: 'sensing_touchingedge' },
        { kind: 'block', type: 'sensing_touchingsprite' },
        { kind: 'block', type: 'sensing_distance' },
        { kind: 'block', type: 'sensing_mousex' },
        { kind: 'block', type: 'sensing_mousey' },
        { kind: 'block', type: 'sensing_timer' },
        { kind: 'block', type: 'sensing_resettimer' },
        { kind: 'block', type: 'sensing_current' },
        { kind: 'block', type: 'sensing_loudness' },
      ],
    },
    {
      kind: 'category',
      name: '∑ Operators',
      colour: COLORS.operators,
      contents: [
        { kind: 'block', type: 'math_arithmetic', inputs: { A: number(1), B: number(1) } },
        { kind: 'block', type: 'logic_compare' },
        { kind: 'block', type: 'logic_operation' },
        { kind: 'block', type: 'logic_negate' },
        { kind: 'block', type: 'math_random_int', inputs: { FROM: number(1), TO: number(10) } },
        { kind: 'block', type: 'math_random_float' },
        { kind: 'block', type: 'math_round', inputs: { NUM: number(1.4) } },
        { kind: 'block', type: 'math_single', inputs: { NUM: number(9) } },
        { kind: 'block', type: 'math_modulo', inputs: { DIVIDEND: number(10), DIVISOR: number(3) } },
        { kind: 'block', type: 'text_join' },
        { kind: 'block', type: 'text_length', inputs: { VALUE: word('hello') } },
      ],
    },
    {
      kind: 'category',
      name: '▤ Variables',
      colour: COLORS.variables,
      custom: 'VARIABLE',
    },
    {
      kind: 'category',
      name: '♬ Dance',
      colour: COLORS.dance,
      contents: [
        { kind: 'block', type: 'dance_move' },
        { kind: 'block', type: 'dance_pose' },
        { kind: 'block', type: 'dance_freestyle' },
        { kind: 'block', type: 'dance_waitbeat' },
        { kind: 'block', type: 'dance_stop' },
      ],
    },
  ],
}
