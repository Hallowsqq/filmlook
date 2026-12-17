# Contributing to filmlook

Thanks for helping. Small pull requests are the easiest to review, and new looks are very welcome.

## Set up

```sh
npm install
npm test          # unit tests (vitest)
npm run typecheck
npm run examples  # renders docs/examples/*.png from a synthetic test scene
npm run demo      # builds demo/index.html
```

## How the code is laid out

- `src/pipeline.ts` runs a look: converts pixels to floats, runs each step, mixes by `intensity`, then draws overlays.
- `src/effects/` holds the effects. Each one is a function `(img, params, ctx)` that changes a float RGB image in place.
- `src/presets.ts` holds the built-in looks as plain data.
- `src/types.ts` holds the public types, including the settings of every effect.

## Adding an effect

1. Write the function in `src/effects/`. Use `ctx.unit` for any size so the effect looks the same at every resolution, and `ctx.random` for anything random so seeds keep working.
2. Add its settings to `EffectParams` in `src/types.ts` with a short comment on each.
3. Register it in `EFFECTS` in `src/pipeline.ts` (and in `OVERLAYS` if it draws on top, like a frame or text).
4. Add a test and a row to the README's effects table.

## Adding a preset

Use a stable ID and a specific model or film label. Describe the creative interpretation without claiming endorsement. Add it to `src/presets.ts`, run `npm run examples`, and include the picture in your pull request.

## Good first issues

- **New presets:** expired film, cross-processed, night-vision camcorder, 1970s home movie, early webcam, CCTV.
- **`jpeg` effect:** 8×8 block artefacts and colour bleeding for low-quality early digital files.
- **`scanlines` / `vhs` effects:** interlacing, colour bleed, tracking noise.
- **`border` overlay:** instant-print frames and film-rebate edges with frame numbers.
- **Web Worker helper:** `filterInWorker(bitmap, look)` with transferable buffers.
- **WebGL2 renderer:** the same recipes on the GPU for live camera previews.
- **CLI:** `npx filmlook in.jpg --look cinema` with an optional decoder.
- **Docs:** examples with real photos (your own, or ones with a licence that allows it).

## Rules

- No runtime dependencies.
- Keep public settings in plain numbers and colour strings so looks stay shareable as JSON.
- Run `npm test` and `npm run typecheck` before opening a pull request.
