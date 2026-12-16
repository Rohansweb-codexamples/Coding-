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


## Christmas sprite and backdrop library

The Christmas sprite library also includes selected elf, sleigh, reindeer and
workshop artwork from **Google Santa Tracker for Web**:
- `static/scenes/elfexpress/img/` (elves, Rudolph and workshop background)
- `static/img/sleigh/` (Santa's sleigh artwork)
- `static/scenes/demoscene/img/easteregg-wrangler-reindeer*.svg` (reindeer artwork)

These Google image assets are licensed **CC-BY 4.0**. Copyright Google LLC.
Source: https://github.com/google/santa-tracker-web

Christmas backdrops and additional workshop art are loaded from the user's
Rohans Web repositories:
- https://github.com/Rohansweb-codexamples/Xmas
- https://github.com/Rohansweb-codexamples/Xmasgames

The repository-owned assets are used as project artwork; their source files
remain in those repositories.


Additional Christmas artwork in the sprite and backdrop library:
- More elves (front and side views), Rudolph, sleigh and reindeer from Google Santa Tracker.
- Elf, polar bear, sheep, rabbit, nutcracker and penguin PNGs from the Rohans Web Xmas repository.
- Snowy mountain forest and tree backdrops from Rohans Web Xmasgames.


## Additional Google Santa Tracker music and rhythm loops

The sound library includes additional original audio from Google's Santa Tracker for Web:
- Elf Dance tracks: Billboard Pop, Trap, Dancehall, Funk Pop and EDM Pop
- Village Lounge, Village Retro and Game Lounge
- Wrap Battle loop tracks
- Bass L1/L2 and Drums L1/L2 rhythm stems

These recordings are served from the original
[Google Santa Tracker Web repository](https://github.com/google/santa-tracker-web)
and are licensed CC BY 4.0. Copyright Google LLC. The Try music preview can
layer the bass and drum loops over a selected song; the tempo is adjusted to
the selected track's BPM. Attribution and licence details:
https://creativecommons.org/licenses/by/4.0/
