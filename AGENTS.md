# Notes for agents working on this repo

Elfcode Studio is a Scratch-style block coding app: React + Vite front end, Express
project store, Blockly for the blocks, a canvas stage that renders elf dance frames.

## Running

```bash
docker compose -f docker-compose.base44.yml up -d
```

- `web` (Vite, 5173) is published on host **3000**; `api` (Express, 8000) keeps projects
  as JSON files in the `elfcode_data` volume at `/data/projects`.
- Both services run `npm ci` on start, with `node_modules` in named volumes. If you add a
  dependency, update `package.json` **and** `package-lock.json` (`npm install
  --package-lock-only`), otherwise the container's `npm ci` fails.
- Vite proxies `/api` → `http://api:8000`, so the browser has a single origin.

## Non-obvious bits

- **Blockly media**: the zoom/trashcan sprites are served from `node_modules/blockly/media`
  by a small Vite middleware (`/blockly-media/`) instead of being vendored into `public/`.
- **Preview gating**: when `BASE44_PREVIEW_MODE=1`, `vite.config.js` appends the sandbox
  host to `allowedHosts` and points HMR at `wss://…:443` so the proxied preview works.
  With the flag unset nothing changes.
- **Blocks → code**: every hat block's body compiles to `async (rt) => { … }`. The runtime
  hands the program a *facade* whose methods are bound to `Runtime.prototype`, so an
  instance field can never shadow an API name (this bit us: a `say` state field hid the
  `say()` method). Keep that facade in sync with the `API` list in `runtime.js`.
- **Loops yield**: `forever`, `repeat` and `while` emit `await rt.tick()` each iteration so
  a runaway loop can never freeze the tab. Don't remove it.
- **Stopping**: each run bumps `Runtime.epoch`; any call through a stale facade throws
  `StopSignal`. Long internal loops (glide, dance, freestyle) capture the epoch and call
  `checkAlive()` themselves.
- **Sprite geometry**: `elfFrames.js` was generated from Code Boogie's
  `animation_data.js`. Sheets are 24 frames wide; frames are drawn into a 622×512 canvas
  whose floor line is y=464, and the sprite element is anchored at its feet. Changing
  `CANVAS_H`/`FLOOR_Y` moves the elf relative to the stage floor.
- **Music tempo drives the dance**: each move is exactly 4 beats (`frames / 24 * 120/bpm`
  seconds), and `dance()` nudges to the next beat when it is within 160 ms.

## Verifying a change

1. `docker compose -f docker-compose.base44.yml up -d`, then `curl -sI http://localhost:3000/`.
2. Open `/`, press **Start the Elf Dance**, then the green flag on the stage: the track
   label appears in the sprite strip and the elf dances.
3. Block edits go through `BlockEditor` → `generators.js`; the **Show code** panel shows
   the compiled output, which is the fastest way to debug a block.
4. There is no automated test suite. Test data lives in the `elfcode_data` volume; delete
   projects you create (`DELETE /api/projects/:id`) when you are done.
