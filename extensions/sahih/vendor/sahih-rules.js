/*
 * Sahih - rule-based Arabic spelling checker.
 * Covers the mistakes Arabic speakers actually make most:
 * hamza forms (أ إ ء ؤ ئ), ة/ه and ى/ي confusion, and high-frequency words.
 * Rules marked safe:true are unambiguous and can be auto-applied;
 * the rest are suggestions (e.g. علي→على vs the name علي).
 * Pure logic: runs in content scripts and in Node tests.
 */
(function (root) {
  'use strict';

  /* [wrong, fix, ruleLabel, safe] - whole-word matches */
  var WORD_RULES = [
    /* همزات شائعة */
    ['انشاء الله', 'إن شاء الله', '«إن شاء الله» بهمزة قطع منفصلة', true],
    ['إنشاء الله', 'إن شاء الله', '«إن شاء الله» بهمزة قطع منفصلة', true],
    ['باذن الله', 'بإذن الله', '«إذن» بهمزة كسر', true],
    ['اهلا', 'أهلاً', '«أهلاً» بهمزة فتح', true],
    ['اخيرا', 'أخيراً', '«أخيراً» بهمزة فتح', true],
    ['ايضا', 'أيضاً', '«أيضاً» بهمزة فتح', true],
    ['جدا', 'جداً', 'تنوين النصب: «جداً»', true],
    ['فعلا', 'فعلاً', 'تنوين النصب: «فعلاً»', true],
    ['طبعا', 'طبعاً', 'تنوين النصب: «طبعاً»', true],
    ['شكرا', 'شكراً', 'تنوين النصب: «شكراً»', true],
    ['مرحبا', 'مرحباً', 'تنوين النصب: «مرحباً»', true],
    ['اكل', 'أكل', '«أكل» بهمزة فتح', true],
    ['اخذ', 'أخذ', '«أخذ» بهمزة فتح', true],
    ['امس', 'أمس', '«أمس» بهمزة فتح', true],
    ['اساسا', 'أساساً', '«أساساً» بهمزة فتح', true],
    ['افضل', 'أفضل', '«أفضل» بهمزة فتح', true],
    ['اسوأ', 'أسوأ', '«أسوأ» بهمزة فتح', true],
    ['اهم', 'أهم', '«أهم» بهمزة فتح', true],
    ['اول', 'أول', '«أول» بهمزة فتح', true],
    ['احد', 'أحد', '«أحد» بهمزة فتح', true],
    ['لاكن', 'لكن', '«لكن» لا تبدأ بألف', true],
    /* همزة على نبرة / واو */
    ['شئ', 'شيء', 'همزة على نبرة: «شيء»', true],
    ['شيئ', 'شيء', 'همزة على نبرة: «شيء»', true],
    ['جزئ', 'جزء', 'همزة على سطر: «جزء»', true],
    ['بطئ', 'بطيء', '«بطيء» بهمزة على نبرة', true],
    ['مسئول', 'مسؤول', 'همزة على واو: «مسؤول»', true],
    ['مسئوليه', 'مسؤولية', 'همزة على واو: «مسؤولية»', true],
    /* التاء والهاء */
    ['الحقيقه', 'الحقيقة', 'تاء مربوطة: «الحقيقة»', true],
    ['المدرسه', 'المدرسة', 'تاء مربوطة: «المدرسة»', true],
    ['الجامعه', 'الجامعة', 'تاء مربوطة: «الجامعة»', true],
    ['المكتبه', 'المكتبة', 'تاء مربوطة: «المكتبة»', true],
    ['السياره', 'السيارة', 'تاء مربوطة: «السيارة»', true],
    ['العائله', 'العائلة', 'تاء مربوطة: «العائلة»', true],
    ['المدينه', 'المدينة', 'تاء مربوطة: «المدينة»', true],
    ['اللغه', 'اللغة', 'تاء مربوطة: «اللغة»', true],
    ['الصحه', 'الصحة', 'تاء مربوطة: «الصحة»', true],
    ['الشركه', 'الشركة', 'تاء مربوطة: «الشركة»', true],
    ['الحكومه', 'الحكومة', 'تاء مربوطة: «الحكومة»', true],
    ['المنطقه', 'المنطقة', 'تاء مربوطة: «المنطقة»', true],
    ['الطريقه', 'الطريقة', 'تاء مربوطة: «الطريقة»', true],
    ['الصوره', 'الصورة', 'تاء مربوطة: «الصورة»', true],
    ['الفكره', 'الفكرة', 'تاء مربوطة: «الفكرة»', true],
    ['المشكله', 'المشكلة', 'تاء مربوطة: «المشكلة»', true],
    ['الرساله', 'الرسالة', 'تاء مربوطة: «الرسالة»', true],
    ['الاسئله', 'الأسئلة', '«الأسئلة» بهمزة وتاء مربوطة', true],
    ['قراءه', 'قراءة', 'تاء مربوطة: «قراءة»', true],
    ['هذة', 'هذه', '«هذه» بتاء مربوطة', true],
    ['التى', 'التي', '«التي» بياء', true],
    ['الذى', 'الذي', '«الذي» بياء', true],
    /* ألف مقصورة */
    ['مستشفي', 'مستشفى', 'ألف مقصورة: «مستشفى»', true],
    ['الذكري', 'الذكرى', 'ألف مقصورة: «الذكرى»', true],
    /* غير قابلة للتصحيح التلقائي (كلمات لها معنيان) */
    ['علي', 'على', 'حرف الجر «على» بألف مقصورة (انتبه إن كان اسماً: علي)', false],
    ['الي', 'إلى', 'حرف الجر «إلى» بهمزة كسر (انتبه إن كان اسماً)', false],
    ['اذن', 'إذن', '«إذن» بهمزة كسر (انتبه إن كنت تقصد الأذن)', false],
    ['هدا', 'هذا', '«هذا» بألف (انتبه إن كنت تقصد هدى)', false]
  ];

  /* Regex rules applied to the whole text. */
  var REGEX_RULES = [
    {
      /* إست.. → است.. : hamzat wasl after wrong alif-kesra */
      pattern: /(^|[\s])إست(\S{1,})/g,
      fix: function (_, sp, rest) { return sp + 'است' + rest; },
      label: 'همزة وصل: «است...» وليست «إست...»',
      safe: true
    },
    {
      /* ء بعد ا طويلة في آخر الكلمة مثل "قراء" → "قرا"? skip; handle "اء" مد: ابتداء fine */
      pattern: /(^|[\s])اء(\S{0,})/g,
      fix: function (_, sp, rest) { return sp + 'آ' + rest; },
      label: 'المدة تكتب «آ» وليست «اء»',
      safe: false
    },
    {
      /* تكرار شائع: "جدا جدا" fine; spaces before punctuation */
      pattern: /\s+([،؛.!؟?])/g,
      fix: '$1',
      label: 'لا مسافة قبل علامة الترقيم',
      safe: true
    }
  ];

  /**
   * Analyze text, return issues [{index, length, wrong, fix, label, safe}].
   * index/length point into the original text.
   */
  function analyze(text) {
    var issues = [];
    var t = String(text || '');

    WORD_RULES.forEach(function (r) {
      var wrong = r[0];
      var start = 0;
      while (true) {
        var i = t.indexOf(wrong, start);
        if (i === -1) break;
        var before = i === 0 ? ' ' : t[i - 1];
        var after = t[i + wrong.length] || ' ';
        if (!/[\p{L}]/u.test(before) && !/[\p{L}]/u.test(after)) {
          issues.push({
            index: i, length: wrong.length, wrong: wrong,
            fix: r[1], label: r[2], safe: r[3]
          });
        }
        start = i + wrong.length;
      }
    });

    REGEX_RULES.forEach(function (r) {
      var m;
      var re = new RegExp(r.pattern.source, r.pattern.flags);
      var fixRe = new RegExp(r.pattern.source); /* non-global: replace must not touch re.lastIndex */
      while ((m = re.exec(t))) {
        var matched = m[0];
        var fixed = matched.replace(fixRe, r.fix);
        if (fixed !== matched) {
          issues.push({
            index: m.index, length: matched.length, wrong: matched,
            fix: fixed, label: r.label, safe: r.safe
          });
        }
      }
    });

    return issues.sort(function (a, b) { return a.index - b.index; });
  }

  /* Apply the safe fixes only; returns corrected text. */
  function applySafeFixes(text, issues) {
    var t = String(text || '');
    var safe = (issues || analyze(t))
      .filter(function (i) { return i.safe; })
      .sort(function (a, b) { return b.index - a.index; });
    safe.forEach(function (i) {
      t = t.slice(0, i.index) + i.fix + t.slice(i.index + i.length);
    });
    return t;
  }

  var api = { analyze: analyze, applySafeFixes: applySafeFixes, WORD_RULES: WORD_RULES };
  root.SahihRules = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
