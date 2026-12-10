/** Patch studio after load: compress covers, publish toggles */
(function () {
  function compressImage(file, maxBytes, maxW, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var w = img.width, h = img.height;
        var scale = Math.min(1, maxW / Math.max(w, h));
        w = Math.round(w * scale);
        h = Math.round(h * scale);
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        var q = 0.92;
        var data = canvas.toDataURL('image/jpeg', q);
        while (data.length > maxBytes * 1.37 && q > 0.4) {
          q -= 0.08;
          data = canvas.toDataURL('image/jpeg', q);
        }
        cb(data);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function enhance() {
    var coverInput = document.getElementById('f-cover');
    if (coverInput && !coverInput._efyEnhanced) {
      coverInput._efyEnhanced = true;
      coverInput.onchange = function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        compressImage(file, 780000, 1200, function (data) {
          if (typeof coverData !== 'undefined') coverData = data;
          window.coverData = data;
          var prev = document.getElementById('cover-preview');
          if (prev) {
            prev.classList.remove('hidden');
            prev.innerHTML = '<img src="' + data + '" class="w-full h-full object-cover">';
          }
        });
      };
      var label = coverInput.previousElementSibling;
      if (label && label.tagName === 'LABEL') {
        label.textContent = 'Обложка (JPG / PNG) — сожмётся сама до ~800 КБ';
      }
    }

    // Hook renderChapters if exists
    if (typeof renderChapters === 'function' && !renderChapters._efy) {
      var orig = renderChapters;
      window.renderChapters = function (book) {
        orig(book);
        var el = document.getElementById('chapters-list');
        if (!el || !book || !book.chapters) return;
        el.querySelectorAll('[data-edit-ch]').forEach(function (btn) {
          var row = btn.parentElement;
          if (!row || row.querySelector('[data-pub-ch]')) return;
          var chId = btn.dataset.editCh;
          var ch = book.chapters.find(function (c) { return c.id === chId; });
          if (!ch) return;
          var pub = ch.published !== false;
          var b = document.createElement('button');
          b.type = 'button';
          b.dataset.pubCh = chId;
          b.className = 'text-[10px] px-2 py-1 rounded-lg border border-white/10 ' + (pub ? 'text-amber-300' : 'text-emerald-300');
          b.textContent = pub ? 'Скрыть' : 'Открыть';
          b.onclick = function () {
            var next = ch.published === false;
            EfyStore.updateChapter(currentBookId, chId, { published: next });
            renderChapters(EfyStore.getBook(currentBookId));
          };
          row.insertBefore(b, btn);
          var meta = row.querySelector('.text-\\[10px\\], [class*="text-[10px]"]');
          // status text in first small div
          var small = row.querySelector('.text-\\[10px\\]') || row.querySelector('div div');
          if (small && small.className.indexOf('text-[10px]') >= 0) {
            small.innerHTML = 'Глава ' + ch.num + (pub ? ' · <span class="text-emerald-400">открыта</span>' : ' · <span class="text-amber-400">скрыта</span>');
          }
        });
      };
      renderChapters._efy = true;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(enhance, 200);
    });
  } else {
    setTimeout(enhance, 200);
  }
  // retry a few times in case studio boots late
  setTimeout(enhance, 800);
  setTimeout(enhance, 2000);
})();
