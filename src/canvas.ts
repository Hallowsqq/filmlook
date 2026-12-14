/**
 * Browser helpers: `import { filterImage } from 'filmlook/canvas'`.
 * They only wrap `applyLook` with canvas reading and writing.
 */
import { applyLook, type Look } from './pipeline';
import type { ApplyOptions } from './types';

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

export interface CanvasOptions extends ApplyOptions {
  /** Longest side of the output, in pixels. Larger sources are scaled down first (faster previews). */
  maxSize?: number;
}

function makeCanvas(w: number, h: number): AnyCanvas {
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  throw new Error('filmlook/canvas: no canvas available here; use applyLook with raw pixels instead');
}

function context2d(c: AnyCanvas) {
  const ctx = c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!ctx) throw new Error('filmlook/canvas: could not get a 2D context');
  return ctx;
}

function sourceSize(src: CanvasImageSource): [number, number] {
  const s = src as { naturalWidth?: number; naturalHeight?: number; videoWidth?: number; videoHeight?: number; width?: number | SVGAnimatedLength; height?: number | SVGAnimatedLength };
  const w = s.naturalWidth || s.videoWidth || (typeof s.width === 'number' ? s.width : 0);
  const h = s.naturalHeight || s.videoHeight || (typeof s.height === 'number' ? s.height : 0);
  if (!w || !h) throw new Error('filmlook/canvas: the image has no size yet (is it loaded?)');
  return [w, h];
}

/** Reads pixels from an image, video, bitmap or canvas, optionally scaled down. */
export function readPixels(source: CanvasImageSource, maxSize?: number): ImageData {
  const [sw, sh] = sourceSize(source);
  const k = maxSize && Math.max(sw, sh) > maxSize ? maxSize / Math.max(sw, sh) : 1;
  const w = Math.max(1, Math.round(sw * k));
  const h = Math.max(1, Math.round(sh * k));
  const c = makeCanvas(w, h);
  const ctx = context2d(c);
  ctx.drawImage(source, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

/** Applies a look to an image and returns a new canvas with the result. */
export function filterImage(source: CanvasImageSource, look: Look, options: CanvasOptions = {}): AnyCanvas {
  const pixels = readPixels(source, options.maxSize);
  const out = applyLook(pixels, look, options);
  const c = makeCanvas(out.width, out.height);
  context2d(c).putImageData(new ImageData(out.data as never, out.width, out.height), 0, 0);
  return c;
}

/** Applies a look to a canvas in place. */
export function filterCanvas(canvas: AnyCanvas, look: Look, options: ApplyOptions = {}): void {
  const ctx = context2d(canvas);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const out = applyLook(pixels, look, options);
  ctx.putImageData(new ImageData(out.data as never, out.width, out.height), 0, 0);
}
