import type { EffectParams, FloatImage } from '../types';
import { buildCurveLut, clamp, lookup, luma, parseColor } from '../util';
import { sampleLut } from '../lut';

export function adjust(img: FloatImage, p: EffectParams['adjust']): void {
  const exp = Math.pow(2, p.exposure ?? 0);
  const temp = p.temperature ?? 0;
  const tint = p.tint ?? 0;
  const rMul = exp * (1 + 0.15 * temp);
  const gMul = exp * (1 - 0.1 * tint);
  const bMul = exp * (1 - 0.15 * temp);
  const k = 1 + (p.contrast ?? 0);
  const sat = 1 + (p.saturation ?? 0);
  const lift = 0.18 * (p.fade ?? 0);
  const d = img.data;
  for (let i = 0; i < d.length; i += 3) {
    let r = d[i] * rMul;
    let g = d[i + 1] * gMul;
    let b = d[i + 2] * bMul;
    r = (r - 0.5) * k + 0.5;
    g = (g - 0.5) * k + 0.5;
    b = (b - 0.5) * k + 0.5;
    const l = luma(r, g, b);
    r = l + (r - l) * sat;
    g = l + (g - l) * sat;
    b = l + (b - l) * sat;
    d[i] = lift + r * (1 - lift);
    d[i + 1] = lift + g * (1 - lift);
    d[i + 2] = lift + b * (1 - lift);
  }
}

export function curve(img: FloatImage, p: EffectParams['curve']): void {
  const all = p.rgb ? buildCurveLut(p.rgb) : null;
  const ch = [p.r, p.g, p.b].map((pts) => (pts ? buildCurveLut(pts) : null));
  const d = img.data;
  for (let i = 0; i < d.length; i += 3) {
    for (let c = 0; c < 3; c++) {
      let v = d[i + c];
      if (all) v = lookup(all, v);
      const lut = ch[c];
      if (lut) v = lookup(lut, v);
      d[i + c] = v;
    }
  }
}

export function splitTone(img: FloatImage, p: EffectParams['splitTone']): void {
  const amount = p.amount ?? 0.5;
  if (amount === 0) return;
  const s = parseColor(p.shadows ?? '#3a6d8c');
  const h = parseColor(p.highlights ?? '#e8b27a');
  // Push hue without changing brightness: offset by the colour minus its own luma.
  const sl = luma(s[0], s[1], s[2]);
  const hl = luma(h[0], h[1], h[2]);
  const so = [s[0] - sl, s[1] - sl, s[2] - sl];
  const ho = [h[0] - hl, h[1] - hl, h[2] - hl];
  const balance = clamp(p.balance ?? 0, -1, 1);
  const sw = amount * (1 - balance);
  const hw = amount * (1 + balance);
  const d = img.data;
  for (let i = 0; i < d.length; i += 3) {
    const l = clamp(luma(d[i], d[i + 1], d[i + 2]));
    const ws = (1 - l) * (1 - l) * sw;
    const wh = l * l * hw;
    d[i] += so[0] * ws + ho[0] * wh;
    d[i + 1] += so[1] * ws + ho[1] * wh;
    d[i + 2] += so[2] * ws + ho[2] * wh;
  }
}

export function monochrome(img: FloatImage, p: EffectParams['monochrome']): void {
  const amount = p.amount ?? 1;
  const mix = p.mix ?? [0.2126, 0.7152, 0.0722];
  const sum = mix[0] + mix[1] + mix[2] || 1;
  const wr = mix[0] / sum;
  const wg = mix[1] / sum;
  const wb = mix[2] / sum;
  const d = img.data;
  for (let i = 0; i < d.length; i += 3) {
    const v = d[i] * wr + d[i + 1] * wg + d[i + 2] * wb;
    d[i] += (v - d[i]) * amount;
    d[i + 1] += (v - d[i + 1]) * amount;
    d[i + 2] += (v - d[i + 2]) * amount;
  }
}

export function lut(img: FloatImage, p: EffectParams['lut']): void {
  const amount = p.amount ?? 1;
  const out: [number, number, number] = [0, 0, 0];
  const d = img.data;
  for (let i = 0; i < d.length; i += 3) {
    sampleLut(p.lut, d[i], d[i + 1], d[i + 2], out);
    d[i] += (out[0] - d[i]) * amount;
    d[i + 1] += (out[1] - d[i + 1]) * amount;
    d[i + 2] += (out[2] - d[i + 2]) * amount;
  }
}
