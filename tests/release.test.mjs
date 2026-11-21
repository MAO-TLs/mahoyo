import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {matchingRows, contextURL, stateFromURL} from '../public/script/reader.mjs';

const read = name => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');
const json = name => JSON.parse(read(name));
const index = json('data/index.json');
const effects = JSON.parse(readFileSync(new URL('./formatting.json', import.meta.url), 'utf8'));
const base = 'https://mao-tls.github.io/mahoyo/';
const repo = 'https://github.com/MAO-TLs/mahoyo';

test('release and reader follow the publication navigation and version', () => {
  const release = json('patch-release.json');
  const home = read('index.html');
  const reader = read('script/index.html');
  assert.equal(release.version, '1.0.1');
  assert.equal(release.releaseUrl, repo + '/releases/tag/v' + release.version);
  assert.equal(release.downloadUrl, repo + '/releases/download/' + release.tag + '/' + release.filename);
  for (const value of [release.releaseUrl, release.downloadUrl, release.sha256, 'GPT-6.2 Astra', 'MAHOUTSUKAI<br />NO YORU']) {
    assert.ok(home.includes(value), value);
  }
  assert.deepEqual([...home.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(m => m[1]),
    ['Browse the complete script', 'How to install the patch', 'MAO Translations']);
  for (const [html, path] of [[home, ''], [reader, 'script/']]) {
    assert.ok(html.includes('rel="canonical" href="' + base + path + '"'));
    assert.deepEqual([...html.match(/<nav[\s\S]*?<\/nav>/)[0].matchAll(/>([^<>]*)<\/a>/g)].map(m => m[1]),
      ['MAO Translations', 'Release', 'Script', 'GitHub']);
    assert.ok(html.includes('href="' + repo + '"'));
    assert.doesNotMatch(html, /local preview|steam preview|href="[^"]*audit/i);
  }
});

test('all scene rows and search entries agree in both languages', () => {
  const search = json('data/search.json');
  const files = readdirSync(new URL('../public/data/scripts/', import.meta.url)).sort();
  assert.deepEqual(files, index.scriptsIndex.map(s => s.id + '.json').sort());
  const unique = new Set();
  let pos = 0;
  for (const scene of index.scriptsIndex) {
    const {id, rows} = json('data/scripts/' + scene.id + '.json');
    assert.equal(id, scene.id);
    assert.equal(rows.length, scene.count);
    assert.equal(new Set(rows.map(row => row.key)).size, rows.length);
    for (const {key, ja, en} of rows) {
      assert.deepEqual(search[pos++], {script: id, key, ja: ja.text, en: en.text});
      const textId = Number(key.split('.')[0]);
      const [spells, dots, breaks, italics] = effects[textId] || [0, 0, 0, 0];
      assert.equal((en.html.match(/<ruby class="spell">/g) || []).length, spells);
      assert.equal((en.html.match(/<rt>/g) || []).length, spells);
      assert.equal((en.html.match(/class="emphasis-dots"/g) || []).length, dots);
      assert.equal((en.html.match(/<br>/g) || []).length, breaks);
      assert.equal((en.html.match(/<em>/g) || []).length, italics);
      assert.doesNotMatch(en.html, /&lt;[^>]*?\|[^>]*?&gt;|<rt>[^<]*[ぁ-ヺ一-龯]|[@][ior_]|[⟦⟧^]/u);
      unique.add(Number(key.split('.')[0]));
    }
  }
  assert.equal(index.scripts, 244);
  assert.equal(pos, index.passages);
  assert.equal(search.length, 24143);
  assert.equal(unique.size, 24134);
});

test('Tea Time breaks survive bilingual search and line sharing', () => {
  const row = json('data/scripts/TEATIME1.json').rows[0];
  for (const text of [row.en, row.ja]) assert.match(text.html, /Tea Time<br>Little happening/);
  const query = 'Tea Time Little happening';
  const hits = matchingRows(json('data/search.json'), query);
  assert.equal(hits.length, 1);
  const url = base + 'script/';
  const back = url + '?scope=corpus&q=Tea+Time';
  const parsed = stateFromURL(contextURL(url, hits[0].script, hits[0].key, query, back), index.scriptsIndex);
  assert.deepEqual([parsed.script, parsed.line, parsed.highlight], ['TEATIME1', row.key, query]);
  assert.equal(new URL(parsed.back, url).href, back);
});

test('spell search finds the chant through either layer', () => {
  const row = json('data/scripts/5A_11.json').rows.find(row => row.key === '4206');
  assert.equal((row.en.html.match(/<ruby class="spell">/g) || []).length, 3);
  for (const phrase of ['Someone, atone for me', 'Nemo adiuvat']) {
    assert.equal(matchingRows([row], phrase).length, 1);
    assert.ok(matchingRows(json('data/search.json'), phrase).some(hit => hit.key === '4206'));
  }
});
