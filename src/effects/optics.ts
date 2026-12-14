import type { EffectContext, EffectParams, FloatImage, GlowParams } from '../types';
import { clamp, copyFloat, gaussianBlur, luma, parseColor, sampleBilinear, smoothstep } from '../util';

/** Lowers the resolution and scales back up, like a small early sensor. */
export function resample(img: FloatImage, p: EffectParams['resample']): void {
  const { width: w, height: h } = img;
  let scale = p.scale ?? 1;
  if (p.megapixels !== undefined) scale = Math.min(scale, Math.sqrt((p.megapixels * 1e6) / (w * h)));
  if (!(scale < 1)) return;
  const dw = Math.max(1, Math.round(w * scale));
  const dh = Math.max(1, Math.round(h * scale));
  // Box-average down.
  const small = new Float32Array(dw * dh * 3);
  const count = new Float32Array(dw * dh);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(dh - 1, Math.floor((y * dh) / h));
    for (let x = 0; x < w; x++) {
      const sx = Math.min(dw - 1, Math.floor((x * dw) / w));
      const si = sy * dw + sx;
      const i = (y * w + x) * 3;
      small[si * 3] += img.data[i];
      small[si * 3 + 1] += img.data[i + 1];
      small[si * 3 + 2] += img.data[i + 2];
      count[si]++;
    }
  }
  for (let i = 0; i < dw * dh; i++) {
    const inv = 1 / count[i];
    small[i * 3] *= inv;
    small[i * 3 + 1] *= inv;
    small[i * 3 + 2] *= inv;
  }
  const s: FloatImage = { width: dw, height: dh, data: small };
  const nearest = p.filter === 'nearest';
  for (let y = 0; y < h; y++) {
    const fy = ((y + 0.5) * dh) / h - 0.5;
    for (let x = 0; x < w; x++) {
      const fx = ((x + 0.5) * dw) / w - 0.5;
      const i = (y * w + x) * 3;
      if (nearest) {
        const si = (Math.min(dh - 1, Math.round(clamp(fy, 0, dh - 1))) * dw + Math.min(dw - 1, Math.round(clamp(fx, 0, dw - 1)))) * 3;
        img.data[i] = small[si];
        img.data[i + 1] = small[si + 1];
        img.data[i + 2] = small[si + 2];
      } else {
        img.data[i] = sampleBilinear(s, fx, fy, 0);
        img.data[i + 1] = sampleBilinear(s, fx, fy, 1);
        img.data[i + 2] = sampleBilinear(s, fx, fy, 2);
      }
    }
  }
}

export function blur(img: FloatImage, p: EffectParams['blur'], ctx: EffectContext): void {
  gaussianBlur(img.data, img.width, img.height, 3, (p.radius ?? 1) * ctx.unit);
}

/** Unsharp mask; large amounts give the halos of early phone cameras. */
export function sharpen(img: FloatImage, p: EffectParams['sharpen'], ctx: EffectContext): void {
  const amount = p.amount ?? 0.5;
  if (amount === 0) return;
  const blurred = copyFloat(img);
  gaussianBlur(blurred.data, img.width, img.height, 3, Math.max(0.5, (p.radius ?? 1.5) * ctx.unit));
  const d = img.data;
  for (let i = 0; i < d.length; i++) d[i] += (d[i] - blurred.data[i]) * amount;
}

export function vignette(img: FloatImage, p: EffectParams['vignette']): void {
  const amount = p.amount ?? 0.3;
  if (amount === 0) return;
  const radius = p.radius ?? 1;
  const softness = clamp(p.softness ?? 0.7, 0.01, 1);
  const col = parseColor(p.color ?? '#000000');
  const { width: w, height: h, data: d } = img;
  for (let y = 0; y < h; y++) {
    const ny = ((y + 0.5) / h) * 2 - 1;
    for (let x = 0; x < w; x++) {
      const nx = ((x + 0.5) / w) * 2 - 1;
      const dist = Math.sqrt((nx * nx + ny * ny) / 2);
      const f = smoothstep(radius - softness, radius, dist) * amount;
      const i = (y * w + x) * 3;
      if (f >= 0) {
        d[i] += (col[0] - d[i]) * f;
        d[i + 1] += (col[1] - d[i + 1]) * f;
        d[i + 2] += (col[2] - d[i + 2]) * f;
      } else {
        d[i] *= 1 - f;
        d[i + 1] *= 1 - f;
        d[i + 2] *= 1 - f;
      }
    }
  }
}

function glow(img: FloatImage, p: GlowParams, ctx: EffectContext, defaults: Required<GlowParams>, tintOnly: boolean): void {
  const amount = p.amount ?? defaults.amount;
  if (amount === 0) return;
  const threshold = p.threshold ?? defaults.threshold;
  const col = parseColor(p.color ?? defaults.color);
  const { width: w, height: h, data: d } = img;
  const field = new Float32Array(d.length);
  for (let i = 0; i < d.length; i += 3) {
    const l = luma(d[i], d[i + 1], d[i + 2]);
    const m = smoothstep(threshold, Math.min(1.0001, threshold + 0.25), l);
    if (m === 0) continue;
    if (tintOnly) {
      field[i] = l * m * col[0];
      field[i + 1] = l * m * col[1];
      field[i + 2] = l * m * col[2];
    } else {
      field[i] = d[i] * m * col[0];
      field[i + 1] = d[i + 1] * m * col[1];
      field[i + 2] = d[i + 2] * m * col[2];
    }
  }
  gaussianBlur(field, w, h, 3, (p.radius ?? defaults.radius) * ctx.unit);
  for (let i = 0; i < d.length; i++) {
    // Screen blend keeps highlights from blowing past white.
    const f = clamp(field[i] * amount * 1.5);
    d[i] = 1 - (1 - d[i]) * (1 - f);
  }
}

/** Red-orange glow around bright edges, from light bouncing back through film. */
export function halation(img: FloatImage, p: GlowParams, ctx: EffectContext): void {
  glow(img, p, ctx, { amount: 0.3, threshold: 0.7, radius: 12, color: '#ff3a12' }, true);
}

/** Soft white glow around highlights, like a hazy lens or cheap optics. */
export function bloom(img: FloatImage, p: GlowParams, ctx: EffectContext): void {
  glow(img, p, ctx, { amount: 0.3, threshold: 0.75, radius: 25, color: '#ffffff' }, false);
}

/** Red and blue fringes toward the corners, like a cheap lens. */
export function chromaticAberration(img: FloatImage, p: EffectParams['chromaticAberration'], ctx: EffectContext): void {
  const amount = p.amount ?? 2;
  if (amount === 0) return;
  const { width: w, height: h } = img;
  const src = copyFloat(img);
  const cx = (w - 1) / 2;
  const cy = (h - 1) / 2;
  const k = (amount * ctx.unit) / Math.max(1, Math.hypot(cx, cy));
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const i = (y * w + x) * 3;
      d[i] = sampleBilinear(src, cx + dx * (1 + k), cy + dy * (1 + k), 0);
      d[i + 2] = sampleBilinear(src, cx + dx * (1 - k), cy + dy * (1 - k), 2);
    }
  }
}

/** A warm glow bleeding in from an edge, like a camera back that let light in. */
export function lightLeak(img: FloatImage, p: EffectParams['lightLeak'], ctx: EffectContext): void {
  const amount = p.amount ?? 0.4;
  if (amount === 0) return;
  const col = parseColor(p.color ?? '#ff5a1f');
  const size = p.size ?? 0.6;
  const { width: w, height: h, data: d } = img;
  const pos = p.position ?? 'random';
  let px: number;
  let py: number;
  if (Array.isArray(pos)) {
    [px, py] = pos as [number, number];
  } else {
    const r = ctx.random();
    const side = pos === 'random' ? (['left', 'right', 'top', 'bottom'] as const)[Math.floor(ctx.random() * 4)] : pos;
    if (side === 'left') [px, py] = [-0.05, r];
    else if (side === 'right') [px, py] = [1.05, r];
    else if (side === 'top') [px, py] = [r, -0.05];
    else [px, py] = [r, 1.05];
  }
  const long = Math.max(w, h);
  const inv = 1 / (size * long);
  const hot = [Math.min(1, col[0] + 0.4), Math.min(1, col[1] + 0.4), Math.min(1, col[2] + 0.3)];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x - px * w) * inv;
      const dy = (y - py * h) * inv;
      const r2 = dx * dx + dy * dy;
      const f = Math.exp(-r2 * 2.5) * amount;
      if (f < 0.002) continue;
      const core = Math.exp(-r2 * 12);
      const i = (y * w + x) * 3;
      for (let c = 0; c < 3; c++) {
        const lc = col[c] + (hot[c] - col[c]) * core;
        d[i + c] = 1 - (1 - d[i + c]) * (1 - clamp(lc * f));
      }
    }
  }
}
