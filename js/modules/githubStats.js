import { PROFILE } from '../data/profileData.js';

export async function initGithubStats() {
  const container = document.getElementById('github-stats');
  if (!container) return;

  const username = PROFILE.handle || 'SamiUllah838';

  try {
    const res = await fetch(`https://github.com{username}`);
    if (!res.ok) throw new Error('GitHub API rate limit or offline');
    const data = await res.json();

    container.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.75rem;text-align:center;margin-bottom:0.85rem;">
        <div class="kpi-card">
          <div class="kpi-num">${data.public_repos ?? 0}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">Public Repos</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-num">${data.followers ?? 0}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">Followers</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-num">${data.following ?? 0}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">Following</div>
        </div>
      </div>
      <a href="${data.html_url || `https://github.com{username}`}" target="_blank" class="btn-outline" style="width:100%;justify-content:center;">
        View @${username} on GitHub
      </a>
    `;
  } catch {
    container.innerHTML = `
      <p style="color:var(--text-muted);font-size:0.85rem;margin-bottom:0.75rem;">
        Live telemetry cached for <strong>@${username}</strong>.
      </p>
      <a href="https://github.com{username}" target="_blank" class="btn-outline">Open GitHub Profile</a>
    `;
  }
}
