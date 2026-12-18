import type { Preset } from './types';

const preset = (p: Preset): Preset => p;

/**
 * Built-in looks. They are inspired by kinds of cameras and film, not copies of
 * any product, and every one is just a list of steps you can read and change.
 */
export const presets: Record<string, Preset> = {
  'early-phone': preset({
    name: 'early-phone',
    label: 'iPhone (1st generation)',
    description: '2007 · 2 MP, soft, warm-green cast, noisy shadows, oversharpened edges.',
    steps: [
      { effect: 'resample', megapixels: 2 },
      { effect: 'blur', radius: 0.8 },
      { effect: 'adjust', temperature: 0.3, tint: -0.25, contrast: -0.08, saturation: -0.12, exposure: 0.1 },
      { effect: 'curve', rgb: [[0, 0.06], [0.25, 0.27], [0.75, 0.82], [0.92, 1], [1, 1]] },
      { effect: 'grain', amount: 0.4, size: 1.6, chroma: 0.7, shadows: 0.85 },
      { effect: 'sharpen', amount: 0.9, radius: 2 },
      { effect: 'vignette', amount: 0.22, radius: 1.05, softness: 0.8 },
    ],
  }),
  'phone-2010': preset({
    name: 'phone-2010',
    label: 'iPhone 4',
    description: '2010 · 5 MP, crisp and cool, punchy contrast, slightly blue shadows.',
    steps: [
      { effect: 'resample', megapixels: 5 },
      { effect: 'adjust', temperature: -0.2, contrast: 0.18, saturation: 0.18 },
      { effect: 'splitTone', shadows: '#2f5f9e', highlights: '#f2e6cf', amount: 0.25 },
      { effect: 'curve', rgb: [[0, 0], [0.2, 0.16], [0.8, 0.86], [1, 1]] },
      { effect: 'grain', amount: 0.18, size: 1.2, chroma: 0.6, shadows: 0.8 },
      { effect: 'sharpen', amount: 1.1, radius: 1.4 },
    ],
  }),
  'digicam-2003': preset({
    name: 'digicam-2003',
    label: 'Canon PowerShot A10',
    description: '2001 · 1.3 MP CCD, blurry, bright, blown highlights, cyan shadows, colour fringes and an orange date stamp.',
    steps: [
      { effect: 'resample', megapixels: 1.3 },
      { effect: 'blur', radius: 1.1 },
      { effect: 'adjust', exposure: 0.08, contrast: 0.12, saturation: 0.22, temperature: -0.15, tint: 0.05 },
      { effect: 'curve', rgb: [[0, 0.02], [0.5, 0.54], [0.88, 0.98], [1, 1]] },
      { effect: 'splitTone', shadows: '#1c8a9a', highlights: '#fff2d6', amount: 0.35 },
      { effect: 'bloom', amount: 0.22, threshold: 0.84, radius: 22 },
      { effect: 'chromaticAberration', amount: 3 },
      { effect: 'grain', amount: 0.32, size: 1.8, chroma: 0.8, shadows: 0.9 },
      { effect: 'sharpen', amount: 0.5, radius: 2.5 },
      { effect: 'dateStamp' },
    ],
  }),
  'nokia-7650': preset({
    name: 'nokia-7650',
    label: 'Nokia 7650',
    description: '2002 · VGA softness, muted colours and speckled blue shadows.',
    steps: [
      { effect: 'resample', megapixels: 0.3072 },
      { effect: 'blur', radius: 1.6 },
      { effect: 'adjust', temperature: -0.32, saturation: -0.38, fade: 0.16 },
      { effect: 'grain', amount: 0.55, size: 2.4, chroma: 0.85 },
    ],
  }),
  'sony-dsc-t1': preset({
    name: 'sony-dsc-t1',
    label: 'Sony Cyber-shot DSC-T1',
    description: '2003 · Bright party snapshots with cool whites and a glowing date stamp.',
    steps: [
      { effect: 'resample', megapixels: 5 },
      { effect: 'adjust', exposure: 0.28, temperature: -0.24, contrast: 0.21, saturation: 0.14 },
      { effect: 'bloom', amount: 0.32, threshold: 0.76, radius: 14 },
      { effect: 'vignette', amount: 0.45 },
      { effect: 'grain', amount: 0.24, chroma: 0.6 },
      { effect: 'dateStamp' },
    ],
  }),
  'sony-mavica-fd7': preset({
    name: 'sony-mavica-fd7',
    label: 'Sony Mavica MVC-FD7',
    description: '1997 · Floppy-disk snapshots with VGA pixels, amber highlights and olive shadows.',
    steps: [
      { effect: 'resample', megapixels: 0.3072, filter: 'nearest' },
      { effect: 'adjust', temperature: 0.28, saturation: -0.17, contrast: 0.11, tint: -0.06 },
      { effect: 'curve', rgb: [[0, 0.055], [0.24, 0.21], [0.65, 0.7], [0.9, 0.98], [1, 1]] },
      { effect: 'splitTone', shadows: '#515929', highlights: '#ffbf68', amount: 0.31 },
      { effect: 'sharpen', amount: 0.56, radius: 1.8 },
      { effect: 'grain', amount: 0.25, size: 1.5, chroma: 0.42, shadows: 0.8 },
      { effect: 'vignette', amount: 0.24, radius: 1.02 },
    ],
  }),
  'canon-g7-x-ii': preset({
    name: 'canon-g7-x-ii',
    label: 'Canon PowerShot G7 X Mark II',
    description: '2016 · Warm portraits with luminous skin and crisp detail.',
    steps: [
      { effect: 'adjust', exposure: 0.16, temperature: 0.22, tint: 0.08, saturation: 0.1 },
      { effect: 'bloom', amount: 0.12, threshold: 0.78, radius: 20 },
      { effect: 'sharpen', amount: 0.52, radius: 1.3 },
    ],
  }),
  'fujifilm-x100v': preset({
    name: 'fujifilm-x100v',
    label: 'Fujifilm X100V',
    description: '2020 · Muted greens, amber sun and gentle contrast for street scenes.',
    steps: [
      { effect: 'adjust', saturation: -0.19, contrast: 0.09, fade: 0.11 },
      { effect: 'splitTone', shadows: '#215354', highlights: '#ffcc83', amount: 0.38 },
      { effect: 'grain', amount: 0.17, size: 1.1 },
    ],
  }),
  'leica-m11-monochrom': preset({
    name: 'leica-m11-monochrom',
    label: 'Leica M11 Monochrom',
    description: '2023 · Clean black and white with deep shadows and finely etched detail.',
    steps: [
      { effect: 'monochrome', mix: [0.24, 0.61, 0.15] },
      { effect: 'curve', rgb: [[0, 0], [0.25, 0.18], [0.7, 0.76], [1, 0.98]] },
      { effect: 'sharpen', amount: 0.7, radius: 1.5 },
    ],
  }),
  'warm-portrait': preset({
    name: 'warm-portrait',
    label: 'Kodak Portra 400',
    description: 'Portrait colour negative: soft contrast, gentle warm skin, pastel highlights, fine grain.',
    steps: [
      { effect: 'adjust', temperature: 0.18, contrast: -0.12, saturation: -0.08, fade: 0.2 },
      { effect: 'curve', rgb: [[0, 0.03], [0.3, 0.32], [0.7, 0.74], [1, 0.97]], b: [[0, 0.06], [1, 0.96]] },
      { effect: 'splitTone', shadows: '#3d6e6a', highlights: '#f1c7a1', amount: 0.3, balance: 0.2 },
      { effect: 'halation', amount: 0.15, threshold: 0.8 },
      { effect: 'grain', amount: 0.25, size: 1.2 },
      { effect: 'vignette', amount: 0.15 },
    ],
  }),
  'golden-hour': preset({
    name: 'golden-hour',
    label: 'Kodak Gold 200',
    description: 'Warm, saturated consumer colour film: golden highlights, rich reds, visible grain.',
    steps: [
      { effect: 'adjust', temperature: 0.4, saturation: 0.18, contrast: 0.08, fade: 0.1 },
      { effect: 'curve', r: [[0, 0.02], [0.5, 0.55], [1, 1]], b: [[0, 0.05], [0.5, 0.45], [1, 0.9]] },
      { effect: 'splitTone', shadows: '#5a3d6e', highlights: '#ffcf7a', amount: 0.25, balance: 0.3 },
      { effect: 'halation', amount: 0.22 },
      { effect: 'grain', amount: 0.38, size: 1.4 },
      { effect: 'vignette', amount: 0.3 },
    ],
  }),
  'slide-film': preset({
    name: 'slide-film',
    label: 'Fujifilm Velvia 50',
    description: 'Colour reversal film: deep blacks, high contrast, saturated blues and greens, fine grain.',
    steps: [
      { effect: 'adjust', contrast: 0.28, saturation: 0.3, temperature: -0.1 },
      { effect: 'curve', rgb: [[0, 0], [0.22, 0.13], [0.5, 0.5], [0.78, 0.88], [1, 1]] },
      { effect: 'splitTone', shadows: '#1d3f8a', highlights: '#fff3dc', amount: 0.25 },
      { effect: 'grain', amount: 0.15, size: 0.9 },
      { effect: 'vignette', amount: 0.35, radius: 0.95 },
    ],
  }),
  'classic-bw': preset({
    name: 'classic-bw',
    label: 'Kodak Tri-X 400',
    description: 'Black-and-white film with a red-leaning channel mix, punchy midtones and heavy grain.',
    steps: [
      { effect: 'monochrome', mix: [0.4, 0.45, 0.15] },
      { effect: 'adjust', contrast: 0.22 },
      { effect: 'curve', rgb: [[0, 0.03], [0.25, 0.2], [0.75, 0.82], [1, 0.98]] },
      { effect: 'grain', amount: 0.5, size: 1.5 },
      { effect: 'vignette', amount: 0.3 },
    ],
  }),
  disposable: preset({
    name: 'disposable',
    label: 'Kodak FunSaver',
    description: 'Single-use camera with flash: bright, plastic-lens softness, green tint, light leak, heavy grain.',
    steps: [
      { effect: 'blur', radius: 0.9 },
      { effect: 'adjust', exposure: 0.05, contrast: 0.18, saturation: 0.1, temperature: 0.1, tint: -0.12 },
      { effect: 'curve', rgb: [[0, 0.05], [0.5, 0.53], [0.9, 0.97], [1, 1]] },
      { effect: 'chromaticAberration', amount: 2 },
      { effect: 'lightLeak', amount: 0.35, color: '#ff4b1f' },
      { effect: 'grain', amount: 0.45, size: 1.7 },
      { effect: 'vignette', amount: 0.5, radius: 1, softness: 0.85 },
    ],
  }),
  instant: preset({
    name: 'instant',
    label: 'Polaroid SX-70',
    description: 'Instant print: faded blacks, low contrast, cool shadows, creamy yellow highlights.',
    steps: [
      { effect: 'blur', radius: 0.6 },
      { effect: 'adjust', contrast: -0.2, saturation: -0.15, fade: 0.38, exposure: 0.1 },
      { effect: 'splitTone', shadows: '#2b6f7a', highlights: '#f7e2a3', amount: 0.45, balance: 0.1 },
      { effect: 'curve', g: [[0, 0.03], [1, 0.98]] },
      { effect: 'bloom', amount: 0.12 },
      { effect: 'grain', amount: 0.2, size: 1.3 },
      { effect: 'vignette', amount: 0.25, color: '#2a2018' },
    ],
  }),
  cinema: preset({
    name: 'cinema',
    label: 'ARRI ALEXA Mini',
    description: 'Digital cinema grade: soft log-to-film curve, teal shadows, warm skin, red halation, 2.39:1 frame.',
    steps: [
      { effect: 'adjust', contrast: -0.05, saturation: -0.08 },
      { effect: 'curve', rgb: [[0, 0.04], [0.18, 0.15], [0.5, 0.52], [0.85, 0.9], [1, 0.96]] },
      { effect: 'splitTone', shadows: '#1f6f78', highlights: '#f5a35c', amount: 0.42 },
      { effect: 'halation', amount: 0.25, threshold: 0.72 },
      { effect: 'grain', amount: 0.14, size: 1 },
      { effect: 'vignette', amount: 0.2 },
      { effect: 'letterbox', aspect: 2.39 },
    ],
  }),
};

export const presetNames = Object.keys(presets);

export function getPreset(name: string): Preset | undefined {
  return presets[name];
}
