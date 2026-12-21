import { PROJECTS, LAB_EXPERIMENTS } from '../data/projectsData.js';

export function initProjectGallery() {
  const featuredSlot = document.getElementById('featured-project');
  const grid = document.getElementById('projects-grid');
  const labGrid = document.getElementById('lab-experiments');
  const searchInput = document.getElementById('project-search');
  const modal = document.getElementById('project-modal');
  const modalBody = document.getElementById('project-modal-body');

  let activeCat = 'all';
  let searchQuery = '';

  const escapeHtml = (str = '') =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const isInternalUrl = (url = '') => url.startsWith('#');

  const openCaseStudy = (proj) => {
    const liveAttrs = isInternalUrl(proj.liveUrl) ? '' : 'target="_blank" rel="noopener noreferrer"';
    modalBody.innerHTML = `
      <div class="window-header">
        <span>case_study_${proj.id}.md</span>
        <button id="close-proj-modal" class="win-close">✕</button>
      </div>
      <div class="window-body">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.5rem;">
          <h3>${escapeHtml(proj.title)}</h3>
          <span class="badge">${escapeHtml(proj.status || proj.category.toUpperCase())}</span>
        </div>
        <p style="color:var(--text-muted);margin-bottom:0.75rem;">${escapeHtml(proj.summary)}</p>
        <p style="margin-bottom:0.75rem;"><strong>Architecture:</strong> ${escapeHtml(proj.architecture)}</p>
        ${proj.highlights?.length ? `<ul style="margin:0 0 0.85rem 1.25rem;color:var(--text-muted);font-size:0.88rem;">${proj.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('')}</ul>` : ''}
        <pre style="background:var(--bg-secondary);padding:0.85rem;border-radius:6px;overflow-x:auto;font-family:var(--font-mono);font-size:0.82rem;margin-bottom:1rem;border:1px solid var(--border-color);"><code>${escapeHtml(proj.snippet)}</code></pre>
        <div class="hero-cta">
          <a href="${proj.liveUrl}" ${liveAttrs} class="btn-primary modal-live-link">Live Demo</a>
          <a href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn-outline">GitHub Repo</a>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
    document.getElementById('close-proj-modal')?.addEventListener('click', () => modal.classList.add('hidden'));
    if (isInternalUrl(proj.liveUrl)) {
      modalBody.querySelector('.modal-live-link')?.addEventListener('click', () => modal.classList.add('hidden'));
    }
    window.dispatchEvent(new CustomEvent('sami:achievement', { detail: { id: 'project-inspector' } }));
  };

  const renderCard = (proj, isFeatured = false) => {
    const card = document.createElement('div');
    card.className = 'window-box';
    card.innerHTML = `
      <div class="window-header">
        <span>${isFeatured ? '★ FEATURED_BUILD.exe' : `${proj.id}.app`}</span>
        <span>${proj.category.toUpperCase()}</span>
      </div>
      <div class="window-body">
        <h3 style="margin-bottom:0.4rem;">${proj.title}</h3>
        <p style="color:var(--text-muted);font-size:0.9rem;">${proj.summary}</p>
        <div class="tag-row">${proj.tech.map(t => `<span class="tech-pill">${t}</span>`).join('')}</div>
        <div class="hero-cta" style="margin-bottom:0;">
          <button class="btn-primary inspect-btn">Inspect Architecture</button>
          <a href="${proj.liveUrl}" ${isInternalUrl(proj.liveUrl) ? '' : 'target="_blank" rel="noopener noreferrer"'} class="btn-outline">Live</a>
          <a href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn-ghost">Code</a>
        </div>
      </div>
    `;
    card.querySelector('.inspect-btn')?.addEventListener('click', () => openCaseStudy(proj));
    return card;
  };

  const renderProjects = () => {
    featuredSlot.innerHTML = '';
    grid.innerHTML = '';

    const featured = PROJECTS.find(p => p.featured);
    if (featured) featuredSlot.appendChild(renderCard(featured, true));

    PROJECTS.filter(p => {
      const matchCat = activeCat === 'all' || p.category === activeCat;
      const q = searchQuery.toLowerCase();
      const matchText = p.title.toLowerCase().includes(q) || p.tech.some(t => t.toLowerCase().includes(q));
      return matchCat && matchText;
    }).forEach(p => grid.appendChild(renderCard(p, false)));
  };

  document.querySelectorAll('#project-filters .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#project-filters .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCat = btn.dataset.pcat;
      renderProjects();
    });
  });

  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProjects();
  });

  LAB_EXPERIMENTS.forEach(item => {
    const div = document.createElement('div');
    div.className = 'window-box';
    div.innerHTML = `<div class="window-header"><span>${item.status}</span></div><div class="window-body"><h4>${item.title}</h4><p style="color:var(--text-muted);font-size:0.85rem;margin-top:0.3rem;">${item.desc}</p></div>`;
    labGrid.appendChild(div);
  });

  renderProjects();
}
