import { clamp, smoothstep } from '../core/util.js';
import { scene } from './stage.js';
import { chapter } from './chapter.js';
import { addGroup, addMesh } from './parts.js';
import { throwScraps } from './confetti.js';
import { view } from '../ui/camera-panel.js';

const ripples = [];

function addRipple(x, y, z) {
  for (let i = 0; i < 2; i++) {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.86, 1, 28),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y + 0.03, z);
    m.scale.setScalar(0.01);
    scene.add(m);
    ripples.push({ m, t: -i * 0.28 });
  }
}

export let swimmer = null;

export function addSwimmer(kind, x, y, z) {
  if (swimmer) return;
  const g0 = chapter.group;
  chapter.group = scene;
  chapter.owner = null;
  const zn = chapter.zones;
  chapter.zones = [];
  const g = addGroup(x, y, z);
  chapter.group = g0;
  chapter.zones = zn;
  const M = (geo, c, a, b, e, sx, sy, sz, p = g) => {
    const m = addMesh(geo, c, a, b, e, { p });
    m.scale.set(sx, sy, sz);
    return m;
  };
  const I = new THREE.IcosahedronGeometry(1, 0);
  const K = new THREE.ConeGeometry(1, 1, 4);
  if (kind === 'fish') {
    M(I, '#f08a3a', 0, 0, 0, 0.3, 0.17, 0.11);
    const t = M(K, '#f2b134', -0.36, 0, 0, 0.16, 0.2, 0.05);
    t.rotation.z = -Math.PI / 2;
    M(I, '#fffdf8', 0.06, -0.02, 0.06, 0.1, 0.15, 0.07);
    M(I, '#2a2733', 0.2, 0.05, 0.09, 0.03, 0.03, 0.03);
  } else {
    const T = '#2f9a86';
    M(new THREE.CylinderGeometry(0.13, 0.2, 0.62, 7), T, 0, -0.1, 0, 1, 1, 1);
    M(I, '#3fb59c', 0, 0.2, 0, 0.17, 0.12, 0.14);
    M(new THREE.CylinderGeometry(0.15, 0.13, 0.34, 7), '#2f7fa8', 0, 0.42, 0, 1, 1, 0.8);
    M(new THREE.CylinderGeometry(0.155, 0.155, 0.05, 7), '#f2b134', 0, 0.6, 0, 1, 1, 0.8);
    M(I, '#f1c7a5', 0, 0.78, 0, 0.14, 0.15, 0.14);
    M(I, '#c8502f', 0, 0.84, -0.05, 0.18, 0.17, 0.15);
    M(I, '#c8502f', -0.1, 0.56, -0.12, 0.1, 0.3, 0.08);
    M(I, '#c8502f', 0.1, 0.56, -0.12, 0.1, 0.3, 0.08);
    [-0.05, 0.05].forEach((k) => M(I, '#2a2733', k, 0.79, 0.13, 0.018, 0.026, 0.01));
    const a = groupUnder(0.15, 0.56, 0, g);
    M(new THREE.BoxGeometry(0.055, 0.36, 0.055), '#f1c7a5', 0, 0.17, 0, 1, 1, 1, a);
    M(new THREE.BoxGeometry(0.055, 0.3, 0.055), '#f1c7a5', -0.2, 0.42, 0.03, 1, 1, 1).rotation.z = -0.25;
    const f = groupUnder(-0.62, -0.18, 0, g);
    [-1, 1].forEach((s) => {
      const m = M(K, '#3fb59c', s * 0.12, 0.16, 0, 0.12, 0.34, 0.04, f);
      m.rotation.z = -s * 0.6;
    });
    M(I, T, 0, -0.04, 0, 0.07, 0.16, 0.06, f);
    g.userData = { a, f };
  }
  swimmer = { g, kind, t: 0, x, y, z };
  addRipple(x, y, z);
  throwScraps(14, x, y + 0.05, z, ['#ffffff', '#cfe8f5'], {
    v: 1.3,
    up: 2.4,
    g: 1.3,
    flut: 0,
    life: 0.9,
    r: 0.15,
    w: 0.07,
    h: 0.07,
    floor: y - 0.2,
  });
}

function groupUnder(x, y, z, p) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}

export function updateWater(dt) {
  for (let i = ripples.length - 1; i >= 0; i--) {
    const r = ripples[i];
    r.t += dt;
    const k = r.t / 1.3;
    if (k >= 1) {
      scene.remove(r.m);
      r.m.geometry.dispose();
      r.m.material.dispose();
      ripples.splice(i, 1);
    } else if (k > 0) {
      r.m.scale.setScalar(0.15 + k * 1.15);
      r.m.material.opacity = 0.75 * (1 - k);
    }
  }
  if (!swimmer) return;
  swimmer.t += dt;
  const f = swimmer.kind === 'fish';
  const D = f ? 1.05 : 4.6;
  const k = swimmer.t / D;
  const g = swimmer.g;
  if (k >= 1) {
    addRipple(swimmer.x + (f ? 1.1 : 0), swimmer.y, swimmer.z);
    scene.remove(g);
    g.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    swimmer = null;
    return;
  }
  if (f) {
    g.position.set(swimmer.x - 0.1 + k * 1.2, swimmer.y + Math.sin(Math.PI * k) * 1.35 - 0.1, swimmer.z);
    g.rotation.z = Math.cos(Math.PI * k) * 1.15;
    g.scale.setScalar(1.25);
  } else {
    const e = smoothstep(clamp(k / 0.14, 0, 1)) * smoothstep(clamp((1 - k) / 0.12, 0, 1));
    const u = swimmer.t;
    g.scale.setScalar(1.5);
    g.position.y = swimmer.y - 1.75 * (1 - e) + Math.sin(u * 2.2) * 0.04 + 0.12;
    g.rotation.y = (view.yaw * Math.PI) / 180 + Math.sin(u * 1.1) * 0.2;
    g.userData.a.rotation.z = -0.5 + Math.sin(u * 9) * 0.4;
    g.userData.f.position.y = -0.02 + Math.sin(u * 3) * 0.05;
  }
}
