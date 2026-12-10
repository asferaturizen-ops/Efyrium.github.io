/**
 * Shared public data (covers, site logo) for ALL visitors.
 * Source: /data/public.json on GitHub Pages + local cache.
 * Admin publishes via EfyPublic.publishFromLocal() → downloads JSON to commit / upload.
 */
(function (global) {
  var URL_PUBLIC = 'data/public.json';
  var KEY_CACHE = 'efy_public_cache_v1';
  var cache = null;

  function loadCache() {
    try {
      return JSON.parse(localStorage.getItem(KEY_CACHE) || 'null');
    } catch (e) {
      return null;
    }
  }
  function saveCache(data) {
    try {
      localStorage.setItem(KEY_CACHE, JSON.stringify(data));
    } catch (e) {}
  }

  function applyBrand(brand) {
    if (!brand) return;
    try {
      var cur = JSON.parse(localStorage.getItem('efy_site_brand') || '{}') || {};
      // Public logo is the source of truth for everyone (including guests)
      if (brand.logo) cur.logo = brand.logo;
      if (brand.accent) cur.accent = brand.accent;
      localStorage.setItem('efy_site_brand', JSON.stringify(cur));
      // paint marks
      document.querySelectorAll('[data-site-logo], #site-logo-mark').forEach(function (el) {
        if (cur.logo) {
          el.innerHTML = '';
          el.style.backgroundImage = 'url(' + cur.logo + ')';
          el.style.backgroundSize = 'cover';
          el.style.backgroundPosition = 'center';
          el.style.backgroundColor = 'transparent';
        }
      });
      if (cur.accent) document.documentElement.style.setProperty('--efy-accent', cur.accent);
    } catch (e) {}
  }

  function mergeBooks(remoteBooks) {
    if (!remoteBooks || !remoteBooks.length || typeof EfyStore === 'undefined') return;
    try {
      var list = JSON.parse(localStorage.getItem('efy_books_v2') || '[]') || [];
      var map = {};
      list.forEach(function (b) {
        map[b.id] = b;
      });
      remoteBooks.forEach(function (rb) {
        if (!rb || !rb.id) return;
        // Merge: keep newer updatedAt; always prefer remote cover if local has none
        var local = map[rb.id];
        if (!local) {
          map[rb.id] = rb;
        } else {
          var ln = new Date(local.updatedAt || 0).getTime();
          var rn = new Date(rb.updatedAt || 0).getTime();
          if (rn >= ln) {
            map[rb.id] = Object.assign({}, local, rb, {
              cover: rb.cover || local.cover,
              chapters: rb.chapters && rb.chapters.length ? rb.chapters : local.chapters,
            });
          } else if (!local.cover && rb.cover) {
            local.cover = rb.cover;
          }
        }
      });
      var out = Object.keys(map).map(function (k) {
        return map[k];
      });
      localStorage.setItem('efy_books_v2', JSON.stringify(out));
    } catch (e) {
      console.warn('public books merge failed', e);
    }
  }

  function applyPublic(data) {
    if (!data) return;
    cache = data;
    saveCache(data);
    if (data.brand) applyBrand(data.brand);
    if (data.books) mergeBooks(data.books);
  }

  function fetchPublic() {
    return fetch(URL_PUBLIC + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('public ' + r.status);
        return r.json();
      })
      .then(function (data) {
        applyPublic(data);
        return data;
      })
      .catch(function () {
        var c = loadCache();
        if (c) applyPublic(c);
        return c;
      });
  }

  /** Build snapshot of all PUBLIC books + site brand for publishing */
  function buildSnapshot() {
    var brand = {};
    try {
      brand = JSON.parse(localStorage.getItem('efy_site_brand') || '{}') || {};
    } catch (e) {}
    var books = [];
    try {
      if (typeof EfyStore !== 'undefined') {
        books = EfyStore.getPublicBooks().map(function (b) {
          // strip huge private draft fields if needed — keep cover + chapters for readers
          return {
            id: b.id,
            title: b.title,
            titleEn: b.titleEn,
            authorId: b.authorId,
            authorName: b.authorName,
            cover: b.cover || null,
            coverStyle: b.coverStyle,
            borderColor: b.borderColor,
            borderWidth: b.borderWidth,
            synopsis: b.synopsis,
            tags: b.tags || [],
            status: b.status,
            isOfficial: !!b.isOfficial,
            updatedAt: b.updatedAt,
            createdAt: b.createdAt,
            chapters: (b.chapters || []).map(function (ch) {
              return {
                id: ch.id,
                num: ch.num,
                title: ch.title,
                html: ch.html,
                published: ch.published !== false,
              };
            }),
          };
        });
      }
    } catch (e) {}
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      brand: { logo: brand.logo || null, accent: brand.accent || '#38bdf8' },
      books: books,
    };
  }

  function downloadSnapshot() {
    var data = buildSnapshot();
    saveCache(data);
    var blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'public.json';
    a.click();
    URL.revokeObjectURL(a.href);
    return data;
  }

  // boot early
  var cached = loadCache();
  if (cached) applyPublic(cached);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      fetchPublic().then(function () {
        // re-render hooks
        try {
          if (typeof renderBooks === 'function') renderBooks();
        } catch (e) {}
      });
    });
  } else {
    fetchPublic();
  }

  global.EfyPublic = {
    fetch: fetchPublic,
    apply: applyPublic,
    buildSnapshot: buildSnapshot,
    downloadSnapshot: downloadSnapshot,
    publishFromLocal: downloadSnapshot,
    getCache: function () {
      return cache || loadCache();
    },
  };
})(window);
