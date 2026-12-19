import { TAU } from '../core/config.js';
import { paperMaterial } from './materials.js';
import { throwScraps } from './confetti.js';
import { unlockSecret } from '../ui/secrets.js';
import { view } from '../ui/camera-panel.js';

const plantedFlowers = [];
const FLOWER_COLOURS = ['#ffffff', '#ffd84a', '#ff9ab3', '#c9a6ff', '#ff7a5c'];
let plantCount = 0;

export function plantFlower(g, p) {
  const f = new THREE.Group();
  const c = FLOWER_COLOURS[plantCount % FLOWER_COLOURS.length];
  f.position.copy(p);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.42, 5), paperMaterial('#5f9e5a'));
  st.position.y = 0.21;
  f.add(st);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 0), paperMaterial(c));
    m.position.set(Math.cos(a) * 0.1, 0.46 + Math.sin(a) * 0.1, 0.02);
    m.scale.z = 0.4;
    m.castShadow = true;
    f.add(m);
  }
  const h = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.06, 0),
    paperMaterial(c === '#ffd84a' ? '#e0743a' : '#ffd84a'),
  );
  h.position.set(0, 0.46, 0.06);
  f.add(h);
  f.rotation.y = (view.yaw * Math.PI) / 180;
  f.scale.setScalar(0.001);
  g.add(f);
  plantedFlowers.push({ f, t: 0 });
  if (plantedFlowers.length > 40) {
    const o = plantedFlowers.shift();

    if (o.f.parent) o.f.parent.remove(o.f);
  }
  throwScraps(5, p.x, p.y + 0.15, p.z, ['#8fce6a', '#5f9e5a'], {
    v: 0.7,
    up: 1.1,
    r: 0.06,
    life: 0.9,
    w: 0.06,
    h: 0.05,
    floor: p.y,
  });
  if (++plantCount >= 5) unlockSecret('garden');
}

export function updateFlowers(dt) {
  for (const p of plantedFlowers)
    if (p.t < 1) {
      p.t = Math.min(1, p.t + dt * 1.7);
      const k = p.t;
      const e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
      p.f.scale.setScalar(Math.max(0.001, e * 1.15));
    }
}
