# Mulakhas ملخص — Arabic YouTube Summarizer with Clickable Timestamps

Free, open-source browser extension (Chrome + Firefox, MV3) that summarizes YouTube videos in Arabic with **clickable chapter timestamps that seek the player**, plus a full transcript browser that needs no key at all.

**لخّص أي فيديو يوتيوب بالعربية مع فصول زمنية قابلة للضغط تنقلك للحظة المشهد، ومتصفح ترجمة كامل مجاني بدون مفتاح.**

## Features / ما يميزه

- **Clickable timestamped chapters** — every chapter starts with a ▶ time link that jumps the video to that moment. Eightify and Glasp lock comparable summaries behind paywalls and none of them targets Arabic first.
- **Free transcript browser, no key** — read, search and jump through the full Arabic transcript (manual or auto-generated) without any account or API key. The transcript is fetched with the same technique players use; when YouTube gates the usual caption URL, Mulakhas automatically retries through the mobile-player endpoint.
- Arabic-first RTL panel that lives on the watch page, not in a separate tab.
- AI chapter summaries use your own free key (Gemini / Groq / OpenRouter) — BYOK, stored locally only.

## Install / التثبيت

Chrome: `chrome://extensions` → Developer mode → Load unpacked → pick `extensions/mulakhas`.
Firefox: `about:debugging#/runtime/this-firefox` → Load Temporary Add-on → pick `manifest.json`.
افتح أي فيديو يوتيوب فيه ترجمة واضغط زر «✦ لخّص الفيديو» أسفل يمين الشاشة.

## How it works

`content/transcript.js` resolves captions through three sources in order: the page's own player data, the re-fetched watch page, then the mobile-player endpoint as a fallback for po-token-gated caption URLs. The parsed segments power both the transcript tab (grouped into 30-second blocks with seek links) and the AI chaptering prompt. `npm test` runs the parser tests at the repo root.

## Privacy / الخصوصية

Browsing the transcript never leaves YouTube's own endpoints. Transcript text goes to an AI provider only when you press «لخّص بالذكاء الاصطناعي», with your own key.
تصفح الترجمة لا يغادر خوادم يوتيوب نفسها. تُرسل مقاطع الترجمة لمزود الذكاء الاصطناعي فقط عند الضغط على زر التلخيص، وبمفتاحك أنت.

## License

MIT © 2026 Abdullah Elsherif
