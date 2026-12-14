import type {
  ApplyOptions, EffectContext, EffectName, EffectParams, FilmImage, FloatImage, ImageLike, Preset, Recipe, Step,
} from './types';
import { assertImage, clamp, copyFloat, createRandom, toFloat } from './util';
import { adjust, curve, lut, monochrome, splitTone } from './effects/color';
import { bloom, blur, chromaticAberration, halation, lightLeak, resample, sharpen, vignette } from './effects/optics';
import { grain } from './effects/grain';
import { dateStamp, letterbox } from './effects/overlays';
import { presets } from './presets';

type EffectFn<K extends EffectName> = (img: FloatImage, params: EffectParams[K], ctx: EffectContext) => void;

const EFFECTS: { [K in EffectName]: EffectFn<K> } = {
  adjust, curve, splitTone, monochrome, lut, resample, blur, sharpen, grain, vignette,
  halation, bloom, chromaticAberration, lightLeak, dateStamp, letterbox,
};

/** Effects drawn on top of the finished look; `intensity` does not fade them. */
const OVERLAYS: ReadonlySet<EffectName> = new Set<EffectName>(['dateStamp', 'letterbox']);

export const effectNames = Object.keys(EFFECTS) as EffectName[];

/** A preset name, a preset object, or your own list of steps. */
export type Look = string | Preset | Recipe;

export function resolveLook(look: Look): Recipe {
  if (typeof look === 'string') {
    const preset = presets[look];
    if (!preset) {
      throw new Error(`filmlook: unknown preset "${look}". Available: ${Object.keys(presets).join(', ')}`);
    }
    return preset.steps;
  }
  if (Array.isArray(look)) return look as Recipe;
  if (look && Array.isArray((look as Preset).steps)) return (look as Preset).steps;
  throw new Error('filmlook: a look must be a preset name, a preset or an array of steps');
}

/**
 * Applies a film look to an RGBA image and returns a new image of the same size.
 *
 * ```ts
 * const out = applyLook(imageData, 'digicam-2003', { intensity: 0.8 });
 * ctx.putImageData(new ImageData(out.data, out.width, out.height), 0, 0);
 * ```
 */
export function applyLook(image: ImageLike, look: Look, options: ApplyOptions = {}): FilmImage {
  assertImage(image);
  let steps = resolveLook(look).filter((s) => s.enabled !== false);
  for (const s of steps) {
    if (!(s.effect in EFFECTS)) throw new Error(`filmlook: unknown effect "${String(s.effect)}"`);
  }
  if (options.dateStamp === false) steps = steps.filter((s) => s.effect !== 'dateStamp');
  else if (typeof options.dateStamp === 'string') {
    const text = options.dateStamp;
    steps = steps.map((s) => (s.effect === 'dateStamp' ? { ...s, text } : s));
  }
  const intensity = clamp(options.intensity ?? 1);
  const seed = options.seed ?? 1;
  const img = toFloat(image);
  const original = intensity < 1 ? copyFloat(img) : null;
  const unit = Math.min(img.width, img.height) / 1000;
  const date = options.date ?? new Date();

  const run = (step: Step, index: number) => {
    const ctx: EffectContext = { random: createRandom(seed * 7919 + index * 104729), unit, date };
    (EFFECTS[step.effect] as EffectFn<EffectName>)(img, step as never, ctx);
  };

  steps.forEach((s, i) => { if (!OVERLAYS.has(s.effect)) run(s, i); });
  if (original) {
    const d = img.data;
    const o = original.data;
    for (let i = 0; i < d.length; i++) d[i] = o[i] + (d[i] - o[i]) * intensity;
  }
  steps.forEach((s, i) => { if (OVERLAYS.has(s.effect)) run(s, i); });

  const n = img.width * img.height;
  const out = new Uint8ClampedArray(n * 4);
  const d = img.data;
  const src = image.data;
  for (let i = 0; i < n; i++) {
    // Uint8ClampedArray rounds and clamps for us.
    out[i * 4] = d[i * 3] * 255;
    out[i * 4 + 1] = d[i * 3 + 1] * 255;
    out[i * 4 + 2] = d[i * 3 + 2] * 255;
    out[i * 4 + 3] = src[i * 4 + 3];
  }
  return { width: img.width, height: img.height, data: out };
}

export type PresetOverrides = { [K in EffectName]?: Partial<EffectParams[K]> | false };

/**
 * Makes a new recipe from a preset: tweak an effect's settings, remove it with
 * `false`, or add an effect the preset doesn't have.
 *
 * ```ts
 * const look = extendPreset('golden-hour', { grain: { amount: 0.6 }, lightLeak: false });
 * ```
 */
export function extendPreset(base: Look, overrides: PresetOverrides): Recipe {
  const steps = resolveLook(base);
  const used = new Set<string>();
  const result: Step[] = [];
  for (const s of steps) {
    const o = overrides[s.effect];
    used.add(s.effect);
    if (o === false) continue;
    result.push(o ? ({ ...s, ...o } as Step) : s);
  }
  for (const key of Object.keys(overrides) as EffectName[]) {
    const o = overrides[key];
    if (used.has(key) || !o) continue;
    const step = { effect: key, ...o } as Step;
    // New colour/texture effects go before overlays so the date stays on top.
    const at = OVERLAYS.has(key) ? result.length : result.findIndex((s) => OVERLAYS.has(s.effect));
    result.splice(at === -1 ? result.length : at, 0, step);
  }
  return result;
}
