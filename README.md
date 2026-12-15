# Elfcode Studio

A Scratch-style block coding studio. Drag blocks into a workspace, press run, and the
**Code Boogie elf** from Google's Santa Tracker performs your routine in time with real
music.

![Elfcode](web/public/favicon.svg)

## What it does

- **Projects** — create, open, rename, delete. Everything autosaves to the server.
- **Drag-and-drop blocks** — Blockly-powered palette with Events, Dance, Motion, Looks,
  Sound, Control, Sensing, Operators and Variables categories (40+ blocks).
- **A real stage** — the elf is drawn from the original Code Boogie sprite sheets and
  dances in time with the track's BPM. Speech bubbles, costumes, size and motion all work.
- **15 dance moves** — clap, floss, hip shake, hip hop, jump, mc hammer, point left/right,
  pony, splits, step left/right, watch, oops, idle.
- **6 boogie tracks** — Code Boogie 120/130/140, elf funk pop, elf EDM pop and a chill loop.
- **Tutorials** — "Make an elf dance", "Say hello" and "Freestyle party", each with steps
  that hand you the blocks, plus a one-click finished routine.
- **Custom files** — upload your own images (they become costumes in `switch costume to`)
  and sounds (they appear in the sound blocks).
- **Generated code** — a read-only panel shows the JavaScript your blocks compile to.

## Running it

```bash
docker compose -f docker-compose.base44.yml up -d
```

- App: <http://localhost:3000>
- Project API: <http://localhost:8000/api/health>

The stack is two Node 22 services running from the mounted source with live reload:

| service | what | port |
| --- | --- | --- |
| `web` | Vite + React dev server | 5173 → host **3000** |
| `api` | Express project store (JSON files in the `elfcode_data` volume) | 8000 |

Vite proxies `/api` to the API service, so the browser only ever talks to one origin.

## Layout

```
web/                     React + Vite front end
  src/editor/blocks.js     block definitions, toolbox, workspace theme
  src/editor/generators.js blocks → JavaScript
  src/editor/runtime.js    the `rt` API that generated code calls
  src/editor/elfFrames.js  sprite-sheet geometry derived from Code Boogie
  src/editor/SpriteStage.jsx  canvas renderer + stage
  src/editor/tutorials.js  tutorial steps and ready-made routines
  public/frames/green/     elf dance frames
  public/audio/            boogie tracks
server/                  Express + JSON file store
```

## Credits

Elf dance frames and music come from
[Google Santa Tracker's Code Boogie](https://github.com/google/santa-tracker-web)
(images and audio CC-BY 4.0, © Google LLC). See [CREDITS.md](CREDITS.md).
Blocks are powered by [Blockly](https://developers.google.com/blockly).
