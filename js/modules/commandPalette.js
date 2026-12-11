import { THEMES } from '../data/themesData.js';
import { PROFILE } from '../data/profileData.js';
import { PROJECTS } from '../data/projectsData.js';
import { applyTheme } from './themeEngine.js';

export function initCommandPalette() {
  const modal = document.getElementById('cmd-modal');
  const trigger = document.getElementById('cmd-trigger');
  const closeBtn = document.getElementById('close-cmd');
  const input = document.getElementById('cmd-input');
  const resultsList = document.getElementById('cmd-results');

  const commands = [
    { label: 'Go to: Hero / Home', action: () => (location.hash = '#hero') },
    { label: 'Go to: About & Metrics', action: () => (location.hash = '#about') },
    { label: 'Go to: Skills & Tech Stack', action: () => (location.hash = '#skills') },
    { label: 'Go to: Projects & Godot Game', action: () => (location.hash = '#projects') },
    { label: 'Go to: Interactive Terminal', action: () => (location.hash = '#lab') },
    { label: 'Go to: Contact Form', action: () => (location.hash = '#contact') },
    ...THEMES.map(t => ({
      label: `Theme: Switch to ${t.name}`,
      action: () => applyTheme(t.id)
    }))
  ];

  const renderCommands = (filter = '') => {
    resultsList.innerHTML = '';
    const q = filter.toLowerCase();
    commands
      .filter(c => c.label.toLowerCase().includes(q))
      .forEach(cmd => {
        const li = document.createElement('li');
        li.textContent = cmd.label;
        li.addEventListener('click', () => {
          cmd.action();
          modal.classList.add('hidden');
        });
        resultsList.appendChild(li);
      });
  };

  const openModal = () => {
    modal.classList.remove('hidden');
    input.value = '';
    renderCommands();
    input.focus();
  };

  trigger?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));
  input?.addEventListener('input', (e) => renderCommands(e.target.value));

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      modal.classList.contains('hidden') ? openModal() : modal.classList.add('hidden');
    } else if (e.key === 'Escape') {
      modal.classList.add('hidden');
    }
  });
}

export function initTerminal() {
  const output = document.getElementById('terminal-output');
  const input = document.getElementById('terminal-input');
  if (!output || !input) return;

  const printLine = (text) => {
    const p = document.createElement('p');
    p.style.marginBottom = '0.35rem';
    p.textContent = text;
    output.appendChild(p);
    output.scrollTop = output.scrollHeight;
  };

  printLine('SAMI.OS Terminal [Version 2026.1] — Type "help" for available commands.');

  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const raw = input.value.trim();
    input.value = '';
    if (!raw) return;

    printLine(`guest@sami-os:~$ ${raw}`);
    const [cmd, arg] = raw.toLowerCase().split(' ');

    if (cmd === 'help') {
      printLine('Commands: about | projects | godot | themes | theme <id> | clear');
    } else if (cmd === 'about') {
      printLine(`${PROFILE.name} — ${PROFILE.bioTabs.story}`);
    } else if (cmd === 'projects') {
      PROJECTS.forEach(p => printLine(`• ${p.title} [${p.tech.join(', ')}]`));
    } else if (cmd === 'godot') {
      printLine('In-Dev: 2D Isometric Action Game built in Godot Engine with GDScript & Y-sorted tiles.');
    } else if (cmd === 'themes') {
      printLine(`Available IDs: ${THEMES.map(t => t.id).join(', ')}`);
    } else if (cmd === 'theme' && arg) {
      applyTheme(arg);
      printLine(`Theme switched to: ${arg}`);
    } else if (cmd === 'clear') {
      output.innerHTML = '';
    } else {
      printLine(`Command not found: "${cmd}". Type "help".`);
    }
  });
}
