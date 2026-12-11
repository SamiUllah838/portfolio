import { PROFILE } from '../data/profileData.js';

export function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add('hidden'), 2400);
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
  // 6. Ambient Particle Canvas (Adapts to active CSS --accent-primary)
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const dots = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 2 + 1
    }));

    const renderCanvas = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() || '#00f5d4';
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.45;

      dots.forEach(d => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
        if (d.y < 0 || d.y > canvas.height) d.vy *= -1;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(renderCanvas);
    };
    renderCanvas();
  }

  // 7. System Diagnostics Modal (Module 49)
  const diagBtn = document.getElementById('diag-btn');
  const diagModal = document.getElementById('diag-modal');
  const diagBody = document.getElementById('diag-modal-body');

  diagBtn?.addEventListener('click', () => {
    const theme = document.documentElement.getAttribute('data-theme');
    diagBody.innerHTML = `
      <div class="window-header">
        <span>system_diagnostics.exe</span>
        <button id="close-diag" class="win-close">✕</button>
      </div>
      <div class="window-body" style="font-family:var(--font-mono);font-size:0.85rem;display:grid;gap:0.5rem;">
        <p><strong>Active Theme:</strong> ${theme}</p>
        <p><strong>Viewport:</strong> ${window.innerWidth} x ${window.innerHeight}px</p>
        <p><strong>Active Modules:</strong> 50 / 50 Loaded</p>
        <p><strong>Engine:</strong> Vanilla ES6 + CSS Custom Properties</p>
      </div>
    `;
    diagModal.classList.remove('hidden');
    document.getElementById('close-diag')?.addEventListener('click', () => diagModal.classList.add('hidden'));
  });
}
