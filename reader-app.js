/* loader: hide center line, load store, official reader-app, user books */
(function () {
  // Hide the thin center focus line immediately
  try {
    var style = document.createElement('style');
    style.textContent = '.spotlight::after{display:none!important;content:none!important;opacity:0!important;height:0!important;background:none!important}';
    document.head.appendChild(style);
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'reader-fix.css';
    document.head.appendChild(link);
  } catch (e) {}

  function loadScript(src, next) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = next || function () {};
    s.onerror = function () {
      console.error('Failed to load', src);
      if (next) next();
    };
    document.head.appendChild(s);
  }

  function start() {
    loadScript(
      'https://cdn.jsdelivr.net/gh/asferaturizen-ops/Efyrium.github.io@35d555b7f44b32f1fe03ccdd4cbcd950b5cd3b79/reader-app.js',
      function () {
        loadScript('js/reader-books.js');
      }
    );
  }

  if (typeof EfyStore === 'undefined') {
    loadScript('js/store.js', start);
  } else {
    start();
  }
})();
