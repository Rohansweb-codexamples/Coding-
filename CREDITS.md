# Elf dance frames and music

All dance frames and every music loop in this project come from
**[Google Santa Tracker for Web](https://github.com/google/santa-tracker-web)**,
specifically the **Code Boogie** scene and its Elf Dance tracks.

- Images: `static/scenes/codeboogie/img/steps/green/*.png` → `web/public/frames/green/`
- Music: `static/audio/*Codeboogie*.mp3`, `*elf_dance_*.mp3`, `*poseboogie_idle_loop.mp3` → `web/public/audio/`

Image and audio files in that repository are licensed **CC-BY 4.0**
(see the LICENSE file in the Santa Tracker repository). Copyright Google LLC.
Frame geometry and animation timing are derived from
`static/scenes/codeboogie/js/animation_data.js` and `animation.js`
(Apache License 2.0).

Everything else in this project — the editor, runtime, tutorials and UI — is
original work. Blocks are powered by [Blockly](https://developers.google.com/blockly)
(Apache License 2.0).
