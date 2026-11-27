/*
 * Arabic Web Tools - shared in-page panel styles (RTL, shadow-DOM safe).
 * Exposed as a string so content scripts can inject it into a shadow root.
 */
(function (root) {
  'use strict';
  var AT = (root.AT = root.AT || {});
  AT.panelCSS = `
:host { all: initial; }
* { box-sizing: border-box; margin: 0; padding: 0; }
.at-panel {
  position: fixed; top: 0; right: 0; bottom: 0; width: 380px; max-width: 92vw;
  background: #ffffff; color: #1f2937; direction: rtl; z-index: 2147483647;
  box-shadow: -4px 0 24px rgba(0,0,0,.18); display: flex; flex-direction: column;
  font-family: 'Segoe UI', Tahoma, 'Noto Kufi Arabic', sans-serif; font-size: 14px;
  animation: at-slide-in .18s ease-out;
}
@keyframes at-slide-in { from { transform: translateX(40px); opacity: 0; } to { transform: none; opacity: 1; } }
.at-header {
  display: flex; align-items: center; gap: 8px; padding: 12px 16px;
  background: #2563eb; color: #fff;
}
.at-header .at-title { font-weight: 700; font-size: 15px; flex: 1; }
.at-header button {
  background: rgba(255,255,255,.15); border: 0; color: #fff; width: 28px; height: 28px;
  border-radius: 6px; cursor: pointer; font-size: 15px; line-height: 1;
}
.at-header button:hover { background: rgba(255,255,255,.3); }
.at-tabs { display: flex; border-bottom: 1px solid #e5e7eb; background: #f9fafb; }
.at-tabs button {
  flex: 1; padding: 10px 4px; background: none; border: 0; cursor: pointer;
  font-family: inherit; font-size: 13px; color: #6b7280; border-bottom: 2px solid transparent;
}
.at-tabs button.active { color: #2563eb; border-bottom-color: #2563eb; font-weight: 700; }
.at-body { flex: 1; overflow-y: auto; padding: 14px 16px; }
.at-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
.at-btn {
  background: #2563eb; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px;
  font-family: inherit; font-size: 13px; cursor: pointer;
}
.at-btn:hover { background: #1d4ed8; }
.at-btn:disabled { background: #93c5fd; cursor: default; }
.at-btn.secondary { background: #e5e7eb; color: #374151; }
.at-btn.secondary:hover { background: #d1d5db; }
.at-note { background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af;
  border-radius: 8px; padding: 10px 12px; font-size: 13px; line-height: 1.7; margin-bottom: 10px; }
.at-note.warn { background: #fef3c7; border-color: #fde68a; color: #92400e; }
.at-note a { color: inherit; font-weight: 700; }
.at-result { line-height: 1.9; font-size: 14px; white-space: pre-wrap; }
.at-result ul { padding-right: 18px; }
.at-result li { margin-bottom: 6px; }
.at-card {
  background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px;
  padding: 14px; margin-bottom: 10px; cursor: pointer; transition: transform .15s;
}
.at-card .front { font-weight: 700; margin-bottom: 6px; }
.at-card .back { color: #4b5563; display: none; line-height: 1.8; }
.at-card.flipped .back { display: block; }
.at-card .flip-hint { color: #9ca3af; font-size: 11px; margin-top: 6px; }
.at-q { margin-bottom: 14px; }
.at-q .q-text { font-weight: 700; margin-bottom: 8px; line-height: 1.7; }
.at-q label {
  display: block; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px;
  padding: 8px 10px; margin-bottom: 6px; cursor: pointer; line-height: 1.6;
}
.at-q label:hover { border-color: #93c5fd; }
.at-q label.correct { background: #dcfce7; border-color: #86efac; }
.at-q label.wrong { background: #fee2e2; border-color: #fca5a5; }
.at-q .expl { font-size: 12px; color: #6b7280; margin-top: 4px; display: none; line-height: 1.7; }
.at-q.done .expl { display: block; }
.at-spinner {
  width: 22px; height: 22px; border: 3px solid #bfdbfe; border-top-color: #2563eb;
  border-radius: 50%; animation: at-spin .8s linear infinite; margin: 20px auto;
}
@keyframes at-spin { to { transform: rotate(360deg); } }
.at-chip {
  position: fixed; z-index: 2147483646; background: #2563eb; color: #fff; border: 0;
  border-radius: 8px; padding: 6px 12px; font-family: 'Segoe UI', Tahoma, sans-serif;
  font-size: 13px; cursor: pointer; box-shadow: 0 2px 10px rgba(0,0,0,.25);
  direction: rtl;
}
.at-chip:hover { background: #1d4ed8; }
.at-footer { padding: 8px 16px; border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 11px; }
`;
  if (typeof module !== 'undefined' && module.exports) module.exports = AT.panelCSS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
