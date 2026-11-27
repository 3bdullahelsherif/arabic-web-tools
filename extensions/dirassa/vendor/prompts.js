/*
 * Arabic Web Tools - shared prompt builders.
 * All prompts ask for Arabic output; structured answers must be pure JSON.
 */
(function (root) {
  'use strict';
  var AT = (root.AT = root.AT || {});

  var NO_FENCE = 'أجب بـ JSON صالح فقط، بدون أي نص قبله أو بعده، وبدون ```json.';

  function summarize(text) {
    return 'أنت مساعد دراسة للطلاب العرب. لخّص النص التالي باللغة العربية الفصحى المبسطة ' +
      'في شكل نقاط قصيرة واضحة (٥ نقاط كحد أقصى).\n\nالنص:\n' + text;
  }

  function flashcards(text, count) {
    return 'أنت مساعد دراسة للطلاب العرب. أنشئ ' + (count || 6) +
      ' بطاقات مراجعة (فلاش كارد) من النص التالي.\n' +
      'أجب بمصفوفة JSON بهذا الشكل بالضبط: ' +
      '[{"front": "سؤال أو مصطلح", "back": "إجابة قصيرة"}]\n' +
      NO_FENCE + '\n\nالنص:\n' + text;
  }

  function quiz(text, count) {
    return 'أنت مساعد دراسة للطلاب العرب. أنشئ ' + (count || 4) +
      ' أسئلة اختيار من متعدد من النص التالي، مع شرح قصير للإجابة الصحيحة.\n' +
      'أجب بمصفوفة JSON بهذا الشكل بالضبط: ' +
      '[{"question": "...", "options": ["...", "...", "...", "..."], ' +
      '"answerIndex": 0, "explanation": "..."}]\n' +
      NO_FENCE + '\n\nالنص:\n' + text;
  }

  function simplify(text) {
    return 'أعد صياغة النص التالي باللغة العربية بأسلوب بسيط جداً يفهمه طالب صغير، ' +
      'مع الحفاظ على المعنى وعدم إضافة معلومات جديدة.\n\nالنص:\n' + text;
  }

  /* transcript: [{seconds, text}] formatted lines get embedded. */
  function youtubeSummary(transcriptText) {
    return 'أنت مساعد يلخص فيديوهات يوتيوب للمشاهدين العرب. ' +
      'هذه ترجمة فيديو مع الوقت بالثواني بصيغة [ثواني] نص.\n' +
      'لخص الفيديو بالعربية إلى أقسام زمنية. أجب بمصفوفة JSON بهذا الشكل بالضبط: ' +
      '[{"seconds": 0, "time": "00:00", "title": "عنوان الجزء", "points": ["نقطة", "نقطة"]}]\n' +
      'رتب الأقسام حسب الوقت، واجعل seconds أول ثانية في القسم.\n' +
      NO_FENCE + '\n\nالترجمة:\n' + transcriptText;
  }


  function grammarCorrect(text) {
    return '\u0623\u0646\u062a \u0645\u062f\u0642\u0642 \u0644\u063a\u0648\u064a \u0639\u0631\u0628\u064a \u062e\u0628\u064a\u0631. \u0635\u062d\u062d\u062d \u0627\u0644\u0623\u062e\u0637\u0627\u0621 \u0627\u0644\u0625\u0645\u0644\u0627\u0626\u064a\u0629 \u0648\u0627\u0644\u0646\u062d\u0648\u064a\u0629 \u0641\u064a \u0627\u0644\u0646\u0635 \u0627\u0644\u062a\u0627\u0644\u064a ' +
      '\u062f\u0648\u0646 \u062a\u063a\u064a\u064a\u0631 \u0627\u0644\u0645\u0639\u0646\u0649 \u0623\u0648 \u0627\u0644\u0623\u0633\u0644\u0648\u0628. \u0623\u062c\u0628 \u0628\u0643\u0627\u0626\u0646 JSON \u0628\u0647\u0630\u0627 \u0627\u0644\u0634\u0643\u0644 \u0628\u0627\u0644\u0636\u0628\u0637: ' +
      '{"corrected": "...", "notes": ["..."]}\n' +
      NO_FENCE + '\n\n\u0627\u0644\u0646\u0635:\n' + text;
  }

  AT.prompts = {
    summarize: summarize,
    flashcards: flashcards,
    quiz: quiz,
    simplify: simplify,
    grammarCorrect: grammarCorrect,
    youtubeSummary: youtubeSummary
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AT.prompts;
})(typeof globalThis !== 'undefined' ? globalThis : this);
