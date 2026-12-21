import { showToast } from './uiEffects.js';

const SNIPPETS = [
  {
    id: 'iso-math',
    label: 'Isometric Movement (Godot Math)',
    code: `// Convert WASD input vector to 2D Isometric velocity
function toIsometric(inputX, inputY, speed = 220) {
  const isoX = inputX - inputY;
  const isoY = (inputX + inputY) * 0.5;
  const mag = Math.hypot(isoX, isoY) || 1;
  return {
    x: Number(((isoX / mag) * speed).toFixed(2)),
    y: Number(((isoY / mag) * speed).toFixed(2))
  };
}

console.log("Move Right:", toIsometric(1, 0));
console.log("Move Up-Right:", toIsometric(1, -1));
console.log("Move Down:", toIsometric(0, 1));`
  },
  {
    id: 'flight-seats',
    label: 'Flight Seat Allocator',
    code: `// Mini First & Economy seat counter demo
const seats = [
  { id: "1A", cabin: "First", booked: true },
  { id: "1B", cabin: "First", booked: false },
  { id: "12A", cabin: "Economy", booked: false },
  { id: "12B", cabin: "Economy", booked: true },
  { id: "12C", cabin: "Economy", booked: false }
];

const available = seats.filter(s => !s.booked);
console.log("Total Seats:", seats.length);
console.log("Booked:", seats.length - available.length);
console.log("Available IDs:", available.map(s => s.id + " (" + s.cabin + ")").join(", "));`
  },
  {
    id: 'primes-fib',
    label: 'Primes & Fibonacci Solver',
    code: `// Generate Fibonacci sequence & check prime numbers
function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

const fib = [0, 1];
for (let i = 2; i < 12; i++) fib.push(fib[i - 1] + fib[i - 2]);

console.log("Fibonacci (12):", fib.join(", "));
console.log("Prime Fib numbers:", fib.filter(isPrime).join(", "));`
  },
  {
    id: 'theme-palette',
    label: 'Random Hex Contrast Check',
    code: `// Quick WCAG relative luminance check
function luminance(hex) {
  const rgb = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

for (const color of ["#00f5d4", "#ff7b00", "#bd93f9", "#1e1e2e"]) {
  const lum = luminance(color);
  console.log(color, "-> luminance:", lum.toFixed(3), "| text:", lum > 0.35 ? "dark" : "light");
}`
  }
];

function createSandboxRunner(code, onLog, onDone) {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('sandbox', 'allow-scripts');
  iframe.style.display = 'none';

  const token = `pg_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  let finished = false;

  const cleanup = () => {
    if (finished) return;
    finished = true;
    window.removeEventListener('message', handleMsg);
    clearTimeout(timer);
    iframe.remove();
    onDone();
  };

  const handleMsg = (event) => {
    if (event.source !== iframe.contentWindow || !event.data || event.data.token !== token) return;
    if (event.data.type === 'log') {
      onLog(event.data.level || 'info', event.data.text);
    } else if (event.data.type === 'done') {
      cleanup();
    }
  };

  window.addEventListener('message', handleMsg);

  const safeCode = code.replace(/<\/script>/gi, '<\\/script>');
  iframe.srcdoc = `<!DOCTYPE html><html><body><script>
    const TOKEN = ${JSON.stringify(token)};
    const fmt = (v) => {
      if (typeof v === 'object' && v !== null) {
        try { return JSON.stringify(v); } catch { return String(v); }
      }
      return String(v);
    };
    const send = (level, args) => parent.postMessage({ token: TOKEN, type: 'log', level, text: args.map(fmt).join(' ') }, '*');
    console.log = (...a) => send('info', a);
    console.warn = (...a) => send('warn', a);
    console.error = (...a) => send('error', a);
    try {
      (function() {
        ${safeCode}
      })();
    } catch (err) {
      send('error', [err.name + ': ' + err.message]);
    } finally {
      parent.postMessage({ token: TOKEN, type: 'done' }, '*');
    }
  <\/script></body></html>`;

  const timer = setTimeout(() => {
    onLog('error', 'Execution timed out (3s safety limit).');
    cleanup();
  }, 3000);

  document.body.appendChild(iframe);
}

export function initCodePlayground() {
  const select = document.getElementById('pg-preset');
  const editor = document.getElementById('pg-editor');
  const output = document.getElementById('pg-output');
  const runBtn = document.getElementById('pg-run');
  const copyBtn = document.getElementById('pg-copy');
  const resetBtn = document.getElementById('pg-reset');
  const clearBtn = document.getElementById('pg-clear');

  if (!select || !editor || !output || !runBtn) return;

  SNIPPETS.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.label;
    select.appendChild(opt);
  });

  const getCurrentPreset = () => SNIPPETS.find(s => s.id === select.value) || SNIPPETS[0];

  const loadPreset = () => {
    editor.value = getCurrentPreset().code;
    output.innerHTML = `<div class="pg-line muted">Ready — press "Run Code" (or Ctrl+Enter).</div>`;
  };

  const appendOut = (level, text) => {
    const div = document.createElement('div');
    div.className = `pg-line ${level}`;
    div.textContent = level === 'error' ? `✕ ${text}` : level === 'warn' ? `⚠ ${text}` : `> ${text}`;
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
  };

  const runCode = () => {
    output.innerHTML = '';
    runBtn.disabled = true;
    runBtn.textContent = 'Running...';

    let hasOutput = false;
    createSandboxRunner(
      editor.value,
      (level, text) => {
        hasOutput = true;
        appendOut(level, text);
      },
      () => {
        if (!hasOutput) appendOut('muted', 'Executed with no console output.');
        runBtn.disabled = false;
        runBtn.textContent = '▶ Run Code';
      }
    );

    window.dispatchEvent(new CustomEvent('sami:achievement', { detail: { id: 'code-runner' } }));
  };

  select.addEventListener('change', loadPreset);
  runBtn.addEventListener('click', runCode);
  resetBtn?.addEventListener('click', () => {
    loadPreset();
    showToast('Snippet reset.');
  });
  clearBtn?.addEventListener('click', () => {
    output.innerHTML = '<div class="pg-line muted">Console cleared.</div>';
  });
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard?.writeText(editor.value);
      showToast('Code copied to clipboard!');
    } catch {
      showToast('Select and copy from editor.');
    }
  });

  editor.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runCode();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.value = `${editor.value.slice(0, start)}  ${editor.value.slice(end)}`;
      editor.selectionStart = editor.selectionEnd = start + 2;
    }
  });

  loadPreset();
}
