# Dirassa دراسة — Arabic Study Helper

A free, open-source browser extension (Chrome + Firefox, Manifest V3) that turns any selected text into Arabic study material: a summary, flashcards, and a short quiz.

**حدّد أي نص في أي صفحة، اضغط «✦ ادرسها»، واحصل على ملخص وبطاقات مراجعة وأسئلة بالعربية.**

## Features

- **Instant on-device summary** (extractive, works with no API key and no internet).
- **AI summary, flashcards and quiz** in Arabic using *your own free* API key (Gemini, Groq, or OpenRouter free tiers). The key is stored only in your browser (`chrome.storage.local`) and never ships in the code.
- Right-click context menu: "دراسة: لخّص واختبر النص المحدد".
- Clean RTL side panel, keyboard friendly (Esc to close).

## Why it exists / ما يميزه

Most AI study extensions (Quizgecko, StudySnap, StudyFox...) are English-first and lock real features behind subscriptions. Dirassa is Arabic-first and genuinely free: the summary works on-device with zero setup, and the AI features run on free tiers with your own key.

## Install (load unpacked)

1. `git clone` this repo (or download ZIP).
2. Chrome: open `chrome://extensions`, enable **Developer mode**, **Load unpacked**, pick the `extensions/dirassa` folder.
3. Firefox: open `about:debugging#/runtime/this-firefox`, **Load Temporary Add-on**, pick `extensions/dirassa/manifest.json`.
4. Optional: click the extension → ⚙ Settings, paste a free key from [Google AI Studio](https://aistudio.google.com/app/apikey) or [Groq](https://console.groq.com/keys).

## التثبيت بالعربية

1. حمّل المشروع وافتح `chrome://extensions` وفعّل وضع المطور ثم «Load unpacked» واختر مجلد `extensions/dirassa`.
2. حدّد أي نص في أي صفحة واضغط «✦ ادرسها».
3. الملخص الفوري يعمل بدون أي إعداد. للبطاقات والأسئلة افتح الإعدادات والصق مفتاح Gemini أو Groq المجاني.

## Privacy / الخصوصية

- No accounts, no tracking, no analytics.
- Selected text leaves your browser only when you press an AI button, and only to the provider you chose with your own key.
- لا حسابات ولا تتبع. النص المحدد لا يغادر جهازك إلا عند الضغط على زر ذكاء اصطناعي، وللمزود الذي اخترته فقط.

## Development

Vanilla JS, no build step. Shared modules are synced from `../../shared/` via `npm run sync` at the repo root. Tests: `npm test`.

## License

MIT © 2026 Abdullah Elsherif
