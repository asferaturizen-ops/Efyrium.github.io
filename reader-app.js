/* loader: full reader-app from known good commit, then user books */
(function () {
  function loadScript(src, next) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = next || function () {};
    s.onerror = function () {
      console.error('Failed to load', src);
    };
    document.head.appendChild(s);
  }
  // store first (if not already), then official app, then user-book bridge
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
