/**
 * reader-books.js — load ANY book from EfyStore (including official rses).
 * Merges built-in official chapter HTML when store chapter has html:null.
 * Respects chapter.published (default true).
 */
(function () {
  var params = new URLSearchParams(location.search);
  var bookId = params.get('id') || 'rses';

  // Hide until ready for all books (avoids flash)
  try {
    var st = document.createElement('style');
    st.id = 'efy-hide-until-ready';
    st.textContent = '#content,.reader-text,#ch-title,#ch-num{visibility:hidden!important;opacity:0!important}';
    document.documentElement.appendChild(st);
  } catch (e) {}

  function showContent() {
    var el = document.getElementById('efy-hide-until-ready');
    if (el) el.remove();
    var c = document.getElementById('content');
    if (c) {
      c.style.visibility = '';
      c.style.opacity = '';
    }
  }

  function roman(n) {
    var r = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
      'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
    return r[n] || String(n);
  }

  function rebuildChapterList() {
    var list = document.getElementById('ch-list');
    if (!list || typeof chapters === 'undefined') return;
    var nums = Object.keys(chapters).map(Number).sort(function (a, b) { return a - b; });
    list.innerHTML = nums
      .map(function (n) {
        var c = chapters[n];
        return (
          '<button class="ch-item w-full text-left px-3 py-2.5 rounded-xl border border-transparent hover:bg-white/5" data-ch="' +
          n +
          '"><span class="text-[10px] text-slate-500">' +
          c.num +
          '</span><p class="text-sm text-slate-300 mt-0.5">' +
          c.title +
          '</p></button>'
        );
      })
      .join('');
    list.querySelectorAll('.ch-item').forEach(function (b) {
      b.onclick = function () {
        if (typeof load === 'function') load(+b.dataset.ch);
        var panel = document.getElementById('chapters-panel');
        if (panel) panel.classList.remove('open');
      };
    });
  }

  function applyBook() {
    if (typeof EfyStore === 'undefined') return false;
    if (typeof chapters === 'undefined' || typeof load !== 'function') return false;

    var startCh = parseInt(params.get('ch') || '1', 10) || 1;
    var book = EfyStore.getBook(bookId);

    // Snapshot built-in official chapters BEFORE we touch anything
    var builtin = {};
    Object.keys(chapters).forEach(function (k) {
      builtin[k] = chapters[k];
    });

    // No store book and not official → empty
    if (!book) {
      if (bookId !== 'rses') {
        var content = document.getElementById('content');
        if (content) {
          content.innerHTML =
            '<p style="text-align:center;color:#94a3b8;padding:2rem 1rem">Книга не найдена на этом устройстве.</p>';
        }
      }
      showContent();
      return true;
    }

    var titleEl = document.querySelector('#top-bar .font-cinzel');
    if (titleEl) titleEl.textContent = book.title || 'Книга';
    document.title = (book.title || 'Книга') + ' — Efyrium';

    // If official with only default null chapters and no extras — keep built-in as-is
    var storeCh = book.chapters || [];
    var hasCustom =
      storeCh.length > 0 &&
      storeCh.some(function (ch) {
        return (ch.html && ch.html !== '<p></p>') || ch.num > 2 || (ch.published === false);
      });

    // Always rebuild from store when there is a stored override for rses or any user book
    var list = (typeof localStorage !== 'undefined' && localStorage.getItem('efy_books_v2')) || '';
    var hasStoreOverride = bookId === 'rses' && list.indexOf('"id":"rses"') >= 0;

    if (bookId !== 'rses' || hasStoreOverride || hasCustom) {
      // Filter published (default true)
      var visible = storeCh.filter(function (ch) {
        return ch.published !== false;
      });

      if (!visible.length && bookId !== 'rses') {
        var content2 = document.getElementById('content');
        if (content2) {
          content2.innerHTML =
            '<p style="text-align:center;color:#94a3b8;padding:2rem 1rem">В этой книге пока нет опубликованных глав.</p>';
        }
        // clear chapter list
        Object.keys(chapters).forEach(function (k) {
          delete chapters[k];
        });
        rebuildChapterList();
        showContent();
        return true;
      }

      if (visible.length) {
        Object.keys(chapters).forEach(function (k) {
          delete chapters[k];
        });

        visible.forEach(function (ch, i) {
          var n = ch.num || i + 1;
          var html = ch.html;
          // Official chapters 1–2 with null html → keep built-in story text
          if ((!html || html === '<p></p>' || html === null) && builtin[n] && builtin[n].html) {
            chapters[n] = {
              num: 'Глава ' + roman(n),
              title: ch.title || builtin[n].title || ('Глава ' + n),
              theme: builtin[n].theme || 'flame',
              html: builtin[n].html,
            };
          } else {
            chapters[n] = {
              num: 'Глава ' + roman(n),
              title: ch.title || ('Глава ' + n),
              theme: ch.theme || 'flame',
              html: html || '<p></p>',
            };
          }
        });

        rebuildChapterList();

        if (!chapters[startCh]) {
          startCh =
            Object.keys(chapters)
              .map(Number)
              .sort(function (a, b) {
                return a - b;
              })[0] || 1;
        }
        load(startCh);
      }
    }

    showContent();
    return true;
  }

  function tryApply(attempts) {
    if (applyBook()) return;
    if (attempts <= 0) {
      showContent();
      return;
    }
    setTimeout(function () {
      tryApply(attempts - 1);
    }, 30);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      tryApply(80);
    });
  } else {
    tryApply(80);
  }
})();
