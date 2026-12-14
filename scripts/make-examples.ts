// Renders docs/examples/*.png: the test scene and every preset, plus a contact sheet.
import { mkdirSync, writeFileSync } from 'node:fs';
import { applyLook, presetNames } from '../src/index';
import { makeScene } from './scene';
import { encodePng } from './png';

const out = 'docs/examples';
mkdirSync(out, { recursive: true });
const W = 480;
const H = 320;
const scene = makeScene(W, H);
const date = new Date(2003, 6, 14);
writeFileSync(`${out}/original.png`, encodePng(scene));

// Contact sheet: original + presets at thumbnail size.
const tw = 300, th = 200, cols = 4;
const thumbs = [makeScene(tw, th), ...presetNames.map((n) => applyLook(makeScene(tw, th), n, { seed: 7, date }))];
const rows = Math.ceil(thumbs.length / cols);
const gap = 6;
const sheet = { width: cols * tw + (cols + 1) * gap, height: rows * th + (rows + 1) * gap, data: new Uint8ClampedArray(0) };
sheet.data = new Uint8ClampedArray(sheet.width * sheet.height * 4).fill(255);
thumbs.forEach((t, k) => {
  const ox = gap + (k % cols) * (tw + gap);
  const oy = gap + Math.floor(k / cols) * (th + gap);
  for (let y = 0; y < th; y++) sheet.data.set(t.data.subarray(y * tw * 4, (y + 1) * tw * 4), ((oy + y) * sheet.width + ox) * 4);
});
writeFileSync(`${out}/contact-sheet.png`, encodePng(sheet));

for (const name of presetNames) {
  const t0 = performance.now();
  const img = applyLook(scene, name, { seed: 7, date });
  writeFileSync(`${out}/${name}.png`, encodePng(img));
  console.log(`${name.padEnd(14)} ${(performance.now() - t0).toFixed(0)} ms`);
}
