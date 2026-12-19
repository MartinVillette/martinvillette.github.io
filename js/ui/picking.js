import { reducedMotion } from '../core/config.js';
import { state } from '../core/state.js';
import { camera, canvas } from '../world/stage.js';
import { pins } from '../world/parts.js';
import { unlockSecret } from './secrets.js';
import { touchThing } from '../world/touch.js';
import { plane } from '../world/plane.js';
import { openCard } from './card.js';

// picking
const pickRay = new THREE.Raycaster();
const pickPoint = new THREE.Vector2();
let pressedAt = null;

function pickAt() {
  pickRay.setFromCamera(pickPoint, camera);
  const list = pins.filter((p) => p.parent.visible);
  const h = pickRay.intersectObjects(list, true)[0] || pickRay.intersectObject(plane, true)[0];
  let o = h && h.object;
  while (o && !o.userData.item && !o.userData.plane) o = o.parent;
  state.hovered = o ? o.userData.item || 'plane' : null;
  canvas.style.cursor = state.hovered ? 'pointer' : '';
}

canvas.addEventListener('pointermove', (e) => {
  pickPoint.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  if (state.started) pickAt();
});

canvas.addEventListener('pointerdown', (e) => {
  pressedAt = [e.clientX, e.clientY];
});

canvas.addEventListener('pointerup', (e) => {
  if (!pressedAt || !state.started) return;
  const moved = Math.hypot(e.clientX - pressedAt[0], e.clientY - pressedAt[1]);
  pressedAt = null;
  if (moved > 8) return;
  pickPoint.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  pickAt();
  if (state.hovered === 'plane') {
    if (!state.flip && !state.turn && !state.warp && !reducedMotion) {
      state.flip = { k: 'loop', t0: performance.now(), d: 1500 };
      unlockSecret('loop');
    }
  } else if (state.hovered) openCard(state.hovered);
  else if (!state.landingOpen && state.introStart === -2) touchThing(pickPoint);
});
