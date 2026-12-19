import { state } from '../core/state.js';
import { updateReactions } from './reactions.js';
import { updateScraps } from './confetti.js';
import { updateWater } from './water.js';
import { updateFlowers } from './garden.js';
import { updateShow } from './show.js';
import { tintPlane } from './plane-motion.js';
import { bendGrass, leanTowardsPointer, moveBirds, pointAtThings } from './hover.js';

// once per frame, after the scene has moved
export function updateWorld(now, dt) {
  updateReactions(dt);
  updateScraps(dt);
  updateWater(dt);
  updateFlowers(dt);
  updateShow(dt);
  state.wheelSpeed = Math.max(0, state.wheelSpeed - dt / 5);
  leanTowardsPointer(dt);
  bendGrass(now, dt);
  pointAtThings(now);
  moveBirds(now, dt);
  tintPlane(dt);
}
