/** Search people by nick and link to profile + quick add friend */
(function () {
  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function rememberNick(id, nick) {
    try {
      var d = JSON.parse(localStorage.getItem('efy_nick_dir_v1') || '{}') || {};
      if (id && nick) {
        d[id] = nick;
        localStorage.setItem('efy_nick_dir_v1', JSON.stringify(d));
      }
    } catch (e) {}
  }

  function allAuthors() {
    var map = {};
    try {
      var accounts = JSON.parse(localStorage.getItem('efy_accounts_v2') || '{}') || {};
      Object.keys(accounts).forEach(function (k) {
        var a = accounts[k];
        if (a && a.id) {
          map[a.id] = { id: a.id, nick: a.nick, isAdmin: !!a.isAdmin };
          rememberNick(a.id, a.nick);
        }
      });
    } catch (e) {}
    try {
      if (typeof EfyStore !== 'undefined') {
        EfyStore.getPublicBooks().forEach(function (b) {
          if (b.authorId) {
            map[b.authorId] = map[b.authorId] || {
              id: b.authorId,
              nick: b.authorName,
              isAdmin: !!b.isOfficial,
            };
            rememberNick(b.authorId, b.authorName);
          }
        });
      }
    } catch (e) {}
    // nick directory
    try {
      var dir = JSON.parse(localStorage.getItem('efy_nick_dir_v1') || '{}') || {};
      Object.keys(dir).forEach(function (id) {
        if (!map[id]) map[id] = { id: id, nick: dir[id], isAdmin: id === 'admin_efy' };
      });
    } catch (e) {}
    return Object.keys(map).map(function (k) {
      return map[k];
    });
  }

  function friendIds(uid) {
    try {
      var f = JSON.parse(localStorage.getItem('efy_friends_v2') || '{}') || {};
      return f[uid] || [];
    } catch (e) {
      return [];
    }
  }

  function toggleFriend(meId, otherId, otherNick, meNick) {
    try {
      var f = JSON.parse(localStorage.getItem('efy_friends_v2') || '{}') || {};
      if (!f[meId]) f[meId] = [];
      if (!f[otherId]) f[otherId] = [];
      var i = f[meId].indexOf(otherId);
      if (i >= 0) {
        f[meId].splice(i, 1);
        var j = f[otherId].indexOf(meId);
        if (j >= 0) f[otherId].splice(j, 1);
        localStorage.setItem('efy_friends_v2', JSON.stringify(f));
        return false;
      }
      f[meId].push(otherId);
      if (f[otherId].indexOf(meId) < 0) f[otherId].push(meId);
      localStorage.setItem('efy_friends_v2', JSON.stringify(f));
      rememberNick(otherId, otherNick);
      rememberNick(meId, meNick);
      return true;
    } catch (e) {
      return false;
    }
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
    var me =
      typeof EfyStore !== 'undefined' && EfyStore.getProfile
        ? EfyStore.getProfile()
        : { loggedIn: false };
    var myF = me.loggedIn ? friendIds(me.id) : [];

    box.classList.remove('hidden');
    box.innerHTML =
      '<div class="text-[11px] text-slate-500 uppercase tracking-wide mb-2">Люди</div>' +
      '<div class="space-y-2">' +
      people
        .map(function (p) {
          var isMe = me.loggedIn && me.id === p.id;
          var isFr = myF.indexOf(p.id) >= 0;
          var friendBtn =
            me.loggedIn && !isMe
              ? '<button type="button" data-friend="' +
                esc(p.id) +
                '" data-nick="' +
                esc(p.nick) +
                '" class="text-[11px] px-2.5 py-1 rounded-full border ' +
                (isFr
                  ? 'border-amber-400/40 text-amber-200'
                  : 'border-white/15 text-slate-400') +
                '">' +
                (isFr ? 'В друзьях' : '+ Друг') +
                '</button>'
              : '';
          return (
            '<div class="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/10">' +
            '<a href="profile.html?id=' +
            encodeURIComponent(p.id) +
            '" class="flex items-center gap-3 flex-1 min-w-0">' +
            '<div class="w-9 h-9 rounded-full bg-sky-900/50 border border-sky-500/30 flex items-center justify-center text-sky-200 text-sm shrink-0">' +
            esc((p.nick || '?')[0]) +
            '</div>' +
            '<div class="min-w-0"><div class="text-sm text-white truncate">' +
            esc(p.nick) +
            '</div>' +
            (p.isAdmin
              ? '<div class="text-[10px] text-amber-300">Админ</div>'
              : '<div class="text-[10px] text-slate-500">Автор</div>') +
            '</div></a>' +
            friendBtn +
            '</div>'
          );
        })
        .join('') +
      '</div>';

    box.querySelectorAll('[data-friend]').forEach(function (btn) {
      btn.onclick = function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (!me.loggedIn) {
          location.href = 'auth.html?next=index.html';
          return;
        }
        var id = btn.getAttribute('data-friend');
        var nick = btn.getAttribute('data-nick');
        var now = toggleFriend(me.id, id, nick, me.displayName);
        btn.textContent = now ? 'В друзьях' : '+ Друг';
        btn.className =
          'text-[11px] px-2.5 py-1 rounded-full border ' +
          (now ? 'border-amber-400/40 text-amber-200' : 'border-white/15 text-slate-400');
      };
    });
  }

  function hook() {
    var input = document.getElementById('search');
    if (!input || input._peopleHook) return;
    input._peopleHook = true;
    input.placeholder = 'Поиск: книга, жанр, автор, ник…';
    input.addEventListener('input', function () {
      renderPeople(input.value);
    });
    renderPeople(input.value);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook);
  else hook();
  setTimeout(hook, 400);
})();
