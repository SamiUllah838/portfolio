import { showToast } from './uiEffects.js';

const ACH_KEY = 'sami-os-achievements';
const SNAKE_BEST_KEY = 'sami-os-snake-best';

export const ACHIEVEMENTS = [
  { id: 'theme-explorer', icon: '🎨', title: 'Theme Explorer', desc: 'Try 3 different portfolio themes.' },
  { id: 'theme-collector', icon: '🌈', title: 'Palette Collector', desc: 'Explore 10 different themes.' },
  { id: 'time-traveler', icon: '💾', title: 'Time Traveler', desc: 'Switch to a Retro OS theme.' },
  { id: 'ide-vibes', icon: '🧑‍💻', title: 'IDE Vibes', desc: 'Activate a Developer palette.' },
  { id: 'studio-designer', icon: '🎛', title: 'Theme Designer', desc: 'Customize settings in Theme Studio.' },
  { id: 'code-runner', icon: '⚡', title: 'Code Runner', desc: 'Execute code in the Playground.' },
  { id: 'hacker-mode', icon: '⌨', title: 'Terminal Operator', desc: 'Run a command in SAMI.OS CLI.' },
  { id: 'ai-curious', icon: '🤖', title: 'AI Curious', desc: 'Ask Sami\'s AI Assistant a question.' },
  { id: 'project-inspector', icon: '🔍', title: 'Architecture Reviewer', desc: 'Inspect a project case study.' },
  { id: 'arcade-gamer', icon: '🕹', title: 'Arcade Player', desc: 'Play Snake or the Typing Test.' },
  { id: 'konami-master', icon: '🏆', title: 'Secret Code', desc: 'Enter ↑↑↓↓←→←→BA or run "coffee".' }
];

function loadUnlocked() {
  try {
    return new Set(JSON.parse(localStorage.getItem(ACH_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

function saveUnlocked(set) {
  try {
    localStorage.setItem(ACH_KEY, JSON.stringify([...set]));
  } catch {
    // ignore storage errors
  }
}

export function initArcadeAndAchievements() {
  const unlocked = loadUnlocked();
  const achGrid = document.getElementById('achievements-grid');
  const achCount = document.getElementById('achievements-count');
  const achBar = document.getElementById('achievements-bar-fill');
  const resetAchBtn = document.getElementById('reset-achievements-btn');

  const renderAchievements = () => {
    const total = ACHIEVEMENTS.length;
    const count = ACHIEVEMENTS.filter(a => unlocked.has(a.id)).length;
    if (achCount) achCount.textContent = `${count} / ${total} Unlocked`;
    if (achBar) achBar.style.width = `${Math.round((count / total) * 100)}%`;

    if (!achGrid) return;
    achGrid.innerHTML = '';
    ACHIEVEMENTS.forEach(item => {
      const done = unlocked.has(item.id);
      const card = document.createElement('div');
      card.className = `ach-card${done ? ' unlocked' : ''}`;
      card.innerHTML = `
        <div class="ach-icon">${done ? item.icon : '🔒'}</div>
        <div>
          <div class="ach-title">${item.title}</div>
          <div class="ach-desc">${item.desc}</div>
        </div>
      `;
      achGrid.appendChild(card);
    });
  };

  const unlock = (id) => {
    if (!id || unlocked.has(id)) return;
    const meta = ACHIEVEMENTS.find(a => a.id === id);
    if (!meta) return;
    unlocked.add(id);
    saveUnlocked(unlocked);
    renderAchievements();
    showToast(`Achievement Unlocked: ${meta.icon} ${meta.title}`);
  };

  window.addEventListener('sami:achievement', (e) => unlock(e.detail?.id));

  resetAchBtn?.addEventListener('click', () => {
    unlocked.clear();
    saveUnlocked(unlocked);
    renderAchievements();
    showToast('Achievements reset.');
  });

  // Konami Code Easter Egg
  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kIdx = 0;
  document.addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === konami[kIdx]) {
      kIdx++;
      if (kIdx === konami.length) {
        kIdx = 0;
        unlock('konami-master');
      }
    } else {
      kIdx = 0;
    }
  });

  renderAchievements();

  // Arcade Tab Switcher
  document.querySelectorAll('#arcade-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#arcade-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.game;
      document.getElementById('game-snake-pane')?.classList.toggle('hidden', target !== 'snake');
      document.getElementById('game-typing-pane')?.classList.toggle('hidden', target !== 'typing');
    });
  });

  initSnakeGame(() => unlock('arcade-gamer'));
  initTypingTest(() => unlock('arcade-gamer'));
}

function initSnakeGame(onPlay) {
  const canvas = document.getElementById('snake-canvas');
  const startBtn = document.getElementById('snake-start-btn');
  const scoreEl = document.getElementById('snake-score');
  const bestEl = document.getElementById('snake-best');
  const statusEl = document.getElementById('snake-status');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const gridSize = 15;
  const tile = canvas.width / gridSize;

  let snake = [{ x: 7, y: 7 }];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = { x: 11, y: 7 };
  let score = 0;
  let best = Number(localStorage.getItem(SNAKE_BEST_KEY) || 0);
  let timer = null;
  let running = false;

  if (bestEl) bestEl.textContent = String(best);

  const spawnFood = () => {
    let candidate;
    do {
      candidate = {
        x: Math.floor(Math.random() * gridSize),
        y: Math.floor(Math.random() * gridSize)
      };
    } while (snake.some(s => s.x === candidate.x && s.y === candidate.y));
    food = candidate;
  };

  const draw = () => {
    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue('--bg-secondary').trim() || '#0f1420';
    const accent = styles.getPropertyValue('--accent-primary').trim() || '#00f5d4';
    const accent2 = styles.getPropertyValue('--accent-secondary').trim() || '#f97316';
    const muted = styles.getPropertyValue('--border-color').trim() || 'rgba(255,255,255,0.08)';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid
    ctx.strokeStyle = muted;
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(i * tile, 0);
      ctx.lineTo(i * tile, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * tile);
      ctx.lineTo(canvas.width, i * tile);
      ctx.stroke();
    }

    // Food
    ctx.fillStyle = accent2;
    ctx.beginPath();
    ctx.arc(food.x * tile + tile / 2, food.y * tile + tile / 2, tile * 0.36, 0, Math.PI * 2);
    ctx.fill();

    // Snake
    snake.forEach((seg, idx) => {
      ctx.fillStyle = accent;
      ctx.globalAlpha = idx === 0 ? 1 : Math.max(0.42, 0.9 - idx * 0.04);
      ctx.fillRect(seg.x * tile + 1.5, seg.y * tile + 1.5, tile - 3, tile - 3);
    });
    ctx.globalAlpha = 1;
  };

  const stopGame = (msg) => {
    clearInterval(timer);
    timer = null;
    running = false;
    if (statusEl) statusEl.textContent = msg;
    if (startBtn) startBtn.textContent = 'Play Again';
  };

  const tick = () => {
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (head.x < 0 || head.y < 0 || head.x >= gridSize || head.y >= gridSize ||
        snake.some(s => s.x === head.x && s.y === head.y)) {
      stopGame(`Game Over! Score: ${score}`);
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      if (scoreEl) scoreEl.textContent = String(score);
      if (score > best) {
        best = score;
        localStorage.setItem(SNAKE_BEST_KEY, String(best));
        if (bestEl) bestEl.textContent = String(best);
      }
      spawnFood();
    } else {
      snake.pop();
    }
    draw();
  };

  const startGame = () => {
    clearInterval(timer);
    snake = [{ x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 }];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    if (scoreEl) scoreEl.textContent = '0';
    if (statusEl) statusEl.textContent = 'Use Arrow Keys / WASD or D-Pad';
    if (startBtn) startBtn.textContent = 'Restart';
    spawnFood();
    running = true;
    draw();
    timer = setInterval(tick, 130);
    onPlay();
  };

  const setDirection = (dx, dy) => {
    if (!running) return;
    if (dx === -dir.x && dy === -dir.y) return;
    nextDir = { x: dx, y: dy };
  };

  document.addEventListener('keydown', (e) => {
    if (!running) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const map = {
      ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
      ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
      ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
      ArrowRight: [1, 0], d: [1, 0], D: [1, 0]
    };
    if (map[e.key]) {
      e.preventDefault();
      setDirection(...map[e.key]);
    }
  });

  document.querySelectorAll('.dpad-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const [dx, dy] = btn.dataset.dir.split(',').map(Number);
      setDirection(dx, dy);
    });
  });

  startBtn?.addEventListener('click', startGame);
  window.addEventListener('sami:themechange', draw);
  window.addEventListener('sami:studioupdate', draw);
  draw();
}

function initTypingTest(onPlay) {
  const promptEl = document.getElementById('typing-prompt');
  const inputEl = document.getElementById('typing-input');
  const wpmEl = document.getElementById('typing-wpm');
  const accEl = document.getElementById('typing-acc');
  const nextBtn = document.getElementById('typing-next-btn');
  if (!promptEl || !inputEl) return;

  const samples = [
    'const theme = localStorage.getItem("sami-os-theme") || "cyber-neon";',
    'velocity = Vector2(dir.x - dir.y, (dir.x + dir.y) * 0.5).normalized();',
    'SELECT * FROM bookings WHERE booking_id = $1 AND status = \'CONFIRMED\';',
    'for (int i = 0; i < n; i++) total += values[i];'
  ];

  let idx = 0;
  let startTime = null;

  const loadSample = () => {
    const text = samples[idx % samples.length];
    promptEl.textContent = text;
    inputEl.value = '';
    inputEl.disabled = false;
    startTime = null;
    if (wpmEl) wpmEl.textContent = '0';
    if (accEl) accEl.textContent = '100%';
  };

  inputEl.addEventListener('input', () => {
    const target = samples[idx % samples.length];
    const typed = inputEl.value;
    if (!startTime && typed.length > 0) {
      startTime = performance.now();
      onPlay();
    }

    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === target[i]) correct++;
    }
    const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;
    const elapsedMin = startTime ? Math.max((performance.now() - startTime) / 60000, 1 / 60) : 1;
    const wpm = Math.round((typed.length / 5) / elapsedMin);

    if (accEl) accEl.textContent = `${accuracy}%`;
    if (wpmEl) wpmEl.textContent = String(wpm);

    if (typed === target) {
      inputEl.disabled = true;
      showToast(`Completed! ${wpm} WPM • ${accuracy}% accuracy`);
    }
  });

  nextBtn?.addEventListener('click', () => {
    idx++;
    loadSample();
    inputEl.focus();
  });

  loadSample();
}
