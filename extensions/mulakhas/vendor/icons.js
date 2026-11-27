/* Arabic Web Tools - shared icon set + font helpers.
 * Inline SVG only: no icon font, no emoji, nothing that depends on a
 * platform glyph being installed. All icons inherit currentColor.
 */
(function (root) {
  'use strict';
  var AT = (root.AT = root.AT || {});

  /* 24x24 grid, 1.8 stroke, round joins. */
  var ICONS = {
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    settings:
      '<path d="M4 8h3.2M12.8 8H20M4 16h6.2M15.8 16H20"/>' +
      '<circle cx="10" cy="8" r="2.2"/><circle cx="13" cy="16" r="2.2"/>',
    spark:
      '<path d="M11 3.5l1.9 4.6 4.6 1.9-4.6 1.9L11 16.5 9.1 11.9 4.5 10l4.6-1.9z"/>' +
      '<path d="M17.5 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>',
    book:
      '<path d="M4 5.6A2.6 2.6 0 0 1 6.6 3H19v14.4H6.6A2.6 2.6 0 0 0 4 20z"/>' +
      '<path d="M19 17.4V21H6.6A2.6 2.6 0 0 1 4 18.4"/>',
    video:
      '<rect x="3" y="4.5" width="18" height="15" rx="4.2"/>' +
      '<path d="M10.4 9.4l4.6 2.6-4.6 2.6z"/>',
    volume:
      '<path d="M4 10v4h3l4 3.6V6.4L7 10z"/>' +
      '<path d="M15.4 9.4a3.8 3.8 0 0 1 0 5.2M17.9 6.9a7.2 7.2 0 0 1 0 10.2"/>',
    textsize:
      '<path d="M3.5 18.5 8.4 6l4.9 12.5M5.2 14.4h6.4"/>' +
      '<path d="M15 18.5 18.3 10l3.3 8.5M16.1 15.8h4.4"/>',
    check: '<path d="M4.5 12.8l4.7 4.7L19.5 7"/>',
    checkCircle: '<circle cx="12" cy="12" r="8.6"/><path d="M8.2 12.3l2.6 2.6 5-5.2"/>',
    moon: '<path d="M20.4 14.6A8.6 8.6 0 1 1 9.4 3.6a7.1 7.1 0 0 0 11 11z"/>',
    clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.6V12l3.1 1.9"/>',
    shield: '<path d="M12 3.2l7 2.9v6c0 4.4-2.9 7.4-7 8.7-4.1-1.3-7-4.3-7-8.7v-6z"/>',
    alert: '<path d="M12 4.5 21 19.5H3z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.4"/><path d="M12 7.9h.01"/>',
    chevron: '<path d="M9.5 6l6 6-6 6"/>',
    key: '<circle cx="8.2" cy="15.8" r="3.4"/><path d="M10.8 13.2 20 4M16.6 7.4l2.2 2.2M14 10l1.8 1.8"/>',
    layers: '<path d="M12 3.6 20.4 8 12 12.4 3.6 8z"/><path d="M3.6 12.4 12 16.8l8.4-4.4"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20 20"/>',
    list: '<path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01"/>',
    play: '<path d="M8 5.6 19 12 8 18.4z"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.4"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v4.4A1.6 1.6 0 0 1 16.4 20H5.6A1.6 1.6 0 0 1 4 18.4V7.6A1.6 1.6 0 0 1 5.6 6H10"/>',
    trash: '<path d="M4.5 7h15"/><path d="M9.5 7V4.8h5V7"/><path d="M6.5 7l.9 12.2A1.6 1.6 0 0 0 9 20.8h6a1.6 1.6 0 0 0 1.6-1.6L17.5 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    refresh: '<path d="M20 11.5A8 8 0 0 0 6.3 6.3L4 8.5"/><path d="M4 4.5v4h4"/><path d="M4 12.5a8 8 0 0 0 13.7 5.2L20 15.5"/><path d="M20 19.5v-4h-4"/>',
    focus:
      '<path d="M4 9V5.6A1.6 1.6 0 0 1 5.6 4H9M15 4h3.4A1.6 1.6 0 0 1 20 5.6V9M20 15v3.4a1.6 1.6 0 0 1-1.6 1.6H15M9 20H5.6A1.6 1.6 0 0 1 4 18.4V15"/>' +
      '<circle cx="12" cy="12" r="2.6"/>'
  };

  AT.icons = {
    names: Object.keys(ICONS),
    markup: function (name) { return ICONS[name] || ''; },
    /* Returns an inline <svg> string. */
    get: function (name, size) {
      var s = size || 20;
      return (
        '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" ' +
        'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
        'stroke-linejoin="round" aria-hidden="true" focusable="false">' +
        (ICONS[name] || '') + '</svg>'
      );
    },
    /* Fills every [data-icon] element in a document or subtree. */
    hydrate: function (scope) {
      var nodes = (scope || document).querySelectorAll('[data-icon]');
      Array.prototype.forEach.call(nodes, function (node) {
        var name = node.getAttribute('data-icon');
        var size = parseInt(node.getAttribute('data-size'), 10) || 20;
        node.innerHTML = AT.icons.get(name, size);
      });
    }
  };

  /* @font-face rules pointing at the packaged font. Used inside shadow roots,
   * where the extension's stylesheet does not apply. */
  AT.fontCSS = function () {
    var base = (root.chrome && chrome.runtime && chrome.runtime.getURL)
      ? chrome.runtime.getURL('vendor/fonts/')
      : 'fonts/';
    var face = function (weight, file) {
      return "@font-face{font-family:'Plex Arabic';font-style:normal;font-weight:" + weight +
        ";font-display:swap;src:url('" + base + file + "') format('woff2');}";
    };
    return face(400, 'plex-400-arabic.woff2') + face(700, 'plex-700-arabic.woff2') +
      face(400, 'plex-400-latin.woff2') + face(700, 'plex-700-latin.woff2');
  };

  /* Injects the bundled @font-face rules into the page once, so floating
   * chips and bars use the same font as the panel. */
  AT.injectFont = function (doc) {
    var d = doc || document;
    if (d.getElementById('at-font-faces')) return;
    var style = d.createElement('style');
    style.id = 'at-font-faces';
    style.textContent = AT.fontCSS();
    (d.head || d.documentElement).appendChild(style);
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = AT;
})(typeof globalThis !== 'undefined' ? globalThis : this);
