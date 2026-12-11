import { THEMES } from '../data/themesData.js';

const STORAGE_KEY = 'sami-os-theme';

export function applyTheme(themeId) {
  const valid = THEMES.find(t => t.id === themeId) ? themeId : 'cyber-neon';
  document.documentElement.setAttribute('data-theme', valid);
  localStorage.setItem(STORAGE_KEY, valid);

  document.querySelectorAll('.theme-chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.themeId === valid);
  });
}

export function initThemeEngine() {
  const retroGrid = document.getElementById('retro-theme-grid');
  const modernGrid = document.getElementById('modern-theme-grid');
  const drawer = document.getElementById('theme-drawer');
  const openBtn = document.getElementById('theme-drawer-btn');
  const closeBtn = document.getElementById('close-theme-drawer');

  const createChip = (theme) => {
    const btn = document.createElement('button');
    btn.className = 'theme-chip';
    btn.dataset.themeId = theme.id;
    btn.innerHTML = `<span class="theme-swatch" style="background:${theme.swatch}"></span><span>${theme.name}</span>`;
    btn.addEventListener('click', () => applyTheme(theme.id));
    return btn;
  };

  THEMES.forEach(theme => {
    if (theme.category === 'retro') {
      retroGrid.appendChild(createChip(theme));
    } else {
      modernGrid.appendChild(createChip(theme));
    }
  });

  openBtn?.addEventListener('click', () => drawer.classList.toggle('hidden'));
  closeBtn?.addEventListener('click', () => drawer.classList.add('hidden'));

  const saved = localStorage.getItem(STORAGE_KEY) || 'cyber-neon';
  applyTheme(saved);
}
