import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { parseCsv } from '../src/lib/csv.ts';
import { GENRE_TABS, NEW_TAB } from '../src/lib/config.ts';
import { buildLibrary } from '../src/lib/library.ts';
import { followUps, search, tempoMatch } from '../src/lib/score.ts';
import { keyRelation, parseCamelot } from '../src/lib/camelot.ts';

test('csv handles quoted commas, empty fields and escaped quotes', () => {
  const rows = parseCsv('a,b,c\n"Rufus, Chaka Khan",x,\n"say ""hi""",1,2\n');
  assert.deepEqual(rows[1], ['Rufus, Chaka Khan', 'x', '']);
  assert.deepEqual(rows[2], ['say "hi"', '1', '2']);
});

test('camelot relations', () => {
  const k = (s: string) => parseCamelot(s)!;
  assert.equal(keyRelation(k('8A'), k('8A')), 'same');
  assert.equal(keyRelation(k('12A'), k('1A')), 'adjacent'); // wraps
  assert.equal(keyRelation(k('8A'), k('8B')), 'relative');
  assert.equal(keyRelation(k('8A'), k('10A')), 'plus2');
  assert.equal(keyRelation(k('8A'), k('3B')), 'far');
});

test('tempo: pitch range and half/double time', () => {
  assert.equal(tempoMatch(100, 100).tempo, 1);
  assert.ok(tempoMatch(100, 106).tempo < 1 && tempoMatch(100, 106).tempo > 0.5);
  assert.equal(tempoMatch(100, 140).tempo, 0);
  const dbl = tempoMatch(60, 120);
  assert.equal(dbl.mode, 'half');
  assert.ok(dbl.tempo > 0.85);
});

test('New tab flags songs but is not a genre', () => {
  const lib = buildLibrary([
    { genre: 'New', csv: 'Song,Artist,BPM,Album,Time,Key,Camelot\nA,Art,100,,3:00,x,8A\nOnlyNew,Art,100,,3:00,x,8A\n' },
    { genre: 'Soul', csv: 'Song,Artist,BPM,Album,Time,Key,Camelot\nA,Art,100,,3:00,x,8A\nPlain,Art,101,,3:00,x,8A\n' },
  ]);
  const get = (t: string) => lib.find(s => s.title === t)!;
  assert.deepEqual([get('A').genres, get('A').isNew], [['Soul'], true]);
  assert.deepEqual([get('OnlyNew').genres, get('OnlyNew').isNew], [[], true]);
  assert.deepEqual([get('Plain').genres, get('Plain').isNew], [['Soul'], false]);
  // songs only in the New tab still show up as follow-ups
  assert.ok(followUps(get('Plain'), lib).some(r => r.song.title === 'OnlyNew'));
});

test('songs in several tabs merge, and missing data is hidden', () => {
  const lib = buildLibrary([
    { genre: 'Disco', csv: 'Song,Artist,BPM,Album,Time,Key,Camelot\nA,Art,100,,3:00,x,8A\nNoKey,Art,100,,3:00,x,\n' },
    { genre: 'Soul', csv: 'Song,Artist,BPM,Album,Time,Key,Camelot\na,Art,100,Alb,3:00,x,8A\nB,Other,101,,3:00,x,8A\n' },
  ]);
  assert.equal(lib.length, 3);
  const a = lib.find(s => s.title === 'A')!;
  assert.deepEqual(a.genres, ['Disco', 'Soul']);
  assert.equal(a.album, 'Alb');
  const res = followUps(a, lib);
  assert.deepEqual(res.map(r => r.song.title), ['B']);
});

const exportPath = process.env.LIBRARY_EXPORT ?? '/mnt/user-data/uploads/ff5afc28-SSP_-_Library';
test('real library export loads', { skip: !existsSync(exportPath) }, () => {
  const text = readFileSync(exportPath, 'utf8');
  const parts = text.split(/^## Sheet name: (.*)$/m);
  const tabs = [];
  for (let i = 1; i < parts.length; i += 2) if (parts[i] === NEW_TAB || GENRE_TABS.includes(parts[i])) tabs.push({ genre: parts[i], csv: parts[i + 1].trim() });
  const lib = buildLibrary(tabs);
  const withData = lib.filter(s => s.bpm && s.camelot);
  console.log(`songs ${lib.length}, usable ${withData.length}, multi-genre ${lib.filter(s => s.genres.length > 1).length}`);
  assert.ok(lib.length > 2000);
  assert.ok(withData.length / lib.length > 0.9);
  const hit = search(lib, 'bem querer')[0];
  assert.ok(hit);
  const top = followUps(hit, lib, 5);
  console.log(`from "${hit.title}" (${hit.bpm}, ${hit.camelot!.n}${hit.camelot!.letter}, ${hit.genres.join('+')}):`);
  for (const t of top) console.log(`  ${t.score.toFixed(0)}  ${t.song.title} - ${t.song.artist}  ${t.song.bpm}  ${t.keyRelation}  ${t.bpmDelta.toFixed(1)}%  ${t.song.genres[0]}`);
  assert.equal(top.length, 5);
});

import { demoTapsEnabled } from '../src/lib/demoTaps.ts';
test('demo taps are off unless ?taps=1', () => {
  assert.equal(demoTapsEnabled(''), false);
  assert.equal(demoTapsEnabled('?taps=0'), false);
  assert.equal(demoTapsEnabled('?x=1&taps=1'), true);
});
