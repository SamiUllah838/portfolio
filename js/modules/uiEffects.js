import { PROFILE } from '../data/profileData.js';
import { THEMES } from '../data/themesData.js';
import { getStudioCanvasMode } from './themeStudio.js';

export function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add('hidden'), 2600);
}

export function initUiEffects() {
  // 1. Scroll Progress Bar & Percentage Ring
  const progress = document.getElementById('scroll-progress');
  const scrollPct = document.getElementById('scroll-pct');
  const backTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.round((window.scrollY / docH) * 100) : 0;
    if (progress) progress.style.width = `${pct}%`;
    if (scrollPct) scrollPct.textContent = `${pct}%`;
  });

  backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // 2. Custom Magnetic Cursor
  const cursor = document.getElementById('custom-cursor');
  window.addEventListener('mousemove', (e) => {
    if (!cursor) return;
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
  });

  // 3. 3D Tilt Hero ID Card
  const card = document.getElementById('hero-id-card');
  card?.addEventListener('mousemove', (e) => {
    if (document.body.classList.contains('reduced-motion')) return;
    const r = card.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 14;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -14;
    card.style.transform = `perspective(700px) rotateX(${y}deg) rotateY(${x}deg)`;
  });
  card?.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg)';
  });

  // 4. Dynamic Typing Role Rotator
  const roleEl = document.getElementById('typing-role');
  if (roleEl && PROFILE.roles.length) {
    let rIdx = 0, cIdx = 0, deleting = false;
    const tick = () => {
      const current = PROFILE.roles[rIdx];
      roleEl.textContent = deleting ? current.slice(0, --cIdx) : current.slice(0, ++cIdx);
      let delay = deleting ? 45 : 85;
      if (!deleting && cIdx === current.length) { deleting = true; delay = 1400; }
      else if (deleting && cIdx === 0) { deleting = false; rIdx = (rIdx + 1) % PROFILE.roles.length; delay = 300; }
      setTimeout(tick, delay);
    };
    tick();
  }

  // 5. Live Footer Clock
  const clockEl = document.getElementById('footer-clock');
  const updateClock = () => {
    if (clockEl) clockEl.textContent = `Local Time: ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
  };
  updateClock();
  setInterval(updateClock, 1000);

  // 6. Adaptive Ambient Canvas (Particles / Constellation / Matrix Rain / Cyber Grid / Off)
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let mode = getStudioCanvasMode();
    let cols = 0;
    let drops = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.max(1, Math.floor(canvas.width / 18));
      drops = Array.from({ length: cols }, () => Math.random() * 40);
    };
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('sami:studioupdate', (e) => {
      if (e.detail?.canvasMode) mode = e.detail.canvasMode;
    });

    const dots = Array.from({ length: 48 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 2 + 1
    }));

    const renderCanvas = () => {
      const reduced = document.body.classList.contains('reduced-motion');
      if (mode === 'off') {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        requestAnimationFrame(renderCanvas);
        return;
      }

      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() || '#00f5d4';

      if (mode === 'matrix') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.38;
        ctx.font = '14px monospace';
        const chars = '01SAMIOS{}[]<>/*#';
        for (let i = 0; i < drops.length; i++) {
          const ch = chars[Math.floor(Math.random() * chars.length)];
          ctx.fillText(ch, i * 18, drops[i] * 18);
          if (!reduced) {
            if (drops[i] * 18 > canvas.height && Math.random() > 0.975) drops[i] = 0;
            drops[i] += 0.65;
          }
        }
        ctx.globalAlpha = 1;
      } else if (mode === 'grid') {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.09;
        ctx.lineWidth = 1;
        const step = 48;
        for (let x = 0; x < canvas.width; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = accent;
        ctx.strokeStyle = accent;

        dots.forEach((d, idx) => {
          if (!reduced) {
            d.x += d.vx;
            d.y += d.vy;
            if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
            if (d.y < 0 || d.y > canvas.height) d.vy *= -1;
          }
          ctx.globalAlpha = 0.42;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();

          if (mode === 'constellation') {
            for (let j = idx + 1; j < dots.length; j++) {
              const o = dots[j];
              const dist = Math.hypot(d.x - o.x, d.y - o.y);
              if (dist < 130) {
                ctx.globalAlpha = (1 - dist / 130) * 0.16;
                ctx.beginPath();
                ctx.moveTo(d.x, d.y);
                ctx.lineTo(o.x, o.y);
                ctx.stroke();
              }
            }
          }
        });
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(renderCanvas);
    };
    renderCanvas();
  }

  // 7. System Diagnostics Modal (Dynamic Counts)
  const diagBtn = document.getElementById('diag-btn');
  const diagModal = document.getElementById('diag-modal');
  const diagBody = document.getElementById('diag-modal-body');

  diagBtn?.addEventListener('click', () => {
    const themeId = document.documentElement.getAttribute('data-theme');
    const themeMeta = THEMES.find(t => t.id === themeId);
    const achCount = (() => {
      try { return JSON.parse(localStorage.getItem('sami-os-achievements') || '[]').length; } catch { return 0; }
    })();

    diagBody.innerHTML = `
      <div class="window-header">
        <span>system_diagnostics.exe</span>
        <button id="close-diag" class="win-close">✕</button>
      </div>
      <div class="window-body" style="font-family:var(--font-mono);font-size:0.85rem;display:grid;gap:0.5rem;">
        <p><strong>Active Theme:</strong> ${themeMeta?.name || themeId} (${themeMeta?.category || 'custom'})</p>
        <p><strong>Installed Themes:</strong> ${THEMES.length} across 4 categories</p>
        <p><strong>Canvas Mode:</strong> ${getStudioCanvasMode()}</p>
        <p><strong>Achievements Unlocked:</strong> ${achCount}</p>
        <p><strong>Viewport:</strong> ${window.innerWidth} x ${window.innerHeight}px</p>
        <p><strong>Engine:</strong> Vanilla ES6 + CSS Custom Properties</p>
        <p><strong>AI Endpoint:</strong> /api/chat (Gemini REST + local KB fallback)</p>
      </div>
    `;
    diagModal.classList.remove('hidden');
    document.getElementById('close-diag')?.addEventListener('click', () => diagModal.classList.add('hidden'));
  });
}
