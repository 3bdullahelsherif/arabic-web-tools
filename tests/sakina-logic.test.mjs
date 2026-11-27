import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const L = require('../extensions/sakina/vendor/sakina-logic.js');

const TIMINGS = { Fajr: '05:07', Dhuhr: '11:45', Asr: '14:50', Maghrib: '17:05', Isha: '18:30' };
const BASE = { blockMinutes: 25, prayers: {}, sessions: [] };

function at(h, m, day = 5) {
  const d = new Date(2026, 10, 27, h, m, 0); /* Friday */
  d.getDay = () => day;
  return d;
}

test('inside maghrib window blocks as prayer', () => {
  const r = L.computeBlocked(at(17, 10), TIMINGS, BASE);
  assert.equal(r.blocked, true);
  assert.equal(r.reason, 'prayer');
  assert.equal(r.until, '17:30');
});

test('after window ends, not blocked', () => {
  assert.equal(L.computeBlocked(at(17, 31), TIMINGS, BASE).blocked, false);
});

test('disabled prayer does not block', () => {
  const s = { ...BASE, prayers: { maghrib: false } };
  assert.equal(L.computeBlocked(at(17, 10), TIMINGS, s).blocked, false);
});

test('study session blocks on matching day only', () => {
  const s = { ...BASE, sessions: [{ days: [5], start: '20:00', end: '21:00' }] };
  assert.equal(L.computeBlocked(at(20, 15), TIMINGS, s).reason, 'study');
  assert.equal(L.computeBlocked(at(20, 15, 6), TIMINGS, s).blocked, false);
});

test('nextPrayer finds the coming prayer', () => {
  const n = L.nextPrayer(at(12, 0), TIMINGS);
  assert.deepEqual(n, { label: 'العصر', time: '14:50' });
});
