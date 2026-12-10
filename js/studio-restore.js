/** Load full studio logic from last known-good commit (d90dd8ab) */
(function () {
  var SRC =
    'https://raw.githubusercontent.com/asferaturizen-ops/Efyrium.github.io/d90dd8ab5de2795d630370deb178822bd29c8d0e/studio.html';

  function inject(code) {
    // Fix HTML-entity damage if any
    code = code.replace(
      /function esc\(s\)\{return String\(s\|\|''\)\.replace\(\/&\/g,'&'\)\.replace\(\/<\/g,'<'\)\.replace\(\/>\/g,'>'\)\}/,
      "function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;')}"
    );
    var s = document.createElement('script');
    s.textContent = code;
    document.body.appendChild(s);
  }

  function run() {
    if (typeof EfyStore === 'undefined') {
      setTimeout(run, 40);
      return;
    }
    fetch(SRC, { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('history fetch ' + r.status);
        return r.text();
      })
      .then(function (html) {
        var m = html.match(/<script src="js\/store\.js"><\/script>\s*<script>([\s\S]*?)<\/script>/);
        if (!m) throw new Error('script block not found in historical studio');
        inject(m[1]);
      })
      .catch(function (err) {
        console.error('studio-restore failed', err);
        var el = document.getElementById('app') || document.body;
        var box = document.createElement('div');
        box.className = 'p-4 m-4 rounded-xl border border-rose-500/40 text-rose-200 text-sm';
        box.textContent = 'Не удалось восстановить студию: ' + (err && err.message ? err.message : err);
        el.appendChild(box);
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
