/**
 * Efyrium Store — local-first data layer
 * Structure mirrors what Supabase/Postgres would use later.
 * Authors own their books. Draft / public / anonymous supported.
 */
(function (global) {
  const KEYS = {
    profile: 'efy_profile',
    books: 'efy_books',
    likes: 'efy_likes',
    favorites: 'efy_favorites',
    reading: 'efy_reading',
  };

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
    } catch (e) {
      console.warn('Efyrium store save failed', e);
    }
  }

  // ——— Profile (local identity until real auth) ———
  function getProfile() {
    let p = load(KEYS.profile, null);
    if (!p) {
      p = {
        id: uid('author'),
        displayName: 'Автор',
        createdAt: new Date().toISOString(),
        secret: uid('sec'), // simple local ownership token
      };
      save(KEYS.profile, p);
    }
    return p;
  }

  function setDisplayName(name) {
    const p = getProfile();
    p.displayName = (name || 'Автор').trim().slice(0, 40);
    save(KEYS.profile, p);
    return p;
  }

  // ——— Seed official book ———
  const OFFICIAL_BOOK = {
    id: 'rses',
    title: 'Сияющий Дух Эфи Верховный',
    titleEn: 'Radiant Spirit Efy Supreme',
    authorId: 'official',
    authorName: 'Efyrium',
    cover: null, // CSS cover
    coverStyle: 'warrior',
    synopsis:
      'Мир десяти лун разных цветов и сотен тысяч солнц. Эфир заполняет всё пространство. Каждая глава несёт свою атмосферу — свет, частицы и ощущение меняются вместе с историей.',
    tags: ['Фэнтези', 'Космос', 'Атмосфера'],
    status: 'public', // public | draft | anonymous
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
    chapters: [
      {
        id: 'ch1',
        num: 1,
        title: 'Пробуждение Эфира',
        html: null, // uses built-in reader content
      },
      {
        id: 'ch2',
        num: 2,
        title: 'Первый Рассвет',
        html: null,
      },
    ],
    isOfficial: true,
  };

  function getAllBooks() {
    const userBooks = load(KEYS.books, []);
    const map = new Map();
    map.set(OFFICIAL_BOOK.id, OFFICIAL_BOOK);
    userBooks.forEach((b) => map.set(b.id, b));
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
    );
  }

  function getPublicBooks() {
    return getAllBooks().filter((b) => b.status === 'public' || b.isOfficial);
  }

  function getBook(id) {
    return getAllBooks().find((b) => b.id === id) || null;
  }

  function getMyBooks() {
    const profile = getProfile();
    return getAllBooks().filter((b) => b.authorId === profile.id);
  }

  function createBook({ title, synopsis, tags, status }) {
    const profile = getProfile();
    const book = {
      id: uid('book'),
      title: (title || 'Без названия').trim().slice(0, 120),
      titleEn: '',
      authorId: profile.id,
      authorName: profile.displayName,
      cover: null,
      coverStyle: 'default',
      synopsis: (synopsis || '').trim().slice(0, 800),
      tags: Array.isArray(tags) ? tags.slice(0, 8) : [],
      status: status === 'public' || status === 'anonymous' ? status : 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      chapters: [],
      isOfficial: false,
    };
    const list = load(KEYS.books, []);
    list.push(book);
    save(KEYS.books, list);
    return book;
  }

  function updateBook(id, patch) {
    const profile = getProfile();
    const list = load(KEYS.books, []);
    const idx = list.findIndex((b) => b.id === id && b.authorId === profile.id);
    if (idx < 0) return null;
    const allowed = ['title', 'synopsis', 'tags', 'status', 'coverStyle', 'titleEn'];
    allowed.forEach((k) => {
      if (patch[k] !== undefined) list[idx][k] = patch[k];
    });
    list[idx].updatedAt = new Date().toISOString();
    save(KEYS.books, list);
    return list[idx];
  }

  function deleteBook(id) {
    const profile = getProfile();
    let list = load(KEYS.books, []);
    list = list.filter((b) => !(b.id === id && b.authorId === profile.id));
    save(KEYS.books, list);
  }

  function addChapter(bookId, { title, html }) {
    const profile = getProfile();
    const list = load(KEYS.books, []);
    const book = list.find((b) => b.id === bookId && b.authorId === profile.id);
    if (!book) return null;
    const ch = {
      id: uid('ch'),
      num: book.chapters.length + 1,
      title: (title || 'Новая глава').trim().slice(0, 100),
      html: html || '<p></p>',
    };
    book.chapters.push(ch);
    book.updatedAt = new Date().toISOString();
    save(KEYS.books, list);
    return ch;
  }

  function updateChapter(bookId, chapterId, { title, html }) {
    const profile = getProfile();
    const list = load(KEYS.books, []);
    const book = list.find((b) => b.id === bookId && b.authorId === profile.id);
    if (!book) return null;
    const ch = book.chapters.find((c) => c.id === chapterId);
    if (!ch) return null;
    if (title !== undefined) ch.title = title.trim().slice(0, 100);
    if (html !== undefined) ch.html = html;
    book.updatedAt = new Date().toISOString();
    save(KEYS.books, list);
    return ch;
  }

  function deleteChapter(bookId, chapterId) {
    const profile = getProfile();
    const list = load(KEYS.books, []);
    const book = list.find((b) => b.id === bookId && b.authorId === profile.id);
    if (!book) return;
    book.chapters = book.chapters.filter((c) => c.id !== chapterId);
    book.chapters.forEach((c, i) => (c.num = i + 1));
    book.updatedAt = new Date().toISOString();
    save(KEYS.books, list);
  }

  // ——— Likes & Favorites ———
  function getLikes() {
    return load(KEYS.likes, {});
  }

  function toggleLike(bookId) {
    const likes = getLikes();
    likes[bookId] = !likes[bookId];
    save(KEYS.likes, likes);
    return !!likes[bookId];
  }

  function isLiked(bookId) {
    return !!getLikes()[bookId];
  }

  function getLikeCount(bookId) {
    // local-only: 1 if current user liked. Later = real counter from server.
    return isLiked(bookId) ? 1 : 0;
  }

  function getFavorites() {
    return load(KEYS.favorites, []);
  }

  function toggleFavorite(bookId) {
    let favs = getFavorites();
    if (favs.includes(bookId)) favs = favs.filter((id) => id !== bookId);
    else favs.push(bookId);
    save(KEYS.favorites, favs);
    return favs.includes(bookId);
  }

  function isFavorite(bookId) {
    return getFavorites().includes(bookId);
  }

  // ——— Reading stats ———
  function getReading() {
    return load(KEYS.reading, {});
  }

  function setReadingProgress(bookId, chapterId, percent) {
    const r = getReading();
    if (!r[bookId]) r[bookId] = { chapters: {}, lastAt: null, totalOpens: 0 };
    r[bookId].chapters[chapterId] = Math.min(100, Math.max(0, percent || 0));
    r[bookId].lastAt = new Date().toISOString();
    r[bookId].totalOpens = (r[bookId].totalOpens || 0) + 1;
    save(KEYS.reading, r);
  }

  function getReadingStats(bookId) {
    return getReading()[bookId] || null;
  }

  global.EfyStore = {
    uid,
    getProfile,
    setDisplayName,
    getAllBooks,
    getPublicBooks,
    getBook,
    getMyBooks,
    createBook,
    updateBook,
    deleteBook,
    addChapter,
    updateChapter,
    deleteChapter,
    toggleLike,
    isLiked,
    getLikeCount,
    toggleFavorite,
    isFavorite,
    getFavorites,
    setReadingProgress,
    getReadingStats,
    OFFICIAL_BOOK,
  };
})(window);
