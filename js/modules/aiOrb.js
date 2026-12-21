import { PROFILE } from '../data/profileData.js';
import { PROJECTS } from '../data/projectsData.js';
import { THEMES } from '../data/themesData.js';

export function initAiOrb() {
  const orb = document.getElementById('ai-orb');
  const chatWin = document.getElementById('ai-chat-window');
  const closeBtn = document.getElementById('close-ai-chat');
  const clearBtn = document.getElementById('clear-ai-chat');
  const form = document.getElementById('ai-form');
  const input = document.getElementById('ai-input');
  const msgBox = document.getElementById('ai-messages');
  const chipsBox = document.getElementById('ai-quick-chips');

  if (!orb || !chatWin || !msgBox) return;

  const history = [];
  let isBusy = false;

  // 1. Freely Movable AssistiveTouch Drag + Snap Physics
  let isDragging = false;
  let moved = false;
  let startX = 0, startY = 0, origLeft = 0, origTop = 0;

  const clampOrbToViewport = () => {
    if (!orb.style.left || orb.style.left === 'auto') return;
    const rect = orb.getBoundingClientRect();
    const maxY = Math.max(16, window.innerHeight - rect.height - 16);
    const snapLeft = rect.left + rect.width / 2 < window.innerWidth / 2
      ? 16
      : window.innerWidth - rect.width - 16;
    orb.style.left = `${snapLeft}px`;
    orb.style.top = `${Math.max(76, Math.min(maxY, rect.top))}px`;
    chatWin.style.left = snapLeft < 100 ? '16px' : 'auto';
    chatWin.style.right = snapLeft < 100 ? 'auto' : '16px';
  };

  window.addEventListener('resize', clampOrbToViewport);

  orb.addEventListener('pointerdown', (e) => {
    isDragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    const rect = orb.getBoundingClientRect();
    origLeft = rect.left;
    origTop = rect.top;
    orb.style.transition = 'none';
    orb.setPointerCapture(e.pointerId);
  });

  orb.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;

    const maxX = window.innerWidth - orb.offsetWidth - 10;
    const maxY = window.innerHeight - orb.offsetHeight - 10;
    const nextX = Math.max(10, Math.min(maxX, origLeft + dx));
    const nextY = Math.max(10, Math.min(maxY, origTop + dy));

    orb.style.left = `${nextX}px`;
    orb.style.top = `${nextY}px`;
    orb.style.right = 'auto';
    orb.style.bottom = 'auto';
  });

  orb.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    try { orb.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    orb.style.transition = 'left 0.25s ease, top 0.25s ease';

    const rect = orb.getBoundingClientRect();
    const snapLeft = rect.left + rect.width / 2 < window.innerWidth / 2
      ? 16
      : window.innerWidth - rect.width - 16;
    const clampedTop = Math.max(76, Math.min(window.innerHeight - rect.height - 16, rect.top));
    orb.style.left = `${snapLeft}px`;
    orb.style.top = `${clampedTop}px`;

    chatWin.style.left = snapLeft < 100 ? '16px' : 'auto';
    chatWin.style.right = snapLeft < 100 ? 'auto' : '16px';

    if (!moved) {
      chatWin.classList.toggle('hidden');
      if (!chatWin.classList.contains('hidden')) input?.focus();
    }
  });

  closeBtn?.addEventListener('click', () => chatWin.classList.add('hidden'));

  // 2. Chat UI Helpers
  const appendMsg = (text, sender = 'bot', extraClass = '') => {
    const div = document.createElement('div');
    div.className = `ai-msg ${sender}${extraClass ? ` ${extraClass}` : ''}`;
    div.textContent = text;
    msgBox.appendChild(div);
    msgBox.scrollTop = msgBox.scrollHeight;
    return div;
  };

  const resetChat = () => {
    msgBox.innerHTML = '';
    history.length = 0;
    appendMsg(
      `Hi! Drag me anywhere. Ask about Sami (UET Peshawar, Flight App, Godot, ${THEMES.length} themes, modules, CV) or any tech question!`,
      'bot'
    );
  };

  clearBtn?.addEventListener('click', resetChat);

  // 3. Expanded Local Knowledge Base (instant answers + offline reliability)
  const getPersonalAnswer = (query) => {
    const q = query.toLowerCase().trim();

    if (/^(hi|hello|hey|salam|assalam|aoa)\b/.test(q)) {
      return `Hello! I'm Sami Ullah's AI Assistant. Ask me about Sami's education at UET Peshawar, his Flight Booking System, Godot game, teaching experience, the ${THEMES.length} themes, or any general tech question!`;
    }
    if (q.includes('theme') || q.includes('dark mode') || q.includes('light mode') || q.includes('vista') || q.includes('dracula') || q.includes('gruvbox')) {
      return `This portfolio includes ${THEMES.length} switchable themes across 4 categories: Retro OS (Windows XP, 95, Vista Aero, macOS Aqua, Ubuntu, DOS Amber), Futuristic (Cyber Neon, Blade Runner, Holo Glass, Cyber Samurai & more), Minimal & Editorial (Warm Sepia, Forest Paper, Slate Daylight, Espresso & more), and Developer IDEs (Dracula, Catppuccin Mocha, Gruvbox, Tokyo Night). Try the Themes drawer or Theme Studio!`;
    }
    if (q.includes('module') || q.includes('playground') || q.includes('arcade') || q.includes('snake') || q.includes('achievement') || q.includes('radar') || q.includes('studio')) {
      return `SAMI.OS includes a live Theme Studio (custom accent, font, radius, blur & CSS export), an interactive JS Code Playground, a Skill Radar & Project Comparison view, an Arcade (Retro Snake + Code Typing Test), and an Achievement tracker.`;
    }
    if (q.includes('cert') || q.includes('course') || q.includes('hp life') || q.includes('seminar')) {
      return `Certifications: ${PROFILE.coursework.slice(0, 3).map(c => c.title).join(' • ')}. Seminars attended include Drugs Free Peshawar, Environmental Conservation, and Entrepreneurship: The Only Hope.`;
    }
    if (q.includes('reference') || q.includes('akhtar')) {
      return `Reference: Dr. Akhtar Ali (Director, MIMS School & College) — commended Sami's classroom leadership, STEM instruction, and administrative organization.`;
    }
    if (q.includes('cv') || q.includes('resume')) {
      return `You can preview or download Sami's CV directly from the Hero section ("Preview CV" button -> assets/resume.pdf).`;
    }
    if (q.includes('godot') || q.includes('isometric') || q.includes('your game') || q.includes('game dev')) {
      return `Sami is building a 2D Isometric Game in Godot Engine using GDScript, Y-sorted tilemaps, state-machine logic, and custom diagonal vector movement.`;
    }
    if (q.includes('your project') || q.includes('projects') || q.includes('flight') || q.includes('portfolio')) {
      const list = PROJECTS.map(p => p.title).join(' • ');
      return `Featured live project: Flight Booking System (https://samiullah838.github.io/flight-booking/). All projects: ${list}.`;
    }
    if (q.includes('your skill') || q.includes('skills') || q.includes('tech stack') || q.includes('languages')) {
      return `Technical skills: C++, Python, JavaScript (ES6+), HTML5, CSS3, Basic Java, Supabase/SQL, Git/GitHub Pages, and Godot (GDScript). Spoken languages: ${PROFILE.spokenLanguages.join(', ')}.`;
    }
    if (q.includes('experience') || q.includes('teach') || q.includes('mims') || q.includes('job') || q.includes('work')) {
      return `Sami worked at MIMS School & College System as a STEM Teacher (Physics, Maths, Chemistry, English for Grades 6–10, Nov 2025–Feb 2026) and in School Administration (Oct–Nov 2025).`;
    }
    if (q.includes('sami') || q.includes('about') || q.includes('who are you') || q.includes('education') || q.includes('university') || q.includes('uet')) {
      return `${PROFILE.name} is a BS Computer Science student at UET Peshawar (2026–Present) and a former STEM Educator at MIMS School & College System. He builds full-stack web apps, C++/Python logic tools, and 2D isometric Godot games.`;
    }
    if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('hire') || q.includes('whatsapp') || q.includes('linkedin') || q.includes('github')) {
      return `Email: ${PROFILE.email} | Phone/WhatsApp: ${PROFILE.phone} | GitHub: github.com/${PROFILE.handle} | Location: ${PROFILE.location}.`;
    }
    return null;
  };

  // Try /api/chat first (works on both Vercel & Netlify via netlify.toml), then /.netlify/functions/chat
  const callAiBackend = async (question) => {
    const endpoints = ['/api/chat', '/.netlify/functions/chat'];
    let lastError = 'AI service unreachable';

    for (const url of endpoints) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: question, history: history.slice(-6) })
        });

        // If 404 on first endpoint, try the fallback endpoint
        if (res.status === 404 && url !== endpoints[endpoints.length - 1]) {
          continue;
        }

        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          lastError = `Endpoint returned HTTP ${res.status}`;
          continue;
        }

        const data = await res.json();
        if (data?.reply) {
          return { ok: res.ok, reply: data.reply };
        }
        lastError = data?.error || `Server returned status ${res.status}`;
      } catch (err) {
        lastError = err.message;
      }
    }

    return {
      ok: false,
      reply: `Live Gemini AI isn't available in this environment (${lastError}). When deployed on Netlify or Vercel with GEMINI_API_KEY set, general Q&A works automatically. For now, try asking about Sami's projects, skills, Godot game, ${THEMES.length} themes, certifications, or contact info!`
    };
  };

  const handleAsk = async (rawQuestion) => {
    const question = rawQuestion.trim();
    if (!question || isBusy) return;

    appendMsg(question, 'user');
    window.dispatchEvent(new CustomEvent('sami:achievement', { detail: { id: 'ai-curious' } }));

    const personalReply = getPersonalAnswer(question);
    if (personalReply) {
      history.push({ role: 'user', text: question }, { role: 'model', text: personalReply });
      setTimeout(() => appendMsg(personalReply, 'bot'), 180);
      return;
    }

    isBusy = true;
    const thinking = appendMsg('Thinking...', 'bot', 'ai-thinking');
    const result = await callAiBackend(question);
    thinking.classList.remove('ai-thinking');
    thinking.textContent = result.reply;

    if (result.ok) {
      history.push({ role: 'user', text: question }, { role: 'model', text: result.reply });
    }
    isBusy = false;
  };

  resetChat();
  ['About Sami', 'Flight Project', 'Godot Game', 'Skills', 'Themes', 'Modules', 'Contact'].forEach(label => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'ai-chip';
    chip.textContent = label;
    chip.addEventListener('click', () => handleAsk(label));
    chipsBox?.appendChild(chip);
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    handleAsk(val);
  });
}
