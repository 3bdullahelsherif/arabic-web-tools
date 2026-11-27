# Arabic Web Tools — أدوات ويب عربية

Five free, open-source, Arabic-first browser extensions (Chrome + Firefox, Manifest V3, vanilla JS, no build step).

خمس إضافات متصفح عربية مفتوحة المصدر ومجانية تماماً.

| Extension | What it does | ماذا تفعل |
|---|---|---|
| [Dirassa دراسة](extensions/dirassa) | Select any text → Arabic summary, flashcards, quiz. Instant on-device summary needs no key. | حدّد نصاً → ملخص وبطاقات وأسئلة بالعربية |
| [Mulakhas ملخص](extensions/mulakhas) | YouTube summaries in Arabic with clickable timestamps + free transcript browser. | ملخص يوتيوب بالعربية مع روابط زمنية |
| [Qari قارئ](extensions/qari) | Reads pages aloud in Arabic, enlarges fonts, dyslexia mode, «بسّطها» simplification. | قراءة صوتية وتكبير خط وتبسيط النص |
| [Sakina سكينة](extensions/sakina) | Blocks distracting sites during prayer times (auto-calculated per city) and study sessions. No skip button. | حجب المواقع وقت الصلاة والمذاكرة بدون زر تخطي |
| [Sahih صحيح](extensions/sahih) | Fixes common Arabic spelling mistakes (hamza, ة/ه, ى/ي) inside any text box. Rule engine runs offline; the optional deeper AI pass sends the text to your chosen provider (BYOK). | مدقق إملائي عربي يعمل في أي مربع نص |

## Principles

- **Free for real**: every core feature works without payment. AI features are BYOK — each user pastes their own free key (Gemini / Groq / OpenRouter) in the extension's options; keys live only in `chrome.storage.local` and never in the code.
- **Privacy**: no accounts, no analytics, no tracking. Text leaves the device only when the user explicitly presses an AI button.
- **No build step**: every extension folder is self-contained — load it unpacked and it works.

## Repo layout

```
extensions/<name>/   self-contained extension (manifest, content, background, popup, options, vendor/)
shared/              shared modules (AI client, Arabic helpers, prompts, panel styles) — synced into extensions/*/vendor by scripts/sync-shared.mjs
tests/               node:test unit tests for the pure logic
scripts/             sync, icons, local demo server
demo/                local demo page for manual testing
```

## Development

```bash
npm run sync    # copy shared modules into extensions/*/vendor
npm test        # run unit tests (29 tests)
npm run demo    # serve demo/ and tests/fixtures locally
npm run icons   # regenerate extension icons (needs Python + PIL)
```

Firefox note: Manifest V3 temporary add-ons load from `about:debugging#/runtime/this-firefox`. For permanent Firefox use, each extension needs a `browser_specific_settings.gecko.id` added to its manifest before signing.

## License

MIT © 2026 Abdullah Elsherif — see [LICENSE](LICENSE).
