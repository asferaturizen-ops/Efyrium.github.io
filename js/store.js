/**
 * Efyrium Store — GOD-KOD accounts + books + covers + style presets
 * Admin: Evil Fog Yggdrasil / HolyFoolEfyBlackDragon5361789747489
 */
(function (global) {
  const KEYS = {
    accounts: 'efy_accounts_v2',
    session: 'efy_session_v2',
    books: 'efy_books_v2',
    likes: 'efy_likes_v2',
    favorites: 'efy_favorites_v2',
    reading: 'efy_reading_v2',
    styles: 'efy_styles_v2',
  };

  const ADMIN_NICK = 'Evil Fog Yggdrasil';
  const ADMIN_GOD = 'HolyFoolEfyBlackDragon5361789747489';

  function uid(prefix) {
    return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn('Efyrium save failed', e);
      return false;
    }
  }

  function hashCode(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return 'h' + Math.abs(h).toString(36) + s.length;
  }

  function ensureAdmin() {
    var accounts = load(KEYS.accounts, {});
    var key = hashCode(ADMIN_GOD);
    if (!accounts[key]) {
      accounts[key] = {
        id: 'admin_efy',
        nick: ADMIN_NICK,
        godKey: key,
        isAdmin: true,
        createdAt: '2026-11-01T00:00:00.000Z',
      };
      save(KEYS.accounts, accounts);
    } else {
      accounts[key].nick = ADMIN_NICK;
      accounts[key].isAdmin = true;
      save(KEYS.accounts, accounts);
    }
    return accounts[key];
  }
  ensureAdmin();

  function getSession() { return load(KEYS.session, null); }
  function setSession(acc) {
    if (!acc) { localStorage.removeItem(KEYS.session); return null; }
    var s = { id: acc.id, nick: acc.nick, isAdmin: !!acc.isAdmin, godKey: acc.godKey };
    save(KEYS.session, s);
    return s;
  }
  function getProfile() {
    var s = getSession();
    if (s) return { id: s.id, displayName: s.nick, isAdmin: !!s.isAdmin, loggedIn: true };
    return { id: 'guest', displayName: 'Гость', isAdmin: false, loggedIn: false };
  }
  function register(nick, godkod) {
    nick = (nick || '').trim().slice(0, 40);
    godkod = (godkod || '').trim();
    if (nick.length < 2) return { ok: false, error: 'Ник слишком короткий' };
    if (godkod.length < 8) return { ok: false, error: 'GOD-KOD минимум 8 символов' };
    var accounts = load(KEYS.accounts, {});
    var key = hashCode(godkod);
    for (var k in accounts) {
      if (accounts[k].nick.toLowerCase() === nick.toLowerCase() && accounts[k].godKey !== key)
        return { ok: false, error: 'Ник уже занят' };
    }
    if (accounts[key]) return { ok: false, error: 'Этот GOD-KOD уже зарегистрирован. Нажми «Войти».' };
    var acc = { id: uid('acc'), nick: nick, godKey: key, isAdmin: godkod === ADMIN_GOD, createdAt: new Date().toISOString() };
    if (acc.isAdmin) acc.id = 'admin_efy';
    accounts[key] = acc;
    save(KEYS.accounts, accounts);
    setSession(acc);
    return { ok: true, account: acc };
  }
  function login(nick, godkod) {
    nick = (nick || '').trim();
    godkod = (godkod || '').trim();
    var accounts = load(KEYS.accounts, {});
    var key = hashCode(godkod);
    var acc = accounts[key];
    if (!acc) return { ok: false, error: 'Аккаунт не найден. Создай новый.' };
    if (acc.nick.toLowerCase() !== nick.toLowerCase()) return { ok: false, error: 'Ник не совпадает с GOD-KOD' };
    if (godkod === ADMIN_GOD) {
      acc.isAdmin = true; acc.nick = ADMIN_NICK; accounts[key] = acc; save(KEYS.accounts, accounts);
    }
    setSession(acc);
    return { ok: true, account: acc };
  }
  function logout() { setSession(null); }
  function isLoggedIn() { return !!getSession(); }
  function isAdmin() { var s = getSession(); return !!(s && s.isAdmin); }

  const OFFICIAL_BOOK = {
    id: 'rses',
    title: 'Сияющий Дух Эфи Верховный',
    titleEn: 'Radiant Spirit Efy Supreme',
    authorId: 'admin_efy',
    authorName: ADMIN_NICK,
    cover: null,
    coverStyle: 'warrior',
    borderColor: '#38bdf8',
    borderWidth: 2,
    synopsis: 'Мир десяти лун разных цветов и сотен тысяч солнц. Эфир заполняет всё пространство. Каждая глава несёт свою атмосферу — свет, частицы и ощущение меняются вместе с историей.',
    tags: ['Фэнтези', 'Космос', 'Атмосфера'],
    status: 'public',
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
    chapters: [
      { id: 'ch1', num: 1, title: 'Пробуждение Эфира', html: null, published: true },
      { id: 'ch2', num: 2, title: 'Первый Рассвет', html: null, published: true },
    ],
    isOfficial: true,
  };

  function getAllBooks() {
    var userBooks = load(KEYS.books, []);
    var map = new Map();
    map.set(OFFICIAL_BOOK.id, Object.assign({}, OFFICIAL_BOOK));
    var offOverride = userBooks.find(function (b) { return b.id === 'rses'; });
    if (offOverride) {
      var merged = Object.assign({}, OFFICIAL_BOOK, offOverride, { isOfficial: true });
      var baseCh = OFFICIAL_BOOK.chapters || [];
      var ovCh = offOverride.chapters || [];
      if (ovCh.length) {
        merged.chapters = ovCh.map(function (ch, i) {
          if (ch && ch.html && String(ch.html).replace(/<[^>]+>/g, '').trim()) return ch;
          var base = baseCh.find(function (b) { return b && (b.id === ch.id || b.num === ch.num); }) || baseCh[i];
          if (base && base.html) return Object.assign({}, ch, { html: base.html, title: ch.title || base.title });
          return ch;
        });
      } else {
        merged.chapters = baseCh.slice();
      }
      map.set('rses', merged);
    }
    userBooks.forEach(function (b) { if (b.id !== 'rses') map.set(b.id, b); });
    return Array.from(map.values()).sort(function (a, b) {
      return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
    });
  }
  function getPublicBooks() {
    return getAllBooks().filter(function (b) {
      return b.status === 'public' || b.status === 'anonymous' || b.isOfficial;
    });
  }
  function getBook(id) { return getAllBooks().find(function (b) { return b.id === id; }) || null; }
  function canEditBook(book) {
    if (!book) return false;
    var p = getProfile();
    if (!p.loggedIn) return false;
    if (p.isAdmin) return true;
    return book.authorId === p.id && !book.isOfficial;
  }
  function getMyBooks() {
    var p = getProfile();
    if (!p.loggedIn) return [];
    if (p.isAdmin) return getAllBooks().filter(function (b) { return b.authorId === p.id || b.isOfficial; });
    return getAllBooks().filter(function (b) { return b.authorId === p.id; });
  }
  function createBook(opts) {
    var p = getProfile();
    if (!p.loggedIn) return null;
    opts = opts || {};
    var book = {
      id: uid('book'), title: (opts.title || 'Без названия').trim().slice(0, 120), titleEn: '',
      authorId: p.id, authorName: p.displayName, cover: opts.cover || null, coverStyle: 'default',
      borderColor: opts.borderColor || '#38bdf8', borderWidth: opts.borderWidth != null ? opts.borderWidth : 1,
      synopsis: (opts.synopsis || '').trim().slice(0, 800),
      tags: Array.isArray(opts.tags) ? opts.tags.slice(0, 8) : [],
      status: opts.status === 'public' || opts.status === 'anonymous' ? opts.status : 'draft',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), chapters: [], isOfficial: false,
    };
    var list = load(KEYS.books, []); list.push(book); save(KEYS.books, list); return book;
  }
  function updateBook(id, patch) {
    var book = getBook(id);
    if (!canEditBook(book)) return null;
    var list = load(KEYS.books, []);
    var idx = list.findIndex(function (b) { return b.id === id; });
    var allowed = ['title', 'synopsis', 'tags', 'status', 'coverStyle', 'titleEn', 'cover', 'borderColor', 'borderWidth', 'authorName', 'chapters'];
    if (idx < 0) {
      if (id === 'rses' && isAdmin()) {
        var clone = Object.assign({}, OFFICIAL_BOOK, patch || {});
        clone.updatedAt = new Date().toISOString();
        allowed.forEach(function (k) { if (patch && patch[k] !== undefined) clone[k] = patch[k]; });
        list.push(clone); save(KEYS.books, list); return clone;
      }
      return null;
    }
    allowed.forEach(function (k) { if (patch[k] !== undefined) list[idx][k] = patch[k]; });
    list[idx].updatedAt = new Date().toISOString();
    save(KEYS.books, list); return list[idx];
  }
  function deleteBook(id) {
    var book = getBook(id);
    if (!canEditBook(book) || book.isOfficial) return;
    save(KEYS.books, load(KEYS.books, []).filter(function (b) { return b.id !== id; }));
  }
  function addChapter(bookId, data) {
    var book = getBook(bookId);
    if (!canEditBook(book)) return null;
    var list = load(KEYS.books, []);
    var idx = list.findIndex(function (b) { return b.id === bookId; });
    if (idx < 0 && bookId === 'rses' && isAdmin()) {
      updateBook('rses', {}); list = load(KEYS.books, []);
      idx = list.findIndex(function (b) { return b.id === bookId; });
    }
    if (idx < 0) return null;
    var ch = {
      id: uid('ch'),
      num: list[idx].chapters.length + 1,
      title: (data.title || 'Новая глава').trim().slice(0, 100),
      html: data.html || '<p></p>',
      published: data.published !== false,
    };
    list[idx].chapters.push(ch);
    list[idx].updatedAt = new Date().toISOString();
    save(KEYS.books, list); return ch;
  }
  function updateChapter(bookId, chapterId, data) {
    var book = getBook(bookId);
    if (!canEditBook(book)) return null;
    var list = load(KEYS.books, []);
    var b = list.find(function (x) { return x.id === bookId; });
    if (!b) return null;
    var ch = b.chapters.find(function (c) { return c.id === chapterId; });
    if (!ch) return null;
    if (data.title !== undefined) ch.title = data.title.trim().slice(0, 100);
    if (data.html !== undefined) ch.html = data.html;
    if (data.published !== undefined) ch.published = !!data.published;
    b.updatedAt = new Date().toISOString();
    save(KEYS.books, list); return ch;
  }
  function deleteChapter(bookId, chapterId) {
    var book = getBook(bookId);
    if (!canEditBook(book)) return;
    var list = load(KEYS.books, []);
    var b = list.find(function (x) { return x.id === bookId; });
    if (!b) return;
    b.chapters = b.chapters.filter(function (c) { return c.id !== chapterId; });
    b.chapters.forEach(function (c, i) { c.num = i + 1; });
    b.updatedAt = new Date().toISOString();
    save(KEYS.books, list);
  }
  function toggleLike(bookId) {
    var likes = load(KEYS.likes, {}); likes[bookId] = !likes[bookId]; save(KEYS.likes, likes); return !!likes[bookId];
  }
  function isLiked(bookId) { return !!load(KEYS.likes, {})[bookId]; }
  function getLikeCount(bookId) { return isLiked(bookId) ? 1 : 0; }
  function getFavorites() { return load(KEYS.favorites, []); }
  function toggleFavorite(bookId) {
    var favs = getFavorites();
    if (favs.indexOf(bookId) >= 0) favs = favs.filter(function (id) { return id !== bookId; });
    else favs.push(bookId);
    save(KEYS.favorites, favs); return favs.indexOf(bookId) >= 0;
  }
  function isFavorite(bookId) { return getFavorites().indexOf(bookId) >= 0; }
  function setReadingProgress(bookId, chapterId, percent) {
    var r = load(KEYS.reading, {});
    if (!r[bookId]) r[bookId] = { chapters: {}, lastAt: null, totalOpens: 0 };
    r[bookId].chapters[chapterId] = Math.min(100, Math.max(0, percent || 0));
    r[bookId].lastAt = new Date().toISOString();
    r[bookId].totalOpens = (r[bookId].totalOpens || 0) + 1;
    save(KEYS.reading, r);
  }
  function getReadingStats(bookId) { return load(KEYS.reading, {})[bookId] || null; }
  function publishedChapterCount(book) {
    if (!book) return 0;
    var chs = book.chapters;
    if (!chs) return 0;
    if (!Array.isArray(chs)) chs = Object.keys(chs).map(function (k) { return chs[k]; });
    return chs.filter(function (c) {
      if (!c) return false;
      if (c.hidden === true) return false;
      if (c.published === false || c.published === 'false' || c.published === 0) return false;
      return true;
    }).length;
  }
  function getStylePresets() {
    var p = getProfile(); if (!p.loggedIn) return [];
    return load(KEYS.styles, {})[p.id] || [];
  }
  function saveStylePreset(name, settings) {
    var p = getProfile(); if (!p.loggedIn) return { ok: false, error: 'Войди в аккаунт' };
    var all = load(KEYS.styles, {}); var list = all[p.id] || [];
    if (list.length >= 10) return { ok: false, error: 'Максимум 10 стилей' };
    list.push({ id: uid('style'), name: (name || 'Стиль').trim().slice(0, 30), settings: settings || {}, createdAt: new Date().toISOString() });
    all[p.id] = list; save(KEYS.styles, all); return { ok: true, list: list };
  }
  function deleteStylePreset(id) {
    var p = getProfile(); if (!p.loggedIn) return;
    var all = load(KEYS.styles, {});
    all[p.id] = (all[p.id] || []).filter(function (s) { return s.id !== id; });
    save(KEYS.styles, all);
  }
  function searchBooks(query, filters) {
    query = (query || '').toLowerCase().trim(); filters = filters || {};
    var books = getPublicBooks();
    if (filters.favoritesOnly) books = books.filter(function (b) { return isFavorite(b.id); });
    if (filters.likedOnly) books = books.filter(function (b) { return isLiked(b.id); });
    if (filters.tag) books = books.filter(function (b) {
      return (b.tags || []).some(function (t) { return t.toLowerCase() === filters.tag.toLowerCase(); });
    });
    if (filters.author) books = books.filter(function (b) {
      return (b.authorName || '').toLowerCase().indexOf(filters.author.toLowerCase()) >= 0;
    });
    if (query) books = books.filter(function (b) {
      var hay = [b.title, b.synopsis, b.authorName].concat(b.tags || []).join(' ').toLowerCase();
      return hay.indexOf(query) >= 0;
    });
    return books;
  }

  global.EfyStore = {
    uid: uid, ADMIN_NICK: ADMIN_NICK, getProfile: getProfile, getSession: getSession,
    isLoggedIn: isLoggedIn, isAdmin: isAdmin, register: register, login: login, logout: logout,
    getAllBooks: getAllBooks, getPublicBooks: getPublicBooks, getBook: getBook, getMyBooks: getMyBooks,
    canEditBook: canEditBook, createBook: createBook, updateBook: updateBook, deleteBook: deleteBook,
    addChapter: addChapter, updateChapter: updateChapter, deleteChapter: deleteChapter,
    publishedChapterCount: publishedChapterCount,
    toggleLike: toggleLike, isLiked: isLiked, getLikeCount: getLikeCount,
    toggleFavorite: toggleFavorite, isFavorite: isFavorite, getFavorites: getFavorites,
    setReadingProgress: setReadingProgress, getReadingStats: getReadingStats,
    getStylePresets: getStylePresets, saveStylePreset: saveStylePreset, deleteStylePreset: deleteStylePreset,
    searchBooks: searchBooks, OFFICIAL_BOOK: OFFICIAL_BOOK,
  };
})(window);

/* auto-load brand + studio helpers */
(function () {
  function load(src) {
    if (document.querySelector('script[src="' + src + '"]')) return;
    var s = document.createElement('script');
    s.src = src;
    s.defer = true;
    document.head.appendChild(s);
  }
  function go() {
    load('js/brand.js');
    load('js/public-data.js?v=1');
    load('js/official-chapters.js?v=1');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
