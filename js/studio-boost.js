/** Mobile-friendly selection + live slider apply */
(function () {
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

  function boot() {
    var body = document.getElementById('chb');
    if (!body || body._boost) return;
    body._boost = true;
    var lastTap = 0;
    body.addEventListener(
      'click',
      function (e) {
        var now = Date.now();
        if (now - lastTap < 350) {
          selectWordAtPoint(e.clientX, e.clientY);
        }
        lastTap = now;
      },
      true
    );

    // Live weight / outline while sliding (applies to current selection)
    var wt = document.getElementById('wt');
    if (wt) {
      wt.min = 100;
      wt.max = 900;
      wt.step = 10;
      wt.addEventListener('input', function () {
        var lab = document.getElementById('wt-lab');
        if (lab) lab.textContent = wt.value;
        var sel = getSelection();
        if (!sel.rangeCount || sel.isCollapsed) return;
        try {
          document.execCommand('styleWithCSS', false, true);
          // wrap approach
          var span = document.createElement('span');
          span.style.fontWeight = wt.value;
          var range = sel.getRangeAt(0);
          range.surroundContents(span);
        } catch (err) {}
      });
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
})();
