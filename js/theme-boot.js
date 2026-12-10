/**
 * theme-boot.js — load in <head> WITHOUT defer/async.
 * Sets theme from localStorage before first paint (no blue→theme flash).
 */
(function () {
  var PRESETS = {
    default: { bg: '#030712', bg2: '#0a1525', text: '#e2e8f0', muted: '#94a3b8', accent: '#38bdf8', accent2: '#2563eb', border: 'rgba(56,189,248,0.28)', panel: 'rgba(7,16,24,0.97)' },
    green: { bg: '#020b06', bg2: '#0a1f12', text: '#e8f5e9', muted: '#86a894', accent: '#4ade80', accent2: '#16a34a', border: 'rgba(74,222,128,0.3)', panel: 'rgba(6,20,12,0.97)' },
    orange: { bg: '#0c0703', bg2: '#1a0f05', text: '#fff7ed', muted: '#b8a08a', accent: '#fb923c', accent2: '#ea580c', border: 'rgba(251,146,60,0.32)', panel: 'rgba(20,12,6,0.97)' },
    black: { bg: '#000000', bg2: '#0a0a0a', text: '#f5f5f5', muted: '#737373', accent: '#a3a3a3', accent2: '#525252', border: 'rgba(255,255,255,0.14)', panel: 'rgba(10,10,10,0.98)' },
    red: { bg: '#0c0303', bg2: '#1a0808', text: '#fee2e2', muted: '#a88a8a', accent: '#f87171', accent2: '#dc2626', border: 'rgba(248,113,113,0.32)', panel: 'rgba(20,6,6,0.97)' },
    purple: { bg: '#08030f', bg2: '#12081f', text: '#f3e8ff', muted: '#a08ab8', accent: '#c084fc', accent2: '#7c3aed', border: 'rgba(192,132,252,0.32)', panel: 'rgba(12,6,24,0.97)' },
    yellow: { bg: '#0c0a02', bg2: '#1a1605', text: '#fefce8', muted: '#b8b08a', accent: '#facc15', accent2: '#ca8a04', border: 'rgba(250,204,21,0.32)', panel: 'rgba(20,18,6,0.97)' },
    white: { bg: '#f1f5f9', bg2: '#e2e8f0', text: '#0f172a', muted: '#64748b', accent: '#0284c7', accent2: '#0369a1', border: 'rgba(2,132,199,0.28)', panel: 'rgba(255,255,255,0.96)' },
  };

  var t = PRESETS.default;
  try {
    var st = JSON.parse(localStorage.getItem('efy_vip_theme_v1') || '{}') || {};
    if (st.customActive && st.custom) t = st.custom;
    else if (st.presetId && PRESETS[st.presetId]) t = PRESETS[st.presetId];
    else {
      var brand = JSON.parse(localStorage.getItem('efy_site_brand') || '{}') || {};
      if (brand.accent) t = Object.assign({}, t, { accent: brand.accent });
    }
  } catch (e) {}

  var r = document.documentElement;
  r.style.setProperty('--efy-bg', t.bg || '#030712');
  r.style.setProperty('--efy-bg2', t.bg2 || '#0a1525');
  r.style.setProperty('--efy-text', t.text || '#e2e8f0');
  r.style.setProperty('--efy-muted', t.muted || '#94a3b8');
  r.style.setProperty('--efy-accent', t.accent || '#38bdf8');
  r.style.setProperty('--efy-accent2', t.accent2 || '#2563eb');
  r.style.setProperty('--efy-border', t.border || 'rgba(56,189,248,0.28)');
  r.style.setProperty('--efy-panel', t.panel || 'rgba(7,16,24,0.97)');
  r.style.background = t.bg || '#030712';
  r.style.color = t.text || '#e2e8f0';
  r.classList.add('efy-theme-ready');

  var s = document.getElementById('efy-theme-boot');
  if (!s) {
    s = document.createElement('style');
    s.id = 'efy-theme-boot';
    (document.head || r).appendChild(s);
  }
  s.textContent =
    'html,body{background:linear-gradient(180deg,var(--efy-bg),var(--efy-bg2)) fixed!important;color:var(--efy-text)!important;}' +
    'body{margin:0;min-height:100%;}' +
    'html:not(.efy-theme-ready) body{opacity:0!important}' +
    'html.efy-theme-ready body{opacity:1!important}';
})();
