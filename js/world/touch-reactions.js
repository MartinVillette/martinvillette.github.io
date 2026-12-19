import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { react } from './reactions.js';
import { throwScraps } from './confetti.js';
import { playNotes, startSparkles, throwShootingStars } from './show.js';
import { speak } from '../ui/speech.js';
import { unlockSecret } from '../ui/secrets.js';
import { getLine, nextLine } from '../ui/dialogue.js';

const LEAVES = { v: 0.8, up: 0.5, g: 0.75, life: 3.4, w: 0.13, h: 0.1 };
const BELL_PAPER = { v: 2.6, up: 2.6, g: -0.35, life: 2.6, w: 0.26, h: 0.12 };
const PETALS = { v: 1.6, up: 0.8, g: 0.6, life: 4, r: 1.4, w: 0.14, h: 0.1 };
const LAMP_SPARKS = { glow: 1, still: 1, r: 0.3, life: 0.9, w: 0.12, h: 0.12 };
const CHIMNEY_SMOKE = { v: 0.3, up: 1, g: -0.3, life: 1.6, r: 0.15, w: 0.2, h: 0.16 };
const CANNON_SPARKS = { glow: 1, v: 2, up: 1.4, life: 0.6, r: 0.1, w: 0.1, h: 0.1 };
const RAIN = { v: 0.05, up: -0.4, g: 1.5, flut: 0, life: 2.6, ry: 0.2, rz: 0.3, w: 0.1, h: 0.42 };

// every third touch makes a cloud rain
function touchCloud({ thing, say, body }) {
  react(thing, 'boing', 1.6);
  thing.n++;
  const raining = thing.n % 3 === 0;
  const { x, y, z } = (body || thing.o[0]).position;
  const size = thing.h || 1;
  const drops = { ...RAIN, rx: 1.5 * size, late: raining ? 1.8 : 0.5 };
  throwScraps(raining ? 110 : 22, x, y - 0.4 * size, z, ['#4f9ad8', '#6fb0e6', '#a9d2f2'], drops);
  if (raining) unlockSecret('rain');
  say(raining ? translate('OK, OK!') : nextLine(thing, 'cloud'));
}

function touchPerson({ thing, point, sceneName, say }) {
  if (sceneName === 'games' && thing.o.length && point.y < 0.4) {
    react(thing, 'fall');
    say(nextLine(thing, 'zombie'));
    unlockSecret('zombie');
    return;
  }
  react(thing, 'hop', 0.9);
  say(nextLine(thing, sceneName === 'games' ? 'survivor' : sceneName), 0.1);
}

const touchHandlers = {
  cloud: touchCloud,
  man: touchPerson,
  tree({ thing }) {
    const height = thing.h || 1.6;
    react(thing, 'shake');
    throwScraps(13, thing.x, thing.y + height * 0.8, thing.z, [thing.c], { ...LEAVES, r: height * 0.28 });
  },
  church({ thing }) {
    react(thing, 'boing', 0.35);
    speak(translate('DONG!'), thing.x + 1.1, 6.9, -12.6, null, thing);
    throwScraps(12, thing.x + 1.1, 5.4, -11.6, ['#ffffff', '#f4f1ea'], BELL_PAPER);
  },
  moon({ point, say }) {
    unlockSecret('moon');
    say(getLine('wish'), -4.6);
    throwShootingStars(point.x);
  },
  shrine({ thing }) {
    react(thing, 'boing', 0.3);
    unlockSecret('fortune');
    speak(nextLine(thing, 'omikuji'), thing.x, 2.9, -10.6, null, thing);
    throwScraps(26, thing.x, 3.4, -10.4, ['#f7b6c8', '#fbd0dc', '#f39bb6'], PETALS);
  },
  eiffel({ thing }) {
    unlockSecret('sparkle');
    startSparkles(thing);
  },
  wheel({ say }) {
    state.wheelSpeed = 1;
    unlockSecret('wheel');
    say(translate('Faster!'));
  },
  guitar({ thing }) {
    react(thing, 'shake', 0.35);
    unlockSecret('guitar');
    playNotes(thing.x + 1, 1.2, -7.6);
  },
  cat({ thing, say }) {
    react(thing, 'hop', 0.6);
    unlockSecret('cat');
    say(nextLine(thing, 'cat'), 0.2);
  },
  lamp({ thing }) {
    react(thing, 'shake', 0.5);
    const top = thing.y + (thing.h || 1) + 0.1;
    throwScraps(6, thing.x, top, thing.z, ['#ffe9b0', '#ffd58a'], LAMP_SPARKS);
  },
  house({ thing, say }) {
    react(thing, 'boing', 0.55);
    if (thing.n++ % 2 === 0) say(nextLine(thing, 'house'));
    const roof = thing.y + (thing.h || 2) + 1;
    throwScraps(5, thing.x, roof, thing.z, ['#ffffff', '#e9e4da'], CHIMNEY_SMOKE);
  },
  parasol({ thing }) {
    react(thing, 'shake', 0.7);
  },
  tank({ thing, point, say }) {
    react(thing, 'hop', 0.2);
    say(nextLine(thing, 'tank'), 0.15);
    throwScraps(8, point.x, point.y, point.z, ['#ffe07a', '#ffb04a'], CANNON_SPARKS);
  },
};

const HUMMING = ['jet', 'tram', 'bullet'];
const HOP_STRENGTH = { car: 0.35, race: 0.35, horse: 0.2 };

function touchAnythingElse({ thing, sceneName, say }) {
  const { k: kind } = thing;
  if (HUMMING.includes(kind)) react(thing, 'hum', 1);
  else react(thing, 'hop', HOP_STRENGTH[kind] ?? 0.55);
  say(nextLine(thing, kind === 'deer' && sceneName === 'lockdown' ? 'town' : kind), 0.15);
}

export function reactToTouch(thing, point, sceneName) {
  if (thing.k === 'balloon' || thing.k === 'birds') return false;
  const body = thing.o.find((o) => o.isGroup);
  const say = (text, above = 0) => speak(text, point.x, point.y + 0.35 + above, point.z, body, thing);
  const touch = touchHandlers[thing.k] || touchAnythingElse;
  touch({ thing, point, sceneName, body, say });
  return true;
}
