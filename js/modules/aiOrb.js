import { PROFILE } from '../data/profileData.js';

export function initAiOrb() {
  const orb = document.getElementById('ai-orb');
  const chatWin = document.getElementById('ai-chat-window');
  const closeBtn = document.getElementById('close-ai-chat');
  const form = document.getElementById('ai-form');
  const input = document.getElementById('ai-input');
  const msgBox = document.getElementById('ai-messages');
  const chipsBox = document.getElementById('ai-quick-chips');

  if (!orb || !chatWin) return;

  // 1. Freely Movable AssistiveTouch Drag + Snap Physics
  let isDragging = false;
  let moved = false;
  let startX = 0, startY = 0, origLeft = 0, origTop = 0;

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
    orb.releasePointerCapture(e.pointerId);
    orb.style.transition = 'left 0.25s ease, top 0.25s ease';

    const rect = orb.getBoundingClientRect();
    const snapLeft = rect.left + rect.width / 2 < window.innerWidth / 2
      ? 16
      : window.innerWidth - rect.width - 16;
    orb.style.left = `${snapLeft}px`;

    chatWin.style.left = snapLeft < 100 ? '16px' : 'auto';
    chatWin.style.right = snapLeft < 100 ? 'auto' : '16px';

    if (!moved) {
      chatWin.classList.toggle('hidden');
      if (!chatWin.classList.contains('hidden')) input.focus();
    }
  });

  closeBtn?.addEventListener('click', () => chatWin.classList.add('hidden'));
  // 2. Chat UI Helpers & Smart Personal + General Answer Engine
  const appendMsg = (text, sender = 'bot') => {
    const div = document.createElement('div');
    div.className = `ai-msg ${sender}`;
    div.textContent = text;
    msgBox.appendChild(div);
    msgBox.scrollTop = msgBox.scrollHeight;
    return div;
  };

  const getPersonalAnswer = (query) => {
    const q = query.toLowerCase().trim();

    if (/^(hi|hello|hey|salam|assalam)/.test(q)) {
      return `Hello! I'm Sami Ullah's AI Assistant. Ask me about Sami's education at UET Peshawar, his Flight Booking System, Godot game, teaching experience, or any general tech question!`;
    }
    if (q.includes('sami') || q.includes('about you') || q.includes('who are you') || q.includes('education') || q.includes('university')) {
      return `${PROFILE.name} is a BS Computer Science student at UET Peshawar (2026–Present) and a former STEM Educator at MIMS School & College System. He builds full-stack web apps, C++/Python programs, and 2D isometric Godot games.`;
    }
    if (q.includes('godot') || q.includes('isometric') || q.includes('your game')) {
      return `Sami is building a 2D Isometric Game in Godot Engine using GDScript, Y-sorted tilemaps, and custom movement mechanics.`;
    }
    if (q.includes('your project') || q.includes('flight') || q.includes('portfolio')) {
      return `Sami's featured live project is the Flight Booking System (First & Economy Class seat map, multi-passenger booking, search & cancel by Booking ID): https://samiullah838.github.io/flight-booking/`;
    }
    if (q.includes('your skill') || q.includes('tech stack') || q.includes('languages')) {
      return `Technical skills: C++, Python, JavaScript (ES6+), HTML5, CSS3, Basic Java, Supabase/SQL, and Godot (GDScript). Spoken languages: Pashto, Urdu, English, Turkish, and German.`;
    }
    if (q.includes('experience') || q.includes('teach') || q.includes('mims')) {
      return `Sami worked at MIMS School & College System as a STEM Teacher (Physics, Maths, Chemistry, English for Grades 6–10) from Nov 2025–Feb 2026 and in School Administration from Oct–Nov 2025.`;
    }
    if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('hire')) {
      return `Email: ${PROFILE.email} | Phone/WhatsApp: ${PROFILE.phone} | Location: ${PROFILE.location}.`;
    }
    return null;
  };

  const handleAsk = async (question) => {
    if (!question.trim()) return;
    appendMsg(question, 'user');

    const personalReply = getPersonalAnswer(question);
    if (personalReply) {
      setTimeout(() => appendMsg(personalReply, 'bot'), 200);
      return;
    }

    const thinking = appendMsg('Thinking...', 'bot');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question })
      });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      thinking.textContent = data.reply || 'No response received.';
    } catch {
      thinking.textContent = `To answer general questions like "${question}", deploy this folder to Vercel and add your free GEMINI_API_KEY in Vercel Environment Variables!`;
    }
  };

  appendMsg("Hi! Drag me anywhere. Ask about Sami (UET Peshawar, Flight App, Godot, CV) or any general question!", 'bot');
  ['About Sami', 'Flight Project', 'Godot Game', 'Skills', 'Contact'].forEach(label => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'ai-chip';
    chip.textContent = label;
    chip.addEventListener('click', () => handleAsk(label));
    chipsBox.appendChild(chip);
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    handleAsk(val);
  });
}
