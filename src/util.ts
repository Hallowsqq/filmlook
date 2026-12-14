import type { Color, CurvePoints, FloatImage, ImageLike } from './types';

export const clamp = (v: number, lo = 0, hi = 1): number => (v < lo ? lo : v > hi ? hi : v);

export const smoothstep = (e0: number, e1: number, x: number): number => {
  if (e0 === e1) return x < e0 ? 0 : 1;
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

export const luma = (r: number, g: number, b: number): number => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Small, fast seeded PRNG (mulberry32). */
export function createRandom(seed: number): () => number {
  let a = (Math.floor(seed) ^ 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Parses `#rgb`, `#rrggbb` or `[r, g, b]` (0..1) into a 0..1 triple. */
export function parseColor(c: Color): [number, number, number] {
  if (typeof c !== 'string') return [c[0], c[1], c[2]];
  let hex = c.trim().replace(/^#/, '');
  if (hex.length === 3) hex = hex.split('').map((ch) => ch + ch).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) throw new Error(`filmlook: invalid colour "${c}"`);
  const n = parseInt(hex, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function assertImage(img: ImageLike): void {
  if (!img || !Number.isInteger(img.width) || !Number.isInteger(img.height) || img.width < 1 || img.height < 1) {
    throw new Error('filmlook: image needs a positive integer width and height');
  }
  if (!img.data || img.data.length !== img.width * img.height * 4) {
    throw new Error('filmlook: image data must be RGBA with width * height * 4 bytes');
  }
}

const INV255 = 1 / 255;

export function toFloat(img: ImageLike): FloatImage {
  const { width, height, data: src } = img;
  const n = width * height;
  const data = new Float32Array(n * 3);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    data[i * 3] = src[j] * INV255;
    data[i * 3 + 1] = src[j + 1] * INV255;
    data[i * 3 + 2] = src[j + 2] * INV255;
  }
  return { width, height, data };
}

export function copyFloat(img: FloatImage): FloatImage {
  return { width: img.width, height: img.height, data: new Float32Array(img.data) };
}

/**
 * Approximate Gaussian blur (three box passes, O(n) for any radius) on an
 * interleaved float buffer with `ch` channels. Works in place.
 */
export function gaussianBlur(data: Float32Array, w: number, h: number, ch: number, sigma: number): void {
  if (!(sigma > 0.3)) return;
  // Three box passes of radius r give a variance of r(r + 1).
  const r = Math.max(1, Math.round(Math.sqrt(sigma * sigma + 0.25) - 0.5));
  const tmp = new Float32Array(data.length);
  for (let pass = 0; pass < 3; pass++) {
    boxH(data, tmp, w, h, ch, r);
    boxV(tmp, data, w, h, ch, r);
  }
}

function boxH(src: Float32Array, dst: Float32Array, w: number, h: number, ch: number, r: number): void {
  const inv = 1 / (2 * r + 1);
  const last = w - 1;
  for (let y = 0; y < h; y++) {
    const row = y * w * ch;
    for (let c = 0; c < ch; c++) {
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += src[row + (i < 0 ? 0 : i > last ? last : i) * ch + c];
      for (let x = 0; x < w; x++) {
        dst[row + x * ch + c] = sum * inv;
        const xin = x + r + 1 > last ? last : x + r + 1;
        const xout = x - r < 0 ? 0 : x - r;
        sum += src[row + xin * ch + c] - src[row + xout * ch + c];
      }
    }
  }
}

function boxV(src: Float32Array, dst: Float32Array, w: number, h: number, ch: number, r: number): void {
  const inv = 1 / (2 * r + 1);
  const last = h - 1;
  const stride = w * ch;
  for (let x = 0; x < w; x++) {
    for (let c = 0; c < ch; c++) {
      const col = x * ch + c;
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += src[(i < 0 ? 0 : i > last ? last : i) * stride + col];
      for (let y = 0; y < h; y++) {
        dst[y * stride + col] = sum * inv;
        const yin = y + r + 1 > last ? last : y + r + 1;
        const yout = y - r < 0 ? 0 : y - r;
        sum += src[yin * stride + col] - src[yout * stride + col];
      }
    }
  }
}

/** Bilinear sample of channel `c` at a fractional position (edges clamped). */
export function sampleBilinear(img: FloatImage, x: number, y: number, c: number): number {
  const { width: w, height: h, data } = img;
  x = clamp(x, 0, w - 1);
  y = clamp(y, 0, h - 1);
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + 1 < w ? x0 + 1 : x0;
  const y1 = y0 + 1 < h ? y0 + 1 : y0;
  const fx = x - x0;
  const fy = y - y0;
  const a = data[(y0 * w + x0) * 3 + c];
  const b = data[(y0 * w + x1) * 3 + c];
  const d = data[(y1 * w + x0) * 3 + c];
  const e = data[(y1 * w + x1) * 3 + c];
  return (a + (b - a) * fx) * (1 - fy) + (d + (e - d) * fx) * fy;
}

/**
 * Monotone cubic interpolation (Fritsch–Carlson) through the points, so curves
 * never overshoot. Returns a lookup table of `size` entries over 0..1.
 */
export function buildCurveLut(points: CurvePoints, size = 1024): Float32Array {
  const pts = [...points].map((p) => [clamp(p[0]), p[1]] as [number, number]).sort((a, b) => a[0] - b[0]);
  const lut = new Float32Array(size);
  const n = pts.length;
  if (n === 0) {
    for (let i = 0; i < size; i++) lut[i] = i / (size - 1);
    return lut;
  }
  if (n === 1) return lut.fill(pts[0][1]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = xs[i + 1] - xs[i];
    m.push(dx === 0 ? 0 : (ys[i + 1] - ys[i]) / dx);
  }
  const t: number[] = new Array(n);
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = t[i] / m[i];
    const b = t[i + 1] / m[i];
    const s = a * a + b * b;
    if (s > 9) {
      const tau = 3 / Math.sqrt(s);
      t[i] = tau * a * m[i];
      t[i + 1] = tau * b * m[i];
    }
  }
  let seg = 0;
  for (let i = 0; i < size; i++) {
    const x = i / (size - 1);
    if (x <= xs[0]) {
      lut[i] = ys[0];
      continue;
    }
    if (x >= xs[n - 1]) {
      lut[i] = ys[n - 1];
      continue;
    }
    while (seg < n - 2 && x > xs[seg + 1]) seg++;
    const h = xs[seg + 1] - xs[seg];
    const s = h === 0 ? 0 : (x - xs[seg]) / h;
    const s2 = s * s;
    const s3 = s2 * s;
    lut[i] =
      (2 * s3 - 3 * s2 + 1) * ys[seg] +
      (s3 - 2 * s2 + s) * h * t[seg] +
      (-2 * s3 + 3 * s2) * ys[seg + 1] +
      (s3 - s2) * h * t[seg + 1];
  }
  return lut;
}

export function lookup(lut: Float32Array, v: number): number {
  const last = lut.length - 1;
  const f = clamp(v) * last;
  const i = Math.floor(f);
  if (i >= last) return lut[last];
  return lut[i] + (lut[i + 1] - lut[i]) * (f - i);
}
