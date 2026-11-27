# Sakina سكينة — Prayer & Study Focus Blocker

Free, open-source browser extension (Chrome + Firefox, MV3) that blocks distracting websites during prayer times — recalculated daily for your city — and during your own study sessions. There is deliberately **no skip button**.

**يحجب المواقع المشتتة وقت الصلاة (يُحسب يومياً لمدينتك) وأثناء جلسات المذاكرة. بدون زر تخطي - هذا جزء من الفكرة.**

## Features / ما يميزه

- Prayer-synced blocking in the browser. Existing tools are phone app blockers (Athanify, Salah Lock) or content filters (Deen Shield, Kahf Guard); none hard-blocks websites on the daily-shifting prayer schedule.
- Prayer times from the free [Aladhan API](https://aladhan.com/prayer-times-api), cached daily, Egypt's official calculation method by default.
- Weekly study sessions + one-click "focus for 30 minutes" from the popup.
- Blocking via `declarativeNetRequest` redirects to a calm countdown page.

## Install / التثبيت

Chrome: `chrome://extensions` → Developer mode → Load unpacked → pick `extensions/sakina`.
Firefox: `about:debugging#/runtime/this-firefox` → Load Temporary Add-on → pick `manifest.json`.
ثم افتح الإعدادات وحدد مدينتك والمواقع المشتتة.

## Privacy / الخصوصية

Your city is sent only to the free Aladhan timings API. No accounts, no tracking. المدينة تُرسل فقط لواجهة مواقيت الصلاة المجانية. لا حسابات ولا تتبع.

## License

MIT © 2026 Abdullah Elsherif
