import { getActiveTheme } from './themeEngine.js';
import { showToast } from './uiEffects.js';

const STUDIO_KEY = 'sami-os-theme-studio';

const FONT_OPTIONS = [
  { id: 'theme', label: 'Theme Default', value: '' },
  { id: 'sans', label: 'Clean Sans', value: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" },
  { id: 'mono', label: 'Developer Mono', value: "'JetBrains Mono', 'Fira Code', Consolas, monospace" },
  { id: 'serif', label: 'Editorial Serif', value: "Georgia, 'Times New Roman', serif" },
  { id: 'retro', label: 'Classic OS', value: "'Tahoma', 'MS Sans Serif', Verdana, sans-serif" }
];

const CANVAS_MODES = [
  { id: 'particles', label: 'Particles' },
  { id: 'constellation', label: 'Constellation' },
  { id: 'matrix', label: 'Matrix Rain' },
  { id: 'grid', label: 'Cyber Grid' },
  { id: 'off', label: 'Off' }
];

const DEFAULT_STUDIO = {
  accent: '',
  font: 'theme',
  radius: '',
  blur: '',
  reducedMotion: false,
  canvasMode: 'particles'
};

function loadState() {
  try {
    return { ...DEFAULT_STUDIO, ...JSON.parse(localStorage.getItem(STUDIO_KEY) || '{}') };
  } catch {
    return { ...DEFAULT_STUDIO };
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STUDIO_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function applyStudioOverrides(state) {
  const root = document.documentElement;

  if (state.accent) {
    root.style.setProperty('--accent-primary', state.accent);
  } else {
    root.style.removeProperty('--accent-primary');
  }

  const fontMeta = FONT_OPTIONS.find(f => f.id === state.font);
  if (fontMeta && fontMeta.value) {
    root.style.setProperty('--font-sans', fontMeta.value);
  } else {
    root.style.removeProperty('--font-sans');
  }

  if (state.radius !== '' && state.radius !== null) {
    const r = Number(state.radius);
    root.style.setProperty('--radius-sm', `${Math.max(0, Math.round(r * 0.5))}px`);
    root.style.setProperty('--radius-md', `${r}px`);
    root.style.setProperty('--radius-lg', `${Math.round(r * 1.4)}px`);
  } else {
    root.style.removeProperty('--radius-sm');
    root.style.removeProperty('--radius-md');
    root.style.removeProperty('--radius-lg');
  }

  if (state.blur !== '' && state.blur !== null) {
    root.style.setProperty('--backdrop-blur', Number(state.blur) === 0 ? 'none' : `blur(${state.blur}px)`);
  } else {
    root.style.removeProperty('--backdrop-blur');
  }

  document.body.classList.toggle('reduced-motion', Boolean(state.reducedMotion));
  window.dispatchEvent(new CustomEvent('sami:studioupdate', { detail: { ...state } }));
}

export function getStudioCanvasMode() {
  return loadState().canvasMode || 'particles';
}

export function initThemeStudio() {
  const container = document.getElementById('theme-studio-body');
  if (!container) return;

  let state = loadState();

  const buildCssExport = () => {
    const computed = getComputedStyle(document.documentElement);
    const lines = [
      `/* Exported from SAMI.OS Theme Studio (base: ${getActiveTheme()}) */`,
      `:root {`,
      `  --accent-primary: ${state.accent || computed.getPropertyValue('--accent-primary').trim()};`,
      `  --bg-primary: ${computed.getPropertyValue('--bg-primary').trim()};`,
      `  --bg-card: ${computed.getPropertyValue('--bg-card').trim()};`,
      `  --text-primary: ${computed.getPropertyValue('--text-primary').trim()};`,
      `  --radius-md: ${computed.getPropertyValue('--radius-md').trim()};`,
      `  --backdrop-blur: ${computed.getPropertyValue('--backdrop-blur').trim()};`,
      `  --font-sans: ${computed.getPropertyValue('--font-sans').trim()};`,
      `}`
    ];
    return lines.join('\n');
  };

  const currentAccentHex = () => {
    const val = (state.accent || getComputedStyle(document.documentElement).getPropertyValue('--accent-primary')).trim();
    return /^#[0-9a-fA-F]{6}$/.test(val) ? val : '#00f5d4';
  };

  container.innerHTML = `
    <div class="studio-grid">
      <div class="studio-control">
        <label for="studio-accent">Custom Accent Color</label>
        <div class="studio-inline">
          <input type="color" id="studio-accent" value="${currentAccentHex()}" />
          <span id="studio-accent-val" class="mono-label">${state.accent || 'Theme Default'}</span>
        </div>
      </div>

      <div class="studio-control">
        <label for="studio-font">Typography</label>
        <select id="studio-font" class="studio-select">
          ${FONT_OPTIONS.map(f => `<option value="${f.id}" ${state.font === f.id ? 'selected' : ''}>${f.label}</option>`).join('')}
        </select>
      </div>

      <div class="studio-control">
        <label for="studio-radius">Corner Radius: <span id="studio-radius-val" class="mono-label">${state.radius === '' ? 'Default' : `${state.radius}px`}</span></label>
        <input type="range" id="studio-radius" min="0" max="22" value="${state.radius === '' ? 12 : state.radius}" />
      </div>

      <div class="studio-control">
        <label for="studio-blur">Glass Blur: <span id="studio-blur-val" class="mono-label">${state.blur === '' ? 'Default' : `${state.blur}px`}</span></label>
        <input type="range" id="studio-blur" min="0" max="24" value="${state.blur === '' ? 12 : state.blur}" />
      </div>

      <div class="studio-control">
        <label for="studio-canvas">Ambient Background Mode</label>
        <select id="studio-canvas" class="studio-select">
          ${CANVAS_MODES.map(m => `<option value="${m.id}" ${state.canvasMode === m.id ? 'selected' : ''}>${m.label}</option>`).join('')}
        </select>
      </div>

      <div class="studio-control studio-toggle-wrap">
        <label class="studio-checkbox">
          <input type="checkbox" id="studio-motion" ${state.reducedMotion ? 'checked' : ''} />
          <span>Reduced Motion Mode</span>
        </label>
      </div>
    </div>

    <div class="studio-actions">
      <button type="button" id="studio-export-btn" class="btn-primary">Export CSS</button>
      <button type="button" id="studio-reset-btn" class="btn-outline">Reset Overrides</button>
    </div>
    <pre id="studio-css-preview" class="studio-preview hidden"></pre>
  `;

  applyStudioOverrides(state);

  const accentInput = document.getElementById('studio-accent');
  const accentLabel = document.getElementById('studio-accent-val');
  const fontSelect = document.getElementById('studio-font');
  const radiusInput = document.getElementById('studio-radius');
  const radiusLabel = document.getElementById('studio-radius-val');
  const blurInput = document.getElementById('studio-blur');
  const blurLabel = document.getElementById('studio-blur-val');
  const canvasSelect = document.getElementById('studio-canvas');
  const motionCheck = document.getElementById('studio-motion');
  const exportBtn = document.getElementById('studio-export-btn');
  const resetBtn = document.getElementById('studio-reset-btn');
  const preview = document.getElementById('studio-css-preview');

  const markCustomized = () => {
    window.dispatchEvent(new CustomEvent('sami:achievement', { detail: { id: 'studio-designer' } }));
  };

  accentInput?.addEventListener('input', (e) => {
    state.accent = e.target.value;
    if (accentLabel) accentLabel.textContent = state.accent;
    saveState(state);
    applyStudioOverrides(state);
    markCustomized();
  });

  fontSelect?.addEventListener('change', (e) => {
    state.font = e.target.value;
    saveState(state);
    applyStudioOverrides(state);
    markCustomized();
  });

  radiusInput?.addEventListener('input', (e) => {
    state.radius = e.target.value;
    if (radiusLabel) radiusLabel.textContent = `${state.radius}px`;
    saveState(state);
    applyStudioOverrides(state);
    markCustomized();
  });

  blurInput?.addEventListener('input', (e) => {
    state.blur = e.target.value;
    if (blurLabel) blurLabel.textContent = `${state.blur}px`;
    saveState(state);
    applyStudioOverrides(state);
    markCustomized();
  });

  canvasSelect?.addEventListener('change', (e) => {
    state.canvasMode = e.target.value;
    saveState(state);
    applyStudioOverrides(state);
    markCustomized();
  });

  motionCheck?.addEventListener('change', (e) => {
    state.reducedMotion = e.target.checked;
    saveState(state);
    applyStudioOverrides(state);
  });

  exportBtn?.addEventListener('click', async () => {
    const css = buildCssExport();
    if (preview) {
      preview.textContent = css;
      preview.classList.remove('hidden');
    }
    try {
      await navigator.clipboard?.writeText(css);
      showToast('Custom theme CSS copied!');
    } catch {
      showToast('CSS generated below!');
    }
  });

  resetBtn?.addEventListener('click', () => {
    state = { ...DEFAULT_STUDIO };
    saveState(state);
    applyStudioOverrides(state);
    if (fontSelect) fontSelect.value = 'theme';
    if (canvasSelect) canvasSelect.value = 'particles';
    if (motionCheck) motionCheck.checked = false;
    if (accentLabel) accentLabel.textContent = 'Theme Default';
    if (radiusLabel) radiusLabel.textContent = 'Default';
    if (blurLabel) blurLabel.textContent = 'Default';
    if (accentInput) accentInput.value = currentAccentHex();
    preview?.classList.add('hidden');
    showToast('Theme Studio reset to defaults.');
  });

  window.addEventListener('sami:themechange', () => {
    if (!state.accent && accentInput) {
      accentInput.value = currentAccentHex();
    }
  });
}
