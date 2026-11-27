import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
require('../shared/arabic.js');
const os = require('../shared/offline-summary.js');

const TEXT = 'البرمجة نشاط إبداعي ممتع. البرمجة تعلمك التفكير المنطقي وحل المشكلات. الطقس اليوم مشمس في القاهرة. تعلم البرمجة يفتح أبواباً كثيرة للعمل الحر. سعر الخبز ارتفع هذا العام.';

test('extractiveSummary returns in-order top sentences', () => {
  const out = os.extractiveSummary(TEXT, 2);
  assert.equal(out.length, 2);
  assert.ok(out.every(s => s.includes('البرمجه') || s.includes('البرمجة')));
});

test('extractiveSummary caps at available sentences', () => {
  const out = os.extractiveSummary('جملة واحدة قصيرة هنا.', 5);
  assert.ok(out.length <= 1);
});

test('empty text gives empty summary', () => {
  assert.deepEqual(os.extractiveSummary('', 3), []);
});
