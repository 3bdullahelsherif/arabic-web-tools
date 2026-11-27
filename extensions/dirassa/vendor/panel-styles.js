/*
 * Arabic Web Tools - shared in-page panel styles (RTL, shadow-DOM safe).
 * Exposed as a string so content scripts can inject it into a shadow root.
 * Self-contained: tokens live on :host, dark mode follows prefers-color-scheme,
 * accent is chosen with data-ext on .at-panel.
 */
(function (root) {
  'use strict';
  var AT = (root.AT = root.AT || {});
  AT.panelCSS = `
:host {
  --font-ui: 'Plex Arabic', -apple-system, 'Segoe UI', Tahoma, system-ui, sans-serif;
  --font-mono: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  --bg: #fafafa;
  --surface: #ffffff;
  --surface-2: #f5f5f5;
  --surface-3: #ededed;
  --ink: #171717;
  --ink-2: #5c5c5c;
  --ink-3: #8f8f8f;
  --line: #eaeaea;
  --line-2: #d9d9d9;
  --ink-btn: #171717;
  --ink-btn-fg: #ffffff;
  --accent: #0d9488;
  --accent-soft: color-mix(in srgb, var(--accent) 9%, transparent);
  --accent-line: color-mix(in srgb, var(--accent) 28%, transparent);
  --accent-ring: color-mix(in srgb, var(--accent) 40%, transparent);
  --sh-1: 0 1px 2px rgba(0, 0, 0, .04);
  --sh-2: 0 1px 2px rgba(0, 0, 0, .05), 0 8px 24px -12px rgba(0, 0, 0, .18);
  --sh-3: 0 20px 48px -20px rgba(0, 0, 0, .35), 0 1px 2px rgba(0, 0, 0, .06);
  --ok: #15803d; --ok-soft: #eefaf1;
  --warn: #a16207; --warn-soft: #fdf6e7;
  --danger: #b42318; --danger-soft: #fdeceb;
  --r-sm: 6px; --r-md: 8px; --r-lg: 12px; --r-pill: 999px;
  --ease-out: cubic-bezier(.22,.9,.24,1);
  --ease-spring: cubic-bezier(.34,1.36,.64,1);
  --t-fast: 110ms; --t: 170ms; --t-slow: 280ms;
  all: initial;
  color-scheme: light dark;
}
@media (prefers-color-scheme: dark) {
  :host {
    --bg: #0a0a0a;
    --surface: #111111;
    --surface-2: #171717;
    --surface-3: #1f1f1f;
    --ink: #ededed;
    --ink-2: #a1a1a1;
    --ink-3: #737373;
    --line: #262626;
    --line-2: #333333;
    --ink-btn: #ededed;
    --ink-btn-fg: #0a0a0a;
    --sh-1: 0 1px 2px rgba(0,0,0,.5);
    --sh-2: 0 1px 2px rgba(0,0,0,.4), 0 10px 28px -14px rgba(0,0,0,.8);
    --sh-3: 0 24px 60px -24px rgba(0,0,0,.9), 0 0 0 1px rgba(255,255,255,.04);
    --ok: #4ade80; --ok-soft: rgba(74,222,128,.1);
    --warn: #fbbf24; --warn-soft: rgba(251,191,36,.1);
    --danger: #f87171; --danger-soft: rgba(248,113,113,.1);
  }
}
* { box-sizing: border-box; margin: 0; padding: 0; }

.at-panel[data-ext='dirassa'] { --accent: #0d9488; }
.at-panel[data-ext='mulakhas'] { --accent: #e11d48; }
.at-panel[data-ext='qari'] { --accent: #4f46e5; }
.at-panel[data-ext='sahih'] { --accent: #059669; }
@media (prefers-color-scheme: dark) {
  .at-panel[data-ext='dirassa'] { --accent: #2dd4bf; }
  .at-panel[data-ext='mulakhas'] { --accent: #fb7185; }
  .at-panel[data-ext='qari'] { --accent: #a5b4fc; }
  .at-panel[data-ext='sahih'] { --accent: #6ee7b7; }
}

/* ---------- panel shell ---------- */
.at-panel {
  position: fixed; inset-block: 12px; inset-inline-start: 12px;
  width: 396px; max-width: calc(100vw - 24px);
  background: var(--surface); color: var(--ink); direction: rtl;
  border: 1px solid var(--line); border-radius: var(--r-lg);
  box-shadow: var(--sh-3); z-index: 2147483647;
  display: flex; flex-direction: column; overflow: hidden;
  font-family: var(--font-ui); font-size: 13.5px; line-height: 1.7;
  animation: at-in var(--t-slow) var(--ease-out);
  -webkit-font-smoothing: antialiased;
}
@keyframes at-in {
  from { transform: translateX(18px) scale(.99); opacity: 0; }
  to { transform: none; opacity: 1; }
}

.at-header {
  display: flex; align-items: center; gap: 9px;
  padding: 11px 11px 11px 13px;
  border-block-end: 1px solid var(--line);
  background: var(--surface);
}
.at-mark {
  width: 30px; height: 30px; flex: 0 0 30px; display: grid; place-items: center;
  border-radius: var(--r-md); color: var(--accent);
  background: var(--accent-soft); border: 1px solid var(--accent-line);
}
.at-mark svg { width: 16px; height: 16px; }
.at-header .at-title {
  flex: 1; font-weight: 700; font-size: 14.5px; letter-spacing: -.02em; color: var(--ink);
}
.at-header .at-title small {
  display: block; font-size: 11px; font-weight: 400; color: var(--ink-3);
  letter-spacing: 0; margin-block-start: 1px;
}
.at-ibtn {
  width: 28px; height: 28px; flex: 0 0 28px; display: grid; place-items: center;
  border: 1px solid transparent; border-radius: var(--r-sm);
  background: transparent; color: var(--ink-3); cursor: pointer;
  transition: background-color var(--t-fast), color var(--t-fast), border-color var(--t-fast);
}
.at-ibtn svg { width: 15px; height: 15px; }
.at-ibtn:hover { background: var(--surface-2); color: var(--ink); border-color: var(--line); }
.at-ibtn:focus-visible { outline: 2px solid var(--accent-ring); outline-offset: 1px; }

/* segmented tabs */
.at-tabs {
  display: flex; gap: 3px; padding: 8px 12px; background: var(--surface);
  border-block-end: 1px solid var(--line);
}
.at-tabs button {
  flex: 1; padding: 6px 6px; background: transparent; border: 1px solid transparent;
  cursor: pointer; font-family: inherit; font-size: 12px; font-weight: 700;
  color: var(--ink-3); border-radius: var(--r-sm);
  transition: color var(--t-fast), background-color var(--t-fast), border-color var(--t-fast);
}
.at-tabs button:hover { color: var(--ink); background: var(--surface-2); }
.at-tabs button.active {
  color: var(--ink); background: var(--surface-2); border-color: var(--line);
}

.at-body { flex: 1; overflow-y: auto; padding: 14px; background: var(--bg); }
.at-body::-webkit-scrollbar { width: 10px; }
.at-body::-webkit-scrollbar-thumb { background: var(--line-2); border-radius: 99px; border: 3px solid var(--bg); }
.at-body::-webkit-scrollbar-track { background: transparent; }

.at-footer {
  padding: 8px 14px; border-block-start: 1px solid var(--line);
  background: var(--surface); color: var(--ink-3); font-size: 10.5px; line-height: 1.5;
}

/* ---------- actions & buttons ---------- */
.at-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-block-end: 12px; }
.at-btn {
  appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  background: var(--ink-btn); color: var(--ink-btn-fg);
  border: 1px solid transparent; border-radius: var(--r-md); padding: 9px 13px;
  font-family: inherit; font-size: 12.5px; font-weight: 700; line-height: 1.2; cursor: pointer;
  transition: transform var(--t-fast) var(--ease-out), opacity var(--t-fast), background-color var(--t-fast);
}
.at-btn svg { width: 14px; height: 14px; }
.at-btn:hover { opacity: .88; }
.at-btn:active { transform: scale(.985); }
.at-btn:focus-visible { outline: 2px solid var(--accent-ring); outline-offset: 2px; }
.at-btn:disabled { opacity: .45; cursor: default; transform: none; }
.at-btn.secondary {
  background: var(--surface); color: var(--ink-2); border-color: var(--line-2);
}
.at-btn.secondary:hover { background: var(--surface-2); color: var(--ink); opacity: 1; }
.at-btn.block { width: 100%; }
.at-btn.sm { padding: 6px 10px; font-size: 11.5px; }

/* ---------- notes ---------- */
.at-note {
  display: flex; gap: 8px; align-items: flex-start;
  background: var(--surface-2); border: 1px solid var(--line); color: var(--ink-2);
  border-radius: var(--r-md); padding: 9px 11px; font-size: 12px; line-height: 1.7;
  margin-block-end: 10px;
}
.at-note svg { width: 14px; height: 14px; flex: 0 0 14px; margin-block-start: 3px; color: var(--ink-3); }
.at-note a { color: var(--ink); font-weight: 700; text-decoration: underline; text-underline-offset: 2px; }
.at-note.warn {
  background: var(--warn-soft); border-color: color-mix(in srgb, var(--warn) 26%, transparent);
  color: var(--ink);
}
.at-note.warn svg { color: var(--warn); }
.at-note.info { background: var(--accent-soft); border-color: var(--accent-line); }
.at-note.info svg { color: var(--accent); }

/* ---------- result text ---------- */
.at-result { line-height: 1.9; font-size: 13px; white-space: pre-wrap; color: var(--ink); }
.at-result p { margin-block-end: 8px; }
.at-result ul { padding-inline-start: 18px; margin: 0; }
.at-result li { margin-block-end: 6px; }
.at-result li::marker { color: var(--ink-3); }

/* ---------- flashcards ---------- */
.at-card {
  background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-md);
  padding: 12px 13px; margin-block-end: 8px; cursor: pointer;
  transition: border-color var(--t), transform var(--t) var(--ease-out);
}
.at-card:hover { border-color: var(--line-2); transform: translateY(-1px); }
.at-card .front { font-weight: 700; margin-block-end: 6px; line-height: 1.6; }
.at-card .back { color: var(--ink-2); display: none; line-height: 1.8; font-size: 12.5px; }
.at-card.flipped .back { display: block; }
.at-card .flip-hint { color: var(--ink-3); font-size: 10.5px; margin-block-start: 8px; }

/* ---------- quiz ---------- */
.at-q { margin-block-end: 16px; }
.at-q .q-text { font-weight: 700; margin-block-end: 8px; line-height: 1.65; font-size: 13px; }
.at-q label {
  display: block; background: var(--surface); border: 1px solid var(--line);
  border-radius: var(--r-md); padding: 9px 11px; margin-block-end: 6px; cursor: pointer;
  line-height: 1.6; font-size: 12.5px; color: var(--ink-2);
  transition: border-color var(--t-fast), background-color var(--t-fast), color var(--t-fast);
}
.at-q label:hover { border-color: var(--ink-3); color: var(--ink); }
.at-q label.correct {
  background: var(--ok-soft); border-color: color-mix(in srgb, var(--ok) 35%, transparent);
  color: var(--ok); font-weight: 700;
}
.at-q label.wrong {
  background: var(--danger-soft); border-color: color-mix(in srgb, var(--danger) 35%, transparent);
  color: var(--danger);
}
.at-q .expl {
  font-size: 11.5px; color: var(--ink-2); margin-block-start: 6px; display: none; line-height: 1.75;
  padding-inline-start: 9px; border-inline-start: 2px solid var(--line-2);
}
.at-q.done .expl { display: block; }

/* ---------- loading ---------- */
/* Custom ring loader: a conic sweep masked into a 2.5px arc. */
.at-spinner {
  width: 22px; height: 22px; margin: 22px auto; border-radius: 50%;
  background: conic-gradient(from 90deg, transparent 0deg 40deg, var(--ink) 340deg);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2.5px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2.5px));
  animation: at-spin .8s linear infinite;
}
@keyframes at-spin { to { transform: rotate(360deg); } }
.at-dots { display: flex; gap: 5px; justify-content: center; margin: 18px auto; }
.at-dots i {
  width: 6px; height: 6px; border-radius: 50%; background: var(--ink-3);
  animation: at-bounce 1s var(--ease-out) infinite;
}
.at-dots i:nth-child(2) { animation-delay: .12s; }
.at-dots i:nth-child(3) { animation-delay: .24s; }
@keyframes at-bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: .45; }
  30% { transform: translateY(-4px); opacity: 1; }
}

/* ---------- empty state ---------- */
.at-empty { text-align: center; padding: 26px 16px; }
.at-empty .ic {
  width: 46px; height: 46px; margin: 0 auto 12px; display: grid; place-items: center;
  border-radius: 50%; background: var(--surface-2); border: 1px dashed var(--line-2);
  color: var(--ink-3);
}
.at-empty .ic svg { width: 20px; height: 20px; }
.at-empty h3 { font-size: 13px; font-weight: 700; color: var(--ink); margin-block-end: 4px; }
.at-empty p { font-size: 12px; color: var(--ink-3); line-height: 1.7; margin: 0; }
.at-skel { height: 11px; border-radius: 5px; margin-block-end: 8px;
  background: linear-gradient(90deg, var(--surface-2) 25%, var(--surface-3) 37%, var(--surface-2) 63%);
  background-size: 400% 100%; animation: at-shimmer 1.3s ease-in-out infinite; }
.at-skel:nth-child(2) { width: 92%; }
.at-skel:nth-child(3) { width: 76%; }
@keyframes at-shimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }

/* ---------- inline bits used by individual panels ---------- */
.at-ts {
  color: var(--ink); font-weight: 700; text-decoration: none;
  margin-inline-end: 8px; direction: ltr; display: inline-block;
  font-family: var(--font-mono); font-variant-numeric: tabular-nums; font-size: 11.5px;
  padding: 1px 6px; border-radius: var(--r-sm); background: var(--surface-2);
  border: 1px solid var(--line);
}
.at-ts:hover { border-color: var(--line-2); background: var(--surface-3); }
.at-input {
  width: 100%; padding: 8px 11px; border: 1px solid var(--line-2);
  border-radius: var(--r-md); margin-block-end: 10px; font-family: inherit;
  font-size: 12.5px; color: var(--ink); background: var(--surface);
}
.at-input:focus { outline: none; border-color: var(--ink-2); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ink) 8%, transparent); }
.at-row { margin-block-end: 10px; line-height: 1.85; font-size: 12.5px; color: var(--ink-2); }
.at-wrong { color: var(--danger); text-decoration: line-through; }
.at-fix { color: var(--ok); font-weight: 700; }
.at-count { font-size: 12.5px; font-weight: 700; color: var(--ink-2); margin-block-end: 8px; }
.at-label { font-size: 11px; color: var(--ink-3); margin-block-start: 4px; }
.at-sug { font-size: 10.5px; color: var(--warn); margin-block-start: 2px; }
.at-list { padding-inline-start: 18px; margin-block-start: 6px; line-height: 1.85; }
.at-list li { margin-block-end: 5px; }
.at-list li::marker { color: var(--ink-3); }
.at-sub { font-size: 12px; color: var(--ink-3); margin-block-start: 6px; line-height: 1.7; }

/* ---------- selection chip ---------- */
.at-chip {
  position: fixed; z-index: 2147483646;
  display: inline-flex; align-items: center; gap: 6px;
  background: var(--ink-btn); color: var(--ink-btn-fg); border: 0;
  border-radius: var(--r-pill); padding: 7px 13px;
  font-family: var(--font-ui); font-size: 12px; font-weight: 700;
  cursor: pointer; direction: rtl;
  box-shadow: 0 8px 24px -8px rgba(0, 0, 0, .5), 0 1px 2px rgba(0, 0, 0, .2);
  animation: at-chip-in var(--t) var(--ease-spring);
  transition: transform var(--t-fast) var(--ease-out), opacity var(--t-fast);
}
.at-chip svg { width: 13px; height: 13px; }
.at-chip:hover { opacity: .88; transform: translateY(-1px); }
@keyframes at-chip-in { from { opacity: 0; transform: translateY(4px) scale(.94); } to { opacity: 1; transform: none; } }
`;
  if (typeof module !== 'undefined' && module.exports) module.exports = AT.panelCSS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
