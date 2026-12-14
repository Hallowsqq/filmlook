import type { EffectContext, EffectParams, FloatImage } from '../types';
import { clamp, gaussianBlur, luma } from '../util';

/**
 * Film grain or sensor noise. Seeded, and sized in units so it looks the same
 * at any resolution.
 */
export function grain(img: FloatImage, p: EffectParams['grain'], ctx: EffectContext): void {
  const amount = p.amount ?? 0.3;
  if (amount === 0) return;
  const chroma = clamp(p.chroma ?? 0);
  const shadows = clamp(p.shadows ?? 0);
  const { width: w, height: h, data: d } = img;
  const n = w * h;
  const ch = chroma > 0 ? 4 : 1; // mono field + 3 colour fields
  const field = new Float32Array(n * ch);
  const rnd = ctx.random;
  for (let i = 0; i < field.length; i++) {
    // Sum of four uniforms: close to a normal distribution, cheap and seeded.
    field[i] = rnd() + rnd() + rnd() + rnd() - 2;
  }
  const sigma = ((p.size ?? 1) * ctx.unit) / 2;
  if (sigma > 0.3) {
    gaussianBlur(field, w, h, ch, sigma);
    // Blurring lowers the spread; bring it back so `amount` keeps its meaning.
    let sq = 0;
    for (let i = 0; i < field.length; i++) sq += field[i] * field[i];
    const std = Math.sqrt(sq / field.length) || 1;
    const fix = 0.577 / std;
    for (let i = 0; i < field.length; i++) field[i] *= fix;
  }
  const strength = amount * 0.2;
  for (let i = 0; i < n; i++) {
    const j = i * 3;
    const l = clamp(luma(d[j], d[j + 1], d[j + 2]));
    const film = 0.3 + 2.8 * l * (1 - l);
    const digital = 1 - 0.75 * l;
    const wgt = (film + (digital - film) * shadows) * strength;
    if (ch === 1) {
      const v = field[i] * wgt;
      d[j] += v;
      d[j + 1] += v;
      d[j + 2] += v;
    } else {
      const k = i * 4;
      const mono = field[k] * (1 - chroma);
      d[j] += (mono + field[k + 1] * chroma) * wgt;
      d[j + 1] += (mono + field[k + 2] * chroma) * wgt;
      d[j + 2] += (mono + field[k + 3] * chroma) * wgt;
    }
  }
}
