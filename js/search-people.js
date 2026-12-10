/** Extend library search: books + people by nick */
(function () {
  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>');
  }

  function allAuthors() {
    var map = {};
    try {
      var accounts = JSON.parse(localStorage.getItem('efy_accounts_v2') || '{}');
      Object.keys(accounts).forEach(function (k) {
        var a = accounts[k];
        if (a && a.nick) map[a.id || k] = { id: a.id || k, nick: a.nick, isAdmin: !!a.isAdmin };
      });
    } catch (e) {}
    if (typeof EfyStore !== 'undefined') {
      EfyStore.getPublicBooks().forEach(function (b) {
        if (b.authorId && b.authorName) {
          map[b.authorId] = map[b.authorId] || {
            id: b.authorId,
            nick: b.authorName,
            isAdmin: !!b.isOfficial,
          };
        }
      });
    }
    return Object.keys(map).map(function (k) {
      return map[k];
    });
  }

  function renderPeople(q) {
    var box = document.getElementById('people-results');
    if (!box) {
      var grid = document.getElementById('books-grid');
      if (!grid || !grid.parentNode) return;
      box = document.createElement('div');
      box.id = 'people-results';
      box.className = 'mb-6';
      grid.parentNode.insertBefore(box, grid);
    }
    q = (q || '').trim().toLowerCase();
    if (!q || q.length < 1) {
      box.innerHTML = '';
      box.classList.add('hidden');
      return;
    }
    var people = allAuthors().filter(function (p) {
      return (p.nick || '').toLowerCase().indexOf(q) >= 0;
    });
    if (!people.length) {
      box.innerHTML = '';
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    box.innerHTML =
      '<div class="text-[11px] text-slate-500 uppercase tracking-wide mb-2">Люди</div>' +
      '<div class="space-y-2">' +
      people
        .map(function (p) {
          return (
            '<a href="profile.html?id=' +
            encodeURIComponent(p.id) +
            '" class="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/10">' +
            '<div class="w-9 h-9 rounded-full bg-sky-900/50 border border-sky-500/30 flex items-center justify-center text-sky-200 text-sm">' +
            esc((p.nick || '?')[0]) +
            '</div>' +
            '<div><div class="text-sm text-white">' +
            esc(p.nick) +
            '</div>' +
            (p.isAdmin
              ? '<div class="text-[10px] text-amber-300">Админ</div>'
              : '<div class="text-[10px] text-slate-500">Автор</div>') +
            '</div></a>'
          );
        })
        .join('') +
      '</div>';
  }

  function hook() {
    var input = document.getElementById('search');
    if (!input || input._peopleHook) return;
    input._peopleHook = true;
    input.placeholder = 'Поиск: книга, жанр, автор, ник…';
    var orig = input.oninput;
    input.addEventListener('input', function () {
      renderPeople(input.value);
    });
    renderPeople(input.value);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook);
  else hook();
  setTimeout(hook, 400);
})();
