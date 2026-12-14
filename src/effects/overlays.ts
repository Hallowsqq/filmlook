import type { EffectContext, EffectParams, FloatImage } from '../types';
import { clamp, gaussianBlur, parseColor } from '../util';

const pad2 = (n: number) => String(n).padStart(2, '0');

/** Fills tokens YYYY YY MM DD M D hh mm from a date. */
export function formatDate(format: string, date: Date): string {
  return format.replace(/YYYY|YY|MM|DD|hh|mm|M|D/g, (tok) => {
    switch (tok) {
      case 'YYYY': return String(date.getFullYear());
      case 'YY': return pad2(date.getFullYear() % 100);
      case 'MM': return pad2(date.getMonth() + 1);
      case 'DD': return pad2(date.getDate());
      case 'M': return String(date.getMonth() + 1);
      case 'D': return String(date.getDate());
      case 'hh': return pad2(date.getHours());
      default: return pad2(date.getMinutes());
    }
  });
}

// Seven-segment digits: which of a b c d e f g are lit.
const DIGITS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g',
};

type Capsule = [x0: number, y0: number, x1: number, y1: number];

/** Lays out text as capsule strokes in a box of height H starting at (0, 0). */
function layout(text: string, H: number): { caps: Capsule[]; width: number; r: number } {
  const r = H * 0.068;
  const W = H * 0.52;
  const gap = r * 1.4;
  const caps: Capsule[] = [];
  let x = 0;
  for (const ch of text) {
    const segs = DIGITS[ch];
    if (segs) {
      const x0 = x + r, x1 = x + W - r, y0 = r, ym = H / 2, y1 = H - r;
      const map: Record<string, Capsule> = {
        a: [x0 + gap, y0, x1 - gap, y0],
        b: [x1, y0 + gap, x1, ym - gap],
        c: [x1, ym + gap, x1, y1 - gap],
        d: [x0 + gap, y1, x1 - gap, y1],
        e: [x0, ym + gap, x0, y1 - gap],
        f: [x0, y0 + gap, x0, ym - gap],
        g: [x0 + gap, ym, x1 - gap, ym],
      };
      for (const s of segs) caps.push(map[s]);
      x += W + H * 0.2;
    } else if (ch === "'") {
      caps.push([x + r, r, x + r * 0.6, H * 0.28]);
      x += H * 0.3;
    } else if (ch === ':') {
      caps.push([x + r, H * 0.3, x + r, H * 0.3], [x + r, H * 0.72, x + r, H * 0.72]);
      x += H * 0.3;
    } else if (ch === '.') {
      caps.push([x + r, H - r, x + r, H - r]);
      x += H * 0.3;
    } else if (ch === '/') {
      caps.push([x + W * 0.8, r, x + r, H - r]);
      x += W + H * 0.2;
    } else {
      x += H * 0.42; // space or a character we don't draw
    }
  }
  return { caps, width: Math.max(0, x - H * 0.2), r };
}

/** An orange LED date in the corner, like early 2000s point-and-shoot cameras. */
export function dateStamp(img: FloatImage, p: EffectParams['dateStamp'], ctx: EffectContext): void {
  const text = p.text ?? formatDate(p.format ?? "'YY MM DD", ctx.date);
  const H = Math.max(6, (p.size ?? 42) * ctx.unit);
  const { caps, width: TW, r } = layout(text, H);
  if (!caps.length) return;
  const { width: w, height: h, data: d } = img;
  const margin = 44 * ctx.unit;
  const position = p.position ?? 'bottom-right';
  const skew = 0.1;
  const ox = position.endsWith('right') ? w - margin - TW - H * skew : margin;
  const oy = position.startsWith('bottom') ? h - margin - H : margin;
  const glowAmt = p.glow ?? 0.6;
  const blurR = H * 0.18;
  const padPx = Math.ceil(blurR * 3 + r + 2);
  const bx0 = Math.max(0, Math.floor(ox - padPx));
  const by0 = Math.max(0, Math.floor(oy - padPx));
  const bx1 = Math.min(w, Math.ceil(ox + TW + H * skew + padPx));
  const by1 = Math.min(h, Math.ceil(oy + H + padPx));
  const bw = bx1 - bx0;
  const bh = by1 - by0;
  if (bw <= 0 || bh <= 0) return;
  const mask = new Float32Array(bw * bh);
  for (const [ax, ay, cx, cy] of caps) {
    // Slant the strokes like a real LCD/LED readout.
    const x0 = ox + ax + (H - ay) * skew, y0 = oy + ay;
    const x1 = ox + cx + (H - cy) * skew, y1 = oy + cy;
    const minX = Math.max(bx0, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(bx1 - 1, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(by0, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(by1 - 1, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0;
        const t = len2 > 0 ? clamp((px * vx + py * vy) / len2) : 0;
        const dist = Math.hypot(px - vx * t, py - vy * t);
        const cov = clamp(r - dist + 0.5);
        const mi = (y - by0) * bw + (x - bx0);
        if (cov > mask[mi]) mask[mi] = cov;
      }
    }
  }
  const glow = new Float32Array(mask);
  gaussianBlur(glow, bw, bh, 1, blurR);
  const col = parseColor(p.color ?? '#ff8a1c');
  const core = [col[0] + (1 - col[0]) * 0.35, col[1] + (1 - col[1]) * 0.35, col[2] + (1 - col[2]) * 0.35];
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const mi = y * bw + x;
      const m = mask[mi];
      const g = clamp(glow[mi] * glowAmt * 1.4);
      if (m === 0 && g < 0.002) continue;
      const i = ((y + by0) * w + (x + bx0)) * 3;
      for (let c = 0; c < 3; c++) {
        let v = d[i + c] + (core[c] - d[i + c]) * m * 0.92;
        v = 1 - (1 - v) * (1 - col[c] * g);
        d[i + c] = v;
      }
    }
  }
}

/** Black bars for a widescreen frame. */
export function letterbox(img: FloatImage, p: EffectParams['letterbox']): void {
  const aspect = p.aspect ?? 2.39;
  const { width: w, height: h, data: d } = img;
  const col = parseColor(p.color ?? '#000000');
  if (w / h >= aspect) return;
  const bar = Math.round((h - w / aspect) / 2);
  for (let y = 0; y < h; y++) {
    if (y >= bar && y < h - bar) continue;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      d[i] = col[0];
      d[i + 1] = col[1];
      d[i + 2] = col[2];
    }
  }
}
