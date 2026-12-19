import { CHAPTER_WIDTH, TAU } from '../core/config.js';
import { $, random } from '../core/util.js';
import { paperMaterial, uniforms } from './materials.js';
import { chapter } from './chapter.js';
import { addBall, addBox, addCone, addCylinder, addGroup, addMesh, addSway, yearMarks } from './parts.js';
import { atOrigin, interactive } from './things.js';

export const tree = interactive(
  'tree',
  function (x, y, z, s, kind, c) {
    addCylinder(0.09 * s, 0.13 * s, 0.9 * s, 5, '#8a5a3c', x, y + 0.45 * s, z);
    if (kind === 'round') addBall(0.75 * s, c, x, y + 1.45 * s, z, addSway(c, 0.9 * s));
    else {
      addCone(0.75 * s, 1.5 * s, 6, c, x, y + 1.5 * s, z, addSway(c, 0.9 * s));
      addCone(0.55 * s, 1.1 * s, 6, c, x, y + 2.15 * s, z, addSway(c, 1.4 * s));
    }
  },
  (a) => ({ c: a[5], h: 2 * a[3] }),
);

export function smoke(x, y, z, n = 7) {
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.22, 0), paperMaterial('#eeece8'), n);
  chapter.group.add(im);
  const d = new THREE.Object3D();
  const ph = random();
  chapter.animations.push((t) => {
    for (let i = 0; i < n; i++) {
      const a = (t * 0.28 + ph + i / n) % 1;
      d.position.set(x + a * 1.4 * uniforms.uWind.value + Math.sin(t + i) * 0.08, y + a * 2.6, z);
      d.scale.setScalar((0.35 + a * 1.7) * (a < 0.8 ? 1 : (1 - a) / 0.2));
      d.rotation.set(i, t * 0.3, 0);
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  });
}

export function torii(x, y, z, s) {
  const r = '#d94032';
  addCylinder(0.13 * s, 0.15 * s, 3.2 * s, 8, r, x - 1.2 * s, y + 1.6 * s, z);
  addCylinder(0.13 * s, 0.15 * s, 3.2 * s, 8, r, x + 1.2 * s, y + 1.6 * s, z);
  addBox(3.5 * s, 0.24 * s, 0.36 * s, '#2b2b2b', x, y + 3.38 * s, z);
  addBox(3.1 * s, 0.2 * s, 0.28 * s, r, x, y + 3.14 * s, z);
  addBox(2.9 * s, 0.16 * s, 0.2 * s, r, x, y + 2.55 * s, z);
  addBox(0.16 * s, 0.5 * s, 0.18 * s, r, x, y + 2.85 * s, z);
}

export const boat = interactive('boat', function (x, y, z, c, amp = 3) {
  const g = addGroup(x, y, z);
  const s = new THREE.Shape();
  s.moveTo(-1, 0);
  s.lineTo(1, 0);
  s.lineTo(1.35, 0.45);
  s.lineTo(-1.35, 0.45);
  s.closePath();
  addMesh(new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }), c, 0, 0, -0.4, { p: g });
  addCylinder(0.04, 0.04, 1.8, 5, '#6b4a3a', 0, 1.3, 0, { p: g });
  const sl = new THREE.Shape();
  sl.moveTo(0, 0);
  sl.lineTo(1.1, 0);
  sl.lineTo(0, 1.5);
  sl.closePath();
  addMesh(new THREE.ExtrudeGeometry(sl, { depth: 0.04, bevelEnabled: false }), '#fbf8f1', 0.06, 0.6, 0, {
    p: g,
  });
  const ph = random() * 6;
  const x0 = x;
  chapter.animations.push((t) => {
    g.position.y = y + Math.sin(t * 1.3 + ph) * 0.08;
    g.rotation.z = Math.sin(t * 1.1 + ph) * 0.05;
    g.position.x = x0 + Math.sin(t * 0.05 + ph) * amp;
  });
  return g;
});

export const cloud = interactive(
  'cloud',
  function (x, y, z, s, c) {
    const g = addGroup(x, y, z);
    [
      [-1, 0, 0.8],
      [0, 0.35, 1.1],
      [1.1, 0, 0.85],
      [0.4, -0.1, 0.95],
    ].forEach(([dx, dy, r]) => {
      const m = addMesh(new THREE.CylinderGeometry(r * s, r * s, 0.3, 14), c, dx * s, dy * s, 0, {
        p: g,
        cast: false,
      });
      m.rotation.x = Math.PI / 2;
    });
    const ph = random() * 6;
    const sp = 0.15 + random() * 0.2;
    chapter.animations.push((t) => {
      g.position.x = x + Math.sin(t * sp * 0.28 + ph) * 2.6;
      g.position.y = y + Math.sin(t * sp * 0.5 + ph * 2) * 0.12;
    });
  },
  (a) => ({ h: a[3] }),
);

export const birds = interactive(
  'birds',
  function (c, n, col, y, z, sp) {
    const fl = addGroup(0, y, z);
    const m = new THREE.MeshStandardMaterial({
      color: col,
      side: THREE.DoubleSide,
      roughness: 1,
      flatShading: true,
    });
    const lw = new THREE.BufferGeometry();
    lw.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [-0.13, 0, 0, 0.13, 0, 0, 0.02, 0.02, 0.42, 0.02, 0.02, 0.42, -0.13, 0, 0, -0.16, -0.02, 0.78],
        3,
      ),
    );
    lw.computeVertexNormals();
    const rw = lw.clone();
    rw.scale(1, 1, -1);
    const bd = new THREE.ConeGeometry(0.07, 0.5, 5);
    bd.rotateZ(-Math.PI / 2);
    const W = [];
    for (let i = 0; i < n; i++) {
      const b = addGroup(
        -Math.abs(i - (n - 1) / 2) * 0.95,
        (random() - 0.5) * 0.35,
        (i - (n - 1) / 2) * 0.85,
        fl,
      );
      const l = new THREE.Mesh(lw, m);
      const r = new THREE.Mesh(rw, m);
      b.add(l, r, new THREE.Mesh(bd, m));
      b.scale.setScalar(0.95);
      W.push([l, r, random() * 6]);
    }
    const A = 30;
    const D = 2.2;
    const cx = c.x0 + CHAPTER_WIDTH / 2;
    const s0 = sp < 0 ? -1 : 1;
    const u0 = random() * TAU;
    const w = Math.abs(sp) / A;
    chapter.animations.push((t) => {
      const a = u0 + t * w * s0;
      fl.position.set(cx + Math.cos(a) * A, y + Math.sin(t * 0.4) * 0.35, z - Math.sin(a) * D);
      fl.rotation.y = Math.atan2(Math.cos(a) * D * s0, -Math.sin(a) * A * s0);
      W.forEach(([l, r, ph]) => {
        const g = 0.5 + 0.5 * Math.sin(t * 0.35 + ph);
        const f = Math.sin(t * 7 + ph) * 0.55 * g + 0.12;
        l.rotation.x = -f;
        r.rotation.x = f;
      });
    });
  },
  undefined,
  atOrigin,
);

export const sheep = interactive('sheep', function (x, y, z) {
  const g = addGroup(x, y, z);
  const b = addMesh(new THREE.IcosahedronGeometry(0.36, 0), '#f7f5ef', 0, 0.42, 0, { p: g });
  b.scale.set(1.35, 1, 1);
  const hd = addGroup(0.42, 0.45, 0, g);
  addMesh(new THREE.BoxGeometry(0.22, 0.22, 0.2), '#2b2b2b', 0.08, 0, 0, { p: hd });
  [
    [-0.2, -0.12],
    [0.2, -0.12],
    [-0.2, 0.12],
    [0.2, 0.12],
  ].forEach(([a, b2]) => addBox(0.06, 0.26, 0.06, '#2b2b2b', a, 0.13, b2, { p: g }));
  const ph = random() * 6;
  chapter.animations.push((t) => {
    hd.rotation.z = -0.35 + Math.sin(t * 1.4 + ph) * 0.3;
    g.position.x = x + Math.sin(t * 0.08 + ph) * 1.4;
    g.rotation.y = Math.cos(t * 0.08 + ph) > 0 ? 0 : Math.PI;
  });
});

export function addYearMark(x, label) {
  const l = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, -1, -15), new THREE.Vector3(x, 9, -15)]),
    new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 }),
  );
  chapter.group.add(l);
  const bl = addBall(0.09, '#ffffff', x, 9, -15, { basic: 1 });
  const el = document.createElement('span');
  el.textContent = label;
  $('#years').appendChild(el);
  yearMarks.push({ x, el, l, bl, o: 1 });
}

export const cubeCloud = interactive(
  'cloud',
  function (x, y, z, s, c) {
    const g = addGroup(x, y, z);
    [
      [0, 0, 2.6, 0.9],
      [0.5, 0.65, 1.6, 0.75],
      [-0.8, 0.3, 1.2, 0.6],
    ].forEach(([dx, dy, w, h]) =>
      addMesh(new THREE.BoxGeometry(w * s, h * s, 1.1 * s), c, dx * s, dy * s, 0, { p: g, cast: false }),
    );
    const ph = random() * 6;
    const sp = 0.15 + random() * 0.2;
    chapter.animations.push((t) => {
      g.position.x = x + Math.sin(t * sp * 0.28 + ph) * 2.6;
      g.position.y = y + Math.sin(t * sp * 0.5 + ph * 2) * 0.12;
    });
  },
  (a) => ({ h: a[3] }),
);
