# filmlook

Retro camera and film looks for images, in a few lines of JavaScript.
**[Try the live demo](https://noninggg.github.io/filmlook/)** with the [Sony Mavica MVC-FD7](https://noninggg.github.io/filmlook/?look=sony-mavica-fd7), original iPhone, Fujifilm X100V and more. Save a JPEG or copy a link to your settings. Photos stay on your device.

- **Zero dependencies.** Pure TypeScript on typed arrays. Runs in browsers, Web Workers, Node, Deno and Bun.
- **Works on plain pixels.** Pass anything shaped like `ImageData` (`{ width, height, data }`), get the same back.
- **Looks are data.** Every preset is a short list of steps you can read, tweak and share as JSON.
- **Repeatable.** The same seed gives the same grain, and a look renders the same on a thumbnail and on a 24 MP photo.
- **Bring your own grade.** Load any `.cube` 3D LUT from Resolve, Premiere or Photoshop.

![Every preset on the same test scene](docs/examples/contact-sheet.png)

*The 16 presets appear in the order of the table below. [View the original scene](docs/examples/original.png).*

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

| Preset ID | Inspiration | Look |
| --- | --- | --- |
| `early-phone` | iPhone (1st generation) | 2007 · 2 MP, soft, warm-green cast, noisy shadows, oversharpened edges. |
| `phone-2010` | iPhone 4 | 2010 · 5 MP, crisp and cool, punchy contrast, slightly blue shadows. |
| `digicam-2003` | Canon PowerShot A10 | 2001 · 1.3 MP CCD, blurry, bright, blown highlights, cyan shadows, colour fringes and an orange date stamp. |
| `nokia-7650` | Nokia 7650 | 2002 · VGA softness, muted colours and speckled blue shadows. |
| `sony-dsc-t1` | Sony Cyber-shot DSC-T1 | 2003 · Bright party snapshots with cool whites and a glowing date stamp. |
| `sony-mavica-fd7` | Sony Mavica MVC-FD7 | 1997 · Floppy-disk snapshots with VGA pixels, amber highlights and olive shadows. |
| `canon-g7-x-ii` | Canon PowerShot G7 X Mark II | 2016 · Warm portraits with luminous skin and crisp detail. |
| `fujifilm-x100v` | Fujifilm X100V | 2020 · Muted greens, amber sun and gentle contrast for street scenes. |
| `leica-m11-monochrom` | Leica M11 Monochrom | 2023 · Clean black and white with deep shadows and finely etched detail. |
| `warm-portrait` | Kodak Portra 400 | Portrait colour negative: soft contrast, gentle warm skin, pastel highlights, fine grain. |
| `golden-hour` | Kodak Gold 200 | Warm, saturated consumer colour film: golden highlights, rich reds, visible grain. |
| `slide-film` | Fujifilm Velvia 50 | Colour reversal film: deep blacks, high contrast, saturated blues and greens, fine grain. |
| `classic-bw` | Kodak Tri-X 400 | Black-and-white film with a red-leaning channel mix, punchy midtones and heavy grain. |
| `disposable` | Kodak FunSaver | Single-use camera with flash: bright, plastic-lens softness, green tint, light leak, heavy grain. |
| `instant` | Polaroid SX-70 | Instant print: faded blacks, low contrast, cool shadows, creamy yellow highlights. |
| `cinema` | ARRI ALEXA Mini | Digital cinema grade: soft log-to-film curve, teal shadows, warm skin, red halation, 2.39:1 frame. |

Model and film names identify creative references. These are independent interpretations without manufacturer calibration or endorsement. Existing preset IDs remain compatible. Full-size examples are in [`docs/examples`](docs/examples).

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

`npm run demo` builds `demo/index.html`, a standalone editor in Korean, English, Simplified Chinese and Japanese. Drop in a photo and use the arrow keys to switch looks. In Compare mode, drag the divider or move it with the arrow keys. The heart saves a preset in local storage. The hosted demo can copy a link containing just the settings. The offline file offers a code snippet instead. JPEG exports are capped at 4096 px on the longest edge.

The sample scene is AI-generated. The demo embeds Pretendard Variable under the [SIL Open Font License](demo/OFL.txt). Add each new preset to `demo/gear.js` with its illustration, palette and translated description.

## Roadmap

- WebGL2 renderer for real-time video and camera previews
- Web Worker helper with transferable buffers
- A small CLI on top of an optional image decoder
- Swift package with the same recipes, for iOS camera apps

Ideas and pull requests are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md) for good first issues.

## License

MIT

### GitHub Pages

Run `npm ci` and `npm run pages` to build the static site in `site/`. The editor uses relative asset paths under `/filmlook/`. The video loads when the visitor opens the preview. The standalone demo still builds with `npm run demo`.

Select **Settings → Pages → Build and deployment → GitHub Actions** in the repository. Push to `main` or run **Deploy demo to GitHub Pages** manually. The workflow publishes only `site/`. If you fork the project, update the canonical and social image URLs in `demo/pages-head.html`.
