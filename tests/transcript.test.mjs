import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const T = require('../extensions/mulakhas/content/transcript.js');

const html = readFileSync(new URL('./fixtures/youtube-watch.html', import.meta.url), 'utf8');
const xml = readFileSync(new URL('./fixtures/timedtext.xml', import.meta.url), 'utf8');

test('findPlayerResponse extracts valid JSON from page html', () => {
  const pr = T.findPlayerResponse(html);
  assert.ok(pr && pr.captions);
});

test('pickTrack prefers manual Arabic over ASR and English', () => {
  const pr = T.findPlayerResponse(html);
  const t = T.pickTrack(pr);
  assert.equal(t.languageCode, 'ar');
  assert.notEqual(t.kind, 'asr');
});

test('parseTimedText decodes entities and numbers', () => {
  const segs = T.parseTimedText(xml);
  assert.equal(segs.length, 3);
  assert.equal(segs[0].start, 1.5);
  assert.equal(segs[1].text, "it's fine & <ok>");
});

test('groupSegments buckets by block', () => {
  const g = T.groupSegments(T.parseTimedText(xml), 30);
  assert.equal(g[0].seconds, 0);
  assert.ok(g[0].text.includes('مرحبا'));
});

test('toPromptLines caps length with [seconds] format', () => {
  const lines = T.toPromptLines(T.parseTimedText(xml), 14000);
  assert.ok(lines.includes('[2] مرحبا'));
});

test('videoIdFromUrl extracts the watch id', () => {
  assert.equal(T.videoIdFromUrl('https://www.youtube.com/watch?v=gIGGhFlGgLI&t=3s'), 'gIGGhFlGgLI');
  assert.equal(T.videoIdFromUrl('https://www.youtube.com/results?search_query=x'), null);
  assert.equal(T.videoIdFromUrl(''), null);
});

test('iosPlayerRequest builds an unauthenticated iOS player call', () => {
  const req = T.iosPlayerRequest('gIGGhFlGgLI');
  assert.ok(req.url.startsWith('https://www.youtube.com/youtubei/v1/player'));
  assert.equal(req.options.method, 'POST');
  assert.equal(req.options.credentials, 'omit');
  const body = JSON.parse(req.options.body);
  assert.equal(body.context.client.clientName, 'IOS');
  assert.equal(body.videoId, 'gIGGhFlGgLI');
});

test('parseTimedText handles the classic iOS transcript format', () => {
  const classic = '<?xml version="1.0" encoding="utf-8" ?><transcript>' +
    '<text start="21.02" dur="6.16">السلام عليكم</text>' +
    '<text start="27.18" dur="3.5">أهلاً بكم</text></transcript>';
  const segs = T.parseTimedText(classic);
  assert.equal(segs.length, 2);
  assert.equal(segs[0].start, 21.02);
  assert.equal(segs[0].text, 'السلام عليكم');
});
