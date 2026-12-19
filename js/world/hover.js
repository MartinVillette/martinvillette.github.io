import { reducedMotion } from '../core/config.js';
import { lerp } from '../core/util.js';
import { state } from '../core/state.js';
import { camera, canvas } from './stage.js';
import { uniforms } from './materials.js';
import { chapterGroups } from './parts.js';
import { react } from './reactions.js';
import { throwScraps } from './confetti.js';
import { groundPlane, pointer, pointerLean, probePoint, raycaster, thingUnder } from './touch.js';
import { cursor, finePointer } from '../ui/cursor.js';
import { cardEl } from '../ui/elements.js';

// a light touch when the pointer passes over: [reaction, strength]
const hoverReactions = {
  tree: ['rustle', 1],
  lamp: ['rustle', 0.5],
  parasol: ['rustle', 0.8],
  man: ['hop', 0.3],
  cat: ['hop', 0.25],
  deer: ['hop', 0.25],
  sheep: ['hop', 0.25],
  pig: ['hop', 0.25],
  robot: ['hop', 0.25],
  cloud: ['boing', 0.5],
};

const isFlying = () => state.started && !state.landingOpen;

const pointsAtScene = () =>
  state.pointerSeen && isFlying() && state.introStart === -2 && cardEl.hidden && cursor.el === canvas;

export function leanTowardsPointer(dt) {
  const active = state.pointerSeen && finePointer.matches && !reducedMotion;
  const ease = 1 - Math.exp(-dt * 3);
  pointerLean.x += ((active ? pointer.x : 0) - pointerLean.x) * ease;
  pointerLean.y += ((active ? pointer.y : 0) - pointerLean.y) * ease;
}

// grass and leaves lean away from the pointer
export function bendGrass(now, dt) {
  const bend = uniforms.uM.value;
  let strength = 0;
  if (pointsAtScene() || (now - state.pointerMovedAt < 900 && isFlying())) {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.ray.intersectPlane(groundPlane, probePoint);
    if (hit && probePoint.z > -18 && probePoint.z < 9) {
      const ease = 1 - Math.exp(-dt * 12);
      const x = lerp(bend.x, probePoint.x, ease);
      const farAway = Math.abs(x - probePoint.x) > 6;
      bend.x = farAway ? probePoint.x : x;
      bend.y = farAway ? probePoint.z : lerp(bend.y, probePoint.z, ease);
      strength = reducedMotion ? 0 : 1;
    }
  }
  bend.z = lerp(bend.z, strength, 1 - Math.exp(-dt * 5));
}

function touchLightly(thing, now) {
  thing.cool = now + 1200;
  if (hoverReactions[thing.k]) react(thing, ...hoverReactions[thing.k]);
  if (thing.k !== 'tree' || Math.random() >= 0.5) return;
  const height = thing.h || 1.6;
  const falling = { v: 0.4, up: 0.2, g: 0.6, life: 3, r: height * 0.25, w: 0.12, h: 0.09 };
  throwScraps(3, thing.x, thing.y + height * 0.8, thing.z, [thing.c], falling);
}

export function pointAtThings(now) {
  if (!pointsAtScene() || !finePointer.matches) {
    state.hotThing = null;
    return;
  }
  const speed = Math.abs(state.velocity);
  if (speed > 0.3) state.lookAgain = true;
  if (!state.lookAgain || now - state.lookedAt <= 80 || speed >= 14) return;
  state.lookedAt = now;
  state.lookAgain = false;
  const found = state.hovered ? null : thingUnder(pointer);
  const thing = found && found.th;
  if (thing === state.hotThing) return;
  state.hotThing = thing && thing.k !== 'birds' ? thing : null;
  if (state.hotThing && now > state.hotThing.cool) touchLightly(state.hotThing, now);
}

function isNearPointer(object) {
  probePoint.copy(object.position).project(camera);
  const x = ((probePoint.x - pointer.x) * state.width) / 2;
  const y = ((probePoint.y - pointer.y) * state.height) / 2;
  return Math.hypot(x, y) < 70;
}

// birds keep their distance, then gather again
export function moveBirds(now, dt) {
  const scare = pointsAtScene() && finePointer.matches;
  for (const group of chapterGroups) {
    if (!group.visible) continue;
    for (const flock of group.userData.bd || []) {
      const birds = flock.o[0];
      if (!birds) continue;
      if (scare && now > flock.cool && isNearPointer(birds)) {
        flock.cool = now + 5200;
        flock.sc = 0;
      }
      if (flock.sc != null) scatterBirds(flock, birds, dt);
    }
  }
}

function scatterBirds(flock, birds, dt) {
  flock.sc += dt / 3.2;
  const k = Math.min(1, flock.sc);
  const spread = Math.sin(Math.PI * Math.pow(k, 0.6));
  birds.scale.setScalar(1);
  birds.children.forEach((bird, i) => {
    const home = bird.userData.h || (bird.userData.h = bird.position.clone());
    const angle = i * 2.4;
    bird.position.set(
      home.x * (1 + spread * 0.9),
      home.y + spread * (1 + 0.7 * Math.sin(angle)),
      home.z * (1 + spread * 0.8) + spread * Math.cos(angle) * 0.9,
    );
  });
  if (k >= 1) flock.sc = null;
}
