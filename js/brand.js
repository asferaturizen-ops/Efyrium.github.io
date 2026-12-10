/** Apply admin site brand (logo + accent) from localStorage to every page */
(function () {
  function apply() {
    var brand = {};
    try {
      brand = JSON.parse(localStorage.getItem('efy_site_brand') || '{}') || {};
    } catch (e) {}

    // Logo circle(s)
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

    // Accent color
    if (brand.accent) {
      document.documentElement.style.setProperty('--efy-accent', brand.accent);
      try {
        var links = document.querySelectorAll('a.text-sky-300, .text-sky-400, .border-sky-500\\/30');
        // soft: only primary gradient buttons if present
        var btns = document.querySelectorAll('.from-sky-500');
        btns.forEach(function (b) {
          b.style.background = 'linear-gradient(90deg,' + brand.accent + ',#1d4ed8)';
        });
      } catch (e2) {}
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }
  // re-apply shortly in case late paint
  setTimeout(apply, 50);
  setTimeout(apply, 400);
})();
