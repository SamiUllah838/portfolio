import { PROFILE } from '../data/profileData.js';
import { PROJECTS } from '../data/projectsData.js';

function computeRadarAxes() {
  const all = [...PROFILE.skills, { name: 'Godot & GDScript', cat: 'gamedev', level: 84 }];
  const avg = (items) => (items.length ? Math.round(items.reduce((s, i) => s + i.level, 0) / items.length) : 0);

  return [
    { label: 'Frontend', value: avg(all.filter(s => s.cat === 'frontend')) },
    { label: 'Backend/DB', value: avg(all.filter(s => s.cat === 'backend')) },
    { label: 'C++ & Java', value: avg(all.filter(s => /c\+\+|java/i.test(s.name))) },
    { label: 'Python', value: avg(all.filter(s => /python/i.test(s.name))) },
    { label: 'Godot 2D', value: avg(all.filter(s => /godot/i.test(s.name))) },
    { label: 'Tools & Git', value: avg(all.filter(s => s.cat === 'tools')) }
  ];
}

function renderRadarSvg(axes) {
  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 98;
  const count = axes.length;

  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent-primary').trim() || '#00f5d4';
  const muted = styles.getPropertyValue('--text-muted').trim() || '#94a3b8';
  const border = styles.getPropertyValue('--border-color').trim() || 'rgba(255,255,255,0.2)';

  const point = (index, ratio) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    return [cx + Math.cos(angle) * radius * ratio, cy + Math.sin(angle) * radius * ratio];
  };

  const rings = [0.25, 0.5, 0.75, 1].map(r => {
    const pts = axes.map((_, i) => point(i, r).join(',')).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="${border}" stroke-width="1" />`;
  }).join('');

  const spokes = axes.map((axis, i) => {
    const [x, y] = point(i, 1);
    const [lx, ly] = point(i, 1.24);
    return `
      <line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${border}" stroke-width="1" stroke-dasharray="3 3" />
      <text x="${lx}" y="${ly}" fill="${muted}" font-size="10.5" font-weight="600" text-anchor="middle" dominant-baseline="middle">${axis.label}</text>
      <text x="${lx}" y="${ly + 12}" fill="${accent}" font-size="10" font-family="monospace" text-anchor="middle">${axis.value}%</text>
    `;
  }).join('');

  const dataPts = axes.map((axis, i) => point(i, axis.value / 100).join(',')).join(' ');
  const dots = axes.map((axis, i) => {
    const [x, y] = point(i, axis.value / 100);
    return `<circle cx="${x}" cy="${y}" r="4" fill="${accent}"><title>${axis.label}: ${axis.value}%</title></circle>`;
  }).join('');

  return `
    <svg viewBox="0 0 ${size} ${size}" class="radar-svg" role="img" aria-label="Skill proficiency radar chart">
      ${rings}
      ${spokes}
      <polygon points="${dataPts}" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="2" />
      ${dots}
    </svg>
  `;
}

function renderBarComparison(axes) {
  return `
    <div class="radar-bars">
      ${axes.map(axis => `
        <div class="radar-bar-row">
          <div style="display:flex;justify-content:space-between;font-size:0.84rem;margin-bottom:0.25rem;">
            <span>${axis.label}</span>
            <strong style="color:var(--accent-primary);font-family:var(--font-mono);">${axis.value}%</strong>
          </div>
          <div class="skill-bar-bg"><div class="skill-bar-fill" style="width:${axis.value}%"></div></div>
        </div>
      `).join('')}
    </div>
  `;
}

export function initSkillRadarAndCompare() {
  const radarBox = document.getElementById('skill-radar-view');
  const compareBox = document.getElementById('project-compare-view');
  const modeBtns = document.querySelectorAll('#radar-mode-tabs .tab-btn');

  let viewMode = 'radar';
  const axes = computeRadarAxes();

  const drawRadar = () => {
    if (!radarBox) return;
    radarBox.innerHTML = viewMode === 'radar' ? renderRadarSvg(axes) : renderBarComparison(axes);
  };

  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      viewMode = btn.dataset.mode;
      drawRadar();
    });
  });

  window.addEventListener('sami:themechange', drawRadar);
  window.addEventListener('sami:studioupdate', drawRadar);
  drawRadar();

  // Project Comparison View
  if (!compareBox || PROJECTS.length < 2) return;

  const selA = document.getElementById('compare-proj-a');
  const selB = document.getElementById('compare-proj-b');

  if (selA && selB) {
    PROJECTS.forEach((p, idx) => {
      const optA = new Option(p.title, p.id, idx === 0, idx === 0);
      const optB = new Option(p.title, p.id, idx === 1, idx === 1);
      selA.add(optA);
      selB.add(optB);
    });

    const renderComparison = () => {
      const a = PROJECTS.find(p => p.id === selA.value) || PROJECTS[0];
      const b = PROJECTS.find(p => p.id === selB.value) || PROJECTS[1];

      const col = (p) => `
        <div class="compare-col">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.4rem;">
            <span class="badge">${p.status || p.category.toUpperCase()}</span>
            <small class="mono-label">${p.year || '2026'}</small>
          </div>
          <h4 style="margin-bottom:0.4rem;">${p.title}</h4>
          <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:0.65rem;">${p.architecture}</p>
          <div style="margin-bottom:0.65rem;">
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;">
              <span>Complexity</span><span style="color:var(--accent-primary);font-family:var(--font-mono);">${p.complexity || 80}%</span>
            </div>
            <div class="skill-bar-bg"><div class="skill-bar-fill" style="width:${p.complexity || 80}%"></div></div>
          </div>
          <div class="tag-row">${p.tech.map(t => `<span class="tech-pill">${t}</span>`).join('')}</div>
          ${p.highlights?.length ? `<ul class="compare-list">${p.highlights.map(h => `<li>${h}</li>`).join('')}</ul>` : ''}
        </div>
      `;

      compareBox.innerHTML = `<div class="compare-grid">${col(a)}${col(b)}</div>`;
    };

    selA.addEventListener('change', renderComparison);
    selB.addEventListener('change', renderComparison);
    renderComparison();
  }
}
