/** Apply admin site brand + load page helpers */
(function () {
  function applyBrand() {
    var brand = {};
    try {
      brand = JSON.parse(localStorage.getItem('efy_site_brand') || '{}') || {};
    } catch (e) {}

    var marks = document.querySelectorAll('[data-site-logo], #site-logo-mark');
    marks.forEach(function (el) {
      if (brand.logo) {
        el.innerHTML = '';
        el.style.backgroundImage = 'url(' + brand.logo + ')';
        el.style.backgroundSize = 'cover';
        el.style.backgroundPosition = 'center';
        el.style.backgroundColor = 'transparent';
        el.style.border = '1px solid rgba(56,189,248,0.35)';
      }
    });

    if (brand.accent) {
      document.documentElement.style.setProperty('--efy-accent', brand.accent);
      try {
        var btns = document.querySelectorAll('.from-sky-500');
        btns.forEach(function (b) {
          b.style.background = 'linear-gradient(90deg,' + brand.accent + ',#1d4ed8)';
        });
      } catch (e2) {}
    }
  }

  function loadScript(src) {
    if (document.querySelector('script[src="' + src + '"]')) return;
    var s = document.createElement('script');
    s.src = src;
    s.defer = true;
    document.head.appendChild(s);
  }

  function loadCss(href) {
    if (document.querySelector('link[href*="' + href.split('?')[0] + '"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }

  function boot() {
    applyBrand();
    var path = (location.pathname || '').toLowerCase();
    if (path.indexOf('studio') >= 0) {
      loadCss('fx-library.css?v=2');
      loadScript('js/studio-crop.js');
      loadScript('js/studio-boost.js');
    }
    if (path.indexOf('reader') >= 0 || path.indexOf('read') >= 0) {
      loadCss('fx-library.css?v=2');
    }
    if (path.indexOf('index') >= 0 || path.endsWith('/') || path === '' || path.indexOf('efyrium') >= 0) {
      loadScript('js/search-people.js');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(applyBrand, 50);
  setTimeout(applyBrand, 400);
})();
