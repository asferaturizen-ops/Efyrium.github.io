/**
 * VIP theme engine — strong site-wide color modes + reset.
 */
(function () {
  var PRESETS = {
    default: {
      id: 'default', name: 'По умолчанию · синий', emoji: '🔵',
      bg: '#030712', bg2: '#0a1525', panel: 'rgba(7,16,24,0.97)',
      text: '#e2e8f0', muted: '#94a3b8',
      accent: '#38bdf8', accent2: '#2563eb',
      border: 'rgba(56,189,248,0.28)', glow: 'rgba(56,189,248,0.4)',
    },
    green: {
      id: 'green', name: 'Изумруд', emoji: '🟢',
      bg: '#020b06', bg2: '#0a1f12', panel: 'rgba(6,20,12,0.97)',
      text: '#e8f5e9', muted: '#86a894',
      accent: '#4ade80', accent2: '#16a34a',
      border: 'rgba(74,222,128,0.3)', glow: 'rgba(74,222,128,0.4)',
    },
    orange: {
      id: 'orange', name: 'Янтарь', emoji: '🟠',
      bg: '#0c0703', bg2: '#1a0f05', panel: 'rgba(20,12,6,0.97)',
      text: '#fff7ed', muted: '#b8a08a',
      accent: '#fb923c', accent2: '#ea580c',
      border: 'rgba(251,146,60,0.32)', glow: 'rgba(251,146,60,0.4)',
    },
    black: {
      id: 'black', name: 'Тень', emoji: '⚫',
      bg: '#000000', bg2: '#0a0a0a', panel: 'rgba(10,10,10,0.98)',
      text: '#f5f5f5', muted: '#737373',
      accent: '#a3a3a3', accent2: '#525252',
      border: 'rgba(255,255,255,0.14)', glow: 'rgba(255,255,255,0.18)',
    },
    red: {
      id: 'red', name: 'Кровь', emoji: '🔴',
      bg: '#0c0303', bg2: '#1a0808', panel: 'rgba(20,6,6,0.97)',
      text: '#fee2e2', muted: '#a88a8a',
      accent: '#f87171', accent2: '#dc2626',
      border: 'rgba(248,113,113,0.32)', glow: 'rgba(248,113,113,0.4)',
    },
    purple: {
      id: 'purple', name: 'Аметист', emoji: '🟣',
      bg: '#08030f', bg2: '#12081f', panel: 'rgba(12,6,24,0.97)',
      text: '#f3e8ff', muted: '#a08ab8',
      accent: '#c084fc', accent2: '#7c3aed',
      border: 'rgba(192,132,252,0.32)', glow: 'rgba(192,132,252,0.4)',
    },
    yellow: {
      id: 'yellow', name: 'Золото', emoji: '🟡',
      bg: '#0c0a02', bg2: '#1a1605', panel: 'rgba(20,18,6,0.97)',
      text: '#fefce8', muted: '#b8b08a',
      accent: '#facc15', accent2: '#ca8a04',
      border: 'rgba(250,204,21,0.32)', glow: 'rgba(250,204,21,0.4)',
    },
    white: {
      id: 'white', name: 'Свет', emoji: '⚪',
      bg: '#f1f5f9', bg2: '#e2e8f0', panel: 'rgba(255,255,255,0.96)',
      text: '#0f172a', muted: '#64748b',
      accent: '#0284c7', accent2: '#0369a1',
      border: 'rgba(2,132,199,0.28)', glow: 'rgba(2,132,199,0.25)',
    },
  };

  function loadState() {
    try { return JSON.parse(localStorage.getItem('efy_vip_theme_v1') || '{}') || {}; }
    catch (e) { return {}; }
  }
  function saveState(st) {
    localStorage.setItem('efy_vip_theme_v1', JSON.stringify(st));
  }

  function getActiveTheme() {
    var st = loadState();
    if (st.customActive && st.custom) return st.custom;
    return PRESETS[st.presetId || 'default'] || PRESETS.default;
  }

  function applyTheme(t) {
    if (!t) t = getActiveTheme();
    var root = document.documentElement;
    root.style.setProperty('--efy-bg', t.bg);
    root.style.setProperty('--efy-bg2', t.bg2);
    root.style.setProperty('--efy-panel', t.panel);
    root.style.setProperty('--efy-text', t.text);
    root.style.setProperty('--efy-muted', t.muted);
    root.style.setProperty('--efy-accent', t.accent);
    root.style.setProperty('--efy-accent2', t.accent2);
    root.style.setProperty('--efy-border', t.border);
    root.style.setProperty('--efy-glow', t.glow);

    try {
      document.body.style.background = 'linear-gradient(180deg,' + t.bg + ' 0%,' + t.bg2 + ' 100%)';
      document.body.style.backgroundAttachment = 'fixed';
      document.body.style.color = t.text;
      document.body.style.minHeight = '100vh';
    } catch (e) {}

    var style = document.getElementById('efy-vip-theme-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'efy-vip-theme-style';
      document.head.appendChild(style);
    }

    // Aggressive overrides so ~90%+ of UI follows the theme
    style.textContent = [
      'html,body{background:linear-gradient(180deg,var(--efy-bg),var(--efy-bg2)) fixed!important;color:var(--efy-text)!important}',
      'body *{border-color:color-mix(in srgb,var(--efy-accent) 18%,transparent)}',
      /* text accents */
      '.text-sky-100,.text-sky-200,.text-sky-300,.text-sky-400,.text-sky-500,',
      '.text-blue-300,.text-blue-400,',
      'a.text-sky-300,a.text-sky-400,a.text-sky-200{color:var(--efy-accent)!important}',
      '.text-slate-400,.text-slate-500{color:var(--efy-muted)!important}',
      '.text-white{color:var(--efy-text)!important}',
      /* buttons / gradients */
      '.from-sky-500,.from-sky-400{--tw-gradient-from:var(--efy-accent)!important}',
      '.to-blue-600,.to-sky-600,.to-blue-500{--tw-gradient-to:var(--efy-accent2)!important}',
      '.bg-sky-600\\/40,.bg-sky-600\\/25,.bg-sky-500\\/20,.bg-sky-900\\/30,.bg-sky-950\\/40,',
      '.bg-sky-500\\/10{background-color:color-mix(in srgb,var(--efy-accent) 22%,transparent)!important}',
      /* borders */
      '.border-sky-500\\/15,.border-sky-500\\/25,.border-sky-500\\/30,.border-sky-500\\/40,',
      '.border-sky-400\\/35,.border-sky-400\\/40,.border-sky-300\\/25{border-color:var(--efy-border)!important}',
      /* panels */
      '#settings-panel,#chapters-panel,aside.fixed{background:var(--efy-panel)!important}',
      'nav.fixed,#top-bar,header#top-bar{background-color:color-mix(in srgb,var(--efy-bg) 88%,transparent)!important;border-color:var(--efy-border)!important}',
      /* cards */
      '.bg-white\\/\\[0\\.03\\],.bg-white\\/\\[0\\.04\\],.bg-white\\/5{background-color:color-mix(in srgb,var(--efy-accent) 6%,transparent)!important}',
      '.border-white\\/10,.border-white\\/15,.border-white\\/5{border-color:var(--efy-border)!important}',
      /* inputs */
      'input,textarea,select{background-color:color-mix(in srgb,var(--efy-bg) 70%,#000)!important;color:var(--efy-text)!important;border-color:var(--efy-border)!important}',
      'input[type=range]{accent-color:var(--efy-accent)!important}',
      /* primary CTAs */
      '.bg-gradient-to-r.from-sky-500{background-image:linear-gradient(90deg,var(--efy-accent),var(--efy-accent2))!important}',
      /* rounded pills */
      'button.rounded-full,a.rounded-full{border-color:var(--efy-border)}',
      /* font cinzel headings stay readable */
      '.font-cinzel{color:var(--efy-text)}',
      /* amber VIP blocks keep identity but soft */
      '.border-amber-500\\/30{border-color:color-mix(in srgb,var(--efy-accent) 35%,#f59e0b)!important}',
    ].join('');
  }

  function setPreset(id) {
    if (!PRESETS[id]) id = 'default';
    var st = loadState();
    st.presetId = id;
    st.customActive = false;
    saveState(st);
    applyTheme(PRESETS[id]);
    return PRESETS[id];
  }

  function setCustom(theme) {
    var st = loadState();
    st.custom = theme;
    st.customActive = true;
    st.customs = st.customs || [];
    if (theme && theme.name) {
      var found = false;
      for (var i = 0; i < st.customs.length; i++) {
        if (st.customs[i].name === theme.name) {
          st.customs[i] = theme;
          found = true;
          break;
        }
      }
      if (!found) st.customs.push(theme);
    }
    saveState(st);
    applyTheme(theme);
  }

  function resetToDefault() {
    // full factory reset of VIP theme + old accent brand color
    localStorage.removeItem('efy_vip_theme_v1');
    try {
      var brand = JSON.parse(localStorage.getItem('efy_site_brand') || '{}') || {};
      brand.accent = '#38bdf8';
      localStorage.setItem('efy_site_brand', JSON.stringify(brand));
    } catch (e) {}
    setPreset('default');
  }

  function listCustoms() {
    return loadState().customs || [];
  }

  function isVipEditor() {
    try {
      if (typeof EfyStore !== 'undefined' && EfyStore.isAdmin && EfyStore.isAdmin()) return true;
      var p = EfyStore && EfyStore.getProfile && EfyStore.getProfile();
      if (p && p.isAdmin) return true;
    } catch (e) {}
    return false;
  }

  window.EfyVipTheme = {
    PRESETS: PRESETS,
    getActiveTheme: getActiveTheme,
    applyTheme: applyTheme,
    setPreset: setPreset,
    setCustom: setCustom,
    resetToDefault: resetToDefault,
    listCustoms: listCustoms,
    isVipEditor: isVipEditor,
    loadState: loadState,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { applyTheme(); });
  } else {
    applyTheme();
  }
  // re-apply after late tailwind paint
  setTimeout(function () { applyTheme(); }, 200);
  setTimeout(function () { applyTheme(); }, 800);
})();
