import type { Lut3D } from './types';
import { clamp } from './util';

/**
 * Parses an Adobe/Resolve `.cube` 3D LUT file, so any look made in a grading
 * app can be used with the `lut` effect.
 */
export function parseCubeLut(text: string): Lut3D {
  let size = 0;
  let domainMin: [number, number, number] = [0, 0, 0];
  let domainMax: [number, number, number] = [1, 1, 1];
  const values: number[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    const key = parts[0].toUpperCase();
    if (key === 'LUT_3D_SIZE') size = parseInt(parts[1], 10);
    else if (key === 'DOMAIN_MIN') domainMin = [+parts[1], +parts[2], +parts[3]];
    else if (key === 'DOMAIN_MAX') domainMax = [+parts[1], +parts[2], +parts[3]];
    else if (key === 'LUT_1D_SIZE') throw new Error('filmlook: 1D .cube LUTs are not supported yet');
    else if (/^[-+.\d]/.test(parts[0])) {
      if (parts.length < 3) throw new Error(`filmlook: bad LUT line "${line}"`);
      values.push(+parts[0], +parts[1], +parts[2]);
    }
  }
  if (!(size >= 2)) throw new Error('filmlook: .cube file has no LUT_3D_SIZE');
  if (values.length !== size * size * size * 3) {
    throw new Error(`filmlook: expected ${size ** 3} LUT entries, found ${values.length / 3}`);
  }
  if (values.some((v) => !Number.isFinite(v))) throw new Error('filmlook: LUT contains a value that is not a number');
  return { size, data: new Float32Array(values), domainMin, domainMax };
}

/** Builds an identity LUT, handy as a starting point or for tests. */
export function identityLut(size = 17): Lut3D {
  const data = new Float32Array(size * size * size * 3);
  let i = 0;
  for (let b = 0; b < size; b++)
    for (let g = 0; g < size; g++)
      for (let r = 0; r < size; r++) {
        data[i++] = r / (size - 1);
        data[i++] = g / (size - 1);
        data[i++] = b / (size - 1);
      }
  return { size, data };
}

/** Trilinear lookup into a 3D LUT. */
export function sampleLut(lut: Lut3D, r: number, g: number, b: number, out: [number, number, number]): void {
  const { size, data } = lut;
  const min = lut.domainMin ?? [0, 0, 0];
  const max = lut.domainMax ?? [1, 1, 1];
  const n = size - 1;
  const fr = clamp((r - min[0]) / (max[0] - min[0])) * n;
  const fg = clamp((g - min[1]) / (max[1] - min[1])) * n;
  const fb = clamp((b - min[2]) / (max[2] - min[2])) * n;
  const r0 = Math.min(Math.floor(fr), n - 1);
  const g0 = Math.min(Math.floor(fg), n - 1);
  const b0 = Math.min(Math.floor(fb), n - 1);
  const dr = fr - r0;
  const dg = fg - g0;
  const db = fb - b0;
  for (let c = 0; c < 3; c++) {
    const at = (ri: number, gi: number, bi: number) => data[((bi * size + gi) * size + ri) * 3 + c];
    const c00 = at(r0, g0, b0) * (1 - dr) + at(r0 + 1, g0, b0) * dr;
    const c10 = at(r0, g0 + 1, b0) * (1 - dr) + at(r0 + 1, g0 + 1, b0) * dr;
    const c01 = at(r0, g0, b0 + 1) * (1 - dr) + at(r0 + 1, g0, b0 + 1) * dr;
    const c11 = at(r0, g0 + 1, b0 + 1) * (1 - dr) + at(r0 + 1, g0 + 1, b0 + 1) * dr;
    out[c] = (c00 * (1 - dg) + c10 * dg) * (1 - db) + (c01 * (1 - dg) + c11 * dg) * db;
  }
}
