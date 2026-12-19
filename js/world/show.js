import { state } from '../core/state.js';
import { camera } from './stage.js';
import { chapterGroups } from './parts.js';
import { throwScraps } from './confetti.js';
import { projected } from '../ui/elements.js';

const STAR_TRAIL = { glow: 1, still: 1, r: 0.12, life: 0.55, w: 0.3, h: 0.16 };
const SPARKLE = { glow: 1, still: 1, r: 0.02, life: 0.55, w: 0.3, h: 0.4 };
const shootingStars = [];
const flyingNotes = [];

export function throwShootingStars(x) {
  for (let i = 0; i < 5; i++)
    setTimeout(() => {
      const start = { x: x - 16 + Math.random() * 34, y: 17 + Math.random() * 5, z: -34 };
      shootingStars.push({ t: 0, ...start });
    }, i * 260);
}

export function startSparkles(thing) {
  thing.sp = 3.6;
  thing.sh = thing.h || 7;
}

export function playNotes(x, y, z) {
  ['♪', '♫', '♩', '♬', '♪'].forEach((glyph, i) =>
    setTimeout(() => {
      const el = document.createElement('i');
      el.className = 'note';
      el.textContent = glyph;
      document.body.appendChild(el);
      flyingNotes.push({ el, x: x - 1.4 + i * 0.6, y, z, t: 0, phase: i });
    }, i * 130),
  );
}

function updateShootingStars(dt) {
  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const star = shootingStars[i];
    star.t += dt;
    star.x += dt * 17;
    star.y -= dt * 6.5;
    throwScraps(2, star.x, star.y, star.z, ['#fff6cf', '#ffffff'], STAR_TRAIL);
    if (star.t > 1) shootingStars.splice(i, 1);
  }
}

// the lights run along the tower, which is narrower at the top
function updateSparkles(dt) {
  const towers = chapterGroups.filter((group) => group.visible).flatMap((group) => group.userData.sh || []);
  for (const tower of towers) {
    if (!(tower.sp > 0)) continue;
    tower.sp -= dt;
    for (let i = 0; i < 6; i++) {
      const height = Math.pow(Math.random(), 1.5);
      const width = tower.sh * 0.22 * Math.pow(1 - height, 2.1) + 0.12;
      const x = tower.x + (Math.random() - 0.5) * 2 * width;
      const y = tower.y + height * tower.sh;
      throwScraps(1, x, y, tower.z + width * 0.8, ['#fff3b8', '#ffffff', '#ffd84a'], SPARKLE);
    }
  }
}

function updateNotes(dt) {
  for (let i = flyingNotes.length - 1; i >= 0; i--) {
    const note = flyingNotes[i];
    note.t += dt / 2.3;
    if (note.t >= 1) {
      note.el.remove();
      flyingNotes.splice(i, 1);
      continue;
    }
    const sway = Math.sin(note.t * 7 + note.phase) * 0.2;
    projected.set(note.x + sway, note.y + note.t * 2.4, note.z).project(camera);
    const x = ((projected.x + 1) / 2) * state.width;
    const y = ((1 - projected.y) / 2) * state.height;
    const tilt = Math.sin(note.t * 9 + note.phase) * 14;
    note.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${tilt.toFixed(0)}deg)`;
    note.el.style.opacity = (Math.min(1, note.t * 8) * Math.min(1, (1 - note.t) * 3)).toFixed(2);
  }
}

export function updateShow(dt) {
  updateShootingStars(dt);
  updateSparkles(dt);
  updateNotes(dt);
}
