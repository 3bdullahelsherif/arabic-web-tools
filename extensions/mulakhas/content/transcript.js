/*
 * Mulakhas - YouTube transcript helpers.
 * Pure functions, exposed as MT.transcript; also loadable in Node for tests.
 */
(function (root) {
  'use strict';
  var MT = (root.MT = root.MT || {});

  /* Extract the ytInitialPlayerResponse object from a watch page's HTML. */
  function findPlayerResponse(html) {
    var marker = 'ytInitialPlayerResponse';
    var i = html.indexOf(marker);
    if (i === -1) return null;
    i = html.indexOf('{', i);
    if (i === -1) return null;
    var depth = 0, inStr = false, esc = false;
    for (var j = i; j < html.length; j++) {
      var c = html[j];
      if (inStr) {
        if (esc) esc = false;
        else if (c === '\\') esc = true;
        else if (c === '"') inStr = false;
        continue;
      }
      if (c === '"') inStr = true;
      else if (c === '{') depth++;
      else if (c === '}') {
        depth--;
        if (depth === 0) {
          try { return JSON.parse(html.slice(i, j + 1)); }
          catch (e) { return null; }
        }
      }
    }
    return null;
  }

  /* Pick the best caption track: Arabic manual > Arabic ASR > English > first. */
  function pickTrack(pr) {
    var tracks = pr && pr.captions &&
      pr.captions.playerCaptionsTracklistRenderer &&
      pr.captions.playerCaptionsTracklistRenderer.captionTracks;
    if (!tracks || !tracks.length) return null;
    function score(t) {
      var lang = (t.languageCode || '').toLowerCase();
      var asr = t.kind === 'asr';
      if (lang === 'ar' && !asr) return 0;
      if (lang === 'ar') return 1;
      if (lang.indexOf('en') === 0) return 2;
      return 3;
    }
    return tracks.slice().sort(function (a, b) { return score(a) - score(b); })[0];
  }

  function decodeEntities(s) {
    return String(s || '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(+n); });
  }

  /* Parse YouTube's timedtext XML into [{start, dur, text}]. */
  function parseTimedText(xml) {
    var out = [];
    var re = /<text\s+start="([\d.]+)"(?:\s+dur="([\d.]+)")?\s*>([\s\S]*?)<\/text>/g;
    var m;
    while ((m = re.exec(xml))) {
      var text = decodeEntities(m[3].replace(/<[^>]+>/g, '').replace(/\n/g, ' ')).trim();
      if (text) out.push({ start: parseFloat(m[1]), dur: parseFloat(m[2] || '0'), text: text });
    }
    return out;
  }

  /* Group segments into ~N-second blocks for display. */
  function groupSegments(segments, blockSeconds) {
    var block = blockSeconds || 30;
    var groups = [];
    var cur = null;
    segments.forEach(function (s) {
      var b = Math.floor(s.start / block);
      if (!cur || cur.block !== b) {
        cur = { seconds: b * block, text: s.text };
        groups.push(cur);
      } else {
        cur.text += ' ' + s.text;
      }
    });
    return groups;
  }

  /* Format transcript for an AI prompt, capped by characters. */
  function toPromptLines(segments, maxChars) {
    var cap = maxChars || 14000;
    var lines = [];
    var total = 0;
    var step = 1;
    var rough = segments.reduce(function (a, s) { return a + s.text.length + 12; }, 0);
    if (rough > cap) step = Math.ceil(rough / cap);
    segments.forEach(function (s, i) {
      if (i % step !== 0) return;
      var line = '[' + Math.round(s.start) + '] ' + s.text;
      total += line.length;
      if (total <= cap) lines.push(line);
    });
    return lines.join('\n');
  }

  /* Video id from a watch URL. */
  function videoIdFromUrl(url) {
    var m = /[?&]v=([\w-]{6,})/.exec(String(url || ''));
    return m ? m[1] : null;
  }

  /*
   * Fallback transcript source: the youtubei player endpoint with an iOS
   * client. YouTube increasingly po-token-gates WEB timedtext baseUrls
   * (HTTP 200 with an empty body); the iOS client's baseUrl still serves
   * the classic <transcript> XML parseTimedText handles. No key or login
   * needed; call with credentials omitted.
   */
  function iosPlayerRequest(videoId) {
    return {
      url: 'https://www.youtube.com/youtubei/v1/player?prettyPrint=false',
      options: {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          context: {
            client: {
              clientName: 'IOS',
              clientVersion: '20.10.4',
              deviceMake: 'Apple',
              deviceModel: 'iPhone16,2',
              hl: 'ar',
              gl: 'EG'
            }
          },
          videoId: videoId
        })
      }
    };
  }

  MT.transcript = {
    findPlayerResponse: findPlayerResponse,
    pickTrack: pickTrack,
    parseTimedText: parseTimedText,
    groupSegments: groupSegments,
    toPromptLines: toPromptLines,
    decodeEntities: decodeEntities,
    videoIdFromUrl: videoIdFromUrl,
    iosPlayerRequest: iosPlayerRequest
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = MT.transcript;
})(typeof globalThis !== 'undefined' ? globalThis : this);
