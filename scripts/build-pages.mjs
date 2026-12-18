// Build the static project site separately from the self-contained offline demo.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { buildSync } from 'esbuild';

const dir = 'site';
mkdirSync(dir, { recursive: true });
cpSync('demo/public', dir, { recursive: true });
for (const name of ['PretendardVariable.woff2', 'OFL.txt', 'enoden.jpg', 'style.css']) {
  cpSync('demo/' + name, dir + '/' + name);
}
cpSync('dist/filmlook.global.js', dir + '/filmlook.js');
buildSync({
  entryPoints: ['demo/app.js'], outfile: dir + '/app.js', bundle: true,
  format: 'iife', target: 'es2020', minify: true,
});
const template = readFileSync('demo/template.html', 'utf8');
const html = template
  .replace('<!-- @@LICENSE@@ -->', '<link rel="license" href="./OFL.txt">')
  .replace('<style>@@STYLE@@</style>', '<link rel="stylesheet" href="./style.css">')
  .replace('data:image/jpeg;base64,@@SAMPLE@@', './enoden.jpg')
  .replace('<script id="lib">@@LIBRARY@@</script>', '<script id="lib" src="./filmlook.js"></script>')
  .replace('<script>@@APP@@</script>', '<script src="./app.js"></script>')
  .replace('<link rel="icon" href="data:,">', readFileSync('demo/pages-head.html', 'utf8'))
  .replace('<!-- PAGES_NAV -->','<button id="watch" data-icon="play"><span data-t="watch"></span></button>')
  .replace('<!-- PAGES_INFO -->', readFileSync('demo/pages-info.html', 'utf8'));
if (html.includes('@@') || !html.includes('id="tour"')) throw Error('Incomplete Pages build');
writeFileSync(dir + '/index.html', html);
writeFileSync(dir + '/.nojekyll', '');
