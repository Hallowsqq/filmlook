# filmlook

Retro camera and film looks for images, in a few lines of JavaScript.
Early phone cameras, a 2003 digicam with its orange date stamp, warm portrait film, slide film, black and white, disposables, instant prints and a cinema grade.

**[Try the live demo](https://noninggg.github.io/filmlook/)**: drop in a photo and flip through the presets in your browser.

- **Zero dependencies.** Pure TypeScript on typed arrays. Runs in browsers, Web Workers, Node, Deno and Bun.
- **Works on plain pixels.** Pass anything shaped like `ImageData` (`{ width, height, data }`), get the same back.
- **Looks are data.** Every preset is a short list of steps you can read, tweak and share as JSON.
- **Repeatable.** The same seed gives the same grain, and a look renders the same on a thumbnail and on a 24 MP photo.
- **Bring your own grade.** Load any `.cube` 3D LUT from Resolve, Premiere or Photoshop.

![Every preset on the same test scene](docs/examples/contact-sheet.png)

*Top left is the original test scene; the others are the ten presets in the order of the table below.*

## Install

```sh
npm install filmlook
```

## Quick start

### Browser, with a canvas

```ts
import { filterImage } from 'filmlook/canvas';

const img = document.querySelector('img')!;
const canvas = filterImage(img, 'digicam-2003', { intensity: 0.9, maxSize: 2048 });
document.body.append(canvas);
```

### Any pixels

```ts
import { applyLook } from 'filmlook';

const pixels = ctx.getImageData(0, 0, w, h);
const out = applyLook(pixels, 'golden-hour', { seed: 42 });
ctx.putImageData(new ImageData(out.data, out.width, out.height), 0, 0);
```

### Node (with sharp, or any decoder)

```ts
import sharp from 'sharp';
import { applyLook } from 'filmlook';

const { data, info } = await sharp('in.jpg').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const out = applyLook({ width: info.width, height: info.height, data }, 'classic-bw');
await sharp(out.data, { raw: { width: out.width, height: out.height, channels: 4 } }).jpeg({ quality: 92 }).toFile('out.jpg');
```

### Script tag

```html
<script src="https://cdn.jsdelivr.net/npm/filmlook/dist/filmlook.global.js"></script>
<script>
  const out = Filmlook.applyLook(imageData, 'instant');
</script>
```

## Presets

| Name | Look |
| --- | --- |
| `early-phone` | First-generation phone camera: 2 MP, soft, warm-green cast, noisy shadows, oversharpened edges. |
| `phone-2010` | Early-2010s phone: crisp and cool, punchy contrast, slightly blue shadows. |
| `digicam-2003` | Compact CCD camera: blurry, bright, blown highlights, cyan shadows, colour fringes, orange LED date stamp. |
| `warm-portrait` | Portrait colour negative: soft contrast, gentle warm skin, pastel highlights, fine grain. |
| `golden-hour` | Warm, saturated consumer colour film: golden highlights, rich reds, visible grain. |
| `slide-film` | Colour reversal film: deep blacks, high contrast, saturated blues and greens. |
| `classic-bw` | Black-and-white film with a red-leaning channel mix and heavy grain. |
| `disposable` | Single-use camera with flash: plastic-lens softness, green tint, light leak. |
| `instant` | Instant print: faded blacks, low contrast, cool shadows, creamy highlights. |
| `cinema` | Digital cinema grade: teal shadows, warm skin, red halation, 2.39:1 frame. |

The presets are inspired by kinds of cameras and film, not copies of any product. Full-size examples are in [`docs/examples`](docs/examples).

## Options

```ts
applyLook(image, look, {
  intensity: 0.8,         // 0..1, fades the look; date stamps and letterbox stay solid
  seed: 7,                // grain, noise and light leaks
  date: new Date(2003, 6, 14),  // for the date stamp (default: now)
  dateStamp: false,       // remove date stamps, or pass a string to print instead
});
```

`look` is a preset name, a preset object, or your own array of steps.

## Make your own look

A look is a list of steps. Each step names an effect and its settings:

```ts
import { applyLook, type Recipe } from 'filmlook';

const myLook: Recipe = [
  { effect: 'adjust', temperature: 0.3, contrast: 0.1, fade: 0.15 },
  { effect: 'splitTone', shadows: '#2b5d6e', highlights: '#ffc98a', amount: 0.4 },
  { effect: 'halation', amount: 0.25 },
  { effect: 'grain', amount: 0.35, size: 1.4 },
  { effect: 'vignette', amount: 0.3 },
];
applyLook(pixels, myLook);
```

Or start from a preset:

```ts
import { extendPreset } from 'filmlook';

const look = extendPreset('digicam-2003', {
  grain: { amount: 0.6 },              // change a setting
  chromaticAberration: false,          // remove a step
  lightLeak: { amount: 0.3 },          // add a step the preset doesn't have
  dateStamp: { color: '#ffd23f' },
});
```

## Effects

Sizes are in units of 1/1000 of the image's short side, so they scale with the image.

| Effect | Settings |
| --- | --- |
| `adjust` | `exposure` (stops), `contrast`, `saturation`, `temperature`, `tint`, `fade` |
| `curve` | `rgb`, `r`, `g`, `b`: control points `[[x, y], ...]` in 0..1, smooth and never overshooting |
| `splitTone` | `shadows`, `highlights` (colours), `balance`, `amount` |
| `monochrome` | `mix` (channel weights), `amount` |
| `lut` | `lut` (from `parseCubeLut`), `amount` |
| `resample` | `megapixels` or `scale`, `filter: 'smooth' \| 'nearest'`: a small early sensor |
| `blur` | `radius` |
| `sharpen` | `amount`, `radius`: unsharp mask, halos at high amounts |
| `grain` | `amount`, `size`, `chroma` (0 film, 1 colour sensor noise), `shadows` (0 film, 1 digital) |
| `vignette` | `amount`, `radius`, `softness`, `color` |
| `halation` | `amount`, `threshold`, `radius`, `color`: red glow around highlights |
| `bloom` | `amount`, `threshold`, `radius`: soft white glow |
| `chromaticAberration` | `amount`: colour fringes toward the corners |
| `lightLeak` | `amount`, `color`, `size`, `position` |
| `dateStamp` | `text` or `format` (`'YY MM DD`), `color`, `size`, `position`, `glow`: seven-segment LED digits |
| `letterbox` | `aspect`, `color` |

Colours are `'#rrggbb'`, `'#rgb'` or `[r, g, b]` in 0..1.

## LUTs

```ts
import { applyLook, parseCubeLut } from 'filmlook';

const lut = parseCubeLut(await (await fetch('/looks/teal.cube')).text());
applyLook(pixels, [{ effect: 'lut', lut, amount: 0.8 }, { effect: 'grain', amount: 0.2 }]);
```

## Performance

Everything runs on the CPU with typed arrays, and blur cost does not grow with radius. A 1000 × 700 image takes roughly 50 to 150 ms per preset on a laptop. For big photos in the browser, preview with `maxSize` and render the full size once, or call `applyLook` from a Web Worker.

## Demo

Try it online at **[noninggg.github.io/filmlook](https://noninggg.github.io/filmlook/)**. To build it yourself, `npm run demo` builds `demo/index.html`, a single page where you can drop in a photo, flip through the presets on a film strip and compare before and after.

## Roadmap

- WebGL2 renderer for real-time video and camera previews
- Web Worker helper with transferable buffers
- A small CLI on top of an optional image decoder
- Swift package with the same recipes, for iOS camera apps

Ideas and pull requests are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md) for good first issues.

## License

MIT
