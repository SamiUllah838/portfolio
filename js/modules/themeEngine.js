import { THEMES, THEME_CATEGORIES } from '../data/themesData.js';

const STORAGE_KEY = 'sami-os-theme';
const VISITED_KEY = 'sami-os-visited-themes';

export function getActiveTheme() {
  return document.documentElement.getAttribute('data-theme') || 'cyber-neon';
}

export function applyTheme(themeId) {
  const meta = THEMES.find(t => t.id === themeId) || THEMES.find(t => t.id === 'cyber-neon');
  const valid = meta ? meta.id : 'cyber-neon';
  document.documentElement.setAttribute('data-theme', valid);
  localStorage.setItem(STORAGE_KEY, valid);

  document.querySelectorAll('.theme-chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.themeId === valid);
  });

  // Track visited themes for Achievements
  try {
    const visited = new Set(JSON.parse(localStorage.getItem(VISITED_KEY) || '[]'));
    visited.add(valid);
    localStorage.setItem(VISITED_KEY, JSON.stringify([...visited]));

    if (visited.size >= 3) {
      window.dispatchEvent(new CustomEvent('sami:achievement', { detail: { id: 'theme-explorer' } }));
    }
    if (visited.size >= 10) {
      window.dispatchEvent(new CustomEvent('sami:achievement', { detail: { id: 'theme-collector' } }));
    }
    if (meta?.category === 'retro') {
      window.dispatchEvent(new CustomEvent('sami:achievement', { detail: { id: 'time-traveler' } }));
    }
    if (meta?.category === 'developer') {
      window.dispatchEvent(new CustomEvent('sami:achievement', { detail: { id: 'ide-vibes' } }));
    }
  } catch {
    // Ignore storage issues
  }

  window.dispatchEvent(new CustomEvent('sami:themechange', { detail: { themeId: valid, theme: meta } }));
  return meta;
}

export function initThemeEngine() {
  const drawer = document.getElementById('theme-drawer');
  const drawerBody = document.getElementById('theme-drawer-body');
  const drawerTitle = document.getElementById('theme-drawer-title');
  const searchInput = document.getElementById('theme-search');
  const openBtn = document.getElementById('theme-drawer-btn');
  const closeBtn = document.getElementById('close-theme-drawer');
  const countLabel = `Themes (${THEMES.length})`;

  if (openBtn) openBtn.textContent = countLabel;
  if (drawerTitle) drawerTitle.textContent = `Display Properties — ${THEMES.length} Themes`;

  const renderDrawer = (filter = '') => {
    if (!drawerBody) return;
    drawerBody.innerHTML = '';
    const q = filter.trim().toLowerCase();
    const active = getActiveTheme();

    THEME_CATEGORIES.forEach(cat => {
      const items = THEMES.filter(
        t => t.category === cat.id && (!q || t.name.toLowerCase().includes(q) || t.id.includes(q) || cat.label.toLowerCase().includes(q))
      );
      if (!items.length) return;

      const label = document.createElement('p');
      label.className = 'drawer-label';
      label.textContent = `${cat.label} (${items.length})`;
      drawerBody.appendChild(label);

      const grid = document.createElement('div');
      grid.className = 'theme-grid';
      items.forEach(theme => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `theme-chip${theme.id === active ? ' active' : ''}`;
        btn.dataset.themeId = theme.id;
        btn.innerHTML = `<span class="theme-swatch" style="background:${theme.swatch}"></span><span>${theme.name}</span>`;
        btn.addEventListener('click', () => applyTheme(theme.id));
        grid.appendChild(btn);
      });
      drawerBody.appendChild(grid);
    });

    if (!drawerBody.children.length) {
      drawerBody.innerHTML = `<p style="font-size:0.84rem;color:var(--text-muted);padding:0.5rem 0;">No themes match "${filter}".</p>`;
    }
  };

  renderDrawer();
  searchInput?.addEventListener('input', (e) => renderDrawer(e.target.value));

  openBtn?.addEventListener('click', () => {
    drawer?.classList.toggle('hidden');
    if (drawer && !drawer.classList.contains('hidden')) {
      searchInput?.focus();
    }
  });
  closeBtn?.addEventListener('click', () => drawer?.classList.add('hidden'));

  // Close drawer when clicking outside
  document.addEventListener('click', (e) => {
    if (!drawer || drawer.classList.contains('hidden')) return;
    if (!drawer.contains(e.target) && !openBtn?.contains(e.target)) {
      drawer.classList.add('hidden');
    }
  });

  const saved = localStorage.getItem(STORAGE_KEY) || 'cyber-neon';
  applyTheme(saved);
}
