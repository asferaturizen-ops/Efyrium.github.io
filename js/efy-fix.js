/** Runtime fixes: published chapter counts + anti-flash theme lock */
(function () {
  function countPub(book) {
    if (!book) return 0;
    var chs = book.chapters;
    if (!chs) return 0;
    if (!Array.isArray(chs)) chs = Object.keys(chs).map(function (k) { return chs[k]; });
    return chs.filter(function (c) {
      if (!c) return false;
      if (c.hidden === true) return false;
      if (c.published === false || c.published === 'false' || c.published === 0) return false;
      return true;
    }).length;
  }

  function patchStore() {
    if (typeof EfyStore === 'undefined') return false;
    EfyStore.publishedChapterCount = countPub;
    return true;
  }
  if (!patchStore()) {
    var n = 0;
    var t = setInterval(function () {
      if (patchStore() || ++n > 40) clearInterval(t);
    }, 50);
  }

  function lockTheme() {
    var snap = window.__EFY_THEME_SNAPSHOT;
    if (!snap) return;
    try {
      document.documentElement.style.background = snap.bg;
      document.documentElement.style.color = snap.text;
      if (document.body) {
        document.body.style.background = 'linear-gradient(180deg,' + snap.bg + ',' + snap.bg2 + ') fixed';
        document.body.style.backgroundColor = snap.bg;
        document.body.style.color = snap.text;
      }
      var navs = document.querySelectorAll('nav, header, #top-bar');
      for (var i = 0; i < navs.length; i++) {
        if (!navs[i].style.backgroundImage) {
          navs[i].style.backgroundColor = snap.bg;
        }
      }
    } catch (e) {}
  }
  lockTheme();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lockTheme);
  setTimeout(lockTheme, 0);
  setTimeout(lockTheme, 80);
  setTimeout(lockTheme, 300);
  setTimeout(lockTheme, 800);

  function patchStudioList() {
    if (!/studio/i.test(location.pathname + location.href)) return;
    if (typeof listBooks !== 'function' || typeof EfyStore === 'undefined') return;
    window.listBooks = function () {
      var list = EfyStore.getMyBooks();
      var el = document.getElementById('my-books');
      if (!el) return;
      function esc(s) {
        return String(s || '').replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>');
      }
      el.innerHTML = list
        .map(function (b) {
          return (
            '<button data-o="' +
            b.id +
            '" class="w-full text-left px-4 py-3.5 rounded-2xl bg-white/[0.03] border border-white/10"><div class="flex justify-between"><div><div class="text-white text-sm">' +
            esc(b.title) +
            '</div><div class="text-[11px] text-slate-500">' +
            countPub(b) +
            ' гл.</div></div><span class="text-sky-400 text-xs">Изменить</span></div></button>'
          );
        })
        .join('');
      el.querySelectorAll('[data-o]').forEach(function (btn) {
        btn.onclick = function () {
          if (typeof openBook === 'function') openBook(btn.dataset.o);
        };
      });
    };
    try { listBooks(); } catch (e) {}
  }
  setTimeout(patchStudioList, 200);
  setTimeout(patchStudioList, 900);
})();
