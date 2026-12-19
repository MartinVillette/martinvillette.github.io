import { allItems } from './projects.js';
import { itemById } from '../core/flights.js';

// shown first on the projects page and in the 30 seconds page
export const featuredIds = ['potage', 'park-a-paris', 'trading'];

const newestIds = [
  'animenikki',
  'car-game',
  'workflow-executor',
  'tech-watch',
  'wine',
  'eco-rag',
  'pokemon-ar',
  'cooling-table',
  'zombie',
  'japanese-app',
  'event-app',
  'drone',
  'bubulle',
  'wildfire',
  'pathfinder',
];

export const projects = featuredIds.concat(newestIds).map(itemById);
const projectCount = allItems.filter((item) => item.kind === 'project').length;
if (projects.length !== projectCount) throw new Error('Every project needs a place in the lists above');

// [dates, place, what]
export const workHistory = [
  ['Oct 2026 to now', 'Amazon Luxembourg', 'Software Development Engineer, Sub-Same-Day Grocery'],
  [
    'Apr to Sep 2026',
    'Amazon Luxembourg',
    'SDE intern: a custom workflow executor, reinforced by agents',
  ],
  ['From Oct 2025', 'Park à Paris', 'Freelance, full stack: a parking app, all the way to production'],
  ['Jul 2024', 'SFAAT', 'Engineering intern: a hydraulic cooling table for batteries'],
];

export const education = [
  ['2025 to 2026', 'Université Lyon 1', 'Master in AI, double degree: LLMs and agents'],
  ['2025', 'Keio University, Tokyo', 'Six-month exchange: computer vision, mixed reality'],
  ['2023 to 2026', 'École Centrale de Lyon', 'Engineering degree (master’s level), general engineering'],
  ['2020 to 2023', 'Lycée Bellevue, Toulouse', 'Preparatory classes: undergraduate maths and physics'],
];

export const skills = [
  ['Code', 'Python, Java, TypeScript, C++, Kotlin, SQL'],
  ['Frameworks', 'React, React Native, Django, Firebase, Unity, Godot, Three.js'],
  ['AI', 'PyTorch, RAG, LLMs and agents'],
  ['Languages', 'French (native), English (fluent), German and Japanese (basics)'],
];
