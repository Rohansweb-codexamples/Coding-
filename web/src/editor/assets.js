// Music and asset helpers shared by the editor UI and the block runtime.
// All tracks are the original Code Boogie / Elf Dance loops from
// Google Santa Tracker (CC-BY 4.0) — see CREDITS.md.

export const TRACKS = {
  'boogie-120': { label: 'Code Boogie 120', src: '/audio/boogie-120.mp3', bpm: 120 },
  'boogie-130': { label: 'Code Boogie 130', src: '/audio/boogie-130.mp3', bpm: 130 },
  'boogie-140': { label: 'Code Boogie 140 (rap)', src: '/audio/boogie-140-rap.mp3', bpm: 140 },
  'funk-pop': { label: 'Elf funk pop', src: '/audio/funk-pop.mp3', bpm: 106 },
  'edm-pop': { label: 'Elf EDM pop', src: '/audio/edm-pop.mp3', bpm: 103 },
  'idle-loop': { label: 'Chill loop', src: '/audio/idle-loop.mp3', bpm: 100 },
}

export const ELF_COSTUME = 'elf'

export function costumeChoices(assets = []) {
  const choices = [['elf (dance frames)', ELF_COSTUME]]
  for (const asset of assets) {
    if (asset.kind === 'costume') choices.push([asset.name, asset.id])
  }
  return choices
}

export function soundChoices(assets = []) {
  const choices = Object.entries(TRACKS).map(([id, track]) => [track.label, id])
  for (const asset of assets) {
    if (asset.kind === 'sound') choices.push([asset.name, asset.id])
  }
  return choices
}

export function assetLabel(assets, id) {
  const asset = assets.find((item) => item.id === id)
  return asset ? asset.name : id
}
