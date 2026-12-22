/**
 * Reader proximity fix (safe):
 * - Does NOT split/wrap words (that glued text and broke settings)
 * - Removes paragraph margin jumping
 * - Smooth scale toward viewport center
 * - Ensures chapters without <p> still get proximity
 * - Leaves classic reader-app settings bindings intact
 */
(function () {
  var raf = 0;
  var lines = []; // either .r-line or p
  var patched = false;

  function $(id) {
    return document.getElementById(id);
  }

  function proxState() {
    var on = $('prox-on');
    var str = $('text-prox');
    return {
      on: on ? on.checked : true,
      strength: str ? +str.value / 100 : 0.35,
    };
  }

  function clearStyles(list) {
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      el.style.transform = '';
      el.style.opacity = '';
      el.style.marginTop = '';
      el.style.marginBottom = '';
    }
  }

  function normalizeBlocks() {
    var content = $('content');
    if (!content) return;
    // remove any leftover broken wraps from old versions
    content.querySelectorAll('span.r-w, span.r-line').forEach(function (sp) {
      var parent = sp.parentNode;
      if (!parent) return;
      while (sp.firstChild) parent.insertBefore(sp.firstChild, sp);
      parent.removeChild(sp);
    });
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

  /**
   * Build line targets WITHOUT moving effect spans.
   * Uses Range line boxes: wrap each visual line in a marker span
   * only when the paragraph contains plain structure; otherwise use <p>.
   */
  function collectTargets() {
    normalizeBlocks();
    var content = $('content');
    if (!content) {
      lines = [];
      return;
    }

    // Prefer existing safe line markers if any
    var existing = content.querySelectorAll('.r-line');
    if (existing.length) {
      lines = Array.prototype.slice.call(existing);
      return;
    }

    // Safe line wrap: only for paragraphs whose children are text / BR only
    // (no colored effect spans to pull apart)
    content.querySelectorAll('p').forEach(function (p) {
      if (p.querySelector('span, a, strong, em, b, i, u')) {
        return; // keep whole paragraph as unit — preserves effects & spaces
      }
      wrapPlainParagraphLines(p);
    });

    var wrapped = content.querySelectorAll('.r-line');
    if (wrapped.length) {
      lines = Array.prototype.slice.call(wrapped);
    } else {
      lines = Array.prototype.slice.call(content.querySelectorAll('p'));
    }
  }

  function wrapPlainParagraphLines(p) {
    var text = p.textContent || '';
    if (!text.trim()) return;
    // Measure by temporarily placing words as spans WITH spaces preserved
    var words = text.split(/(\s+)/);
    p.innerHTML = '';
    var frag = document.createDocumentFragment();
    var wordSpans = [];
    words.forEach(function (part) {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        frag.appendChild(document.createTextNode(part));
        return;
      }
      var s = document.createElement('span');
      s.className = 'r-w';
      s.textContent = part;
      frag.appendChild(s);
      wordSpans.push(s);
    });
    p.appendChild(frag);
    if (!wordSpans.length) return;

    var groups = [];
    var cur = [];
    var curTop = null;
    wordSpans.forEach(function (w) {
      var top = w.offsetTop;
      if (curTop === null || Math.abs(top - curTop) < 3) {
        cur.push(w);
        if (curTop === null) curTop = top;
      } else {
        groups.push(cur);
        cur = [w];
        curTop = top;
      }
    });
    if (cur.length) groups.push(cur);

    groups.forEach(function (group) {
      var line = document.createElement('span');
      line.className = 'r-line';
      group[0].parentNode.insertBefore(line, group[0]);
      group.forEach(function (w, idx) {
        // include following whitespace text node if present
        var next = w.nextSibling;
        line.appendChild(w);
        if (next && next.nodeType === 3 && /^\s+$/.test(next.nodeValue || '')) {
          line.appendChild(next);
        } else if (idx < group.length - 1) {
          line.appendChild(document.createTextNode(' '));
        }
      });
    });
  }

  function update() {
    raf = 0;
    var st = proxState();
    if (!lines.length) return;
    if (!st.on || st.strength < 0.01) {
      clearStyles(lines);
      return;
    }
    var cy = window.innerHeight * 0.5;
    var maxDist = window.innerHeight * 0.45;
    var s = st.strength;
    // gentler than before — smooth approach to center
    var sMax = 1 + 0.1 * s;
    var sMin = 1 - 0.035 * s;
    var oMax = 1;
    var oMin = 1 - 0.25 * s;

    for (var i = 0; i < lines.length; i++) {
      var el = lines[i];
      var r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > window.innerHeight + 100) {
        el.style.transform = 'scale(' + sMin.toFixed(4) + ')';
        el.style.opacity = oMin.toFixed(3);
        continue;
      }
      var mid = r.top + r.height * 0.5;
      var t = 1 - Math.abs(mid - cy) / maxDist;
      if (t < 0) t = 0;
      t = t * t * (3 - 2 * t); // smoothstep
      var sc = sMin + (sMax - sMin) * t;
      var op = oMin + (oMax - oMin) * t;
      el.style.transform = 'scale(' + sc.toFixed(4) + ')';
      el.style.opacity = op.toFixed(3);
      // NEVER touch margins — that caused jumpiness
    }
  }

  function request() {
    if (!raf) raf = requestAnimationFrame(update);
  }

  function disableClassicMarginDepth() {
    try {
      if (typeof clearDepth === 'function') {
        clearDepth = function () {
          clearStyles(document.querySelectorAll('#content p, #content .r-line'));
        };
      }
      if (typeof updateDepth === 'function') {
        updateDepth = function () {
          /* replaced by safe line/paragraph proximity */
        };
      }
      if (typeof requestDepth === 'function') {
        requestDepth = request;
      }
      if (typeof collectParas === 'function') {
        collectParas = function () {
          collectTargets();
        };
      }
    } catch (e) {}
  }

  function wrapLoad() {
    if (typeof load !== 'function') return;
    var orig = load;
    load = function (n) {
      orig(n);
      setTimeout(function () {
        collectTargets();
        request();
      }, 40);
    };
  }

  function bindUi() {
    var main = $('main');
    if (main) main.addEventListener('scroll', request, { passive: true });
    ['prox-on', 'text-prox'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('change', request);
      el.addEventListener('input', request);
    });
    ['fs', 'lh', 'width'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', function () {
        setTimeout(function () {
          collectTargets();
          request();
        }, 50);
      });
    });
  }

  function boot() {
    if (patched) return;
    if (typeof load !== 'function') {
      setTimeout(boot, 40);
      return;
    }
    patched = true;
    disableClassicMarginDepth();
    wrapLoad();
    bindUi();
    collectTargets();
    request();
    // after late chapter inject (reader-books)
    setTimeout(function () {
      collectTargets();
      request();
    }, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(boot, 60);
    });
  } else {
    setTimeout(boot, 60);
  }
})();
