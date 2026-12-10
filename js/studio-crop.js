/** Reliable 3:4 cover crop — large frame, drag, pinch-scale via buttons */
(function () {
  var frame = { x: 0, y: 0, w: 120, h: 160 };
  var drag = null;
  var imgEl, frEl, stageEl;

  function layoutFrame() {
    if (!imgEl || !frEl) return;
    var iw = imgEl.clientWidth;
    var ih = imgEl.clientHeight;
    if (iw < 10 || ih < 10) return;

    // Prefer covering ~90% of the shorter constraint while keeping 3:4
    var maxW = iw * 0.92;
    var maxH = ih * 0.92;
    var w = maxW;
    var h = w * (4 / 3);
    if (h > maxH) {
      h = maxH;
      w = h * (3 / 4);
    }
    // Never tiny
    w = Math.max(w, Math.min(iw, 160));
    h = w * (4 / 3);
    if (h > ih) {
      h = ih * 0.92;
      w = h * (3 / 4);
    }

    frame.w = w;
    frame.h = h;
    frame.x = Math.max(0, (iw - w) / 2);
    frame.y = Math.max(0, (ih - h) / 2);
    applyFrame();
  }

  function applyFrame() {
    if (!frEl || !imgEl) return;
    var iw = imgEl.clientWidth;
    var ih = imgEl.clientHeight;
    frame.x = Math.max(0, Math.min(iw - frame.w, frame.x));
    frame.y = Math.max(0, Math.min(ih - frame.h, frame.y));
    frEl.style.left = frame.x + 'px';
    frEl.style.top = frame.y + 'px';
    frEl.style.width = frame.w + 'px';
    frEl.style.height = frame.h + 'px';
  }

  function openCropFixed(dataUrl) {
    var modal = document.getElementById('crop-modal');
    imgEl = document.getElementById('crop-img');
    frEl = document.getElementById('crop-frame');
    stageEl = document.getElementById('crop-stage');
    if (!modal || !imgEl || !frEl) return;

    // Ensure frame is visible and large
    frEl.style.minWidth = '120px';
    frEl.style.minHeight = '160px';
    frEl.style.border = '3px solid #38bdf8';
    frEl.style.boxShadow = '0 0 0 9999px rgba(0,0,0,0.55)';
    frEl.style.zIndex = '5';

    modal.classList.add('open');

    function afterPaint() {
      layoutFrame();
      // second pass after fonts/layout
      requestAnimationFrame(layoutFrame);
      setTimeout(layoutFrame, 80);
      setTimeout(layoutFrame, 250);
    }

    imgEl.onload = afterPaint;
    if (imgEl.src === dataUrl && imgEl.complete) afterPaint();
    else imgEl.src = dataUrl;
  }

  function bind() {
    frEl = document.getElementById('crop-frame');
    imgEl = document.getElementById('crop-img');
    if (!frEl || frEl._bound) return;
    frEl._bound = true;

    function start(e) {
      e.preventDefault();
      var p = e.touches ? e.touches[0] : e;
      drag = { px: p.clientX, py: p.clientY, fx: frame.x, fy: frame.y };
    }
    function move(e) {
      if (!drag || !imgEl) return;
      var p = e.touches ? e.touches[0] : e;
      frame.x = drag.fx + (p.clientX - drag.px);
      frame.y = drag.fy + (p.clientY - drag.py);
      applyFrame();
    }
    function end() {
      drag = null;
    }
    frEl.addEventListener('mousedown', start);
    frEl.addEventListener('touchstart', start, { passive: false });
    window.addEventListener('mousemove', move);
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('mouseup', end);
    window.addEventListener('touchend', end);
  }

  function scaleFrame(factor) {
    if (!imgEl) return;
    var cx = frame.x + frame.w / 2;
    var cy = frame.y + frame.h / 2;
    var nw = frame.w * factor;
    var nh = nw * (4 / 3);
    var minW = Math.min(imgEl.clientWidth, 80);
    var maxW = imgEl.clientWidth;
    var maxH = imgEl.clientHeight;
    if (nh > maxH) {
      nh = maxH;
      nw = nh * (3 / 4);
    }
    nw = Math.max(minW, Math.min(maxW, nw));
    nh = nw * (4 / 3);
    if (nh > maxH) {
      nh = maxH;
      nw = nh * (3 / 4);
    }
    frame.w = nw;
    frame.h = nh;
    frame.x = cx - nw / 2;
    frame.y = cy - nh / 2;
    applyFrame();
  }

  function installUi() {
    var modal = document.getElementById('crop-modal');
    if (!modal || modal._ui) return;
    modal._ui = true;
    var box = modal.querySelector('.w-full, .max-w-md') || modal.firstElementChild;
    if (!box) return;
    var bar = document.createElement('div');
    bar.className = 'flex gap-2 mt-2';
    bar.innerHTML =
      '<button type="button" id="crop-zoom-out" class="flex-1 py-2 rounded-xl border border-white/15 text-xs text-slate-300">− Мельче</button>' +
      '<button type="button" id="crop-zoom-in" class="flex-1 py-2 rounded-xl border border-white/15 text-xs text-slate-300">+ Крупнее</button>';
    var stage = document.getElementById('crop-stage');
    if (stage && stage.parentNode) stage.parentNode.insertBefore(bar, stage.nextSibling);
    document.getElementById('crop-zoom-in').onclick = function () {
      scaleFrame(1.12);
    };
    document.getElementById('crop-zoom-out').onclick = function () {
      scaleFrame(1 / 1.12);
    };
  }

  function hookOk() {
    var ok = document.getElementById('crop-ok');
    if (!ok || ok._hooked) return;
    ok._hooked = true;
    ok.addEventListener(
      'click',
      function (e) {
        // Let original run too if any; we produce cover ourselves reliably
        e.stopImmediatePropagation();
        imgEl = document.getElementById('crop-img');
        if (!imgEl || !imgEl.naturalWidth) return;
        var scale = imgEl.naturalWidth / imgEl.clientWidth;
        var sx = frame.x * scale;
        var sy = frame.y * scale;
        var sw = frame.w * scale;
        var sh = frame.h * scale;
        var c = document.createElement('canvas');
        c.width = 600;
        c.height = 800;
        c.getContext('2d').drawImage(imgEl, sx, sy, sw, sh, 0, 0, 600, 800);
        var q = 0.9;
        var d = c.toDataURL('image/jpeg', q);
        while (d.length > 780000 * 1.37 && q > 0.45) {
          q -= 0.08;
          d = c.toDataURL('image/jpeg', q);
        }
        if (typeof window.cover !== 'undefined') window.cover = d;
        try {
          cover = d;
        } catch (err) {}
        var prev = document.getElementById('cprev');
        if (prev) {
          prev.classList.remove('hidden');
          prev.innerHTML = '<img src="' + d + '" class="w-full h-full object-cover">';
        }
        document.getElementById('crop-modal').classList.remove('open');
      },
      true
    );
  }

  function boot() {
    // Override global openCrop used by studio
    window.openCrop = openCropFixed;
    // Also intercept file input
    var input = document.getElementById('f-cover');
    if (input && !input._cropFix) {
      input._cropFix = true;
      input.addEventListener(
        'change',
        function (e) {
          var f = e.target.files && e.target.files[0];
          if (!f) return;
          var r = new FileReader();
          r.onload = function () {
            openCropFixed(r.result);
          };
          r.readAsDataURL(f);
        },
        true
      );
    }
    bind();
    installUi();
    hookOk();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 300);
  setTimeout(boot, 1000);
})();
