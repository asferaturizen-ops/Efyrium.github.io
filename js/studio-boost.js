/** Studio boost: delete chapter, premium FX, BG layers, smooth controls */
(function () {
  var TEXT_FX = [
    { id: 'titan', name: 'Титан' },
    { id: 'flam', name: 'Пламя+' },
    { id: 'purefire', name: 'Огонь' },
    { id: 'fire', name: 'Жар' },
    { id: 'fire2', name: 'Пекло' },
    { id: 'ember', name: 'Угли' },
    { id: 'blood', name: 'Кровь' },
    { id: 'blood2', name: 'Кровь+' },
    { id: 'sword', name: 'Клинок' },
    { id: 'metal', name: 'Металл' },
    { id: 'space', name: 'Космос' },
    { id: 'neon', name: 'Неон' },
    { id: 'icecold', name: 'Лёд' },
    { id: 'frost', name: 'Иней' },
    { id: 'winter', name: 'Зима' },
    { id: 'blizzard', name: 'Метель' },
    { id: 'poison', name: 'Яд' },
    { id: 'moss', name: 'Мох' },
    { id: 'grass', name: 'Трава' },
    { id: 'sand', name: 'Песок' },
    { id: 'gold', name: 'Золото' },
    { id: 'holy', name: 'Свет' },
    { id: 'void', name: 'Бездна' },
    { id: 'storm', name: 'Гроза' },
    { id: 'thunder', name: 'Гром' },
    { id: 'glitch', name: 'Глитч' },
    { id: 'smoke', name: 'Дым' },
    { id: 'spark', name: 'Искры' },
    { id: 'wave', name: 'Волна' },
    { id: 'shake', name: 'Тряска' },
    { id: 'float', name: 'Парение' },
    { id: 'fade', name: 'Мигание' },
    { id: 'pulse', name: 'Пульс' },
    { id: 'rainbow', name: 'Радуга' },
    { id: 'beast', name: 'Зверь' },
    { id: 'glow', name: 'Свечение' },
    { id: 'moon', name: 'Луна' },
    { id: 'shadow', name: 'Тень' },
  ];

  var BG_FX = [
    { id: 'fire', name: 'Фон: огонь' },
    { id: 'blood', name: 'Фон: кровь' },
    { id: 'rain', name: 'Фон: дождь' },
    { id: 'waterfall', name: 'Фон: водопад' },
    { id: 'fog', name: 'Фон: туман' },
    { id: 'void', name: 'Фон: бездна' },
    { id: 'forest', name: 'Фон: лес' },
    { id: 'stars', name: 'Фон: звёзды' },
  ];

  function ensureCss() {
    if (!document.querySelector('link[href*="fx-library"]')) {
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = 'fx-library.css?v=2';
      document.head.appendChild(l);
    }
  }

  function wrapSel(fn) {
    var body = document.getElementById('chb');
    if (!body) return false;
    body.focus();
    var sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return false;
    var range = sel.getRangeAt(0);
    var span = document.createElement('span');
    fn(span);
    try {
      range.surroundContents(span);
    } catch (e) {
      span.appendChild(range.extractContents());
      range.insertNode(span);
    }
    sel.removeAllRanges();
    return true;
  }

  function selectWordAtPoint(x, y) {
    var body = document.getElementById('chb');
    if (!body) return;
    var range = document.caretRangeFromPoint
      ? document.caretRangeFromPoint(x, y)
      : null;
    if (!range || range.startContainer.nodeType !== 3) return;
    var node = range.startContainer;
    var text = node.textContent || '';
    var o = range.startOffset;
    var a = o,
      b = o;
    while (a > 0 && /\S/.test(text[a - 1])) a--;
    while (b < text.length && /\S/.test(text[b])) b++;
    if (a === b) return;
    var r = document.createRange();
    r.setStart(node, a);
    r.setEnd(node, b);
    var sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }

  function findBookIdForChapter(chId) {
    if (typeof EfyStore === 'undefined') return null;
    var books = EfyStore.getMyBooks();
    for (var i = 0; i < books.length; i++) {
      var chs = books[i].chapters || [];
      for (var j = 0; j < chs.length; j++) {
        if (chs[j].id === chId) return books[i].id;
      }
    }
    return null;
  }

  function enhanceChapterButtons() {
    var list = document.getElementById('chlist');
    if (!list) return;
    list.querySelectorAll('[data-ed]').forEach(function (btn) {
      var row = btn.parentNode;
      if (!row || row.querySelector('[data-del]')) return;
      var del = document.createElement('button');
      del.type = 'button';
      del.dataset.del = btn.dataset.ed;
      del.className =
        'text-[11px] px-2.5 py-1 rounded-lg border border-rose-500/30 text-rose-300';
      del.textContent = 'Удалить';
      del.onclick = function () {
        if (!confirm('Удалить главу безвозвратно?')) return;
        var bookId = findBookIdForChapter(del.dataset.del);
        if (!bookId || typeof EfyStore === 'undefined') {
          alert('Не удалось найти книгу');
          return;
        }
        EfyStore.deleteChapter(bookId, del.dataset.del);
        // refresh list: click current book again if possible
        var openBtn = document.querySelector('[data-o="' + bookId + '"]');
        if (openBtn) openBtn.click();
        else location.reload();
      };
      row.appendChild(del);
    });
  }

  function buildPanel() {
    var host = document.getElementById('ched');
    if (!host) return;
    if (host.querySelector('.efy-fx-panel')) return;

    var panel = document.createElement('div');
    panel.className = 'efy-fx-panel space-y-3 mb-3';
    panel.innerHTML =
      '<div class="rounded-xl border border-white/10 p-3 bg-black/20 space-y-2">' +
      '<div class="text-[11px] text-slate-400 uppercase tracking-wide">Текст — плавно</div>' +
      '<label class="block text-[10px] text-slate-500">Размер <span id="efy-fs-lab">18</span>px</label>' +
      '<input id="efy-fs" type="range" min="8" max="120" step="0.5" value="18" class="w-full">' +
      '<label class="block text-[10px] text-slate-500">Жирность <span id="efy-wt-lab">400</span></label>' +
      '<input id="efy-wt" type="range" min="100" max="900" step="1" value="400" class="w-full">' +
      '<label class="block text-[10px] text-slate-500">Масштаб <span id="efy-sc-lab">100</span>%</label>' +
      '<input id="efy-sc" type="range" min="40" max="400" step="1" value="100" class="w-full">' +
      '<label class="block text-[10px] text-slate-500">Яркость <span id="efy-br-lab">100</span>%</label>' +
      '<input id="efy-br" type="range" min="40" max="200" step="1" value="100" class="w-full">' +
      '<label class="block text-[10px] text-slate-500">Сила эффекта <span id="efy-in-lab">100</span>%</label>' +
      '<input id="efy-in" type="range" min="20" max="200" step="1" value="100" class="w-full">' +
      '<div class="flex flex-wrap gap-1.5 pt-1">' +
      '<button type="button" id="efy-left" class="px-2.5 py-1.5 rounded-lg border border-white/10 text-[11px]">Слева</button>' +
      '<button type="button" id="efy-center" class="px-2.5 py-1.5 rounded-lg border border-white/10 text-[11px]">Центр</button>' +
      '<button type="button" id="efy-right" class="px-2.5 py-1.5 rounded-lg border border-white/10 text-[11px]">Справа</button>' +
      '<label class="px-2 py-1 rounded-lg border border-white/10 text-[11px] inline-flex items-center gap-1">Цвет <input type="color" id="efy-col" value="#38bdf8" class="w-6 h-6"></label>' +
      '<button type="button" id="efy-col-apply" class="px-2.5 py-1.5 rounded-lg border border-sky-500/40 text-[11px] text-sky-200">На текст</button>' +
      '</div></div>' +
      '<div class="rounded-xl border border-white/10 p-3 bg-black/20">' +
      '<div class="text-[11px] text-slate-400 uppercase tracking-wide mb-2">Эффекты текста</div>' +
      '<div id="efy-fx-grid" class="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto"></div></div>' +
      '<div class="rounded-xl border border-white/10 p-3 bg-black/20">' +
      '<div class="text-[11px] text-slate-400 uppercase tracking-wide mb-2">Эффекты фона главы</div>' +
      '<div id="efy-bg-grid" class="flex flex-wrap gap-1.5"></div>' +
      '<p class="text-[10px] text-slate-500 mt-2">Вставляются в текст и уезжают при прокрутке вместе с главой.</p></div>';

    var editor = document.getElementById('chb');
    if (editor && editor.parentNode) editor.parentNode.insertBefore(panel, editor);

    var grid = document.getElementById('efy-fx-grid');
    TEXT_FX.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className =
        'px-2 py-1.5 rounded-lg border border-white/10 text-[11px] text-slate-200';
      b.textContent = f.name;
      b.onclick = function () {
        var ok = wrapSel(function (span) {
          span.className = 'fx-' + f.id;
          span.setAttribute('data-fx', f.id);
          var col = document.getElementById('efy-col').value;
          // optional tint for non-gradient effects
          if (['glow', 'moon', 'blood', 'neon', 'gold', 'beast', 'shadow'].indexOf(f.id) >= 0) {
            span.style.color = col;
          }
          var inten = (+document.getElementById('efy-in').value || 100) / 100;
          span.style.filter = 'brightness(' + inten + ')';
        });
        if (!ok) alert('Сначала выдели слово (двойной тап)');
      };
      grid.appendChild(b);
    });

    var bg = document.getElementById('efy-bg-grid');
    BG_FX.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className =
        'px-2 py-1.5 rounded-lg border border-sky-500/25 text-[11px] text-sky-100';
      b.textContent = f.name;
      b.onclick = function () {
        var body = document.getElementById('chb');
        if (!body) return;
        body.focus();
        var html =
          '<div class="ch-bg ch-bg-' +
          f.id +
          '" contenteditable="false"><div class="ch-bg-inner"></div><div class="ch-bg-label">' +
          f.name +
          '</div></div><p><br></p>';
        document.execCommand('insertHTML', false, html);
      };
      bg.appendChild(b);
    });

    function bindRange(id, lab, apply) {
      var el = document.getElementById(id);
      var labEl = document.getElementById(lab);
      if (!el) return;
      el.addEventListener('input', function () {
        if (labEl) labEl.textContent = el.value;
        apply(+el.value);
      });
    }

    bindRange('efy-fs', 'efy-fs-lab', function (v) {
      wrapSel(function (s) {
        s.style.fontSize = v + 'px';
      });
    });
    bindRange('efy-wt', 'efy-wt-lab', function (v) {
      wrapSel(function (s) {
        s.style.fontWeight = String(v);
      });
    });
    bindRange('efy-sc', 'efy-sc-lab', function (v) {
      wrapSel(function (s) {
        s.style.display = 'inline-block';
        s.style.transform = 'scale(' + v / 100 + ')';
        s.style.transformOrigin = 'left center';
      });
    });
    bindRange('efy-br', 'efy-br-lab', function (v) {
      wrapSel(function (s) {
        s.style.filter = 'brightness(' + v / 100 + ')';
      });
    });
    bindRange('efy-in', 'efy-in-lab', function (v) {
      wrapSel(function (s) {
        s.style.filter = 'brightness(' + v / 100 + ') saturate(' + (0.8 + v / 200) + ')';
      });
    });

    document.getElementById('efy-left').onclick = function () {
      wrapSel(function (s) {
        s.style.display = 'block';
        s.style.textAlign = 'left';
      });
    };
    document.getElementById('efy-center').onclick = function () {
      wrapSel(function (s) {
        s.style.display = 'block';
        s.style.textAlign = 'center';
      });
    };
    document.getElementById('efy-right').onclick = function () {
      wrapSel(function (s) {
        s.style.display = 'block';
        s.style.textAlign = 'right';
      });
    };
    document.getElementById('efy-col-apply').onclick = function () {
      var col = document.getElementById('efy-col').value;
      wrapSel(function (s) {
        s.style.color = col;
        s.style.textShadow = '0 0 8px ' + col + ', 0 0 18px ' + col;
      });
    };
  }

  function bootEditor() {
    ensureCss();
    buildPanel();
    var body = document.getElementById('chb');
    if (body && !body._boostTap) {
      body._boostTap = true;
      var last = 0;
      body.addEventListener(
        'click',
        function (e) {
          var now = Date.now();
          if (now - last < 350) selectWordAtPoint(e.clientX, e.clientY);
          last = now;
        },
        true
      );
    }
  }

  function tick() {
    enhanceChapterButtons();
    if (document.getElementById('ched') && !document.getElementById('ched').classList.contains('hidden')) {
      bootEditor();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick);
  else tick();
  setInterval(tick, 800);
})();
