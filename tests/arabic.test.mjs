import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ar = require('../shared/arabic.js');

test('normalizeArabic strips tashkeel and unifies alef', () => {
  assert.equal(ar.normalizeArabic('السَّلَامُ'), 'السلام');
  assert.equal(ar.normalizeArabic('أإآ'), 'ااا');
  assert.equal(ar.normalizeArabic('موسى'), 'موسي');
});

test('splitSentences splits on Arabic punctuation', () => {
  const s = ar.splitSentences('هذا نص أول. وهذا ثانٍ؟ نعم!');
  assert.deepEqual(s, ['هذا نص أول.', 'وهذا ثانٍ؟', 'نعم!']);
});

test('wordFrequencies ignores stopwords and short words', () => {
  const f = ar.wordFrequencies('البرمجة في البرمجة من البرمجة');
  assert.equal(f['البرمجة'], 3);
  assert.equal(f['في'], undefined);
});

test('time conversions round-trip', () => {
  assert.equal(ar.timeToSeconds('12:30'), 750);
  assert.equal(ar.timeToSeconds('1:02:03'), 3723);
  assert.equal(ar.secondsToTime(750), '12:30');
  assert.equal(ar.secondsToTime(3723), '1:02:03');
});
