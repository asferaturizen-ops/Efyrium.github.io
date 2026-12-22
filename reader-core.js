/**
 * Line-based center proximity (not paragraphs).
 * Loads classic reader-app, then replaces depth effect to target visual lines.
 */
(function () {
  var LINES = [];
  var raf = 0;

  function loadClassic(next) {
    var s = document.createElement('script');
    s.src =
      'https://cdn.jsdelivr.net/gh/asferaturizen-ops/Efyrium.github.io@35d555b7f44b32f1fe03ccdd4cbcd950b5cd3b79/reader-app.js';
    s.onload = next;
    s.onerror = function () {
      console.error('classic reader-app failed');
      next();
    };
    document.head.appendChild(s);
  }

  function clearLineStyles() {
    for (var i = 0; i < LINES.length; i++) {
      LINES[i].style.transform = '';
      LINES[i].style.opacity = '';
    }
  }

  function unwrap(content) {
    content.querySelectorAll('span.r-line').forEach(function (sp) {
      var p = sp.parentNode;
      if (!p) return;
      while (sp.firstChild) p.insertBefore(sp.firstChild, sp);
      p.removeChild(sp);
    });
    content.querySelectorAll('span.r-w').forEach(function (sp) {
      var p = sp.parentNode;
      if (!p) return;
      while (sp.firstChild) p.insertBefore(sp.firstChild, sp);
      p.removeChild(sp);
    });
  }

  function normalizeBlocks(content) {
    if (!content.querySelector('p')) {
      var html = (content.innerHTML || '').trim();
      if (html) {
        content.innerHTML =
          '<p>' +
          html.replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '</p><p>') +
          '</p>';
      }
    }
  }

  function wrapWords(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      if (!node.nodeValue || !/\S/.test(node.nodeValue)) return;
      if (
        node.parentElement &&
        (node.parentElement.classList.contains('r-w') ||
          node.parentElement.classList.contains('r-line'))
      )
        return;
      var parts = node.nodeValue.split(/(\s+)/);
      var frag = document.createDocumentFragment();
      parts.forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
          return;
        }
        var s = document.createElement('span');
        s.className = 'r-w';
        s.textContent = part;
        frag.appendChild(s);
      });
      node.parentNode.replaceChild(frag, node);
    });
  }

  function groupLines(p) {
    var words = Array.prototype.slice
      .call(p.querySelectorAll('.r-w'))
      .filter(function (w) {
        return !w.closest('.r-line');
      });
    if (!words.length) return;
    var lines = [];
    var cur = [];
    var curTop = null;
    words.forEach(function (w) {
      var top = w.offsetTop;
      if (curTop === null || Math.abs(top - curTop) < 3) {
        cur.push(w);
        if (curTop === null) curTop = top;
      } else {
        lines.push(cur);
        cur = [w];
        curTop = top;
      }
    });
    if (cur.length) lines.push(cur);
    lines.forEach(function (lineWords) {
      if (!lineWords.length) return;
      var span = document.createElement('span');
      span.className = 'r-line';
      lineWords[0].parentNode.insertBefore(span, lineWords[0]);
      lineWords.forEach(function (w) {
        span.appendChild(w);
      });
    });
  }

  function collectLines() {
    var content = document.getElementById('content');
    if (!content) {
      LINES = [];
      return;
    }
    unwrap(content);
    normalizeBlocks(content);
    var ps = content.querySelectorAll('p');
    ps.forEach(function (p) {
      if (!(p.textContent || '').trim()) return;
      // disable paragraph transforms from classic reader
      p.style.transform = 'none';
      p.style.opacity = '';
      p.style.marginTop = '';
      p.style.marginBottom = '';
      wrapWords(p);
      groupLines(p);
    });
    LINES = Array.prototype.slice.call(content.querySelectorAll('.r-line'));
    if (!LINES.length) {
      LINES = Array.prototype.slice.call(content.querySelectorAll('p'));
    }
  }

  function updateLines() {
    raf = 0;
    var proxOnEl = document.getElementById('prox-on');
    var proxStrEl = document.getElementById('text-prox');
    var proxOn = proxOnEl ? proxOnEl.checked : true;
    var proxStrength = proxStrEl ? +proxStrEl.value / 100 : 0.35;
    var n = LINES.length;
    if (!n) return;
    if (!proxOn || proxStrength < 0.01) {
      clearLineStyles();
      return;
    }
    var cy = window.innerHeight * 0.5;
    var maxDist = window.innerHeight * 0.42;
    var s = proxStrength;
    var sMax = 1 + 0.14 * s;
    var sMin = 1 - 0.05 * s;
    var oMax = 1;
    var oMin = 1 - 0.32 * s;
    for (var i = 0; i < n; i++) {
      var el = LINES[i];
      var r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > window.innerHeight + 80) {
        el.style.transform = 'scale(' + sMin.toFixed(4) + ')';
        el.style.opacity = oMin.toFixed(3);
        continue;
      }
      var mid = r.top + r.height * 0.5;
      var t = 1 - Math.abs(mid - cy) / maxDist;
      if (t < 0) t = 0;
      t = t * t * (3 - 2 * t);
      var sc = sMin + (sMax - sMin) * t;
      var op = oMin + (oMax - oMin) * t;
      el.style.transform = 'scale(' + sc.toFixed(4) + ')';
      el.style.opacity = op.toFixed(3);
    }
  }

  function requestLines() {
    if (!raf) raf = requestAnimationFrame(updateLines);
  }

  function disableClassicDepth() {
    // Neutralize classic paragraph depth if globals exist
    try {
      if (typeof clearDepth === 'function') clearDepth();
    } catch (e) {}
    try {
      if (typeof updateDepth === 'function') {
        updateDepth = function () {
          /* disabled: line-based */
        };
      }
      if (typeof collectParas === 'function') {
        collectParas = function () {
          /* disabled */
        };
      }
      if (typeof requestDepth === 'function') {
        requestDepth = requestLines;
      }
    } catch (e) {}
  }

  function wrapLoad() {
    if (typeof load !== 'function') return;
    var orig = load;
    load = function (n) {
      orig(n);
      setTimeout(function () {
        collectLines();
        requestLines();
      }, 40);
    };
  }

  function bind() {
    disableClassicDepth();
    wrapLoad();
    var main = document.getElementById('main');
    if (main) main.addEventListener('scroll', requestLines, { passive: true });
    ['fs', 'lh', 'width'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', function () {
        setTimeout(function () {
          collectLines();
          requestLines();
        }, 40);
      });
    });
    var proxOn = document.getElementById('prox-on');
    var proxStr = document.getElementById('text-prox');
    if (proxOn) proxOn.addEventListener('change', requestLines);
    if (proxStr) proxStr.addEventListener('input', requestLines);
    collectLines();
    requestLines();
  }

  loadClassic(function () {
    // wait a tick so classic init (load chapter) finishes
    setTimeout(bind, 80);
    setTimeout(function () {
      collectLines();
      requestLines();
    }, 300);
  });
})();
