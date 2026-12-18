// Inline all assets so the demo works from a single downloaded HTML file.
import { readFileSync, writeFileSync } from 'node:fs';
import { buildSync } from 'esbuild';

const app = buildSync({ entryPoints: ['demo/app.js'], bundle: true, format: 'iife', write: false, target: 'es2020' }).outputFiles[0].text;
const read = path => readFileSync(path, 'utf8');
const assets = {
  LIBRARY: read('dist/filmlook.global.js'),
  APP: app,
  STYLE: read('demo/style.css').replace('PretendardVariable.woff2', () =>
    'data:font/woff2;base64,' + readFileSync('demo/PretendardVariable.woff2').toString('base64')),
  LICENSE: read('demo/OFL.txt'),
  SAMPLE: readFileSync('demo/enoden.jpg').toString('base64'),
};
const html = read('demo/template.html').replace(/@@(\w+)@@/g, (_, key) => assets[key].replace(/<\/script/gi, '<\\/script'));
writeFileSync('demo/index.html', html);
console.log(`demo/index.html ${(html.length / 1024).toFixed(1)} KB`);
