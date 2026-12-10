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

  function dedupeVipLinks() {
    try {
      var links = Array.prototype.slice.call(
        document.querySelectorAll('a[href="vip.html"], a[href*="vip.html"], #efy-vip-link')
      );
      if (links.length <= 1) return;
      for (var i = 1; i < links.length; i++) {
        if (links[i] && links[i].parentNode) links[i].parentNode.removeChild(links[i]);
      }
    } catch (e) {}
  }

  function injectVipLink() {
    try {
      if (typeof EfyStore === 'undefined' || !EfyStore.isAdmin || !EfyStore.isAdmin()) return;
      dedupeVipLinks();
      if (document.querySelector('a[href="vip.html"], a[href*="vip.html"], #efy-vip-link')) return;
      var a = document.createElement('a');
      a.id = 'efy-vip-link';
      a.href = 'vip.html';
      a.textContent = 'VIP';
      a.className = 'text-[11px] px-2 py-1 rounded-lg border border-amber-400/40 text-amber-200';
      a.style.marginLeft = '8px';
      var nav = document.querySelector('#nav-actions, nav .max-w-3xl, nav > div, header .max-w-3xl');
      if (nav) nav.appendChild(a);
    } catch (e) {}
  }

  function enhanceStudioAccent() {
    var accent = document.getElementById('site-accent');
    var save = document.getElementById('save-site');
    var box = document.getElementById('admin-site');
    if (!accent || !box) return;

    if (!box.querySelector('#site-accent-reset')) {
      var row = document.createElement('div');
      row.className = 'flex gap-2 mb-2';
      row.innerHTML =
        '<button type="button" id="site-accent-reset" class="flex-1 py-2 rounded-xl border border-white/15 text-xs text-slate-300">По умолчанию</button>';
      if (save && save.parentNode) save.parentNode.insertBefore(row, save);
      else box.appendChild(row);
      document.getElementById('site-accent-reset').onclick = function () {
        accent.value = '#38bdf8';
        try {
          var brand = JSON.parse(localStorage.getItem('efy_site_brand') || '{}') || {};
          brand.accent = '#38bdf8';
          localStorage.setItem('efy_site_brand', JSON.stringify(brand));
        } catch (e) {}
        if (typeof EfyVipTheme !== 'undefined' && EfyVipTheme.resetToDefault) EfyVipTheme.resetToDefault();
        else document.documentElement.style.setProperty('--efy-accent', '#38bdf8');
        alert('Сброшено к синему');
      };
    }

    if (!box.querySelector('#btn-publish-public')) {
      var pub = document.createElement('button');
      pub.type = 'button';
      pub.id = 'btn-publish-public';
      pub.className = 'w-full mt-2 py-2.5 rounded-xl border border-emerald-400/35 bg-emerald-900/25 text-emerald-100 text-xs';
      pub.textContent = 'Опубликовать логотип и книги для всех';
      box.appendChild(pub);
      pub.onclick = function () {
        if (typeof EfyPublic === 'undefined' || !EfyPublic.downloadSnapshot) {
          alert('Модуль публикации ещё грузится — подожди секунду и нажми снова');
          return;
        }
        EfyPublic.downloadSnapshot();
        alert('Скачан public.json. Пришли файл мне в чат — загружу на сайт, и обложки с логотипом увидят все (включая инкогнито).');
      };
    }
  }

  function cleanLogoSubtitle() {
    try {
      var mark = document.getElementById('site-logo-mark') || document.querySelector('[data-site-logo]');
      if (!mark) return;
      var wrap = mark.parentElement;
      if (!wrap) return;
      Array.prototype.slice.call(wrap.querySelectorAll('div, span, p')).forEach(function (el) {
        if (el === mark || mark.contains(el)) return;
        var t = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
        if (t === 'живые книги' || (t.indexOf('живые книги') !== -1 && t.length < 20)) {
          el.parentNode && el.parentNode.removeChild(el);
        }
      });
    } catch (e) {}
  }

  function boot() {
    applyBrand();
    cleanLogoSubtitle();
    loadScript('js/public-data.js?v=1');
    loadScript('js/vip-theme.js?v=3');
    loadScript('js/efy-fix.js?v=2');
    var path = (location.pathname || '').toLowerCase();
    if (path.indexOf('studio') >= 0) {
      loadCss('fx-library.css?v=3');
      loadScript('js/studio-crop.js?v=3');
      loadScript('js/studio-boost.js?v=3');
      setTimeout(dedupeVipLinks, 400);
      setTimeout(dedupeVipLinks, 1200);
      setTimeout(dedupeVipLinks, 2500);
      setTimeout(enhanceStudioAccent, 400);
      setTimeout(enhanceStudioAccent, 1200);
    } else {
      setTimeout(injectVipLink, 400);
      setTimeout(dedupeVipLinks, 1000);
    }
    if (path.indexOf('reader') >= 0) loadCss('fx-library.css?v=3');
    if (path.indexOf('index') >= 0 || path.endsWith('/') || path === '' || path.indexOf('efyrium') >= 0) {
      loadScript('js/search-people.js?v=2');
      setTimeout(cleanLogoSubtitle, 200);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(applyBrand, 50);
  setTimeout(applyBrand, 400);
  setTimeout(cleanLogoSubtitle, 100);
  setTimeout(dedupeVipLinks, 600);
})();
