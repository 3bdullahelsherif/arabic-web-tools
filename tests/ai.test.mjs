import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const AI = require('../shared/ai.js');

test('extractJSON parses a bare array', () => {
  assert.deepEqual(AI.extractJSON('[{"a":1}]'), [{ a: 1 }]);
});

test('extractJSON parses fenced json with prose around it', () => {
  const r = AI.extractJSON('هذا رد:\n```json\n[{"front":"س","back":"ج"}]\n```\nانتهى');
  assert.deepEqual(r, [{ front: 'س', back: 'ج' }]);
});

test('extractJSON handles nested braces and quoted brackets', () => {
  const r = AI.extractJSON('{"corrected": "قال ]هلا[ في {نص}", "notes": ["أ","ب"]}');
  assert.equal(r.notes.length, 2);
  assert.equal(r.corrected, 'قال ]هلا[ في {نص}');
});

test('extractJSON throws on no JSON', () => {
  assert.throws(() => AI.extractJSON('لا يوجد'), /NO_JSON|BAD_JSON/);
});

test('generate requires a key', async () => {
  await assert.rejects(() => AI.generate({ provider: 'gemini' }, 'x'), /NO_API_KEY/);
});

test('providers list has free-tier defaults', () => {
  assert.ok(AI.PROVIDERS.gemini.defaultModel);
  assert.ok(AI.PROVIDERS.groq.defaultModel);
  assert.ok(AI.PROVIDERS.openrouter.defaultModel);
});
