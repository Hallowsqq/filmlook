import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: { index: 'src/index.ts', canvas: 'src/canvas.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    clean: true,
    sourcemap: true,
    treeshake: true,
    target: 'es2020',
  },
  {
    // Single-file browser build for <script> tags and the demo: window.Filmlook
    entry: { 'filmlook.global': 'src/browser.ts' },
    format: ['iife'],
    globalName: 'Filmlook',
    minify: true,
    target: 'es2020',
    outExtension: () => ({ js: '.js' }),
  },
]);
