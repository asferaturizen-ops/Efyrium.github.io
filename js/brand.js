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
    }
  }

  function loadScript(src) {
    var base = src.split('?')[0].split('/').pop();
    if (document.querySelector('script[src*="' + base + '"]')) return;
    var s = document.createElement('script');
    s.src = src;
    s.defer = true;
    document.head.appendChild(s);
  }

  function loadCss(href) {
    var base = href.split('?')[0].split('/').pop();
    if (document.querySelector('link[href*="' + base + '"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }

  function injectVipLink() {
    try {
      if (typeof EfyStore === 'undefined' || !EfyStore.isAdmin || !EfyStore.isAdmin()) return;
      if (document.getElementById('efy-vip-link')) return;
      var a = document.createElement('a');
      a.id = 'efy-vip-link';
      a.href = 'vip.html';
      a.textContent = 'VIP';
      a.className = 'text-[11px] px-2 py-1 rounded-lg border border-amber-400/40 text-amber-200';
      a.style.marginLeft = '8px';
      var nav = document.querySelector('nav .max-w-3xl, nav > div, header .max-w-3xl');
      if (nav) nav.appendChild(a);
    } catch (e) {}
  }

  function boot() {
    applyBrand();
    loadScript('js/vip-theme.js?v=1');
    var path = (location.pathname || '').toLowerCase();
    if (path.indexOf('studio') >= 0) {
      loadCss('fx-library.css?v=3');
      loadScript('js/studio-crop.js?v=3');
      loadScript('js/studio-boost.js?v=3');
      setTimeout(injectVipLink, 300);
      setTimeout(injectVipLink, 1200);
    }
    if (path.indexOf('reader') >= 0) {
      loadCss('fx-library.css?v=3');
    }
    if (path.indexOf('index') >= 0 || path.endsWith('/') || path === '' || path.indexOf('efyrium') >= 0) {
      loadScript('js/search-people.js?v=2');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(applyBrand, 50);
  setTimeout(applyBrand, 400);
})();
