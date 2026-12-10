/**
 * VIP theme engine — site-wide color modes.
 * Only the admin VIP account can EDIT themes (vip.html / studio).
 * Everyone SEES the currently applied theme from localStorage.
 */
(function () {
  var PRESETS = {
    default: {
      id: 'default',
      name: 'По умолчанию · синий',
      emoji: '🔵',
      bg: '#030712',
      bg2: '#0a1525',
      panel: 'rgba(7,16,24,0.97)',
      text: '#e2e8f0',
      muted: '#94a3b8',
      accent: '#38bdf8',
      accent2: '#2563eb',
      border: 'rgba(56,189,248,0.25)',
      glow: 'rgba(56,189,248,0.35)',
    },
    green: {
      id: 'green',
      name: 'Изумруд',
      emoji: '🟢',
      bg: '#020b06',
      bg2: '#0a1f12',
      panel: 'rgba(6,20,12,0.97)',
      text: '#e8f5e9',
      muted: '#86a894',
      accent: '#4ade80',
      accent2: '#16a34a',
      border: 'rgba(74,222,128,0.28)',
      glow: 'rgba(74,222,128,0.35)',
    },
    orange: {
      id: 'orange',
      name: 'Янтарь',
      emoji: '🟠',
      bg: '#0c0703',
      bg2: '#1a0f05',
      panel: 'rgba(20,12,6,0.97)',
      text: '#fff7ed',
      muted: '#b8a08a',
      accent: '#fb923c',
      accent2: '#ea580c',
      border: 'rgba(251,146,60,0.3)',
      glow: 'rgba(251,146,60,0.35)',
    },
    black: {
      id: 'black',
      name: 'Тень',
      emoji: '⚫',
      bg: '#000000',
      bg2: '#0a0a0a',
      panel: 'rgba(10,10,10,0.98)',
      text: '#f5f5f5',
      muted: '#737373',
      accent: '#a3a3a3',
      accent2: '#525252',
      border: 'rgba(255,255,255,0.12)',
      glow: 'rgba(255,255,255,0.15)',
    },
    red: {
      id: 'red',
      name: 'Кровь',
      emoji: '🔴',
      bg: '#0c0303',
      bg2: '#1a0808',
      panel: 'rgba(20,6,6,0.97)',
      text: '#fee2e2',
      muted: '#a88a8a',
      accent: '#f87171',
      accent2: '#dc2626',
      border: 'rgba(248,113,113,0.3)',
      glow: 'rgba(248,113,113,0.35)',
    },
    purple: {
      id: 'purple',
      name: 'Аметист',
      emoji: '🟣',
      bg: '#08030f',
      bg2: '#12081f',
      panel: 'rgba(12,6,24,0.97)',
      text: '#f3e8ff',
      muted: '#a08ab8',
      accent: '#c084fc',
      accent2: '#7c3aed',
      border: 'rgba(192,132,252,0.3)',
      glow: 'rgba(192,132,252,0.35)',
    },
    yellow: {
      id: 'yellow',
      name: 'Золото',
      emoji: '🟡',
      bg: '#0c0a02',
      bg2: '#1a1605',
      panel: 'rgba(20,18,6,0.97)',
      text: '#fefce8',
      muted: '#b8b08a',
      accent: '#facc15',
      accent2: '#ca8a04',
      border: 'rgba(250,204,21,0.3)',
      glow: 'rgba(250,204,21,0.35)',
    },
    white: {
      id: 'white',
      name: 'Свет',
      emoji: '⚪',
      bg: '#f8fafc',
      bg2: '#e2e8f0',
      panel: 'rgba(255,255,255,0.95)',
      text: '#0f172a',
      muted: '#64748b',
      accent: '#0284c7',
      accent2: '#0369a1',
      border: 'rgba(2,132,199,0.25)',
      glow: 'rgba(2,132,199,0.2)',
    },
  };

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem('efy_vip_theme_v1') || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function saveState(st) {
    localStorage.setItem('efy_vip_theme_v1', JSON.stringify(st));
  }

  function getActiveTheme() {
    var st = loadState();
    if (st.customActive && st.custom) return st.custom;
    var id = st.presetId || 'default';
    return PRESETS[id] || PRESETS.default;
  }

  function applyTheme(t) {
    if (!t) t = getActiveTheme();
    var root = document.documentElement;
    root.style.setProperty('--efy-bg', t.bg || '#030712');
    root.style.setProperty('--efy-bg2', t.bg2 || '#0a1525');
    root.style.setProperty('--efy-panel', t.panel || 'rgba(7,16,24,0.97)');
    root.style.setProperty('--efy-text', t.text || '#e2e8f0');
    root.style.setProperty('--efy-muted', t.muted || '#94a3b8');
    root.style.setProperty('--efy-accent', t.accent || '#38bdf8');
    root.style.setProperty('--efy-accent2', t.accent2 || '#2563eb');
    root.style.setProperty('--efy-border', t.border || 'rgba(56,189,248,0.25)');
    root.style.setProperty('--efy-glow', t.glow || 'rgba(56,189,248,0.35)');

    // Direct paint for pages that don't use vars yet
    try {
      document.body.style.background =
        'linear-gradient(180deg,' + (t.bg || '#030712') + ' 0%,' + (t.bg2 || '#0a1525') + ' 100%)';
      document.body.style.color = t.text || '#e2e8f0';
      document.body.style.backgroundAttachment = 'fixed';
    } catch (e) {}

    // Inject soft overrides once
    var style = document.getElementById('efy-vip-theme-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'efy-vip-theme-style';
      document.head.appendChild(style);
    }
    style.textContent =
      'body{background:linear-gradient(180deg,var(--efy-bg),var(--efy-bg2)) fixed!important;color:var(--efy-text)!important}' +
      'a.text-sky-300,a.text-sky-400,.text-sky-300,.text-sky-400,.text-sky-200{color:var(--efy-accent)!important}' +
      '.from-sky-500{--tw-gradient-from:var(--efy-accent)!important}' +
      '.to-blue-600{--tw-gradient-to:var(--efy-accent2)!important}' +
      '.border-sky-500\\/25,.border-sky-500\\/30,.border-sky-400\\/40{border-color:var(--efy-border)!important}' +
      '.bg-sky-900\\/30,.bg-sky-950\\/40{background-color:color-mix(in srgb,var(--efy-accent) 12%,transparent)!important}' +
      '#top-bar,nav.fixed{background-color:color-mix(in srgb,var(--efy-bg) 85%,transparent)!important}' +
      '#settings-panel,#chapters-panel,aside{background:var(--efy-panel)!important}';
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
    // save named slot if name provided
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

  function listCustoms() {
    return loadState().customs || [];
  }

  function isVipEditor() {
    try {
      if (typeof EfyStore !== 'undefined' && EfyStore.isAdmin && EfyStore.isAdmin()) return true;
      var p = typeof EfyStore !== 'undefined' && EfyStore.getProfile ? EfyStore.getProfile() : null;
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
    listCustoms: listCustoms,
    isVipEditor: isVipEditor,
    loadState: loadState,
  };

  // Apply as early as possible
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      applyTheme();
    });
  } else {
    applyTheme();
  }
})();
