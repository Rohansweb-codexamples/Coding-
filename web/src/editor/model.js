// Project shape shared by the editor, the stage and the runtime.
//
// A project owns a list of sprites. Every sprite carries its own blocks,
// costumes and sounds, so switching sprites in the editor switches the code.

import { DEFAULT_BACKDROP, DEFAULT_SPRITE } from './sprites.js'

export const newId = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const EMPTY_BLOCKS = { blocks: { languageVersion: 0, blocks: [] } }

export function newSprite(name, costume = DEFAULT_SPRITE) {
  return {
    id: newId(),
    name,
    x: 0,
    y: 0,
    dir: 90,
    size: 100,
    visible: true,
    costume,
    costumes: [costume],
    sounds: [],
    blocks: null,
  }
}

export function spriteList(project) {
  return (project && project.sprites) || []
}

export function findSprite(project, id) {
  return spriteList(project).find((sprite) => sprite.id === id) || null
}

const withDefaults = (sprite, index) => {
  const costume = sprite.costume || DEFAULT_SPRITE
  const costumes = Array.isArray(sprite.costumes) && sprite.costumes.length ? sprite.costumes : [costume]
  return {
    ...newSprite(sprite.name || `Sprite${index + 1}`, costume),
    ...sprite,
    costume: costumes.includes(costume) ? costume : costumes[0],
    costumes,
    sounds: Array.isArray(sprite.sounds) ? sprite.sounds : [],
  }
}

// Older projects stored a single sprite as `blocks` + `assets`. Lift them into
// the sprite list so nothing a learner made is lost.
export function normalizeProject(loaded) {
  const assets = Array.isArray(loaded.assets) ? loaded.assets : []
  let sprites = Array.isArray(loaded.sprites) ? loaded.sprites.filter(Boolean) : []
  if (!sprites.length) {
    sprites = [{ ...newSprite('Sprite1', loaded.costume || DEFAULT_SPRITE), blocks: loaded.blocks || null }]
  }
  sprites = sprites.map(withDefaults)
  const backdrops = Array.isArray(loaded.backdrops) && loaded.backdrops.length
    ? loaded.backdrops
    : [loaded.backdrop || DEFAULT_BACKDROP]
  const backdrop = backdrops.includes(loaded.backdrop) ? loaded.backdrop : backdrops[0]
  return { ...loaded, assets, sprites, backdrops, backdrop }
}

export function uniqueName(sprites, base) {
  const taken = new Set(sprites.map((sprite) => sprite.name))
  if (!taken.has(base)) return base
  let index = 2
  while (taken.has(`${base}${index}`)) index += 1
  return `${base}${index}`
}
