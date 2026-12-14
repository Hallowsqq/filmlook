// Builds demo/index.html: the template with the browser bundle and the sample scene inlined.
import { readFileSync, writeFileSync } from 'node:fs';
import { buildSync } from 'esbuild';

const lib = readFileSync('dist/filmlook.global.js', 'utf8');
const scene = buildSync({ entryPoints: ['scripts/scene.ts'], bundle: true, format: 'iife', globalName: 'Scene', minify: true, write: false, target: 'es2020' }).outputFiles[0].text;
const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('demo/template.html', 'utf8')
  .replace('/*LIBRARY*/', () => safe(lib))
  .replace('/*SCENE*/', () => safe(scene));
writeFileSync('demo/index.html', html);
console.log(`demo/index.html ${(html.length / 1024).toFixed(1)} KB`);
