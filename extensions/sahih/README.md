# Sahih صحيح — Arabic Spelling Corrector for Any Text Box

Free, open-source browser extension (Chrome + Firefox, MV3) that fixes the Arabic spelling mistakes people actually make — hamza forms (أ إ ؤ ئ ء), ة/ه and ى/ي confusion, and dozens of high-frequency words — inside **any** text box on **any** site: WhatsApp Web, Gmail, X, forms, comments.

**صحح أخطاءك الإملائية العربية داخل أي مربع نص، مجاناً وبدون إنترنت. بدون حد كلمات وبدون اشتراك.**

## Features / ما يميزه

- **Free offline rule engine** — no word cap, no account. Competitors charge: Sahehly sells word-count packages, Qalam stops after a 2,500-word trial.
- Safe vs suggested fixes: unambiguous errors get a one-click «صحح الكل»; ambiguous ones (علي/على) are shown as suggestions you review.
- Works in `input`, `textarea` and rich editors (`contenteditable`).
- Optional deeper AI grammar pass with your own free key (Gemini/Groq/OpenRouter) — BYOK, stored locally only.

## Install / التثبيت

Chrome: `chrome://extensions` → Developer mode → Load unpacked → pick `extensions/sahih`.
Firefox: `about:debugging#/runtime/this-firefox` → Load Temporary Add-on → pick `manifest.json`.
ثم اضغط داخل أي مربع كتابة واضغط زر «✓ صحيح».

## How it works

`vendor/sahih-rules.js` is a transparent, test-covered rule list — read it, extend it, contribute your own rules. `npm test` runs the rule tests at the repo root.

## Privacy / الخصوصية

Rule-based checking never leaves your device. Text goes to an AI provider only when you press «تدقيق أعمق», with your own key.

## License

MIT © 2026 Abdullah Elsherif
