/**
 * reader-books.js — load books from EfyStore + fix chapter counter (N / total)
 */
(function () {
  var params = new URLSearchParams(location.search);
  var bookId = params.get('id') || 'rses';

  try {
    var st = document.createElement('style');
    st.id = 'efy-hide-until-ready';
    st.textContent = '#content,.reader-text,#ch-title,#ch-num{visibility:hidden!important;opacity:0!important}';
    document.documentElement.appendChild(st);
  } catch (e) {}

  try {
    if (!document.querySelector('link[href*="fx-library"]')) {
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = 'fx-library.css?v=2';
      document.head.appendChild(l);
    }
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

  function chapterNums() {
    if (typeof chapters === 'undefined') return [];
    return Object.keys(chapters)
      .map(Number)
      .filter(function (n) {
        return !isNaN(n);
      })
      .sort(function (a, b) {
        return a - b;
      });
  }

  function ensureCounterDom() {
    var cur = document.getElementById('cur');
    if (!cur) return;
    var parent = cur.parentNode;
    if (!parent) return;
    if (!document.getElementById('total')) {
      parent.innerHTML = '<span id="cur">1</span> / <span id="total">1</span>';
    }
  }

  function updateCounter(activeNum) {
    ensureCounterDom();
    var nums = chapterNums();
    var total = nums.length || 1;
    var idx = nums.indexOf(+activeNum);
    if (idx < 0) idx = 0;
    var curEl = document.getElementById('cur');
    var totEl = document.getElementById('total');
    if (curEl) curEl.textContent = String(idx + 1);
    if (totEl) totEl.textContent = String(total);

    var prev = document.getElementById('prev');
    var next = document.getElementById('next');
    if (prev) prev.disabled = idx <= 0;
    if (next) next.disabled = idx >= nums.length - 1 || nums.length === 0;
  }

  function wrapLoad() {
    if (typeof load !== 'function' || load._efyWrapped) return;
    var original = load;
    window.load = function (n) {
      original(n);
      updateCounter(n);
    };
    load._efyWrapped = true;

    var prev = document.getElementById('prev');
    var next = document.getElementById('next');
    if (prev) {
      prev.onclick = function () {
        var nums = chapterNums();
        var i = nums.indexOf(typeof cur !== 'undefined' ? cur : 1);
        if (i > 0) load(nums[i - 1]);
      };
    }
    if (next) {
      next.onclick = function () {
        var nums = chapterNums();
        var i = nums.indexOf(typeof cur !== 'undefined' ? cur : 1);
        if (i >= 0 && i < nums.length - 1) load(nums[i + 1]);
      };
    }
  }

  function rebuildChapterList() {
    var list = document.getElementById('ch-list');
    if (!list || typeof chapters === 'undefined') return;
    var nums = chapterNums();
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
    updateCounter(typeof cur !== 'undefined' ? cur : nums[0] || 1);
  }

  function applyBook() {
    if (typeof EfyStore === 'undefined') return false;
    if (typeof chapters === 'undefined' || typeof load !== 'function') return false;

    wrapLoad();
    ensureCounterDom();

    var startCh = parseInt(params.get('ch') || '1', 10) || 1;
    var book = EfyStore.getBook(bookId);

    var builtin = {};
    Object.keys(chapters).forEach(function (k) {
      builtin[k] = chapters[k];
    });

    if (!book) {
      if (bookId !== 'rses') {
        var content = document.getElementById('content');
        if (content) {
          content.innerHTML =
            '<p style="text-align:center;color:#94a3b8;padding:2rem 1rem">Книга не найдена на этом устройстве.</p>';
        }
      }
      updateCounter(1);
      showContent();
      return true;
    }

    var titleEl = document.querySelector('#top-bar .font-cinzel');
    if (titleEl) titleEl.textContent = book.title || 'Книга';
    document.title = (book.title || 'Книга') + ' — Efyrium';

    var storeCh = book.chapters || [];
    var hasCustom =
      storeCh.length > 0 &&
      storeCh.some(function (ch) {
        return (ch.html && ch.html !== '<p></p>') || ch.num > 2 || ch.published === false;
      });

    var list = (typeof localStorage !== 'undefined' && localStorage.getItem('efy_books_v2')) || '';
    var hasStoreOverride = bookId === 'rses' && list.indexOf('"id":"rses"') >= 0;

    if (bookId !== 'rses' || hasStoreOverride || hasCustom) {
      var visible = storeCh.filter(function (ch) {
        return ch.published !== false;
      });

      if (!visible.length && bookId !== 'rses') {
        var content2 = document.getElementById('content');
        if (content2) {
          content2.innerHTML =
            '<p style="text-align:center;color:#94a3b8;padding:2rem 1rem">В этой книге пока нет опубликованных глав.</p>';
        }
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
          startCh = chapterNums()[0] || 1;
        }
        load(startCh);
        updateCounter(startCh);
      }
    } else {
      updateCounter(typeof cur !== 'undefined' ? cur : 1);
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
