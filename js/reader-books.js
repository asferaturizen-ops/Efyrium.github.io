/**
 * reader-books.js — after official reader-app loads, swap in user book chapters from EfyStore.
 * Official book (no id or id=rses) keeps built-in chapters.
 */
(function () {
  function roman(n) {
    var r = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
      'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
    return r[n] || String(n);
  }

  function rebuildChapterList() {
    var list = document.getElementById('ch-list');
    if (!list || typeof chapters === 'undefined') return;
    var nums = Object.keys(chapters).map(Number).sort(function (a, b) { return a - b; });
    list.innerHTML = nums.map(function (n) {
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
    }).join('');
    list.querySelectorAll('.ch-item').forEach(function (b) {
      b.onclick = function () {
        if (typeof load === 'function') load(+b.dataset.ch);
        var panel = document.getElementById('chapters-panel');
        if (panel) panel.classList.remove('open');
      };
    });
  }

  function applyUserBook() {
    if (typeof EfyStore === 'undefined') return false;
    if (typeof chapters === 'undefined' || typeof load !== 'function') return false;

    var params = new URLSearchParams(location.search);
    var bookId = params.get('id');
    var startCh = parseInt(params.get('ch') || '1', 10) || 1;

    if (!bookId || bookId === 'rses') return false;

    var book = EfyStore.getBook(bookId);
    if (!book || !book.chapters || !book.chapters.length) {
      var content = document.getElementById('content');
      if (content) {
        content.innerHTML =
          '<p style="text-align:center;color:#94a3b8;padding:2rem 1rem">В этой книге пока нет глав, или данные есть только на устройстве, где её создали.</p>';
      }
      var titleEl = document.querySelector('#top-bar .font-cinzel');
      if (titleEl && book) titleEl.textContent = book.title || 'Книга';
      return true;
    }

    // Clear official chapters and fill with this book
    Object.keys(chapters).forEach(function (k) {
      delete chapters[k];
    });

    book.chapters.forEach(function (ch, i) {
      var n = ch.num || i + 1;
      chapters[n] = {
        num: 'Глава ' + roman(n),
        title: ch.title || ('Глава ' + n),
        theme: 'flame',
        html: ch.html || '<p></p>',
      };
    });

    var titleEl = document.querySelector('#top-bar .font-cinzel');
    if (titleEl) titleEl.textContent = book.title || 'Книга';
    document.title = (book.title || 'Книга') + ' — Efyrium';

    rebuildChapterList();

    if (!chapters[startCh]) startCh = Object.keys(chapters).map(Number).sort(function (a, b) { return a - b; })[0] || 1;
    load(startCh);
    return true;
  }

  function tryApply(attempts) {
    if (applyUserBook()) return;
    if (attempts <= 0) return;
    setTimeout(function () {
      tryApply(attempts - 1);
    }, 50);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      tryApply(40);
    });
  } else {
    tryApply(40);
  }
})();
