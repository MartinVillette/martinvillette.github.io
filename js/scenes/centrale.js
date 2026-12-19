import { random } from '../core/util.js';
import { paperMaterial } from '../world/materials.js';
import { chapter } from '../world/chapter.js';
import { addBox, addCylinder, addMesh, reserveGround } from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds } from '../world/scenery.js';
import { drawChalk } from '../world/signs.js';
import { airfoilLesson, beamLesson, latticeLesson, office, person, scopeLesson } from '../world/props.js';
import { createKit } from '../world/kit.js';
import { addBillboard, addLabel, addStroller, onStand } from '../world/street.js';

export function centraleScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const bx = (w, h, d, col, x, y, z, o) =>
    kit.add(o && o.cast === false ? 'win' : 'box', col, x, y, z, w, h, d);
  addHills(stop, ['#a9c9b3', '#86b78a', '#6aa572', '#72b066', '#3f7d4a']);

  // test halls with their vaulted roofs
  {
    const x = along(0.1);
    const z = -13.6;
    kit.box(10, 2, 4.4, '#dfe1e3', x, ground, z);
    for (let i = 0; i < 9; i++)
      kit.add(
        'vault',
        i % 2 ? '#c9ced3' : '#e6e9ec',
        x - 4.45 + i * 1.11,
        1,
        z,
        4.4,
        0.56,
        0.55,
        Math.PI / 2,
      );
    kit.wins(x - 1.4, ground, z, 6.6, 2, 4.4, { fl: 1, n: 7, ww: 0.6, hh: 0.5, gl: '#56687a', side: 0 });
    kit.win(1.5, 1.5, 0.06, '#4a7f9a', x + 3.4, ground + 0.75, z + 2.21);
    for (let i = 0; i < 5; i++)
      kit.win(1.5, 0.03, 0.07, '#3d6a82', x + 3.4, ground + 0.2 + i * 0.28, z + 2.22);
    kit.car(x + 3.3, -10.4, '#f4f1ea', -Math.PI / 2);
    kit.box(0.6, 0.5, 0.5, '#b98a5e', x + 1.6, ground, -11);
    kit.box(0.5, 0.4, 0.5, '#c99a6c', x + 1.6, ground + 0.5, -11);
  }
  office(along(0.29), -1, -11, 7, 3.4, 1.7, '#e8e3d8', '#56687a', {
    fins: 14,
    fl: 0.62,
    roof: false,
    box: bx,
  });
  office(along(0.42), -1, -13.6, 8, 3.4, 1.7, '#e8e3d8', '#56687a', {
    fins: 16,
    fl: 0.62,
    roof: false,
    box: bx,
  });
  office(along(0.62), -1, -15, 11, 4, 1.8, '#dcd9d2', '#6a7480', { fins: 20, fl: 0.6, roof: false, box: bx });
  reserveGround(along(0.29) - 3.6, along(0.29) + 3.6, -12, -10);
  reserveGround(along(0.42) - 4, along(0.42) + 4, -14.6, -12.6);
  reserveGround(along(0.62) - 5.6, along(0.62) + 5.6, -16, -14);
  [
    [along(0.29), 2.4, -11, 7],
    [along(0.42), 2.4, -13.6, 8],
  ].forEach(([x, y, z, w]) => {
    for (let i = 0; i < Math.floor(w / 1.1); i++)
      kit.add('win', '#22345a', x - w / 2 + 0.7 + i * 1.1, y + 0.2, z, 0.9, 0.06, 0.8, 0, 0.35);
  });

  // the long covered gallery
  {
    const a = along(0.2);
    const b = along(0.52) - 1.4;
    const z = -7.9;
    kit.box(b - a, 0.24, 1.1, '#e4e0d6', (a + b) / 2, -0.37, z);
    reserveGround(a, b, z - 0.6, z + 0.6);
    const n = Math.floor((b - a) / 0.75);
    for (let i = 0; i <= n; i++) {
      const x = a + 0.04 + (i * (b - a - 0.08)) / n;
      kit.box(0.08, 0.63, 1, '#d6d0c4', x, ground, z);
      if (i < n) kit.arch(x + (b - a) / n / 2, ground, z + 0.2, 0.66, 0.6, '#3a3e46');
    }
  }
  {
    const x = along(0.6);
    const z = -10.6;
    const W = 12;
    reserveGround(x - W / 2, x + W / 2, z - 1.3, z + 1.5);
    kit.box(W - 0.3, 0.9, 2.2, '#2f3238', x, ground, z - 0.1);
    kit.box(W, 0.16, 2.5, '#ecebe6', x, -0.1, z);
    for (let i = 0; i < 16; i++) {
      const ax = x - W / 2 + 0.4 + (i * (W - 0.8)) / 15;
      kit.box(0.12, 0.86, 0.12, '#ecebe6', ax, -0.99, z + 1.15);
      const ar = new THREE.Mesh(new THREE.CircleGeometry(0.36, 12, 0, Math.PI), paperMaterial('#ecebe6'));
      ar.rotation.z = Math.PI;
      ar.position.set(ax + 0.37, -0.1, z + 1.2);
      if (i < 15) chapter.group.add(ar);
    }
    kit.box(W, 1.2, 2.5, '#ecebe6', x, 0.06, z);
    kit.win(W - 0.2, 0.5, 0.06, '#4d5966', x, 0.72, z + 1.26);
    for (let i = 0; i < 30; i++)
      kit.win(0.05, 0.5, 0.08, '#c8322c', x - W / 2 + 0.3 + (i * (W - 0.6)) / 29, 0.72, z + 1.3);
    kit.box(W - 0.8, 0.8, 2, '#e4e2dc', x + 0.1, 1.26, z - 0.3);
    kit.win(W - 1, 0.36, 0.06, '#4d5966', x + 0.1, 1.68, z + 0.72);
    for (let i = 0; i < 7; i++) kit.box(0.6, 0.3, 0.5, '#c9ccd0', x - 4.6 + i * 1.5, 2.06, z - 0.4);
    addLabel(x - W / 2 + 1, 0.26, z + 1.3, 0.7, 0.3, 'W1', '#ecebe6', '#2f3238', { wt: 800, k: 0.8 });
    kit.flat(W + 4, 1.2, '#b9b2a6', x, z + 2.1);
  }

  // the round basin in front, and the curved low wing
  const cx = along(0.62);
  const cz = -5.9;
  reserveGround(cx - 9.2, cx + 6, cz - 2.2, cz + 1.8);
  addCylinder(1.75, 1.75, 0.75, 28, '#f1efe9', cx, -0.62, cz);
  addCylinder(1.25, 1.25, 0.78, 24, '#b87a6a', cx, -0.62, cz, { cast: false });
  const gl = addMesh(new THREE.TorusGeometry(1.5, 0.16, 4, 28), '#9fc4d8', cx, -0.22, cz, { cast: false });
  gl.rotation.x = Math.PI / 2;
  gl.scale.z = 0.5;
  kit.bush(cx + 0.2, -0.25, cz + 0.1, 0.7, '#5f9e5a');
  const R0 = 4.2;
  const ox = cx - 1.75 - R0;
  const oz = cz;
  for (let i = 0; i < 13; i++) {
    const a = -0.15 - i * 0.1;
    const px = ox + Math.cos(a) * R0;
    const pz = oz - Math.sin(a) * R0 * 0.55;
    const b = addBox(0.66, 0.7, 0.8, '#f1efe9', px, -0.65, pz);
    b.rotation.y = a + Math.PI / 2;
  }
  kit.box(4.2, 0.75, 0.85, '#f1efe9', cx + 3.6, ground, cz - 1.2);
  kit.box(0.9, 0.95, 0.9, '#bcd6e2', cx + 1.6, ground, cz - 1.25);
  for (let i = 0; i < 5; i++) kit.win(0.24, 0.2, 0.05, '#4d5966', cx + 2.3 + i * 0.65, -0.55, cz - 0.76);

  // running track and tennis courts
  {
    const x = along(0.86);
    const z = -8.8;
    const sh = (w, d) => {
      const s = new THREE.Shape();
      const r = d / 2;
      s.moveTo(-w / 2 + r, -r);
      s.lineTo(w / 2 - r, -r);
      s.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
      s.lineTo(-w / 2 + r, r);
      s.absarc(-w / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5, false);
      return s;
    };
    reserveGround(x - 5, x + 5, z - 2.7, z + 2.7);
    const o = sh(10, 5.2);
    o.holes.push(sh(7.8, 3));
    const tr = addMesh(new THREE.ShapeGeometry(o), '#c8664a', x, -0.975, z, { cast: false });
    tr.rotation.x = -Math.PI / 2;
    [
      [9.3, 4.5],
      [8.6, 3.8],
    ].forEach(([w, d]) =>
      chapter.group.add(
        new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(
            sh(w, d)
              .getPoints(16)
              .map((p) => new THREE.Vector3(x + p.x, -0.965, z + p.y)),
          ),
          new THREE.LineBasicMaterial({ color: '#f4e6dc' }),
        ),
      ),
    );
    const fd = addMesh(new THREE.ShapeGeometry(sh(7.8, 3)), '#6cbb62', x, -0.98, z, { cast: false });
    fd.rotation.x = -Math.PI / 2;
    [-3.4, 3.4].forEach((k) => {
      [-0.5, 0.5].forEach((e) => kit.pole(x + k, ground, z + e, 0.03, 0.7, '#fbfbf8'));
      kit.box(0.05, 0.05, 1.05, '#fbfbf8', x + k, ground + 0.68, z);
    });
    const cv = new THREE.CatmullRomCurve3(
      sh(9, 4.15)
        .getSpacedPoints(48)
        .slice(0, -1)
        .map((p) => new THREE.Vector3(x + p.x, -1, z + p.y)),
      true,
    );
    [
      ['#e5482f', 0],
      ['#3f7fd6', 0.46],
    ].forEach(([col, o2]) => {
      const p = person(0, -1, 0, col, 0.72);
      let u = o2;
      chapter.animations.push((t, dt) => {
        u = (u + (dt * 1.5) / 24) % 1;
        const a = cv.getPointAt(u);
        const q = cv.getTangentAt(u);
        p.g.position.set(a.x, -0.98 + Math.abs(Math.sin(t * 9 + o2)) * 0.04, a.z);
        p.g.rotation.y = Math.atan2(-q.z, q.x);
        p.legs[0].rotation.z = Math.sin(t * 9 + o2) * 0.7;
        p.legs[1].rotation.z = -Math.sin(t * 9 + o2) * 0.7;
      });
    });
    [63.2, 66.4].forEach((k) => {
      const tx = x0 + k;
      const tz = -14.4;
      kit.flat(2.9, 1.5, '#4f8fb0', tx, tz);
      kit.add('win', '#ffffff', tx, -0.97, tz, 2.5, 0.012, 0.04);
      kit.add('win', '#ffffff', tx, -0.97, tz, 0.04, 0.012, 1.2);
      kit.add('win', '#f4f4f0', tx, -0.82, tz, 0.03, 0.26, 1.3);
    });
  }

  // the open-air lab: each lesson on its own stand
  onStand(kit, airfoilLesson(0, 0, 0), along(0.135), 0.65, -6.4, 0.56, 2);
  onStand(kit, beamLesson(0, 0, 0), along(0.335), 0.3, -5.6, 0.52, 1.8);
  onStand(kit, latticeLesson(0, 0, 0), along(0.74), 0.5, -7.2, 0.52, 1.3);
  {
    const g = scopeLesson(0, 0, 0);
    const x = along(0.46);
    g.scale.setScalar(0.5);
    g.position.set(x, 0.23, -5.4);
    kit.box(3.4, 0.08, 1, '#c99a6c', x - 0.5, -0.33, -5.4);
    [-1.5, 1.5].forEach((k) => kit.box(0.1, 0.67, 0.8, '#8a6a4a', x - 0.5 + k, ground, -5.4));
    reserveGround(x - 2.4, x + 1.4, -6, -4.8);
  }
  addBillboard(
    kit,
    along(0.955),
    -5.6,
    3.7,
    2.1,
    drawChalk(
      [
        ['Mécanique des fluides', 34, '#2f8a6a'],
        ['ρ (∂v/∂t + (v·∇)v) = −∇p + μ Δv + ρg', 38],
        ['Re = ρ V L / μ', 40],
        ['σ = E ε      σ = M y / I', 40],
        ['X(f) = ∫ x(t) e^(−2iπft) dt', 38],
      ],
      { bg: '#fbfbf8', ink: '#2a2733', pad: 26 },
    ),
    { frame: '#cfd4dc', leg: '#9aa2ad' },
  );
  [
    [along(0.135) + 1.9, -6, '#3f7fb0', Math.PI],
    [along(0.135) - 1.8, -6, '#e5684f', 0],
    [along(0.335) + 1.6, -5.2, '#f2b134', Math.PI],
    [along(0.46) - 0.5, -4.5, '#6f9e5a', Math.PI / 2],
    [along(0.74) + 1.1, -6.7, '#8a6ac0', Math.PI],
    [along(0.955) - 0.6, -4.6, '#e5684f', Math.PI / 2],
    [along(0.955) + 0.3, -4.5, '#3f7fb0', Math.PI / 2],
  ].forEach(([x, z, col, ry]) => kit.man(x, ground, z, col, 0.7, ry));
  addStroller(along(0.57), along(0.68), -8.3, '#f2b134', 0.45);
  addStroller(along(0.22), along(0.3), -9.3, '#3f4f66', 0.4);
  kit.bench(along(0.4), -9.3);
  const hillColours = ['#3f7d4a', '#4f8f52', '#5f9e5a', '#2f6a3e'];
  kit.woods(54, x0, x0 + 70, -7.6, -17.4, hillColours, {
    s: 1,
    v: 0.8,
    kind: () => (random() < 0.25 ? 'fir' : 'tree'),
  });
  kit.woods(4, x0 + 0.5, x0 + 5, -5, -9, hillColours, { s: 0.9 });
  kit.done();
  birds(stop, 4, '#4a4f5c', 10.8, -20, 1.4);
  addGrass(stop, ['#5f9e5a', '#6fae62', '#4f8f52'], 640);
  addFlowers(stop, ['#ffffff', '#ffd84a'], 140);
  addMotes(stop, '#fff2c0', 100, { size: 40, op: 0.55 });
}
