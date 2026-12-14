/** An RGBA image: the same shape as the browser's `ImageData`. */
export interface ImageLike {
  width: number;
  height: number;
  /** RGBA bytes, row by row, 4 bytes per pixel. */
  data: Uint8ClampedArray | Uint8Array;
}

/** The result of `applyLook`. Can be passed to `new ImageData(out.data, out.width, out.height)`. */
export interface FilmImage {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

/** Internal working image: RGB floats in 0..1 (values may briefly leave that range). */
export interface FloatImage {
  width: number;
  height: number;
  /** RGB, 3 floats per pixel. */
  data: Float32Array;
}

/** A colour as `#rgb`, `#rrggbb` or `[r, g, b]` with 0..1 channels. */
export type Color = string | readonly [number, number, number];

/** A curve as control points `[x, y]` in 0..1. */
export type CurvePoints = ReadonlyArray<readonly [number, number]>;

export interface Lut3D {
  /** Points per axis, e.g. 33. */
  size: number;
  /** size³ RGB triples, red changing fastest (the `.cube` order). */
  data: Float32Array;
  domainMin?: readonly [number, number, number];
  domainMax?: readonly [number, number, number];
}

/** Context every effect receives. */
export interface EffectContext {
  /** Seeded random numbers in [0, 1). */
  random: () => number;
  /**
   * Pixels per "unit". Sizes in effects are given for an image whose short side is
   * 1000 px, so a look renders the same on a thumbnail and on the full photo.
   */
  unit: number;
  /** Date used by `dateStamp` when it has no `text`. */
  date: Date;
}

export interface EffectParams {
  adjust: {
    /** Exposure in stops. */
    exposure?: number;
    /** -1..1 */
    contrast?: number;
    /** -1..1 (-1 is black and white). */
    saturation?: number;
    /** -1 (cool) .. 1 (warm) */
    temperature?: number;
    /** -1 (green) .. 1 (magenta) */
    tint?: number;
    /** 0..1, lifts the blacks like faded prints. */
    fade?: number;
  };
  curve: {
    rgb?: CurvePoints;
    r?: CurvePoints;
    g?: CurvePoints;
    b?: CurvePoints;
  };
  splitTone: {
    shadows?: Color;
    highlights?: Color;
    /** -1 (more shadows) .. 1 (more highlights) */
    balance?: number;
    /** 0..1 */
    amount?: number;
  };
  monochrome: {
    /** Channel weights, normalised automatically. */
    mix?: readonly [number, number, number];
    /** 0..1 */
    amount?: number;
  };
  lut: {
    lut: Lut3D;
    /** 0..1 */
    amount?: number;
  };
  resample: {
    /** Fraction of the original size, e.g. 0.5. */
    scale?: number;
    /** Simulate a sensor with this many megapixels (ignored if the image is smaller). */
    megapixels?: number;
    /** `smooth` (bilinear, mushy) or `nearest` (blocky). */
    filter?: 'smooth' | 'nearest';
  };
  blur: {
    /** Radius in units. */
    radius?: number;
  };
  sharpen: {
    amount?: number;
    /** Radius in units. */
    radius?: number;
  };
  grain: {
    /** 0..1 */
    amount?: number;
    /** Grain size in units; 1 is fine film grain. */
    size?: number;
    /** 0 (monochrome film grain) .. 1 (colour sensor noise). */
    chroma?: number;
    /** 0 (film: strongest in midtones) .. 1 (digital: strongest in shadows). */
    shadows?: number;
  };
  vignette: {
    /** 0..1; negative values brighten the edges. */
    amount?: number;
    /** Where the falloff ends, 0 (centre) .. 1 (corners). */
    radius?: number;
    /** 0..1 */
    softness?: number;
    color?: Color;
  };
  halation: GlowParams;
  bloom: GlowParams;
  chromaticAberration: {
    /** Colour fringe width at the corners, in units. */
    amount?: number;
  };
  lightLeak: {
    /** 0..1 */
    amount?: number;
    color?: Color;
    /** Size relative to the long side. */
    size?: number;
    position?: 'random' | 'left' | 'right' | 'top' | 'bottom' | readonly [number, number];
  };
  dateStamp: {
    /** Text to print. Digits, spaces and `' : . - /` are drawn. */
    text?: string;
    /** Used when `text` is not set. Tokens: YYYY YY MM DD M D hh mm. */
    format?: string;
    color?: Color;
    /** Digit height in units. */
    size?: number;
    position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
    /** 0..1 */
    glow?: number;
  };
  letterbox: {
    /** Width / height, e.g. 2.39. */
    aspect?: number;
    color?: Color;
  };
}

export interface GlowParams {
  /** 0..1 */
  amount?: number;
  /** Brightness where the glow starts, 0..1. */
  threshold?: number;
  /** Radius in units. */
  radius?: number;
  color?: Color;
}

export type EffectName = keyof EffectParams;

/** One step of a recipe, e.g. `{ effect: 'grain', amount: 0.3 }`. */
export type Step = {
  [K in EffectName]: { effect: K; enabled?: boolean } & EffectParams[K];
}[EffectName];

export type Recipe = readonly Step[];

export interface Preset {
  name: string;
  label: string;
  description: string;
  steps: Recipe;
}

export interface ApplyOptions {
  /** 0..1, how strongly the look is applied. Overlays (date stamp, letterbox) are not faded. Default 1. */
  intensity?: number;
  /** Seed for grain, noise and light leaks. Same seed, same result. Default 1. */
  seed?: number;
  /** Date for the date stamp. Default: now. */
  date?: Date;
  /** `false` removes date stamps; a string replaces their text. */
  dateStamp?: boolean | string;
}
