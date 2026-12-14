/**
 * Draws a synthetic test photo (sky, sun, mountains, lake, lanterns, skin tones)
 * so tests and README examples need no image files or decoders.
 */
export function makeScene(width: number, height: number) {
  const data = new Uint8ClampedArray(width * height * 4);
  const horizon = 0.58;
  const sun = { x: 0.7, y: 0.36, r: 0.06 };
  const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
  const ridge = (x: number, seed: number, base: number, amp: number) =>
    base - amp * (0.55 * Math.sin(x * 7.1 + seed) + 0.3 * Math.sin(x * 17.3 + seed * 2) + 0.15 * Math.sin(x * 41 + seed * 3));
  const lanterns = [
    { x: 0.18, y: 0.78, r: 0.035, c: [0.95, 0.25, 0.2] },
    { x: 0.27, y: 0.83, r: 0.03, c: [0.98, 0.75, 0.2] },
    { x: 0.36, y: 0.79, r: 0.028, c: [0.25, 0.55, 0.95] },
    { x: 0.45, y: 0.85, r: 0.032, c: [0.3, 0.8, 0.45] },
  ];
  const aspect = width / height;
  const skyColor = (y: number) =>
    y < 0.3 ? mix([0.16, 0.3, 0.62], [0.45, 0.6, 0.85], y / 0.3) : mix([0.45, 0.6, 0.85], [1.0, 0.72, 0.45], (y - 0.3) / (horizon - 0.3));
  for (let py = 0; py < height; py++) {
    const y = (py + 0.5) / height;
    for (let px = 0; px < width; px++) {
      const x = (px + 0.5) / width;
      let c: number[];
      const sky = (yy: number, xx: number, disc = true) => {
        let s = skyColor(Math.min(yy, horizon));
        const d = Math.hypot((xx - sun.x) * aspect, yy - sun.y);
        s = mix(s, [1, 0.85, 0.6], Math.exp(-((d / 0.18) ** 2)) * 0.6);
        if (disc && d < sun.r) s = [1, 0.97, 0.9];
        const far = ridge(xx, 1.3, horizon - 0.09, 0.06);
        const near = ridge(xx, 4.1, horizon - 0.02, 0.07);
        if (yy > far) s = mix([0.42, 0.42, 0.6], s, 0.3);
        if (yy > near) s = [0.16, 0.22, 0.3];
        return s;
      };
      if (y < horizon) {
        c = sky(y, x);
      } else if (y < 0.72 || x > 0.55) {
        // Lake: mirrored sky with ripples.
        const ripple = 0.004 * Math.sin(x * 160 + y * 90) * (y - horizon) * 10;
        c = mix(sky(2 * horizon - y + ripple, x + ripple, false), [0.1, 0.2, 0.3], 0.35);
      } else {
        // Grassy shore.
        const g = 0.5 + 0.5 * Math.sin(x * 300) * Math.sin(y * 410);
        c = mix([0.18, 0.36, 0.14], [0.34, 0.52, 0.2], g * 0.6);
      }
      for (const l of lanterns) {
        const d = Math.hypot((x - l.x) * aspect, y - l.y);
        if (d < l.r) c = mix(l.c, [1, 1, 1], Math.max(0, 0.6 - d / l.r) * 0.8);
      }
      // A strip of skin tones and greys at the bottom right, useful for judging colour.
      if (y > 0.9 && x > 0.6 && x < 0.97) {
        const k = Math.floor(((x - 0.6) / 0.37) * 7);
        const swatches = [[0.96, 0.8, 0.69], [0.87, 0.67, 0.53], [0.66, 0.45, 0.33], [0.42, 0.27, 0.19], [0.1, 0.1, 0.1], [0.5, 0.5, 0.5], [0.92, 0.92, 0.92]];
        c = swatches[Math.min(6, k)];
      }
      const i = (py * width + px) * 4;
      data[i] = c[0] * 255;
      data[i + 1] = c[1] * 255;
      data[i + 2] = c[2] * 255;
      data[i + 3] = 255;
    }
  }
  return { width, height, data };
}
