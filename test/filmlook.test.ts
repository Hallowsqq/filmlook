import { describe, expect, it } from 'vitest';
import {
  applyLook, extendPreset, formatDate, identityLut, parseCubeLut, presetNames, presets, type ImageLike, type Recipe,
} from '../src/index';
import { buildCurveLut, gaussianBlur, parseColor } from '../src/util';
import { makeScene } from '../scripts/scene';

const solid = (w: number, h: number, rgb: [number, number, number], a = 255): ImageLike => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set([...rgb, a], i * 4);
  return { width: w, height: h, data };
};

const meanAbsDiff = (a: Uint8ClampedArray | Uint8Array, b: Uint8ClampedArray | Uint8Array) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) if (i % 4 !== 3) s += Math.abs(a[i] - b[i]);
  return s / ((a.length / 4) * 3);
};

const meanRgb = (img: ImageLike) => {
  const m = [0, 0, 0];
  for (let i = 0; i < img.data.length; i += 4) for (let c = 0; c < 3; c++) m[c] += img.data[i + c];
  return m.map((v) => v / (img.data.length / 4));
};

const scene = makeScene(160, 100);
const date = new Date(2003, 6, 14);

describe('applyLook', () => {
  it('runs every preset, keeps the size and returns valid pixels', () => {
    expect(presetNames.length).toBeGreaterThanOrEqual(16);
    for (const name of presetNames) {
      const out = applyLook(scene, name, { date });
      expect(out.width).toBe(160);
      expect(out.height).toBe(100);
      expect(out.data).toBeInstanceOf(Uint8ClampedArray);
      expect(out.data.length).toBe(scene.data.length);
      expect(meanAbsDiff(out.data, scene.data), name).toBeGreaterThan(2);
    }
  });

  it('does not change the input image', () => {
    const copy = new Uint8ClampedArray(scene.data);
    applyLook(scene, 'disposable');
    expect(scene.data).toEqual(copy);
  });

  it('keeps alpha', () => {
    const out = applyLook(solid(8, 8, [120, 90, 60], 77), 'golden-hour');
    for (let i = 3; i < out.data.length; i += 4) expect(out.data[i]).toBe(77);
  });

  it('is deterministic for a seed and changes with the seed', () => {
    const a = applyLook(scene, 'classic-bw', { seed: 3 });
    const b = applyLook(scene, 'classic-bw', { seed: 3 });
    const c = applyLook(scene, 'classic-bw', { seed: 4 });
    expect(a.data).toEqual(b.data);
    expect(meanAbsDiff(a.data, c.data)).toBeGreaterThan(1);
  });

  it('intensity 0 gives back the original, except overlays', () => {
    const out = applyLook(scene, 'warm-portrait', { intensity: 0 });
    expect(meanAbsDiff(out.data, scene.data)).toBeLessThan(0.51);
    const boxed = applyLook(scene, 'cinema', { intensity: 0 });
    expect(Array.from(boxed.data.subarray(0, 3))).toEqual([0, 0, 0]);
  });

  it('intensity scales the effect', () => {
    const half = meanAbsDiff(applyLook(scene, 'slide-film', { intensity: 0.5 }).data, scene.data);
    const full = meanAbsDiff(applyLook(scene, 'slide-film').data, scene.data);
    expect(half).toBeGreaterThan(full * 0.3);
    expect(half).toBeLessThan(full * 0.7);
  });

  it('looks the same at different resolutions', () => {
    const small = applyLook(makeScene(150, 100), 'golden-hour');
    const big = applyLook(makeScene(600, 400), 'golden-hour');
    const ms = meanRgb(small);
    const mb = meanRgb(big);
    for (let c = 0; c < 3; c++) expect(Math.abs(ms[c] - mb[c])).toBeLessThan(4);
  });

  it('accepts a custom recipe and a 1×1 image', () => {
    const recipe: Recipe = [{ effect: 'adjust', exposure: 1 }];
    const out = applyLook(solid(1, 1, [50, 50, 50]), recipe);
    expect(out.data[0]).toBe(100);
    expect(() => applyLook(solid(1, 1, [9, 9, 9]), 'cinema', { date })).not.toThrow();
  });

  it('skips disabled steps', () => {
    const out = applyLook(scene, [{ effect: 'adjust', exposure: 2, enabled: false }]);
    expect(out.data).toEqual(new Uint8ClampedArray(scene.data));
  });

  it('explains bad input', () => {
    expect(() => applyLook(scene, 'nope')).toThrow(/unknown preset "nope". Available: .*cinema/);
    expect(() => applyLook({ width: 2, height: 2, data: new Uint8ClampedArray(3) }, 'cinema')).toThrow(/RGBA/);
    expect(() => applyLook(scene, [{ effect: 'wobble' } as never])).toThrow(/unknown effect/);
  });
});

describe('effects', () => {
  it('monochrome makes grey pixels', () => {
    const out = applyLook(scene, [{ effect: 'monochrome' }]);
    for (let i = 0; i < out.data.length; i += 4) {
      expect(out.data[i]).toBe(out.data[i + 1]);
      expect(out.data[i + 1]).toBe(out.data[i + 2]);
    }
  });

  it('letterbox adds black bars of the right height', () => {
    const out = applyLook(solid(239, 200, [200, 200, 200]), [{ effect: 'letterbox', aspect: 2.39 }]);
    const bar = (200 - 100) / 2;
    const px = (y: number) => out.data[(y * 239 + 10) * 4];
    expect(px(0)).toBe(0);
    expect(px(bar - 1)).toBe(0);
    expect(px(bar)).toBe(200);
    expect(px(199 - bar)).toBe(200);
    expect(px(199)).toBe(0);
  });

  it('date stamp draws orange in the bottom-right corner only', () => {
    const img = solid(400, 300, [20, 20, 20]);
    const out = applyLook(img, [{ effect: 'dateStamp' }], { date });
    let orangeBR = 0;
    let changedElsewhere = 0;
    for (let y = 0; y < 300; y++)
      for (let x = 0; x < 400; x++) {
        const i = (y * 400 + x) * 4;
        const changed = out.data[i] !== 20;
        if (x > 250 && y > 230) {
          if (out.data[i] > 200 && out.data[i + 1] > 100 && out.data[i + 2] < 140) orangeBR++;
        } else if (changed) changedElsewhere++;
      }
    expect(orangeBR).toBeGreaterThan(50);
    expect(changedElsewhere).toBe(0);
  });

  it('date stamp can be removed or replaced through options', () => {
    const base = applyLook(scene, 'digicam-2003', { date, dateStamp: false });
    const withDate = applyLook(scene, 'digicam-2003', { date });
    const custom = applyLook(scene, 'digicam-2003', { date, dateStamp: "'99 1 1" });
    expect(meanAbsDiff(base.data, withDate.data)).toBeGreaterThan(0);
    expect(meanAbsDiff(custom.data, withDate.data)).toBeGreaterThan(0);
  });

  it('formats dates', () => {
    expect(formatDate("'YY MM DD", date)).toBe("'03 07 14");
    expect(formatDate('YYYY/M/D hh:mm', new Date(2026, 11, 9, 8, 5))).toBe('2026/12/9 08:05');
  });

  it('blur keeps a flat image flat and keeps the average', () => {
    const d = new Float32Array(30 * 20).fill(0.4);
    gaussianBlur(d, 30, 20, 1, 4);
    for (const v of d) expect(v).toBeCloseTo(0.4, 5);
    const spike = new Float32Array(41 * 41);
    spike[20 * 41 + 20] = 1;
    gaussianBlur(spike, 41, 41, 1, 3);
    const sum = spike.reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1, 3);
    expect(spike[20 * 41 + 20]).toBeLessThan(0.1);
  });

  it('grain adds noise around the original average', () => {
    const img = solid(200, 200, [128, 128, 128]);
    const out = applyLook(img, [{ effect: 'grain', amount: 0.5, size: 2 }]);
    const m = meanRgb(out);
    expect(Math.abs(m[0] - 128)).toBeLessThan(2);
    expect(meanAbsDiff(out.data, img.data)).toBeGreaterThan(3);
  });

  it('resample to 1 megapixel leaves small images alone', () => {
    const out = applyLook(scene, [{ effect: 'resample', megapixels: 1 }]);
    expect(out.data).toEqual(new Uint8ClampedArray(scene.data));
  });
});

describe('curves, colours and LUTs', () => {
  it('builds an identity curve and never overshoots', () => {
    const id = buildCurveLut([[0, 0], [1, 1]], 11);
    id.forEach((v, i) => expect(v).toBeCloseTo(i / 10, 5));
    const s = buildCurveLut([[0, 0], [0.3, 0.1], [0.35, 0.9], [1, 1]], 256);
    for (let i = 1; i < s.length; i++) expect(s[i]).toBeGreaterThanOrEqual(s[i - 1] - 1e-6);
    expect(Math.max(...s)).toBeLessThanOrEqual(1.000001);
  });

  it('parses colours', () => {
    expect(parseColor('#ff8000')).toEqual([1, 128 / 255, 0]);
    expect(parseColor('#fff')).toEqual([1, 1, 1]);
    expect(parseColor([0.1, 0.2, 0.3])).toEqual([0.1, 0.2, 0.3]);
    expect(() => parseColor('orange')).toThrow(/invalid colour/);
  });

  it('parses a .cube LUT and an identity LUT changes nothing', () => {
    const lut = identityLut(5);
    let cube = 'TITLE "id"\n# comment\nLUT_3D_SIZE 5\n';
    for (let i = 0; i < lut.data.length; i += 3) cube += `${lut.data[i]} ${lut.data[i + 1]} ${lut.data[i + 2]}\n`;
    const parsed = parseCubeLut(cube);
    expect(parsed.size).toBe(5);
    const out = applyLook(scene, [{ effect: 'lut', lut: parsed }]);
    expect(meanAbsDiff(out.data, scene.data)).toBeLessThan(0.51);
  });

  it('applies a LUT that swaps red and blue', () => {
    const lut = identityLut(2);
    for (let i = 0; i < lut.data.length; i += 3) [lut.data[i], lut.data[i + 2]] = [lut.data[i + 2], lut.data[i]];
    const out = applyLook(solid(2, 2, [255, 0, 0]), [{ effect: 'lut', lut }]);
    expect(Array.from(out.data.subarray(0, 3))).toEqual([0, 0, 255]);
  });

  it('rejects broken .cube files', () => {
    expect(() => parseCubeLut('0 0 0')).toThrow(/LUT_3D_SIZE/);
    expect(() => parseCubeLut('LUT_3D_SIZE 2\n0 0 0\n')).toThrow(/expected 8/);
  });
});

describe('presets', () => {
  it('keeps legacy IDs and renders distinct camera interpretations', () => {
    expect(presets['early-phone'].label).toBe('iPhone (1st generation)');
    expect(presets['phone-2010'].label).toBe('iPhone 4');
    expect(presets['digicam-2003'].label).toBe('Canon PowerShot A10');
    const ids = ['early-phone', 'phone-2010', 'digicam-2003', 'nokia-7650',
      'sony-dsc-t1', 'sony-mavica-fd7', 'canon-g7-x-ii', 'fujifilm-x100v', 'leica-m11-monochrom'];
    const outputs = ids.map(id => applyLook(scene, id, { seed: 7, dateStamp: false }).data);
    expect(new Set(outputs.map(data => data.join(','))).size).toBe(ids.length);
  });

  it('keeps the Mavica VGA treatment repeatable and preserves the input size', () => {
    const preset = presets['sony-mavica-fd7'];
    expect(preset.label).toBe('Sony Mavica MVC-FD7');
    expect(preset.steps[0]).toEqual({ effect: 'resample', megapixels: 0.3072, filter: 'nearest' });
    const image = makeScene(720, 480);
    const result = applyLook(image, preset.name, { seed: 7 });
    expect([result.width, result.height]).toEqual([720, 480]);
    expect(result.data.every((v, i) => v === image.data[i])).toBe(false);
    const repeat = applyLook(image, preset, { seed: 7 });
    expect(result.data.every((v, i) => v === repeat.data[i])).toBe(true);
  });

  it('have matching names, labels and descriptions', () => {
    for (const [key, p] of Object.entries(presets)) {
      expect(p.name).toBe(key);
      expect(p.label.length).toBeGreaterThan(0);
      expect(p.description.length).toBeGreaterThan(20);
    }
  });

  it('extendPreset changes, removes and adds steps', () => {
    const r = extendPreset('digicam-2003', { grain: { amount: 0.9 }, chromaticAberration: false, vignette: { amount: 0.4 } });
    expect(r.find((s) => s.effect === 'grain')).toMatchObject({ amount: 0.9, chroma: 0.8 });
    expect(r.some((s) => s.effect === 'chromaticAberration')).toBe(false);
    const vi = r.findIndex((s) => s.effect === 'vignette');
    const di = r.findIndex((s) => s.effect === 'dateStamp');
    expect(vi).toBeGreaterThan(-1);
    expect(vi).toBeLessThan(di);
    // The original preset is untouched.
    expect(presets['digicam-2003'].steps.some((s) => s.effect === 'chromaticAberration')).toBe(true);
  });
});
