# Arabic Web Tools — أدوات ويب عربية

<p align="center">
  <img src="screenshots/sheets/popups-light.png" alt="The five extensions: Dirassa, Mulakhas, Qari, Sakina, Sahih" width="900">
</p>

<p align="center">
  <img src="screenshots/sheets/popups-dark.png" alt="The same five extensions in dark mode" width="900">
</p>

Five free, open-source, Arabic-first browser extensions (Chrome + Firefox, Manifest V3, vanilla JS, no build step).

خمس إضافات متصفح عربية مفتوحة المصدر ومجانية تماماً.

| Extension | What it does | ماذا تفعل |
|---|---|---|
| [Dirassa دراسة](extensions/dirassa) | Select any text → Arabic summary, flashcards, quiz. Instant on-device summary needs no key. | حدّد نصاً → ملخص وبطاقات وأسئلة بالعربية |
| [Mulakhas ملخص](extensions/mulakhas) | YouTube summaries in Arabic with clickable timestamps + free transcript browser. | ملخص يوتيوب بالعربية مع روابط زمنية |
| [Qari قارئ](extensions/qari) | Reads pages aloud in Arabic, enlarges fonts, dyslexia mode, «بسّطها» simplification. | قراءة صوتية وتكبير خط وتبسيط النص |
| [Sakina سكينة](extensions/sakina) | Blocks distracting sites during prayer times (auto-calculated per city) and study sessions. No skip button. | حجب المواقع وقت الصلاة والمذاكرة بدون زر تخطي |
| [Sahih صحيح](extensions/sahih) | Fixes common Arabic spelling mistakes (hamza, ة/ه, ى/ي) inside any text box. Rule engine runs offline; the optional deeper AI pass sends the text to your chosen provider (BYOK). | مدقق إملائي عربي يعمل في أي مربع نص |

<p align="center">
  <img src="screenshots/sheets/panels.png" alt="In-page panels and the Sakina blocked page" width="900">
</p>

## What each one actually sends off your device

Nothing leaves the machine unless you press a button that needs a model. There is no telemetry, no account, no sync.

| Extension | Leaves the device | Stays on the device |
|---|---|---|
| Dirassa | Only when you press an AI button: the **text you selected**, sent to the provider whose key you pasted. | Instant summary (extractive, on-device), flashcards, quiz answers, your key. |
| Mulakhas | Only when you press «لخّص بالذكاء الاصطناعي»: the **video's transcript text**. | The transcript itself is fetched straight from YouTube and shown in the panel; no key needed. |
| Qari | Only when you press «بسّطها»: the **extracted page text** (first ~6000 characters). | Speech synthesis runs in the browser; font size and dyslexia mode are local. |
| Sakina | Nothing. The only network call is to **Aladhan** for prayer times for the city you typed. | Your block list, session schedule and settings. |
| Sahih | Only when you press the deeper AI check: the **text box content**. | The rule engine (hamza, ة/ه, ى/ي) is fully offline. |

Keys live in `chrome.storage.local` on your machine, never in the code, never on a server of ours (there is no server of ours).

## Principles

- **Free for real**: every core feature works without payment. AI features are BYOK — each user pastes their own free key (Gemini / Groq / OpenRouter) in the extension's options; keys live only in `chrome.storage.local` and never in the code.
- **Privacy**: no accounts, no analytics, no tracking. Text leaves the device only when the user explicitly presses an AI button.
- **No build step**: every extension folder is self-contained — load it unpacked and it works.

## Design

All five extensions share one visual system, so the family looks and behaves the same:

- **Tokens** — `shared/tokens.css` holds colour, spacing, radius, type and motion tokens for light and dark. Each extension picks its accent with `data-ext` on `<html>`; the accent is used for identity and small details, not as decoration.
- **Look** — near-monochrome chrome, 1px hairline borders instead of drop shadows, tight heading tracking, solid ink primary buttons. Inspired by the Vercel / v0 (Geist) house style; patterns borrowed, nothing copied.
- **Typography** — IBM Plex Sans Arabic (400/700) is bundled in `shared/fonts` (~125 KB, SIL OFL, licence included) so Arabic renders the same on Windows, macOS and Linux instead of falling back to Tahoma.
- **Icons** — `shared/icons.js` is an inline-SVG set (24px grid, 1.8 stroke). No emoji and no icon font, so nothing depends on a glyph being installed.
- **Dark mode** — every surface follows `prefers-color-scheme` with no flash and no toggle to keep in sync.
- **RTL** — layouts use logical properties (`inset-inline-start`, `margin-block`, …) so right-to-left is the default rather than a patch.
- **States** — designed loaders, empty states, hover/press/focus states, and `prefers-reduced-motion` support.

<p align="center">
  <img src="screenshots/sheets/options.png" alt="Options pages: the BYOK key panel, light and dark" width="900">
</p>

More: `screenshots/after/` has every surface in both themes (38 images); `screenshots/before/` has the pre-redesign versions.

## Repo layout

```
extensions/<name>/   self-contained extension (manifest, content, background, popup, options, vendor/)
shared/              shared modules (design tokens, UI css, icon set, AI client, Arabic helpers, prompts, panel styles) + bundled font — synced into extensions/*/vendor by scripts/sync-shared.mjs
tests/               node:test unit tests for the pure logic
scripts/             sync, icons, local demo server
demo/                local demo page for manual testing
```

## Development

```bash
npm run sync    # copy shared modules into extensions/*/vendor
npm test        # run unit tests (32 tests)
npm run demo    # serve demo/ and tests/fixtures locally
npm run icons   # regenerate extension icons (needs Python + PIL)
```

## Testing status (honest)

- Unit tests cover the pure logic: Arabic normalisation and spelling rules, transcript parsing (including YouTube's current po-token gating), prompt building, the summariser. `npm test` → 32 passing.
- Every UI surface is verified with screenshots in light and dark: `screenshots/after/`.
- A clean-profile check loads all five from a `git archive` build into a fresh Chrome and exercises each one: `npm run clean-validate`.
- **Not fully tested:** Mulakhas has not been run end-to-end (button → summary) on a signed-in YouTube account in a normal browsing session. Its transcript path was verified against a real video, but if YouTube changes its player response the transcript button may need a fix. Please open an issue with the video URL if it fails.

Firefox note: Manifest V3 temporary add-ons load from `about:debugging#/runtime/this-firefox`. For permanent Firefox use, each extension needs a `browser_specific_settings.gecko.id` added to its manifest before signing.

## License

MIT © 2026 Abdullah Elsherif — see [LICENSE](LICENSE).
