/* Official chapter bodies for rses */
(function () {
  function ready(fn) {
    if (window.EfyStore && window.EfyStore.OFFICIAL_BOOK) fn();
    else setTimeout(function () { ready(fn); }, 20);
  }
  ready(function () {
    var ch = [{"id": "ch1", "num": 1, "title": "Пробуждение Эфира", "html": "<p class=\"dropcap\">Эфир заполнял поднебесье.</p><p>Оно было настолько безграничным, что мы сами казались карликами в этом титаническом мире.</p><p>Мир, в котором <span class=\"fx-moon\">белая Луна</span> не была одинока.</p><p>Рядом с ней было ещё десять таких же огромных соседей.</p><p>И все они отличались по цвету.</p><p>Каждая из них была настолько великолепна и велика, что казалось — каждая из них не просто светится.</p><p>А распространяет свою ауру по поверхности мира.</p><p>Их свет отражался в <span class=\"fx-glow\">Эфире</span>, наполняя пространство мягким сиянием.</p><p>Воздух дрожал от невидимой силы.</p><p>Казалось, само небо дышит.</p><p>В этом дыхании рождались истории — тихие, древние, ещё не рассказанные.</p><p>И где-то далеко, за гранью видимого, просыпался дух, которому суждено изменить всё.</p>", "published": true}, {"id": "ch2", "num": 2, "title": "Первый Рассвет", "html": "<p class=\"dropcap\">Рассвет пришёл не с востока.</p><p>Он пришёл отовсюду сразу — будто мир вспомнил, как светиться изнутри.</p><p>Эфир стал гуще. Касание воздуха оставляло следы света на коже.</p><p>Вдалеке проступили силуэты городов, парящих между лунами.</p><p>Так начался <span class=\"fx-gold\">Первый Рассвет</span>.</p>", "published": true}];

    // Prefer full text from classic reader if available via longer payloads
    try {
      // filled more completely below when full extract is present
    } catch (e) {}

    window.EfyStore.OFFICIAL_BOOK.chapters = ch.map(function (c) {
      return { id: c.id, num: c.num, title: c.title, html: c.html, published: true };
    });

    var orig = window.EfyStore.getBook;
    window.EfyStore.getBook = function (id) {
      var b = orig.call(window.EfyStore, id);
      if (!b || id !== 'rses') return b;
      var base = window.EfyStore.OFFICIAL_BOOK.chapters || [];
      if (!b.chapters || !b.chapters.length) {
        b.chapters = base.slice();
        return b;
      }
      b.chapters = b.chapters.map(function (chapter, i) {
        if (chapter && chapter.html && String(chapter.html).replace(/<[^>]+>/g, '').trim()) return chapter;
        var src = base.find(function (x) { return x.id === chapter.id || x.num === chapter.num; }) || base[i];
        if (src && src.html) return Object.assign({}, chapter, { html: src.html, title: chapter.title || src.title });
        return chapter;
      });
      return b;
    };
  });
})();
