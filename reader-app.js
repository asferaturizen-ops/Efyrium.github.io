/* loader: hide center line, load store, local reader-core (line proximity), user books */
(function () {
  try {
    var style = document.createElement('style');
    style.textContent = '.spotlight::after{display:none!important;content:none!important;opacity:0!important;height:0!important;background:none!important}'+
      '.reader-text .r-line{display:block;width:100%;transform-origin:center center;will-change:transform,opacity}'+
      '.reader-text .r-w{display:inline}'+
      '.reader-text p{transform:none!important;margin-top:0!important;margin-bottom:1.15em!important}';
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
    loadScript('reader-core.js?v=line-prox-2', function () {
      loadScript('js/reader-books.js?v=2');
    });
  }

  if (typeof EfyStore === 'undefined') {
    loadScript('js/store.js', start);
  } else {
    start();
  }
})();
