// Loads the game once /api/init returns who you are, today's UTC course, and today's Call-out thread.
// Falls back cleanly if the server is slow or unreachable.
(function () {
  'use strict';
  var FILES = window.VS_FILES || [];
  var H = window.VS_HOST = Object.assign(window.VS_HOST || {}, {
    username: null, save: null, real: {}, realN: {}, courses: {}, thread: [], falls: {}, forks: {},
    post: function (url, body) { return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); },
  });
  window.VS_AUDIO_URL = window.VS_INLINE ? null : 'audio/';
  var started = false;
  function go() {
    if (started) return; started = true;
    FILES.forEach(function (f) { var s = document.createElement('script'); s.src = f; s.async = false; document.head.appendChild(s); });
  }
  var timer = setTimeout(go, 3500);
  fetch('/api/init').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d) Object.assign(H, d); })
    .catch(function () { }).then(function () { clearTimeout(timer); go(); });
})();
