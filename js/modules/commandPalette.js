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
    { label: 'Go to: Skills & Radar Chart', action: () => (location.hash = '#skills') },
    { label: 'Go to: Projects & Comparison', action: () => (location.hash = '#projects') },
    { label: 'Go to: Project Comparison Diff', action: () => (location.hash = '#project-compare') },
    { label: 'Go to: Theme Studio', action: () => (location.hash = '#studio') },
    { label: 'Go to: Live Code Playground', action: () => (location.hash = '#playground') },
    { label: 'Go to: Mini-Game Arcade', action: () => (location.hash = '#arcade') },
    { label: 'Go to: Achievements Tracker', action: () => (location.hash = '#achievements') },
    { label: 'Go to: Interactive Terminal', action: () => (location.hash = '#lab') },
    { label: 'Go to: Contact Form', action: () => (location.hash = '#contact') },
    ...THEMES.map(t => ({
      label: `Theme [${t.category}]: ${t.name}`,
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

  printLine(`SAMI.OS Terminal [Version 2026.2 | ${THEMES.length} Themes] — Type "help" for commands.`);

  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const raw = input.value.trim();
    input.value = '';
    if (!raw) return;

    printLine(`guest@sami-os:~$ ${raw}`);
    window.dispatchEvent(new CustomEvent('sami:achievement', { detail: { id: 'hacker-mode' } }));

    const [cmd, arg] = raw.toLowerCase().split(/\s+/);

    if (cmd === 'help') {
      printLine('Commands: about | projects | godot | themes | theme <id> | studio | playground | arcade | achievements | radar | compare | coffee | clear');
    } else if (cmd === 'about') {
      printLine(`${PROFILE.name} — ${PROFILE.bioTabs.story}`);
    } else if (cmd === 'projects') {
      PROJECTS.forEach(p => printLine(`• ${p.title} [${p.tech.join(', ')}]`));
    } else if (cmd === 'godot') {
      printLine('In-Dev: 2D Isometric Action Game built in Godot Engine with GDScript & Y-sorted tiles.');
    } else if (cmd === 'themes') {
      printLine(`Available (${THEMES.length}): ${THEMES.map(t => t.id).join(', ')}`);
    } else if (cmd === 'theme' && arg) {
      const match = THEMES.find(t => t.id === arg || t.name.toLowerCase().includes(arg));
      if (match) {
        applyTheme(match.id);
        printLine(`Theme switched to: ${match.name} (${match.id})`);
      } else {
        printLine(`Unknown theme "${arg}". Type "themes" to see all ${THEMES.length} IDs.`);
      }
    } else if (['studio', 'playground', 'arcade', 'achievements', 'compare'].includes(cmd)) {
      location.hash = `#${cmd === 'compare' ? 'project-compare' : cmd}`;
      printLine(`Navigating to #${cmd}...`);
    } else if (cmd === 'radar') {
      location.hash = '#skills';
      printLine('Navigating to Skill Radar...');
    } else if (cmd === 'matrix') {
      applyTheme('matrix-terminal');
      printLine('Wake up, Neo... Matrix Terminal activated.');
    } else if (cmd === 'coffee') {
      applyTheme('espresso');
      window.dispatchEvent(new CustomEvent('sami:achievement', { detail: { id: 'konami-master' } }));
      printLine('☕ Brewed Espresso theme & unlocked Secret Code achievement!');
    } else if (cmd === 'clear') {
      output.innerHTML = '';
    } else {
      printLine(`Command not found: "${cmd}". Type "help".`);
    }
  });
}
