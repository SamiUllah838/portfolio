import { PROFILE } from './data/profileData.js';
import { THEMES } from './data/themesData.js';
import { initThemeEngine } from './modules/themeEngine.js';
import { initThemeStudio } from './modules/themeStudio.js';
import { initCodePlayground } from './modules/codePlayground.js';
import { initArcadeAndAchievements } from './modules/arcadeAchievements.js';
import { initSkillRadarAndCompare } from './modules/skillRadarCompare.js';
import { initAiOrb } from './modules/aiOrb.js';
import { initCommandPalette, initTerminal } from './modules/commandPalette.js';
import { initProjectGallery } from './modules/projectGallery.js';
import { initGithubStats } from './modules/githubStats.js';
import { initUiEffects, showToast } from './modules/uiEffects.js';

function renderProfileSections() {
  // Hero Socials & ID Card
  const socialBar = document.getElementById('hero-socials');
  PROFILE.socials.forEach(s => {
    const a = document.createElement('a');
    a.href = s.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.className = 'pill-tag';
    a.style.textDecoration = 'none';
    a.textContent = `↗ ${s.label}`;
    socialBar.appendChild(a);
  });

  const idCard = document.getElementById('id-card-content');
  PROFILE.idCard.forEach(item => {
    idCard.innerHTML += `<div><span style="color:var(--accent-primary)">${item.key}:</span> ${item.val}</div>`;
  });

  // Copy Email Button
  document.getElementById('copy-email-hero')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(PROFILE.email);
    showToast(`Copied: ${PROFILE.email}`);
  });

  // Bio Tabs
  const bioContent = document.getElementById('bio-tab-content');
  bioContent.textContent = PROFILE.bioTabs.story;
  document.querySelectorAll('#bio-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#bio-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      bioContent.textContent = PROFILE.bioTabs[btn.dataset.tab] || '';
    });
  });

  // KPIs (Dynamic Theme Count) & System Specs
  const kpiBox = document.getElementById('kpi-counters');
  PROFILE.kpis.forEach(k => {
    const val = k.dynamic === 'themes' ? THEMES.length : k.target;
    kpiBox.innerHTML += `<div class="kpi-card"><div class="kpi-num">${val}${k.suffix}</div><div style="font-size:0.8rem;color:var(--text-muted)">${k.label}</div></div>`;
  });

  const specsBox = document.getElementById('bento-highlights');
  PROFILE.specs.forEach(sp => {
    specsBox.innerHTML += `<p style="font-size:0.86rem;margin-bottom:0.4rem;"><strong>${sp.label}:</strong> ${sp.value}</p>`;
  });

  // Principles & Spoken Languages
  const prinBox = document.getElementById('core-principles');
  PROFILE.principles.forEach(p => {
    prinBox.innerHTML += `<div class="window-box"><div class="window-header"><span>principle.cfg</span></div><div class="window-body"><h4>${p.title}</h4><p style="font-size:0.85rem;color:var(--text-muted);margin-top:0.3rem;">${p.desc}</p></div></div>`;
  });

  const langBox = document.getElementById('spoken-languages');
  PROFILE.spokenLanguages.forEach(l => (langBox.innerHTML += `<span class="pill-tag">${l}</span>`));

  // Skills Matrix (Including Godot Engine) & Orbit
  const allSkills = [...PROFILE.skills, { name: 'Godot & GDScript', cat: 'languages', level: 84 }];
  const skillsGrid = document.getElementById('skills-grid');
  const orbitBox = document.getElementById('tech-orbit');

  const renderSkills = (cat = 'all') => {
    skillsGrid.innerHTML = '';
    allSkills
      .filter(s => cat === 'all' || s.cat === cat)
      .forEach(s => {
        skillsGrid.innerHTML += `
          <div class="skill-card">
            <div style="display:flex;justify-content:space-between;font-size:0.85rem;font-weight:700;">
              <span>${s.name}</span><span style="color:var(--accent-primary)">${s.level}%</span>
            </div>
            <div class="skill-bar-bg"><div class="skill-bar-fill" style="width:${s.level}%"></div></div>
          </div>`;
      });
  };
  renderSkills();

  allSkills.forEach(s => (orbitBox.innerHTML += `<span class="pill-tag">${s.name}</span>`));
  PROFILE.softSkills.forEach(ss => (document.getElementById('soft-skills').innerHTML += `<span class="pill-tag">✦ ${ss}</span>`));

  document.querySelectorAll('#skill-filters .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#skill-filters .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderSkills(btn.dataset.cat);
    });
  });
}

function renderExperienceAndContact() {
  // Timeline
  const timelineBox = document.getElementById('timeline-list');
  PROFILE.timeline.forEach(item => {
    timelineBox.innerHTML += `
      <div style="border-left:2px solid var(--accent-primary);padding-left:1rem;margin-bottom:1.1rem;">
        <span class="badge">${item.year}</span>
        <h4 style="margin:0.35rem 0 0.2rem;">${item.title}</h4>
        <small style="color:var(--accent-primary);">${item.place}</small>
        <p style="font-size:0.85rem;color:var(--text-muted);margin-top:0.25rem;">${item.desc}</p>
      </div>`;
  });

  // Coursework & Certs
  const cwBox = document.getElementById('coursework-accordion');
  PROFILE.coursework.forEach(c => {
    cwBox.innerHTML += `<details style="margin-bottom:0.65rem;"><summary style="cursor:pointer;font-weight:600;font-size:0.88rem;">${c.title}</summary><p style="font-size:0.83rem;color:var(--text-muted);margin-top:0.3rem;">${c.detail}</p></details>`;
  });

  // Services & Workflow
  const srvBox = document.getElementById('services-grid');
  PROFILE.services.forEach(s => {
    srvBox.innerHTML += `<div class="window-box"><div class="window-header"><span>service.dll</span></div><div class="window-body"><h4>${s.title}</h4><p style="font-size:0.85rem;color:var(--text-muted);margin-top:0.3rem;">${s.desc}</p></div></div>`;
  });

  const wfBox = document.getElementById('workflow-stepper');
  PROFILE.workflow.forEach(step => (wfBox.innerHTML += `<span class="pill-tag">${step}</span>`));

  // Testimonials & FAQ
  const testBox = document.getElementById('testimonials-box');
  PROFILE.testimonials.forEach(t => {
    testBox.innerHTML += `<blockquote style="border-left:2px solid var(--accent-primary);padding-left:0.75rem;margin-bottom:0.85rem;font-size:0.86rem;">"${t.quote}"<br><strong style="color:var(--accent-primary);">— ${t.author}</strong></blockquote>`;
  });

  const faqBox = document.getElementById('faq-accordion');
  PROFILE.faqs.forEach(f => {
    faqBox.innerHTML += `<details style="margin-bottom:0.65rem;"><summary style="cursor:pointer;font-weight:600;font-size:0.88rem;">${f.q}</summary><p style="font-size:0.83rem;color:var(--text-muted);margin-top:0.3rem;">${f.a}</p></details>`;
  });

  // Scope Estimator Calculator
  const estBox = document.getElementById('scope-estimator');
  estBox.innerHTML = `
    <label style="display:block;font-size:0.85rem;margin-bottom:0.4rem;">Project Type:</label>
    <select id="est-type" class="studio-select" style="margin-bottom:0.75rem;">
      <option value="1">Landing Page / Portfolio (~1 Week)</option>
      <option value="2">Full-Stack Web App + Supabase (~2-3 Weeks)</option>
      <option value="3">2D Godot Prototype / C++ Tool (~2-4 Weeks)</option>
    </select>
    <p id="est-result" style="font-family:var(--font-mono);color:var(--accent-primary);font-size:0.88rem;">Estimated Timeline: ~1 Week | Responsive UI + Theme Engine</p>
  `;
  document.getElementById('est-type')?.addEventListener('change', (e) => {
    const labels = {
      '1': 'Estimated Timeline: ~1 Week | Responsive UI + Theme Engine',
      '2': 'Estimated Timeline: 2–3 Weeks | Auth, Database & RLS Security',
      '3': 'Estimated Timeline: 2–4 Weeks | Core Gameplay / Logic Loop'
    };
    document.getElementById('est-result').textContent = labels[e.target.value];
  });

  // Contact Info & Form (Netlify Forms AJAX + mailto fallback)
  const cleanPhone = (PROFILE.phone || '').replace(/[^\d+]/g, '');
  document.getElementById('contact-info-box').innerHTML = `
    <p style="margin-bottom:0.6rem;"><strong>Location:</strong> ${PROFILE.location}</p>
    <p style="margin-bottom:0.6rem;"><strong>Email:</strong> <a href="mailto:${PROFILE.email}" style="color:var(--accent-primary);">${PROFILE.email}</a></p>
    <p style="margin-bottom:0.6rem;"><strong>Phone / WhatsApp:</strong> <a href="tel:${cleanPhone}" style="color:var(--accent-primary);">${PROFILE.phone}</a></p>
    <p style="margin-bottom:1rem;"><strong>Status:</strong> ${PROFILE.availability}</p>
    <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
      <a href="mailto:${PROFILE.email}?subject=Portfolio%20Inquiry" class="btn-primary">Send Email Directly</a>
      <button type="button" id="copy-email-btn" class="btn-outline">Copy Email Address</button>
    </div>
  `;
  document.getElementById('copy-email-btn')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(PROFILE.email);
    showToast(`Copied: ${PROFILE.email}`);
  });

  document.getElementById('contact-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const statusEl = document.getElementById('form-status');
    const submitBtn = document.getElementById('contact-submit-btn');
    const name = form.querySelector('#contact-name')?.value.trim() || '';
    const email = form.querySelector('#contact-email')?.value.trim() || '';
    const message = form.querySelector('#contact-msg')?.value.trim() || '';

    const mailtoUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(`Portfolio Message from ${name || 'Visitor'}`)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Transmitting...';
    }
    if (statusEl) statusEl.textContent = 'Sending message...';

    try {
      const encoded = new URLSearchParams(new FormData(form)).toString();
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encoded
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      if (statusEl) {
        statusEl.textContent = '✓ Message transmitted! Sami will receive it via Netlify Forms and respond shortly.';
      }
      showToast('Message transmitted!');
      form.reset();
    } catch {
      if (statusEl) {
        statusEl.innerHTML = `Could not submit automatically here (enable Netlify Form detection or use email). <a href="${mailtoUrl}" style="color:var(--accent-primary);text-decoration:underline;">Send via your Email App →</a>`;
      }
      showToast('Click "Send via your Email App" to email directly.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Transmit Message';
      }
    }
  });

  // Mobile Nav Toggle
  const navLinks = document.getElementById('nav-links');
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    navLinks?.classList.toggle('open');
  });
  navLinks?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  // Click backdrop to close modals
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.add('hidden');
    });
  });
}

// Master Boot Sequence
document.addEventListener('DOMContentLoaded', () => {
  initArcadeAndAchievements();
  initThemeEngine();
  initThemeStudio();
  renderProfileSections();
  renderExperienceAndContact();
  initSkillRadarAndCompare();
  initProjectGallery();
  initCodePlayground();
  initCommandPalette();
  initTerminal();
  initAiOrb();
  initGithubStats();
  initUiEffects();
});
