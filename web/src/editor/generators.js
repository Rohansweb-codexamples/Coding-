// Turns the block workspace into runnable JavaScript.
//
// Every program body becomes `async (rt) => { ... }` so primitives can await
// real time, and loops yield a tick so a runaway loop can never freeze the tab.

import { javascriptGenerator } from 'blockly/javascript'
import { MOVES } from './elfFrames.js'

const NONE = 99
const statement = (code) => `${code};\n`
const num = (block, generator, name, fallback) =>
  generator.valueToCode(block, name, NONE) || fallback
const text = (block, generator, name, fallback) =>
  generator.valueToCode(block, name, NONE) || fallback
const quote = (value) => JSON.stringify(String(value ?? ''))

// Variable fields hold an id, but the runtime keys its values by name, so a
// variable called "score" is the same "score" in every sprite and tutorial.
const varName = (block) => {
  const field = block.getField('VAR')
  if (field && typeof field.getText === 'function') return field.getText()
  const id = block.getFieldValue('VAR')
  const variable = block.workspace && block.workspace.getVariableById(id)
  return variable ? variable.name : id
}

const g = javascriptGenerator

// Hats are the entry points; the runner uses the statement input directly.
g.forBlock.event_whenflagclicked = () => ''
g.forBlock.event_whenkeypressed = () => ''
g.forBlock.event_whenthisspriteclicked = () => ''

// ------------------------------------------------------------------ dance
g.forBlock.dance_move = (block) => statement(`await rt.dance(${quote(block.getFieldValue('MOVE'))})`)
g.forBlock.dance_pose = (block) => statement(`rt.pose(${quote(block.getFieldValue('POSE'))})`)
g.forBlock.dance_freestyle = () => statement('await rt.freestyle()')
g.forBlock.dance_stop = () => statement('rt.stopDancing()')
g.forBlock.dance_waitbeat = () => statement('await rt.waitBeat()')

// ----------------------------------------------------------------- motion
g.forBlock.motion_movesteps = (block, generator) =>
  statement(`await rt.move(${num(block, generator, 'STEPS', '10')})`)
g.forBlock.motion_turnright = (block, generator) =>
  statement(`await rt.turn(${num(block, generator, 'DEGREES', '15')})`)
g.forBlock.motion_turnleft = (block, generator) =>
  statement(`await rt.turn(-(${num(block, generator, 'DEGREES', '15')}))`)
g.forBlock.motion_gotoxy = (block, generator) =>
  statement(`await rt.goto(${num(block, generator, 'X', '0')}, ${num(block, generator, 'Y', '0')})`)
g.forBlock.motion_glidesecstoxy = (block, generator) =>
  statement(
    `await rt.glide(${num(block, generator, 'SECS', '1')}, ${num(block, generator, 'X', '0')}, ${num(
      block,
      generator,
      'Y',
      '0',
    )})`,
  )
g.forBlock.motion_changexby = (block, generator) =>
  statement(`rt.changeX(${num(block, generator, 'DX', '10')})`)
g.forBlock.motion_setx = (block, generator) =>
  statement(`rt.setX(${num(block, generator, 'X', '0')})`)
g.forBlock.motion_changeyby = (block, generator) =>
  statement(`rt.changeY(${num(block, generator, 'DY', '10')})`)
g.forBlock.motion_sety = (block, generator) =>
  statement(`rt.setY(${num(block, generator, 'Y', '0')})`)
g.forBlock.motion_pointindirection = (block, generator) =>
  statement(`await rt.point(${num(block, generator, 'DEGREES', '90')})`)
g.forBlock.motion_ifonedgebounce = () => statement('await rt.bounce()')

// ------------------------------------------------------------------ looks
g.forBlock.looks_sayforsecs = (block, generator) =>
  statement(
    `await rt.say(${text(block, generator, 'MESSAGE', "''")}, ${num(block, generator, 'SECS', '2')})`,
  )
g.forBlock.looks_say = (block, generator) =>
  statement(`await rt.say(${text(block, generator, 'MESSAGE', "''")})`)
g.forBlock.looks_thinkforsecs = (block, generator) =>
  statement(
    `await rt.think(${text(block, generator, 'MESSAGE', "''")}, ${num(block, generator, 'SECS', '2')})`,
  )
g.forBlock.looks_show = () => statement('rt.show()')
g.forBlock.looks_hide = () => statement('rt.hide()')
g.forBlock.looks_setsizeto = (block, generator) =>
  statement(`rt.setSize(${num(block, generator, 'SIZE', '100')})`)
g.forBlock.looks_changesizeby = (block, generator) =>
  statement(`rt.changeSize(${num(block, generator, 'CHANGE', '10')})`)
g.forBlock.looks_nextcostume = () => statement('rt.nextCostume()')
g.forBlock.looks_switchcostumeto = (block) =>
  statement(`rt.switchCostume(${quote(block.getFieldValue('COSTUME'))})`)
g.forBlock.looks_switchbackdrop = (block) =>
  statement(`rt.switchBackdrop(${quote(block.getFieldValue('BACKDROP'))})`)
g.forBlock.looks_switchbackdroptoandwait = (block) =>
  statement(`await rt.switchBackdropAndWait(${quote(block.getFieldValue('BACKDROP'))})`)

// ------------------------------------------------------------------ sound
g.forBlock.sound_play = (block) =>
  statement(`await rt.playSound(${quote(block.getFieldValue('SOUND'))})`)
g.forBlock.sound_loop = (block) => statement(`rt.loopSound(${quote(block.getFieldValue('SOUND'))})`)
g.forBlock.sound_stopallsounds = () => statement('rt.stopSounds()')
g.forBlock.sound_setvolume = (block, generator) =>
  statement(`rt.setVolume(${num(block, generator, 'VOLUME', '100')})`)
g.forBlock.sound_changevolume = (block, generator) =>
  statement(`rt.changeVolume(${num(block, generator, 'CHANGE', '10')})`)

// ---------------------------------------------------------------- control
g.forBlock.control_wait = (block, generator) =>
  statement(`await rt.wait(${num(block, generator, 'SECS', '1')})`)
g.forBlock.control_stopall = () => statement('rt.stopAll()')

g.forBlock.control_if = (block, generator) => {
  const condition = generator.valueToCode(block, 'CONDITION', NONE) || 'false'
  const body = generator.statementToCode(block, 'DO') || ''
  return `if (${condition}) {\n${body}}\n`
}

g.forBlock.control_if_else = (block, generator) => {
  const condition = generator.valueToCode(block, 'CONDITION', NONE) || 'false'
  const body = generator.statementToCode(block, 'DO') || ''
  const alternate = generator.statementToCode(block, 'ELSE') || ''
  return `if (${condition}) {\n${body}} else {\n${alternate}}\n`
}

g.forBlock.control_waituntil = (block, generator) => {
  const condition = generator.valueToCode(block, 'CONDITION', NONE) || 'false'
  return `while (!(${condition})) {\n  await rt.tick();\n}\n`
}

g.forBlock.control_repeat_until = (block, generator) => {
  const condition = generator.valueToCode(block, 'CONDITION', NONE) || 'false'
  const body = generator.statementToCode(block, 'DO') || ''
  return `while (!(${condition})) {\n  await rt.tick();\n${body}}\n`
}

// Loops get an explicit yield so a long or empty loop keeps the page alive.
g.forBlock.controls_forever = (block, generator) => {
  const body = generator.statementToCode(block, 'DO') || ''
  return `while (true) {\n  await rt.tick();\n${body}}\n`
}

g.forBlock.controls_repeat_ext = (block, generator) => {
  const times = num(block, generator, 'TIMES', '0')
  const body = generator.statementToCode(block, 'DO') || ''
  return `for (let _n = 0; _n < ${times}; _n++) {\n  await rt.tick();\n${body}}\n`
}

g.forBlock.controls_repeat = (block, generator) => {
  const times = Number(block.getFieldValue('TIMES')) || 0
  const body = generator.statementToCode(block, 'DO') || ''
  return `for (let _n = 0; _n < ${times}; _n++) {\n  await rt.tick();\n${body}}\n`
}

g.forBlock.controls_whileUntil = (block, generator) => {
  const until = block.getFieldValue('MODE') === 'UNTIL'
  let condition = generator.valueToCode(block, 'BOOL', NONE) || 'false'
  if (until) condition = `!(${condition})`
  const body = generator.statementToCode(block, 'DO') || ''
  return `while (${condition}) {\n  await rt.tick();\n${body}}\n`
}

// ---------------------------------------------------------------- sensing
g.forBlock.sensing_keypressed = (block) => [
  `rt.keyPressed(${quote(block.getFieldValue('KEY'))})`,
  0,
]
g.forBlock.sensing_touchingedge = () => ['rt.touchingEdge()', 0]
g.forBlock.sensing_touchingsprite = (block) => [
  `rt.touchingSprite(${quote(block.getFieldValue('TARGET'))})`,
  0,
]
g.forBlock.sensing_distance = (block) => [
  `rt.distanceTo(${quote(block.getFieldValue('TARGET'))})`,
  0,
]
g.forBlock.sensing_mousedown = () => ['rt.mouseDown()', 0]
g.forBlock.sensing_timer = () => ['rt.timer()', 0]
g.forBlock.sensing_resettimer = () => statement('rt.resetTimer()')
g.forBlock.sensing_current = (block) => [`rt.current(${quote(block.getFieldValue('UNIT'))})`, 0]
g.forBlock.sensing_loudness = () => ['rt.loudness()', 0]
g.forBlock.sensing_mousex = () => ['rt.mouseX()', 0]
g.forBlock.sensing_mousey = () => ['rt.mouseY()', 0]

// -------------------------------------------------------------- variables
g.forBlock.variables_get = (block) => [`rt.getVar(${quote(varName(block))})`, 0]
g.forBlock.variables_set = (block, generator) =>
  statement(`rt.setVar(${quote(varName(block))}, ${num(block, generator, 'VALUE', '0')})`)
g.forBlock.math_change = (block, generator) =>
  statement(`rt.changeVar(${quote(varName(block))}, ${num(block, generator, 'DELTA', '1')})`)

const HAT_LABELS = {
  event_whenflagclicked: 'when start clicked',
  event_whenkeypressed: 'when key pressed',
  event_whenthisspriteclicked: 'when this sprite clicked',
}

const hatBlocks = (workspace) =>
  workspace.getTopBlocks(true).filter((block) => block.type.startsWith('event_'))

export function generatePrograms(workspace) {
  g.init(workspace)
  const programs = []
  for (const hat of hatBlocks(workspace)) {
    const body = g.statementToCode(hat, 'DO') || ''
    let fn
    try {
      fn = new Function(`return async (rt) => {\n${body}\n}`)()
    } catch (error) {
      console.error('[elfcode] could not compile blocks', error)
      continue
    }
    programs.push({
      type: hat.type,
      key: hat.type === 'event_whenkeypressed' ? hat.getFieldValue('KEY') : undefined,
      body: fn,
    })
  }
  return programs
}

export function codeFor(workspace) {
  g.init(workspace)
  const chunks = []
  for (const hat of hatBlocks(workspace)) {
    const body = g.statementToCode(hat, 'DO') || ''
    const label = HAT_LABELS[hat.type] || hat.type
    const extra = hat.type === 'event_whenkeypressed' ? ` (${hat.getFieldValue('KEY')})` : ''
    chunks.push(`// ${label}${extra}\nasync (rt) => {\n${body}}`)
  }
  if (!chunks.length) {
    return '// Drag a “when start clicked” block into the workspace to start.\n// Then snap blocks underneath it and press Run.'
  }
  return chunks.join('\n\n')
}

export function countBlocks(workspace) {
  return workspace.getAllBlocks(false).filter((block) => !block.isInsertionMarker()).length
}

export { MOVES }
