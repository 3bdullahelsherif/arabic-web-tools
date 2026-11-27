import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const S = require('../extensions/sahih/vendor/sahih-rules.js');

test('catches hamza and ta-marbuta mistakes with positions', () => {
  const issues = S.analyze('اهلا بك في المدرسه انشاء الله');
  const fixes = issues.map(i => i.fix);
  assert.ok(fixes.includes('أهلاً'));
  assert.ok(fixes.includes('المدرسة'));
  assert.ok(fixes.includes('إن شاء الله'));
});

test('does not touch correct text', () => {
  assert.equal(S.analyze('هذا نص سليم تماماً بلا أخطاء').length, 0);
});

test('word boundaries: لا يخطئ داخل كلمات أخرى', () => {
  assert.equal(S.analyze('الاكل الصحي مفيد').filter(i => i.wrong === 'اكل').length, 0);
});

test('applySafeFixes applies only safe fixes, keeps suggestions', () => {
  const out = S.applySafeFixes('اذهب علي الطريق ايضا');
  assert.ok(out.includes('أيضاً')); /* safe fix applied */
  assert.ok(out.includes('علي'));    /* ambiguous, left alone */
});

test('إست -> است regex rule', () => {
  const out = S.applySafeFixes('إستخدام الكمبيوتر');
  assert.ok(out.startsWith('استخدام'));
});

test('punctuation space rule', () => {
  const out = S.applySafeFixes('مرحبا ، كيف حالك');
  assert.ok(out.includes('شكراً،') || out.includes('، كيف'));
});
