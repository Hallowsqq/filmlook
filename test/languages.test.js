import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import { languageIndex, languages, words } from '../demo/ui.js';
import { collection } from '../demo/gear.js';
import { presetNames } from '../src/index';

it('resolves language links, saved choices, regional locales and fallback', () => {
  const pick = (...values) => languages[languageIndex(...values)].code;
  expect(pick('ja', 'en', 'ko-KR')).toBe('ja');
  expect(pick(null, 'ko', 'ja-JP')).toBe('ko');
  expect(pick(null, undefined, 'zh-CN')).toBe('zh-Hans');
  expect(pick('zh-Hans')).toBe('zh-Hans');
  expect(pick('invalid', 'ja-JP')).toBe('ja');
  expect(pick('fr-FR')).toBe('en');
});

it('translates all controls, preset descriptions and preview subtitles', () => {
  const html = ['template','pages-info'].map(name => readFileSync('demo/'+name+'.html','utf8')).join('');
  for (const [,id] of html.matchAll(/data-(?:t|tip)="([^"]+)"/g)) expect(words[id]).toBeDefined();
  expect(Object.keys(collection).sort()).toEqual([...presetNames].sort());
  const rows = [...Object.values(words), ...Object.values(collection).map(item=>item.slice(4))];
  for(const row of rows) {
    expect(row).toHaveLength(languages.length);
    expect(row.every(value=>value.trim().length>0)).toBe(true);
  }
  for(const {code} of languages) {
    expect(html).toContain('srclang="'+code+'"');
    const subs=readFileSync('demo/public/'+code+'.vtt','utf8');
    expect(subs.match(/ --> /g)).toHaveLength(18);
    expect(subs).toContain('00:00:51.000');
  }
});
