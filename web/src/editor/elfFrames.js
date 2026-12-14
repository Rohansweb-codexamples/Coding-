// Dance frames and stage geometry derived from Google Santa Tracker’s
// "Code Boogie" scene (static/scenes/codeboogie/js/animation_data.js).
// Images: © Google LLC, licensed CC-BY 4.0 — see CREDITS.md.

export const CANVAS_W = 622
export const CANVAS_H = 512
export const FLOOR_Y = 464
const STAGE_OFFSET_X = 265
const STAGE_OFFSET_Y = 35

export const FRAME_DIR = '/frames/green/'
export const FRAMES_PER_SHEET = 24

// name: [frame width, frame height, offset x, offset y] inside the 1152x648 stage
const SHEETS = {
  clap_0: [255, 346, 450, 153],
  clap_1: [259, 347, 446, 153],
  fail_0: [285, 346, 411, 153],
  fail_1: [293, 328, 409, 171],
  floss_0: [222, 345, 449, 154],
  floss_1: [245, 342, 465, 157],
  floss_2: [248, 343, 454, 156],
  floss_3: [256, 343, 454, 156],
  hip_0: [198, 350, 468, 150],
  hip_1: [194, 349, 486, 150],
  hiphop_0: [196, 345, 476, 154],
  hiphop_1: [196, 309, 476, 190],
  hiphop_2: [196, 309, 476, 190],
  hiphop_3: [196, 334, 476, 165],
  idle_0: [190, 348, 481, 151],
  jump_0: [275, 459, 441, 40],
  jump_1: [261, 457, 437, 42],
  mchammer_0: [258, 345, 414, 154],
  mchammer_1: [248, 309, 360, 190],
  mchammer_2: [251, 313, 368, 186],
  mchammer_3: [243, 343, 429, 156],
  pointLeft_0: [194, 345, 472, 154],
  pointLeft_1: [282, 345, 459, 156],
  pointRight_0: [240, 345, 474, 154],
  pointRight_1: [242, 340, 474, 159],
  pony_0: [205, 363, 464, 136],
  pony_1: [205, 363, 464, 136],
  pony_2: [205, 363, 464, 136],
  pony_3: [205, 364, 464, 135],
  pony_4: [205, 345, 464, 154],
  splits_0: [223, 345, 443, 144],
  splits_1: [247, 367, 433, 144],
  splits_2: [249, 354, 421, 172],
  splits_3: [180, 346, 486, 154],
  stepLeft_0: [305, 362, 396, 139],
  stepLeft_1: [338, 387, 328, 112],
  stepRight_0: [266, 345, 478, 154],
  stepRight_1: [257, 344, 493, 155],
  watch_0: [200, 346, 466, 153],
  watch_1: [189, 345, 476, 154],
}

export const MOVES = {
  clap: { label: "clap", frames: 48 },
  floss: { label: "floss", frames: 96 },
  hip: { label: "hip shake", frames: 48 },
  hiphop: { label: "hip hop", frames: 96 },
  jump: { label: "jump", frames: 48 },
  mchammer: { label: "mc hammer", frames: 96 },
  pointLeft: { label: "point left", frames: 48 },
  pointRight: { label: "point right", frames: 48 },
  pony: { label: "pony", frames: 104 },
  splits: { label: "splits", frames: 96 },
  stepLeft: { label: "step left", frames: 48 },
  stepRight: { label: "step right", frames: 48 },
  idle: { label: "idle", frames: 12 },
  watch: { label: "watch", frames: 48 },
  fail: { label: "oops", frames: 48 },
}

export const DANCE_MOVES = ["clap","floss","hip","hiphop","jump","mchammer","pointLeft","pointRight","pony","splits","stepLeft","stepRight"]
export const POSES = ["clap","floss","hip","hiphop","jump","mchammer","pointLeft","pointRight","pony","splits","stepLeft","stepRight","idle","watch","fail"]

export const FRAME_SOURCES = Object.keys(SHEETS).map((name) => FRAME_DIR + name + '.png')

export function frameFor(move, index) {
  const def = MOVES[move] || MOVES.idle
  const total = def.frames
  const i = ((Math.floor(index) % total) + total) % total
  const sheetIndex = Math.floor(i / FRAMES_PER_SHEET)
  const sprite = move + '_' + sheetIndex
  const sheet = SHEETS[sprite] || SHEETS.idle_0
  const [w, h, ox, oy] = sheet
  return {
    sprite,
    src: FRAME_DIR + sprite + '.png',
    sx: (i % FRAMES_PER_SHEET) * w,
    sy: 0,
    w,
    h,
    dx: ox - STAGE_OFFSET_X,
    dy: oy - STAGE_OFFSET_Y,
  }
}

export function moveLabel(move) {
  return (MOVES[move] && MOVES[move].label) || move
}
