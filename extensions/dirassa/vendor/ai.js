/*
 * Arabic Web Tools - shared AI client (BYOK: bring your own key).
 *
 * The extension never ships a key. Each user enters their own free key in
 * the options page; it is stored in chrome.storage.local (never in code)
 * and only the background worker calls the provider.
 *
 * Providers with a real free tier: Google Gemini, Groq, OpenRouter.
 * Works in service workers (no DOM). Also loads in Node for tests.
 */
(function (root) {
  'use strict';
  var AT = (root.AT = root.AT || {});

  var PROVIDERS = {
    gemini: {
      label: 'Google Gemini (مجاني)',
      defaultModel: 'gemini-2.0-flash',
      keyUrl: 'https://aistudio.google.com/app/apikey'
    },
    groq: {
      label: 'Groq (مجاني)',
      defaultModel: 'openai/gpt-oss-120b',
      keyUrl: 'https://console.groq.com/keys',
      baseUrl: 'https://api.groq.com/openai/v1'
    },
    openrouter: {
      label: 'OpenRouter (نماذج مجانية)',
      defaultModel: 'meta-llama/llama-3.3-70b-instruct:free',
      keyUrl: 'https://openrouter.ai/keys',
      baseUrl: 'https://openrouter.ai/api/v1'
    },
    openai: {
      label: 'OpenAI',
      defaultModel: 'gpt-4o-mini',
      keyUrl: 'https://platform.openai.com/api-keys',
      baseUrl: 'https://api.openai.com/v1'
    }
  };

  var STORAGE_KEY = 'at_ai_settings';
  var DEFAULTS = { provider: 'gemini', apiKey: '', model: '', baseUrl: '' };

  function getSettings() {
    return new Promise(function (resolve) {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(STORAGE_KEY, function (res) {
          resolve(Object.assign({}, DEFAULTS, res[STORAGE_KEY] || {}));
        });
      } else {
        resolve(Object.assign({}, DEFAULTS));
      }
    });
  }

  function effectiveModel(s) {
    return s.model || (PROVIDERS[s.provider] || PROVIDERS.gemini).defaultModel;
  }

  function err(code, message) {
    var e = new Error(message || code);
    e.code = code;
    return e;
  }

  async function generate(settings, prompt) {
    if (!settings || !settings.apiKey) throw err('NO_API_KEY');
    var provider = settings.provider || 'gemini';
    var model = effectiveModel(settings);

    if (provider === 'gemini') {
      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
        encodeURIComponent(model) + ':generateContent?key=' +
        encodeURIComponent(settings.apiKey);
      var res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3 }
        })
      });
      var data = await res.json().catch(function () { return null; });
      if (!res.ok) {
        throw err('PROVIDER_' + res.status,
          (data && data.error && data.error.message) || ('Gemini HTTP ' + res.status));
      }
      var text = data && data.candidates && data.candidates[0] &&
        data.candidates[0].content && data.candidates[0].content.parts &&
        data.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
      if (!text) throw err('EMPTY_RESPONSE');
      return text;
    }

    var base = (settings.baseUrl ||
      (PROVIDERS[provider] && PROVIDERS[provider].baseUrl) || '').replace(/\/+$/, '');
    if (!base) throw err('UNKNOWN_PROVIDER', 'Unknown provider: ' + provider);
    var res2 = await fetch(base + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + settings.apiKey
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      })
    });
    var data2 = await res2.json().catch(function () { return null; });
    if (!res2.ok) {
      throw err('PROVIDER_' + res2.status,
        (data2 && data2.error && data2.error.message) || (provider + ' HTTP ' + res2.status));
    }
    var t2 = data2 && data2.choices && data2.choices[0] &&
      data2.choices[0].message && data2.choices[0].message.content;
    if (!t2) throw err('EMPTY_RESPONSE');
    return t2;
  }

  /* Pull the first JSON object/array out of a model response. */
  function extractJSON(text) {
    if (!text) throw err('EMPTY_RESPONSE');
    var cleaned = String(text);
    var fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
    var candidate = fence ? fence[1] : cleaned;
    var start = -1, open = '';
    for (var i = 0; i < candidate.length; i++) {
      var ch = candidate[i];
      if (ch === '{' || ch === '[') { start = i; open = ch; break; }
    }
    if (start === -1) {
      try { return JSON.parse(candidate.trim()); } catch (e) { throw err('NO_JSON'); }
    }
    var close = open === '{' ? '}' : ']';
    var depth = 0, inStr = false, esc = false;
    for (var j = start; j < candidate.length; j++) {
      var c = candidate[j];
      if (inStr) {
        if (esc) esc = false;
        else if (c === '\\') esc = true;
        else if (c === '"') inStr = false;
        continue;
      }
      if (c === '"') inStr = true;
      else if (c === open) depth++;
      else if (c === close) {
        depth--;
        if (depth === 0) {
          try { return JSON.parse(candidate.slice(start, j + 1)); }
          catch (e) { throw err('BAD_JSON', e.message); }
        }
      }
    }
    throw err('UNBALANCED_JSON');
  }

  AT.AI = {
    PROVIDERS: PROVIDERS,
    STORAGE_KEY: STORAGE_KEY,
    DEFAULTS: DEFAULTS,
    getSettings: getSettings,
    effectiveModel: effectiveModel,
    generate: generate,
    extractJSON: extractJSON
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AT.AI;
})(typeof globalThis !== 'undefined' ? globalThis : this);
