/** Studio boost: floating toolbar, real p-bg, delete chapter, FX */
(function () {
  var TEXT_FX = [
    { id: 'titan', name: 'Титан' }, { id: 'flam', name: 'Пламя' }, { id: 'purefire', name: 'Огонь' },
    { id: 'fire', name: 'Жар' }, { id: 'fire2', name: 'Пекло' }, { id: 'ember', name: 'Угли' },
    { id: 'blood', name: 'Кровь' }, { id: 'blood2', name: 'Кровь+' }, { id: 'sword', name: 'Клинок' },
    { id: 'metal', name: 'Металл' }, { id: 'space', name: 'Космос' }, { id: 'neon', name: 'Неон' },
    { id: 'icecold', name: 'Лёд' }, { id: 'frost', name: 'Иней' }, { id: 'winter', name: 'Зима' },
    { id: 'blizzard', name: 'Метель' }, { id: 'poison', name: 'Яд' }, { id: 'moss', name: 'Мох' },
    { id: 'grass', name: 'Трава' }, { id: 'sand', name: 'Песок' }, { id: 'gold', name: 'Золото' },
    { id: 'holy', name: 'Свет' }, { id: 'void', name: 'Бездна' }, { id: 'storm', name: 'Гроза' },
    { id: 'thunder', name: 'Гром' }, { id: 'glitch', name: 'Глитч' }, { id: 'smoke', name: 'Дым' },
    { id: 'spark', name: 'Искры' }, { id: 'wave', name: 'Волна' }, { id: 'shake', name: 'Тряска' },
    { id: 'float', name: 'Парение' }, { id: 'fade', name: 'Мигание' }, { id: 'pulse', name: 'Пульс' },
    { id: 'rainbow', name: 'Радуга' }, { id: 'beast', name: 'Зверь' }, { id: 'glow', name: 'Свечение' },
    { id: 'moon', name: 'Луна' }, { id: 'shadow', name: 'Тень' },
  ];

  var BG_FX = [
    { id: 'fire', name: 'Огонь' }, { id: 'blood', name: 'Кровь' }, { id: 'rain', name: 'Дождь' },
    { id: 'waterfall', name: 'Водопад' }, { id: 'fog', name: 'Туман' }, { id: 'void', name: 'Бездна' },
    { id: 'forest', name: 'Лес' }, { id: 'stars', name: 'Звёзды' },
  ];

  function ensureCss() {
    if (!document.querySelector('link[href*="fx-library"]')) {
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = 'fx-library.css?v=3';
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
    var range = document.caretRangeFromPoint ? document.caretRangeFromPoint(x, y) : null;
    if (!range || range.startContainer.nodeType !== 3) return;
    var node = range.startContainer;
    var text = node.textContent || '';
    var o = range.startOffset, a = o, b = o;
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

  /** Apply background BEHIND the block of text (paragraph), not as a box between lines */
  function applyParagraphBg(id) {
    var body = document.getElementById('chb');
    if (!body) return;
    body.focus();
    var sel = getSelection();
    var node = null;
    if (sel.rangeCount) {
      node = sel.getRangeAt(0).commonAncestorContainer;
      if (node.nodeType === 3) node = node.parentNode;
    }
    // climb to paragraph / div inside editor
    while (node && node !== body && node.nodeName !== 'P' && node.nodeName !== 'DIV') {
      node = node.parentNode;
    }
    if (!node || node === body) {
      // wrap current block via insert
      var p = document.createElement('p');
      p.className = 'p-bg p-bg-' + id;
      p.setAttribute('data-bg', id);
      if (sel.rangeCount && !sel.isCollapsed) {
        try {
          var range = sel.getRangeAt(0);
          p.appendChild(range.extractContents());
          range.insertNode(p);
        } catch (e) {
          p.innerHTML = '<br>';
          body.appendChild(p);
        }
      } else {
        p.innerHTML = '<br>';
        body.appendChild(p);
      }
      return;
    }
    // strip previous bg classes
    node.className = (node.className || '')
      .split(/\s+/)
      .filter(function (c) {
        return c && c.indexOf('p-bg') !== 0;
      })
      .join(' ');
    node.classList.add('p-bg');
    node.classList.add('p-bg-' + id);
    node.setAttribute('data-bg', id);
  }

  function clearParagraphBg() {
    var body = document.getElementById('chb');
    if (!body) return;
    var sel = getSelection();
    var node = null;
    if (sel.rangeCount) {
      node = sel.getRangeAt(0).commonAncestorContainer;
      if (node.nodeType === 3) node = node.parentNode;
    }
    while (node && node !== body && node.nodeName !== 'P' && node.nodeName !== 'DIV') {
      node = node.parentNode;
    }
    if (!node || node === body) return;
    node.className = (node.className || '')
      .split(/\s+/)
      .filter(function (c) {
        return c && c.indexOf('p-bg') !== 0;
      })
      .join(' ');
    node.removeAttribute('data-bg');
  }

  function stripLegacyBgBlocks() {
    var body = document.getElementById('chb');
    if (!body) return;
    body.querySelectorAll('.ch-bg').forEach(function (el) {
      el.remove();
    });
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
      del.className = 'text-[11px] px-2.5 py-1 rounded-lg border border-rose-500/30 text-rose-300';
      del.textContent = 'Удалить';
      del.onclick = function () {
        if (!confirm('Удалить главу безвозвратно?')) return;
        var bookId = findBookIdForChapter(del.dataset.del);
        if (!bookId) {
          alert('Не удалось найти книгу');
          return;
        }
        EfyStore.deleteChapter(bookId, del.dataset.del);
        var openBtn = document.querySelector('[data-o="' + bookId + '"]');
        if (openBtn) openBtn.click();
        else location.reload();
      };
      row.appendChild(del);
    });
  }

  /* ===== Floating toolbar near selection ===== */
  function ensureFloatBar() {
    var bar = document.getElementById('efy-float-bar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'efy-float-bar';
    bar.innerHTML =
      '<button type="button" data-a="size-">A−</button>' +
      '<button type="button" data-a="size+">A+</button>' +
      '<button type="button" data-a="bold">Ж</button>' +
      '<label>Цвет <input type="color" id="efy-f-col" value="#38bdf8"></label>' +
      '<button type="button" data-a="color">Окрас</button>' +
      '<button type="button" data-a="fx-menu">Эффект ▾</button>' +
      '<button type="button" data-a="bg-menu">Фон ▾</button>' +
      '<button type="button" data-a="clear-bg">Убрать фон</button>' +
      '<button type="button" data-a="clear">Сброс</button>' +
      '<div id="efy-f-fx" style="display:none;width:100%;max-height:120px;overflow:auto;flex-wrap:wrap;gap:4px"></div>' +
      '<div id="efy-f-bg" style="display:none;width:100%;flex-wrap:wrap;gap:4px"></div>';
    document.body.appendChild(bar);

    var fxBox = bar.querySelector('#efy-f-fx');
    TEXT_FX.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = f.name;
      b.onclick = function (e) {
        e.preventDefault();
        wrapSel(function (span) {
          span.className = 'fx-' + f.id;
          span.setAttribute('data-fx', f.id);
        });
        hideFloat();
      };
      fxBox.appendChild(b);
    });

    var bgBox = bar.querySelector('#efy-f-bg');
    BG_FX.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = f.name;
      b.onclick = function (e) {
        e.preventDefault();
        applyParagraphBg(f.id);
        hideFloat();
      };
      bgBox.appendChild(b);
    });

    bar.addEventListener('mousedown', function (e) {
      // keep selection when clicking toolbar
      e.preventDefault();
    });

    bar.addEventListener('click', function (e) {
      var t = e.target.closest('[data-a]');
      if (!t) return;
      var a = t.getAttribute('data-a');
      if (a === 'size+') {
        wrapSel(function (s) {
          var cur = parseFloat(s.style.fontSize) || 18;
          s.style.fontSize = Math.min(120, cur + 2) + 'px';
        });
      } else if (a === 'size-') {
        wrapSel(function (s) {
          var cur = parseFloat(s.style.fontSize) || 18;
          s.style.fontSize = Math.max(8, cur - 2) + 'px';
        });
      } else if (a === 'bold') {
        wrapSel(function (s) {
          var w = parseInt(s.style.fontWeight, 10) || 400;
          s.style.fontWeight = w >= 700 ? '400' : '800';
        });
      } else if (a === 'color') {
        var col = document.getElementById('efy-f-col').value;
        wrapSel(function (s) {
          s.style.color = col;
          s.style.textShadow = '0 0 8px ' + col + ', 0 0 16px ' + col;
        });
      } else if (a === 'fx-menu') {
        fxBox.style.display = fxBox.style.display === 'flex' ? 'none' : 'flex';
        bgBox.style.display = 'none';
      } else if (a === 'bg-menu') {
        bgBox.style.display = bgBox.style.display === 'flex' ? 'none' : 'flex';
        fxBox.style.display = 'none';
      } else if (a === 'clear-bg') {
        clearParagraphBg();
        hideFloat();
      } else if (a === 'clear') {
        wrapSel(function (s) {
          s.removeAttribute('class');
          s.removeAttribute('style');
          s.removeAttribute('data-fx');
        });
        clearParagraphBg();
        hideFloat();
      }
    });

    return bar;
  }

  function hideFloat() {
    var bar = document.getElementById('efy-float-bar');
    if (bar) bar.classList.remove('open');
  }

  function positionFloat() {
    var body = document.getElementById('chb');
    if (!body) return hideFloat();
    var sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed || !body.contains(sel.anchorNode)) {
      return hideFloat();
    }
    var range = sel.getRangeAt(0);
    var rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) return hideFloat();

    var bar = ensureFloatBar();
    bar.classList.add('open');
    var top = rect.bottom + 8;
    var left = rect.left + rect.width / 2 - 140;
    if (left < 8) left = 8;
    if (left + 300 > window.innerWidth) left = window.innerWidth - 308;
    if (top + 80 > window.innerHeight) top = Math.max(8, rect.top - 56);
    bar.style.top = top + 'px';
    bar.style.left = left + 'px';
  }

  function buildSidePanel() {
    var host = document.getElementById('ched');
    if (!host || host.querySelector('.efy-fx-panel')) return;

    var panel = document.createElement('div');
    panel.className = 'efy-fx-panel space-y-2 mb-3';
    panel.innerHTML =
      '<div class="rounded-xl border border-white/10 p-3 bg-black/20 space-y-2">' +
      '<div class="text-[11px] text-slate-400">Ползунки (выдели текст)</div>' +
      '<label class="block text-[10px] text-slate-500">Размер <span id="efy-fs-lab">18</span></label>' +
      '<input id="efy-fs" type="range" min="8" max="120" step="0.5" value="18" class="w-full">' +
      '<label class="block text-[10px] text-slate-500">Жирность <span id="efy-wt-lab">400</span></label>' +
      '<input id="efy-wt" type="range" min="100" max="900" step="1" value="400" class="w-full">' +
      '<label class="block text-[10px] text-slate-500">Масштаб <span id="efy-sc-lab">100</span>%</label>' +
      '<input id="efy-sc" type="range" min="40" max="400" step="1" value="100" class="w-full">' +
      '<label class="block text-[10px] text-slate-500">Яркость <span id="efy-br-lab">100</span>%</label>' +
      '<input id="efy-br" type="range" min="40" max="200" step="1" value="100" class="w-full">' +
      '</div>' +
      '<div class="rounded-xl border border-white/10 p-3 bg-black/20">' +
      '<div class="text-[11px] text-slate-400 mb-2">Фон абзаца (за текстом)</div>' +
      '<div id="efy-bg-grid" class="flex flex-wrap gap-1.5"></div>' +
      '<button type="button" id="efy-clear-bg" class="mt-2 text-[11px] px-2 py-1 rounded-lg border border-white/10 text-slate-300">Убрать фон абзаца</button>' +
      '<p class="text-[10px] text-slate-500 mt-2">Без надписей. Рисуется <b>за</b> текстом. Или через панель при выделении.</p></div>' +
      '<div class="rounded-xl border border-white/10 p-3 bg-black/20">' +
      '<div class="text-[11px] text-slate-400 mb-2">Эффекты слова</div>' +
      '<div id="efy-fx-grid" class="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto"></div></div>';

    var editor = document.getElementById('chb');
    if (editor && editor.parentNode) editor.parentNode.insertBefore(panel, editor);

    var bg = document.getElementById('efy-bg-grid');
    BG_FX.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'px-2 py-1.5 rounded-lg border border-sky-500/30 text-[11px] text-sky-100';
      b.textContent = f.name;
      b.onclick = function () {
        applyParagraphBg(f.id);
      };
      bg.appendChild(b);
    });
    document.getElementById('efy-clear-bg').onclick = clearParagraphBg;

    var grid = document.getElementById('efy-fx-grid');
    TEXT_FX.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'px-2 py-1.5 rounded-lg border border-white/10 text-[11px]';
      b.textContent = f.name;
      b.onclick = function () {
        if (!wrapSel(function (span) {
          span.className = 'fx-' + f.id;
          span.setAttribute('data-fx', f.id);
        })) alert('Сначала выдели слово');
      };
      grid.appendChild(b);
    });

    function bind(id, lab, apply) {
      var el = document.getElementById(id);
      var labEl = document.getElementById(lab);
      if (!el) return;
      el.addEventListener('input', function () {
        if (labEl) labEl.textContent = el.value;
        apply(+el.value);
      });
    }
    bind('efy-fs', 'efy-fs-lab', function (v) {
      wrapSel(function (s) {
        s.style.fontSize = v + 'px';
      });
    });
    bind('efy-wt', 'efy-wt-lab', function (v) {
      wrapSel(function (s) {
        s.style.fontWeight = String(v);
      });
    });
    bind('efy-sc', 'efy-sc-lab', function (v) {
      wrapSel(function (s) {
        s.style.display = 'inline-block';
        s.style.transform = 'scale(' + v / 100 + ')';
        s.style.transformOrigin = 'left center';
      });
    });
    bind('efy-br', 'efy-br-lab', function (v) {
      wrapSel(function (s) {
        s.style.filter = 'brightness(' + v / 100 + ')';
      });
    });
  }

  function bootEditor() {
    ensureCss();
    ensureFloatBar();
    buildSidePanel();
    stripLegacyBgBlocks();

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
          setTimeout(positionFloat, 10);
        },
        true
      );
      document.addEventListener('selectionchange', function () {
        if (!body.contains(getSelection().anchorNode)) return hideFloat();
        setTimeout(positionFloat, 0);
      });
      document.addEventListener('scroll', hideFloat, true);
    }
  }

  function tick() {
    enhanceChapterButtons();
    var ched = document.getElementById('ched');
    if (ched && !ched.classList.contains('hidden')) bootEditor();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick);
  else tick();
  setInterval(tick, 900);
})();
