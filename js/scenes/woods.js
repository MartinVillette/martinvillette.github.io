import { hash, random } from '../core/util.js';
import { chapter } from '../world/chapter.js';
import { addBall, addBox, addGroup, isGroundFree, reserveGround } from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds } from '../world/scenery.js';
import { person, ribbon } from '../world/props.js';
import { SKIN_COLOUR, createKit } from '../world/kit.js';
import { clearLoop, loopOf } from '../world/vehicles.js';
import { addLabel } from '../world/street.js';
import { beam, crag } from '../world/landmarks.js';

export function woodsScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const grassColours = ['#2f6a3e', '#3f7d4a', '#37734a'];
  const hillColours = ['#4f8f52', '#6fae62', '#5a8a3a', '#86b34e'];
  addHills(stop, ['#a8c8a0', '#7fb07a', '#5f9a5f', '#6f9a52', '#4f7a3f']);

  // a loop through the forest, so the run never has to jump back to the start
  const cv = loopOf(
    [
      [3, -7],
      [6.5, -4.9],
      [14, -5],
      [21, -6.3],
      [28, -5.1],
      [35, -4.9],
      [43, -6.2],
      [50, -5],
      [58, -4.9],
      [65, -5.6],
      [67.6, -8.4],
      [65, -11.4],
      [57, -10.8],
      [49, -12],
      [41, -10.9],
      [33, -12.2],
      [25, -10.8],
      [17, -12],
      [9, -11.4],
      [4, -10],
    ].map(([a, b]) => [x0 + a, b]),
  );
  const len = cv.getLength();
  ribbon(cv, 420, 1.05, '#a8845a', -0.984);
  ribbon(cv, 420, 0.66, '#c9a77a', -0.98);
  clearLoop(cv, 0.8, 170);

  // the stream and its two footbridges
  {
    const P = [
      [38.6, -3.4],
      [38.2, -5.4],
      [39.6, -7.6],
      [38.8, -9.6],
      [37.2, -11.6],
      [37.8, -13.6],
      [36.6, -16],
    ].map(([a, b]) => new THREE.Vector3(x0 + a, -1, b));
    const s = new THREE.CatmullRomCurve3(P);
    ribbon(s, 90, 1.9, '#8f8a78', -0.99);
    ribbon(s, 90, 1.5, '#5f9ac4', -0.987);

    for (let i = 0; i <= 30; i++) {
      const p = s.getPoint(i / 30);
      reserveGround(p.x - 0.9, p.x + 0.9, p.z - 0.4, p.z + 0.4);
    }
    for (let i = 0; i < 22; i++) {
      const p = s.getPointAt(0.06 + i * 0.04);
      const k = i % 2 ? 1 : -1;
      if (Math.abs(p.z + 5.2) < 1 || Math.abs(p.z + 11.5) < 1) continue;
      kit.add(
        'cab',
        ['#a39c8c', '#8f8a7c'][i % 3 ? 0 : 1],
        p.x + k * (0.82 + hash(i) * 0.14),
        -0.92,
        p.z,
        0.4 + hash(i * 2) * 0.25,
        0.2 + hash(i + 5) * 0.14,
        0.34,
        hash(i) * 2,
      );
    }
    [
      [38.25, -5.35, 0.1],
      [37.3, -11.45, 0],
    ].forEach(([a, z, r]) => {
      const x = x0 + a;
      for (let i = 0; i < 11; i++)
        kit.add(
          'box',
          i % 2 ? '#b58a5c' : '#a67c50',
          x - 1.25 + i * 0.25,
          -0.95,
          z + Math.sin(r) * (i - 5) * -0.02,
          0.23,
          0.06,
          1.15,
        );
      [-0.62, 0.62].forEach((k) => {
        kit.box(2.9, 0.06, 0.06, '#8a6542', x, -0.46, z + k);
        [-1.3, 0, 1.3].forEach((q) => kit.box(0.08, 0.6, 0.08, '#8a6542', x + q, ground, z + k));
      });
    });
  }

  // kilometre posts up to the half marathon
  [
    [10, -3.95, '5 km'],
    [25.4, -4.1, '10 km'],
    [47, -3.95, '15 km'],
    [62, -3.9, '21.1 km'],
  ].forEach(([a, z, t], i) => {
    kit.box(0.08, 0.95, 0.08, '#8a6542', x0 + a, ground, z);
    addLabel(
      x0 + a,
      0.02,
      z + 0.05,
      i === 3 ? 1.05 : 0.8,
      0.36,
      t,
      i === 3 ? '#e5482f' : '#f4efe2',
      i === 3 ? '#ffffff' : '#3a4a34',
      { res: 256, k: 0.8 },
    );
    reserveGround(x0 + a - 0.5, x0 + a + 0.5, z - 0.3, z + 0.3);
  });
  [
    ['#e5482f', 0],
    ['#3f7fd6', 0.035],
    ['#f2b134', 0.52],
  ].forEach(([col, o], i) => {
    const p = person(0, -1, 0, col, 0.82);
    const ar = [-1, 1].map((k) => {
      const a = addGroup(0, 0.82, k * 0.2, p.g);
      addBox(0.07, 0.3, 0.07, col, 0, -0.13, 0, { p: a, cast: false });
      addBox(0.2, 0.06, 0.06, SKIN_COLOUR, 0.08, -0.27, 0, { p: a, cast: false });
      return a;
    });
    let u = o;
    chapter.animations.push((t, dt) => {
      u = (u + (dt * 1.75) / len) % 1;
      const a = cv.getPointAt(u);
      const q = cv.getTangentAt(u);
      const w = t * 9 + i * 2;
      p.g.position.set(a.x, -1 + Math.abs(Math.sin(w)) * 0.05, a.z);
      p.g.rotation.y = Math.atan2(-q.z, q.x);
      p.legs[0].rotation.z = Math.sin(w) * 0.75;
      p.legs[1].rotation.z = -Math.sin(w) * 0.75;
      ar[0].rotation.z = -Math.sin(w) * 0.6;
      ar[1].rotation.z = Math.sin(w) * 0.6;
    });
  });

  // a clearing: table, log pile, deer
  {
    const x = x0 + 30;
    const z = -8.4;
    kit.box(1.6, 0.08, 0.7, '#a87c52', x, -0.42, z);
    [-0.6, 0.6].forEach((k) => {
      beam(kit, [x + k, ground, z - 0.45], [x + k, -0.4, z + 0.2], 0.07, '#8a6542');
      beam(kit, [x + k, ground, z + 0.45], [x + k, -0.4, z - 0.2], 0.07, '#8a6542');
    });
    [-0.62, 0.62].forEach((k) => kit.box(1.6, 0.06, 0.26, '#a87c52', x, -0.72, z + k));
    reserveGround(x - 1.2, x + 1.2, z - 1, z + 1);
    const a = x0 + 53;
    const b = -8.2;
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5 - j; i++) {
        const px = a - 0.8 + i * 0.4 + j * 0.2;
        const py = -0.82 + j * 0.33;
        kit.disc(0.19, 1.5, '#8a5f3e', px, py, b);
        kit.disc(0.15, 1.52, '#d9b07a', px, py, b);
      }
    reserveGround(a - 1.2, a + 1.2, b - 1, b + 1);
    [
      [19, -8.9, 0.5, 1],
      [21.4, -9.2, 2.6, 0.82],
      [60.4, -8, 2.8, 1],
    ].forEach(([p, q, r, s], i) => {
      const g = addGroup(x0 + p, -1, q);
      g.scale.setScalar(s);
      g.rotation.y = r;
      const C = '#b07a4a';
      addBox(0.72, 0.3, 0.28, C, 0, 0.66, 0, { p: g });
      [
        [-0.28, -0.09],
        [-0.28, 0.09],
        [0.28, -0.09],
        [0.28, 0.09],
      ].forEach(([e, f]) => addBox(0.07, 0.54, 0.07, '#8f6038', e, 0.27, f, { p: g }));
      addBox(0.06, 0.12, 0.1, '#f4efe2', -0.37, 0.74, 0, { p: g, cast: false });
      const n = addGroup(0.34, 0.74, 0, g);
      const nk = addBox(0.14, 0.46, 0.14, C, 0.08, 0.2, 0, { p: n });
      nk.rotation.z = -0.35;
      addBox(0.28, 0.14, 0.14, C, 0.26, 0.44, 0, { p: n });
      addBall(0.04, '#2a2026', 0.41, 0.44, 0, { p: n });
      [-0.09, 0.09].forEach((k) => {
        const e = addBox(0.04, 0.12, 0.06, C, 0.14, 0.56, k, { p: n });
        e.rotation.x = k * 5;
      });
      if (i !== 1)
        [-0.06, 0.06].forEach((k) => {
          const e = addBox(0.03, 0.36, 0.03, '#e2d3b4', 0.14, 0.68, k * 2, { p: n });
          e.rotation.x = k * 6;
          addBox(0.18, 0.03, 0.03, '#e2d3b4', 0.2, 0.72, k * 2.4, { p: n, cast: false });
        });
      chapter.animations.push((t) => {
        n.rotation.z = i === 1 ? -1.15 + 0.12 * Math.sin(t * 0.9) : 0.08 * Math.sin(t * 0.6 + i);
      });
      reserveGround(x0 + p - 0.8, x0 + p + 0.8, q - 0.6, q + 0.6);
    });
  }
  {
    const x = x0 + 46;
    const z = -8.4;
    beam(kit, [x - 1.3, -0.8, z - 0.2], [x + 1.2, -0.8, z + 0.3], 0.36, '#7a5a40', 'oct');
    kit.disc(0.17, 0.05, '#d9b07a', x + 1.24, -0.8, z + 0.34);
    for (let i = 0; i < 3; i++) {
      kit.pole(x - 0.6 + i * 0.5, -0.62, z + 0.1, 0.03, 0.12, '#f1e6d2');
      kit.add('dome', '#d9503f', x - 0.6 + i * 0.5, -0.52, z + 0.1, 0.09, 0.08, 0.09);
    }
    reserveGround(x - 1.5, x + 1.5, z - 0.6, z + 0.7);
  }
  for (let i = 0, n = 0; i < 200 && n < 46; i++) {
    const x = x0 + 1 + random() * 68;
    const z = -3.9 - random() * 9;
    if (!isGroundFree(x, z, 0.25)) continue;
    n++;
    for (let k = 0; k < 5; k++)
      kit.add(
        'cyp',
        '#4f8a3a',
        x + (k - 2) * 0.07,
        -0.82,
        z + (k % 2) * 0.05,
        0.07,
        0.46,
        0.07,
        k,
        0,
        (2 - k) * 0.38,
      );
  }
  for (let i = 0, n = 0; i < 90 && n < 13; i++) {
    const x = x0 + 1 + random() * 68;
    const z = -4 - random() * 9;
    if (!isGroundFree(x, z, 0.5)) continue;
    n++;
    reserveGround(x - 0.4, x + 0.4, z - 0.3, z + 0.3);
    crag(kit, x, ground, z, 0.6 + random() * 0.4, 0.3 + random() * 0.2, 0.5, ['#9a9a90', '#8b8c82'], i);
  }
  kit.woods(26, x0 + 1, x0 + 69, -6.8, -10, grassColours.concat(hillColours), {
    kind: 'fir',
    s: 0.8,
    v: 0.5,
    gap: 0.75,
  });
  kit.woods(22, x0 + 1, x0 + 69, -6.8, -10, hillColours, { s: 0.8, v: 0.45, gap: 0.8 });
  kit.woods(40, x0, x0 + 70, -13, -17.3, grassColours, { kind: 'fir', s: 1, v: 0.7, gap: 0.7 });
  kit.woods(24, x0, x0 + 70, -13, -17.3, hillColours, { s: 1, v: 0.6, gap: 0.75 });
  kit.done();
  birds(stop, 3, '#3b3b48', 11, -20, 1.4);
  addGrass(stop, ['#5a8a45', '#6f9a52', '#4f7a3f'], 640);
  addFlowers(stop, ['#ffffff', '#ffd84a', '#c9a6ff'], 150);
  addMotes(stop, '#fff6c8', 160, { size: 36, op: 0.7 });
}
