/** Writer toolbar tools for studio chapter editor */
(function (global) {
  const FX = {
    glow: 'color:#7dd3fc;text-shadow:0 0 12px #38bdf8',
    moon: 'color:#f8fafc;text-shadow:0 0 14px #e0f2fe,0 0 24px #7dd3fc',
    blood: 'color:#f87171;text-shadow:0 0 10px #ef4444',
    fire: 'color:#fb923c;text-shadow:0 0 12px #f97316',
    ice: 'color:#a5f3fc;text-shadow:0 0 12px #22d3ee',
    gold: 'color:#fde68a;text-shadow:0 0 10px #fbbf24',
    shadow: 'color:#94a3b8;text-shadow:0 0 8px #475569',
    neon: 'color:#22d3ee;text-shadow:0 0 8px #22d3ee,0 0 16px #a855f7',
  };

  function applyFx(name) {
    const body = document.getElementById('ch-body');
    if (!body) return;
    body.focus();
    const sel = window.getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const span = document.createElement('span');
    span.className = 'fx-' + name;
    if (FX[name]) span.style.cssText = FX[name];
    try {
      range.surroundContents(span);
    } catch (e) {
      span.appendChild(range.extractContents());
      range.insertNode(span);
    }
    sel.removeAllRanges();
  }

  function bindToolbar() {
    document.querySelectorAll('.fmt-btn').forEach(function (btn) {
      btn.onclick = function () {
        const body = document.getElementById('ch-body');
        if (!body) return;
        body.focus();
        if (btn.dataset.cmd) {
          document.execCommand(btn.dataset.cmd, false, null);
        } else if (btn.dataset.color) {
          document.execCommand('foreColor', false, btn.dataset.color);
        } else if (btn.dataset.fx) {
          applyFx(btn.dataset.fx);
        } else if (btn.dataset.block === 'p') {
          document.execCommand('formatBlock', false, 'p');
        } else if (btn.dataset.block === 'h') {
          document.execCommand('formatBlock', false, 'h3');
        } else if (btn.dataset.insert === 'hr') {
          document.execCommand('insertHorizontalRule', false, null);
        } else if (btn.dataset.insert === 'br') {
          document.execCommand('insertLineBreak', false, null);
        }
      };
    });
  }

  function toolbarHTML() {
    return [
      '<div class="flex flex-wrap gap-1.5 mb-2 text-[11px]">',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-slate-300" data-cmd="bold"><b>Ж</b></button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-slate-300" data-cmd="italic"><i>К</i></button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-slate-300" data-cmd="underline"><u>Ч</u></button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-slate-300" data-cmd="strikeThrough"><s>З</s></button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-slate-300" data-block="h">Заг</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-slate-300" data-block="p">Абз</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-slate-300" data-insert="hr">—</button>',
      '</div>',
      '<div class="flex flex-wrap gap-1.5 mb-2 text-[11px]">',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-rose-300" data-color="#f87171">Красн</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-cyan-300" data-color="#22d3ee">Циан</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-amber-300" data-color="#fbbf24">Золот</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-purple-300" data-color="#c084fc">Фиолет</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-green-300" data-color="#4ade80">Зелён</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-orange-300" data-color="#fb923c">Оранж</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-pink-300" data-color="#f472b6">Розов</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-slate-200" data-color="#f8fafc">Белый</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-white/10 text-slate-400" data-color="#94a3b8">Серый</button>',
      '</div>',
      '<div class="flex flex-wrap gap-1.5 mb-3 text-[11px]">',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-sky-500/30 text-sky-200" data-fx="glow">Свечение</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-sky-500/30 text-sky-100" data-fx="moon">Луна</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-200" data-fx="blood">Кровь</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-orange-500/30 text-orange-200" data-fx="fire">Огонь</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-cyan-500/30 text-cyan-200" data-fx="ice">Лёд</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-amber-500/30 text-amber-200" data-fx="gold">Золото</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-slate-500/30 text-slate-300" data-fx="shadow">Тень</button>',
      '<button type="button" class="fmt-btn px-2.5 py-1.5 rounded-lg border border-fuchsia-500/30 text-fuchsia-200" data-fx="neon">Неон</button>',
      '</div>',
    ].join('');
  }

  global.EfyWriterTools = { bindToolbar: bindToolbar, toolbarHTML: toolbarHTML, applyFx: applyFx };
})(window);
