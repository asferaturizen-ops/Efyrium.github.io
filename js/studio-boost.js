/** Author chapter editor boost: selection, size, align, weight, FX library + color */
(function () {
  var FX = [
    { id: 'glow', name: 'Свечение' },
    { id: 'moon', name: 'Луна' },
    { id: 'fire', name: 'Огонь' },
    { id: 'fire2', name: 'Пламя' },
    { id: 'ember', name: 'Угли' },
    { id: 'ice', name: 'Лёд' },
    { id: 'water', name: 'Вода' },
    { id: 'grass', name: 'Трава' },
    { id: 'blizzard', name: 'Метель' },
    { id: 'storm', name: 'Гроза' },
    { id: 'metal', name: 'Металл' },
    { id: 'gold', name: 'Золото' },
    { id: 'blood', name: 'Кровь' },
    { id: 'neon', name: 'Неон' },
    { id: 'shadow', name: 'Тень' },
    { id: 'shake', name: 'Тряска' },
    { id: 'float', name: 'Парение' },
    { id: 'fade', name: 'Мигание' },
    { id: 'pulse', name: 'Пульс' },
    { id: 'rainbow', name: 'Радуга' },
    { id: 'sword', name: 'Клинок' },
    { id: 'beast', name: 'Зверь' },
    { id: 'spark', name: 'Искры' },
    { id: 'smoke', name: 'Дым' },
    { id: 'wave', name: 'Волна' },
    { id: 'glitch', name: 'Глитч' },
    { id: 'holy', name: 'Святость' },
    { id: 'void', name: 'Бездна' },
    { id: 'poison', name: 'Яд' },
    { id: 'thunder', name: 'Гром' },
  ];

  var CSS =
    '.fx-spark{color:#fde68a;text-shadow:0 0 6px #fbbf24,0 0 14px #f59e0b,0 0 22px #ef4444;animation:spark 0.35s ease-in-out infinite alternate}' +
    '.fx-smoke{color:#94a3b8;text-shadow:0 0 12px #64748b;animation:smoke 2.4s ease-in-out infinite}' +
    '.fx-wave{display:inline-block;animation:wave 1.8s ease-in-out infinite}' +
    '.fx-glitch{color:#e2e8f0;animation:glitch 0.55s steps(2) infinite;text-shadow:2px 0 #f43f5e,-2px 0 #22d3ee}' +
    '.fx-holy{color:#fef9c3;text-shadow:0 0 10px #fde68a,0 0 24px #fbbf24,0 0 40px #fff;animation:holy 2s ease-in-out infinite}' +
    '.fx-void{color:#c4b5fd;text-shadow:0 0 12px #7c3aed,0 0 28px #4c1d95;animation:voidPulse 1.8s ease-in-out infinite}' +
    '.fx-poison{color:#a3e635;text-shadow:0 0 10px #84cc16,0 0 22px #65a30d;animation:poison 1.4s ease-in-out infinite}' +
    '.fx-thunder{color:#e0e7ff;text-shadow:0 0 8px #a5b4fc,0 0 18px #6366f1;animation:thunder 0.9s ease-in-out infinite}' +
    '.fx-fire{color:#fff7ed;text-shadow:0 0 4px #fdba74,0 0 12px #f97316,0 -2px 18px #ea580c,0 -6px 28px #dc2626;animation:fireFlicker .25s ease-in-out infinite alternate}' +
    '.fx-fire2{color:#ffedd5;text-shadow:0 0 6px #fb923c,0 0 16px #ef4444,0 -4px 24px #b91c1c,0 -10px 40px #7f1d1d;animation:fireFlicker .18s ease-in-out infinite alternate}' +
    '.fx-ember{color:#fdba74;text-shadow:0 0 8px #f97316,0 0 20px #ea580c;animation:ember 1.6s ease-in-out infinite}' +
    '.fx-blizzard{color:#e0f2fe;text-shadow:0 0 8px #7dd3fc,0 0 20px #38bdf8;animation:blizzard 1.2s ease-in-out infinite}' +
    '.fx-storm{color:#c4b5fd;text-shadow:0 0 10px #a78bfa,0 0 24px #7c3aed;animation:storm .8s ease-in-out infinite}' +
    '.fx-metal{color:#e2e8f0;text-shadow:0 1px 0 #94a3b8,0 2px 2px #0f172a;letter-spacing:.06em;font-weight:700}' +
    '@keyframes spark{from{filter:brightness(1)}to{filter:brightness(1.5)}}' +
    '@keyframes smoke{0%,100%{opacity:.85;transform:translateY(0)}50%{opacity:.45;transform:translateY(-4px)}}' +
    '@keyframes wave{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px) skewX(-2deg)}}' +
    '@keyframes glitch{0%{transform:translate(0)}25%{transform:translate(-1px,1px)}50%{transform:translate(1px,-1px)}75%{transform:translate(-1px,0)}}' +
    '@keyframes holy{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}' +
    '@keyframes voidPulse{0%,100%{opacity:1}50%{opacity:.55}}' +
    '@keyframes poison{0%,100%{filter:hue-rotate(0)}50%{filter:hue-rotate(25deg) brightness(1.2)}}' +
    '@keyframes thunder{0%,100%{filter:brightness(1)}40%{filter:brightness(1.6)}42%{filter:brightness(.9)}45%{filter:brightness(1.4)}}' +
    '@keyframes fireFlicker{from{filter:brightness(1) saturate(1.15)}to{filter:brightness(1.5) saturate(1.45)}}' +
    '@keyframes ember{0%,100%{opacity:1}50%{opacity:.65;filter:brightness(1.35)}}' +
    '@keyframes blizzard{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px);filter:brightness(1.2)}}' +
    '@keyframes storm{0%,100%{filter:brightness(1)}50%{filter:brightness(1.55) drop-shadow(0 0 10px #a78bfa)}}' +
    '.efy-sel-toolbar{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;padding:8px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.25)}' +
    '.efy-sel-toolbar label{font-size:10px;color:#94a3b8;display:flex;align-items:center;gap:4px}' +
    '.efy-sel-toolbar input[type=range]{width:90px}' +
    '.efy-fx-grid{display:flex;flex-wrap:wrap;gap:6px;max-height:160px;overflow:auto}';

  function injectCss() {
    if (document.getElementById('efy-boost-css')) return;
    var s = document.createElement('style');
    s.id = 'efy-boost-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function selectWordAtPoint(x, y) {
    var body = document.getElementById('chb');
    if (!body) return;
    var range = null;
    if (document.caretRangeFromPoint) range = document.caretRangeFromPoint(x, y);
    else if (document.caretPositionFromPoint) {
      var pos = document.caretPositionFromPoint(x, y);
      if (pos) {
        range = document.createRange();
        range.setStart(pos.offsetNode, pos.offset);
        range.collapse(true);
      }
    }
    if (!range) return;
    var node = range.startContainer;
    if (node.nodeType !== 3) return;
    var text = node.textContent || '';
    var offset = range.startOffset;
    var a = offset;
    var b = offset;
    while (a > 0 && /\S/.test(text[a - 1])) a--;
    while (b < text.length && /\S/.test(text[b])) b++;
    if (a === b) return;
    var sel = window.getSelection();
    var r = document.createRange();
    r.setStart(node, a);
    r.setEnd(node, b);
    sel.removeAllRanges();
    sel.addRange(r);
  }

  function wrapSel(fn) {
    var body = document.getElementById('chb');
    if (!body) return;
    body.focus();
    var sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return;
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
  }

  function applyFx(id, color) {
    wrapSel(function (span) {
      span.className = 'fx-' + id;
      if (color) span.style.color = color;
      span.setAttribute('data-fx', id);
    });
  }

  function buildToolbar() {
    var host = document.getElementById('ched');
    if (!host || host.querySelector('.efy-sel-toolbar')) return;

    var bar = document.createElement('div');
    bar.className = 'efy-sel-toolbar';
    bar.innerHTML =
      '<label>Размер <input type="range" id="efy-fs" min="10" max="72" step="1" value="17"><span id="efy-fs-lab">17</span></label>' +
      '<label>Жирность <input type="range" id="efy-wt" min="100" max="900" step="10" value="400"><span id="efy-wt-lab">400</span></label>' +
      '<label>Масштаб <input type="range" id="efy-sc" min="50" max="300" step="5" value="100"><span id="efy-sc-lab">100%</span></label>' +
      '<button type="button" id="efy-left" class="px-2 py-1 rounded-lg border border-white/10 text-[11px]">←</button>' +
      '<button type="button" id="efy-center" class="px-2 py-1 rounded-lg border border-white/10 text-[11px]">◎</button>' +
      '<button type="button" id="efy-right" class="px-2 py-1 rounded-lg border border-white/10 text-[11px]">→</button>' +
      '<label>Цвет эффекта <input type="color" id="efy-fx-color" value="#38bdf8"></label>' +
      '<button type="button" id="efy-apply-fx-color" class="px-2 py-1 rounded-lg border border-sky-500/40 text-[11px] text-sky-200">На эффект</button>';

    var fxBox = document.createElement('div');
    fxBox.className = 'efy-fx-grid mt-2';
    FX.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'px-2 py-1.5 rounded-lg border border-white/10 text-[11px]';
      b.textContent = f.name;
      b.onclick = function () {
        var col = document.getElementById('efy-fx-color').value;
        applyFx(f.id, col);
      };
      fxBox.appendChild(b);
    });

    var editor = document.getElementById('chb');
    if (editor && editor.parentNode) {
      editor.parentNode.insertBefore(bar, editor);
      editor.parentNode.insertBefore(fxBox, editor);
    }

    document.getElementById('efy-fs').oninput = function () {
      document.getElementById('efy-fs-lab').textContent = this.value;
      wrapSel(function (s) {
        s.style.fontSize = this.value + 'px';
      }.bind(this));
    };
    document.getElementById('efy-wt').oninput = function () {
      document.getElementById('efy-wt-lab').textContent = this.value;
      wrapSel(function (s) {
        s.style.fontWeight = this.value;
      }.bind(this));
    };
    document.getElementById('efy-sc').oninput = function () {
      document.getElementById('efy-sc-lab').textContent = this.value + '%';
      wrapSel(function (s) {
        s.style.display = 'inline-block';
        s.style.transform = 'scale(' + this.value / 100 + ')';
        s.style.transformOrigin = 'center';
      }.bind(this));
    };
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
    document.getElementById('efy-apply-fx-color').onclick = function () {
      var col = document.getElementById('efy-fx-color').value;
      wrapSel(function (s) {
        s.style.color = col;
        // keep glow related to color
        s.style.textShadow =
          '0 0 8px ' + col + ', 0 0 18px ' + col + ', 0 0 28px ' + col;
      });
    };
  }

  function boot() {
    injectCss();
    buildToolbar();

    var body = document.getElementById('chb');
    if (body && !body._boost) {
      body._boost = true;
      var lastTap = 0;
      body.addEventListener(
        'click',
        function (e) {
          var now = Date.now();
          if (now - lastTap < 350) selectWordAtPoint(e.clientX, e.clientY);
          lastTap = now;
        },
        true
      );
    }

    // widen existing sliders if present
    var wt = document.getElementById('wt');
    if (wt) {
      wt.min = 100;
      wt.max = 900;
      wt.step = 10;
    }
    var ot = document.getElementById('ot');
    if (ot) {
      ot.min = 0;
      ot.max = 14;
      ot.step = 0.1;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 400);
  setTimeout(boot, 1200);
  // rebuild when chapter editor opens
  setInterval(function () {
    if (document.getElementById('ched') && !document.getElementById('ched').classList.contains('hidden')) {
      buildToolbar();
    }
  }, 1500);
})();
