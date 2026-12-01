// Loads the game once /api/splash (inline feed card) or /api/init (full game) responds.
// On Reddit (VS_REDDIT=true), NEVER falls back to simulated players or fake counts:
// slow networks retry cleanly, and logged-out viewers get honest read-only real data.
(function () {
  'use strict';
  var FILES = window.VS_FILES || [];
  var EP = window.VS_INLINE ? '/api/splash' : '/api/init';
  var H = window.VS_HOST = Object.assign(window.VS_HOST || {}, {
    ready: false, offline: false, username: null, save: null, real: {}, realN: {}, courses: {}, thread: [], falls: {}, forks: {},
    post: function (url, body) { return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); },
  });
  window.VS_AUDIO_URL = window.VS_INLINE ? null : 'audio/';
  var started = false;
  function go() {
    if (started) return; started = true;
    FILES.forEach(function (f) { var s = document.createElement('script'); s.src = f; s.async = false; document.head.appendChild(s); });
  }
  function load(attempt) {
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, attempt === 0 ? 4500 : 6000);
    fetch(EP, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        clearTimeout(to);
        if (d) { Object.assign(H, d); H.ready = true; go(); return; }
        if (attempt < 1) { load(attempt + 1); return; }
        H.offline = true; go();
      })
      .catch(function () {
        clearTimeout(to);
        if (attempt < 1) { load(attempt + 1); return; }
        H.offline = true; go();
      });
  }
  load(0);
})();
