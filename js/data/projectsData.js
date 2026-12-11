export const PROJECTS = [
  {
    id: 'flight-booking',
    title: 'Flight Booking System (First & Economy Class)',
    category: 'fullstack',
    featured: true,
    summary: 'Interactive seat-reservation web app featuring real-time Total/Booked/Available seat counters, First Class & Economy seat maps, multi-passenger booking, and ticket search/cancellation by Booking ID.',
    architecture: 'Vanilla JavaScript frontend with modular search/cancel handlers connected to a Supabase PostgreSQL backend and deployed live on GitHub Pages.',
    tech: ['JavaScript', 'HTML5/CSS3', 'Supabase', 'PostgreSQL', 'GitHub Pages'],
    liveUrl: 'https://samiullah838.github.io/flight-booking/',
    repoUrl: 'https://github.com',
    snippet: `// Search & Cancel Ticket by Booking ID + Passenger Name
const { data, error } = await supabase
  .from('bookings')
  .select('*')
  .eq('booking_id', bookingId)
  .ilike('passenger_name', passengerName);`
  },
  {
    id: 'godot-isometric-game',
    title: '2D Isometric Game (Godot Engine)',
    category: 'gamedev',
    featured: false,
    summary: 'In-development 2D isometric game featuring Y-sorted depth rendering, directional movement, and tilemap collision mechanics.',
    architecture: 'Built in Godot Engine using GDScript, isometric TileMap layers, and state-machine movement logic.',
    tech: ['Godot Engine', 'GDScript', '2D Isometric', 'Game Logic'],
    liveUrl: '#lab',
    repoUrl: 'https://github.com',
    snippet: `# GDScript 2D Isometric Movement
func _physics_process(delta):
    var dir = Input.get_vector("left", "right", "up", "down")
    velocity = Vector2(dir.x - dir.y, (dir.x + dir.y) * 0.5).normalized() * speed
    move_and_slide()`
  },
  {
    id: 'sami-os-portfolio',
    title: 'SAMI.OS — 50-Module Multi-Theme Portfolio',
    category: 'web',
    featured: false,
    summary: 'Modular portfolio featuring 15 switchable themes (Windows XP, Windows 95, macOS Aqua + 12 modern themes), interactive CLI terminal, and draggable AI assistant.',
    architecture: 'Zero-framework ES6 modules driven by CSS custom properties and local/serverless AI Q&A.',
    tech: ['ES6 Modules', 'CSS Variables', 'AI Orb', 'GitHub / Vercel'],
    liveUrl: '#hero',
    repoUrl: 'https://github.com',
    snippet: `document.documentElement.setAttribute('data-theme', themeId);`
  },
  {
    id: 'cpp-python-toolkit',
    title: 'C++ & Python Problem-Solving Suite',
    category: 'systems',
    featured: false,
    summary: 'Collection of structured C++ and Python programs covering algorithms, data structures, and STEM mathematical solvers.',
    architecture: 'Modular console utilities built with C++ STL and Python.',
    tech: ['C++', 'Python', 'Basic Java', 'Algorithms'],
    liveUrl: '#lab',
    repoUrl: 'https://github.com',
    snippet: `// C++ Modular Algorithm Structure
#include <iostream>
#include <vector>
using namespace std;`
  }
];

export const LAB_EXPERIMENTS = [
  { title: '2D Isometric Godot Prototype', status: 'Active Dev', desc: 'Testing isometric tile collisions, Y-sort depth, and player movement in Godot.' },
  { title: 'Flight Seat Allocation Engine', status: 'Live', desc: 'Real-time First Class & Economy seat tracking with Booking ID lookup.' },
  { title: 'Retro OS CSS Skinning Engine', status: 'Live', desc: 'Authentic Windows XP Luna and Windows 95 window frames built with pure CSS.' }
];
