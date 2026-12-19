import { TAU, reducedMotion } from '../core/config.js';
import { clamp, smoothstep } from '../core/util.js';
import { scene } from './stage.js';

const MAX_SCRAPS = 220;
const paperScraps = [];

export const scrapMesh = new THREE.InstancedMesh(
  new THREE.PlaneGeometry(1, 1),
  new THREE.MeshStandardMaterial({ color: '#fffffe', roughness: 0.9, side: THREE.DoubleSide }),
  MAX_SCRAPS,
);

export const sparkMesh = new THREE.InstancedMesh(
  new THREE.OctahedronGeometry(0.5, 0),
  new THREE.MeshBasicMaterial({ color: '#fffffe' }),
  MAX_SCRAPS,
);

{
  const c = new THREE.Color('#fff');
  const z = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const m of [scrapMesh, sparkMesh]) {
    m.frustumCulled = false;
    for (let i = 0; i < MAX_SCRAPS; i++) {
      m.setMatrixAt(i, z);
      m.setColorAt(i, c);
    }
    m.count = 0;
    scene.add(m);
  }
}

const scrapDummy = new THREE.Object3D();
const scrapColour = new THREE.Color();

export function throwScraps(n, x, y, z, cols, o = {}) {
  if (reducedMotion) return;
  for (let i = 0; i < n && paperScraps.length < MAX_SCRAPS; i++) {
    const a = Math.random() * TAU;
    const v = (o.v ?? 1.4) * (0.4 + Math.random() * 0.8);
    const r = o.r ?? 0.5;
    paperScraps.push({
      x: x + (Math.random() - 0.5) * 2 * (o.rx ?? r),
      y: y + (Math.random() - 0.5) * 2 * (o.ry ?? r),
      z: z + (Math.random() - 0.5) * 2 * (o.rz ?? r * 0.6),
      vx: Math.cos(a) * v,
      vy: (o.up ?? 1.2) * (0.5 + Math.random()),
      vz: Math.sin(a) * v * 0.5,
      g: o.g ?? 1.6,
      w: o.w ?? 0.12,
      h: o.h ?? 0.09,
      c: cols[(Math.random() * cols.length) | 0],
      t: -(o.late ?? 0) * Math.random(),
      life: (o.life ?? 2.2) * (0.7 + Math.random() * 0.6),
      s: Math.random() * 9,
      glow: o.glow ? 1 : 0,
      still: o.still ? 1 : 0,
      flut: o.flut ?? 1,
      fy: o.floor ?? -1,
    });
  }
}

export function updateScraps(dt) {
  if (!paperScraps.length && !scrapMesh.count && !sparkMesh.count) return;
  let a = 0;
  let b = 0;
  for (let i = paperScraps.length - 1; i >= 0; i--) {
    const p = paperScraps[i];
    p.t += dt;
    if (p.t > p.life) paperScraps.splice(i, 1);
  }
  for (const p of paperScraps) {
    if (p.t < 0) continue;
    if (!p.still) {
      const dr = p.flut ? Math.exp(-dt * 1.8) : 1;
      p.vx *= dr;
      p.vz *= dr;
      p.vy = p.flut ? Math.max(-p.g * 0.75, p.vy - p.g * 2 * dt) : p.vy - p.g * dt * 6;
      p.x += (p.vx + p.flut * Math.sin(p.t * 3 + p.s) * 0.5) * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < p.fy + 0.03) {
        p.y = p.fy + 0.03;
        p.vx = p.vz = 0;
        if (!p.flut) p.t = p.life;
      }
    }
    const k = p.t / p.life;
    const e = p.glow
      ? Math.sin(Math.PI * k)
      : smoothstep(clamp((1 - k) / 0.25, 0, 1)) * smoothstep(clamp(p.t / 0.12, 0, 1));
    scrapDummy.position.set(p.x, p.y, p.z);
    const on = p.y > p.fy + 0.04;
    if (!p.flut || p.glow) scrapDummy.rotation.set(0, p.t * 3, 0);
    else if (on) scrapDummy.rotation.set(p.t * 4 + p.s, p.s, p.t * 3);
    else scrapDummy.rotation.set(-Math.PI / 2, 0, p.s);
    scrapDummy.scale.set(p.w * e, p.h * e, p.w * e);
    scrapDummy.updateMatrix();
    scrapColour.set(p.c);
    if (p.glow) {
      sparkMesh.setMatrixAt(a, scrapDummy.matrix);
      sparkMesh.setColorAt(a++, scrapColour);
    } else {
      scrapMesh.setMatrixAt(b, scrapDummy.matrix);
      scrapMesh.setColorAt(b++, scrapColour);
    }
  }
  sparkMesh.count = a;
  scrapMesh.count = b;
  for (const m of [sparkMesh, scrapMesh]) {
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor.needsUpdate = true;
  }
}
