import { TAU } from '../core/config.js';
import { clamp, hash, lerp, random, smoothstep, wave } from '../core/util.js';
import { flatMaterial, paperMaterial } from '../world/materials.js';
import { chapter } from '../world/chapter.js';
import { addBall, addBox, addGroup, isGroundFree, reserveGround } from '../world/parts.js';
import { addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds, torii } from '../world/scenery.js';
import { person } from '../world/props.js';
import { createKit } from '../world/kit.js';
import { addPassingCar } from '../world/vehicles.js';
import { addLabel, addPaperLand, addVerticalSign } from '../world/street.js';
import { beam, beamCone, container, fire, lattice, ruin } from '../world/landmarks.js';

export function gamesScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const grassColours = ['#3f6a4a', '#4a7850', '#365c42'];
  addHills(stop, ['#8a8fb0', '#7a9a7a', '#6b8a68', '#6f8a5a', '#4a6a42'], {
    far: (x) =>
      1.6 +
      1.5 * (0.5 + 0.5 * wave(x, 4, 0.08)) +
      5 * smoothstep(clamp((x - along(0.5)) / 16, 0, 1)) * (0.6 + 0.4 * wave(x, stop.i * 3, 0.09)),
    mid2: (x) =>
      0.8 +
      1.2 * (0.5 + 0.5 * wave(x, 9, 0.1)) +
      2.6 * smoothstep(clamp((x - along(0.5)) / 12, 0, 1)) * (0.6 + 0.4 * wave(x, stop.i * 5, 0.12)),
  });

  // the zombie game: an abandoned town
  kit.flat(52, 1.9, '#6a6870', x0 + 4, -5.6, -0.985);
  [-1, 1].forEach((k) => kit.add('win', '#a39d90', x0 + 4, -0.97, -5.6 + k * 1.1, 52, 0.05, 0.3));
  for (let i = 0; i < 40; i++)
    if (hash(i) > 0.25) kit.add('win', '#c9c2ae', x0 - 21 + i * 1.28, -0.97, -5.6, 0.45, 0.012, 0.06);
  for (let i = 0; i < 16; i++)
    beam(
      kit,
      [x0 - 12 + i * 2.7, -0.968, -5.1 - hash(i) * 0.8],
      [x0 - 11.3 + i * 2.7, -0.968, -5.5 - hash(i + 4) * 0.8],
      0.03,
      '#4a4850',
      'win',
    );
  [
    [-11.2, 3, 1.2, '#9a9488'],
    [-6.9, 3.4, 2.1, '#a89f90'],
    [-2.7, 2.8, 1.2, '#8f8a80'],
    [10.2, 3.2, 2.2, '#a0968a'],
  ].forEach(([k, w, h, col], i) => ruin(kit, x0 + k, -10, w, h, col, i));
  [
    [-9.2, 2.8, 1.9],
    [-4.4, 3, 1.3],
    [2.6, 3, 2.1],
    [12.6, 2.8, 1.4],
  ].forEach(([k, w, h], i) =>
    ruin(kit, x0 + k, -13.6, w, h, ['#8f8a80', '#a0968a', '#9a9488'][i % 3], i + 1),
  );

  // the supermarket
  {
    const x = x0 + 4;
    const z = -10.4;
    kit.box(6.4, 1.7, 2.4, '#b0a695', x, ground, z);
    kit.box(6.5, 0.5, 2.5, '#7a3a34', x, 0.62, z);
    addLabel(x - 0.6, 0.88, z + 1.27, 3.2, 0.36, 'SUPERMARCHÉ', '#7a3a34', '#e9dfcc', { res: 512 });
    [-2, -0.7, 1.9].forEach((k, i) => {
      kit.win(1.1, 0.9, 0.05, '#2a2d30', x + k, -0.45, z + 1.21);
      beam(kit, [x + k - 0.5, -0.8, z + 1.26], [x + k + 0.5, -0.15, z + 1.26], 0.1, '#7a6250');
      if (i !== 1) beam(kit, [x + k - 0.5, -0.2, z + 1.27], [x + k + 0.5, -0.6, z + 1.27], 0.1, '#7a6250');
    });
    kit.win(1, 1.15, 0.05, '#1d1f22', x + 0.65, -0.42, z + 1.21);
    [
      [2.3, 1.9, 0.4],
      [3.1, 2, -0.6],
    ].forEach(([a, b, r]) => {
      const g = addGroup(x + a, -0.72, z + b);
      g.rotation.set(0, r, a > 3 ? 1.45 : 0);
      addBox(0.5, 0.3, 0.34, '#aab2ba', 0, 0.12, 0, { p: g });
      addBox(0.04, 0.34, 0.34, '#8a919c', -0.3, 0.28, 0, { p: g });
      [-0.18, 0.18].forEach((q) => addBox(0.05, 0.16, 0.28, '#3a3e44', q, -0.12, 0, { p: g }));
    });
  }

  // wrecks, barricade, drums
  kit.car(x0 - 8, -5.2, '#7a5a4a', 0.35);
  kit.car(x0 + 1.2, -6, '#5f6f78', -2.6);
  kit.car(x0 + 13, -5.3, '#8a8272', 0.15);
  {
    const x = x0 + 29.4;
    for (let i = 0; i < 3; i++) {
      kit.add('cab', '#b9b5ac', x - 0.2 + (i % 2) * 0.25, -0.7, -4.9 - i * 0.75, 0.7, 0.6, 0.68, Math.PI / 2);
    }
    beam(kit, [x - 0.9, -0.95, -4.8], [x - 0.9, 0.3, -4.8], 0.1, '#7a6250');
    beam(kit, [x - 0.9, -0.95, -6.6], [x - 0.9, 0.3, -6.6], 0.1, '#7a6250');
    beam(kit, [x - 0.9, -0.1, -4.6], [x - 0.9, 0.1, -6.8], 0.16, '#c9533f');
    addLabel(x - 0.82, 0.32, -5.7, 1.3, 0.4, 'ROUTE BARRÉE', '#e8c23a', '#2a2733', { res: 512 }).rotation.y =
      (-Math.PI / 2) * 0;
  }
  [
    [-3.6, -7.2],
    [8.6, -7.4],
    [15.4, -7.6],
  ].forEach(([k, z], i) => {
    kit.cyl(0.28, 0.7, i % 2 ? '#5f6a4a' : '#8a4a3a', x0 + k, ground, z);
    fire(x0 + k, -0.34, z, 0.95);
    kit.box(0.55, 0.45, 0.5, '#8a6a4a', x0 + k + 0.75, ground, z - 0.1);
  });
  [
    [-6, -7.5],
    [6.9, -7.3],
    [17.2, -7],
  ].forEach(([k, z], i) => {
    kit.pole(x0 + k, ground, z, 0.045, 2.5, '#3a3a42');
    kit.box(0.5, 0.05, 0.08, '#3a3a42', x0 + k + 0.2, 1.5, z);
    const b = addBall(0.13, '#ffe08a', x0 + k + 0.42, 1.42, z, { basic: 1 });
    chapter.animations.push((t) => {
      b.material = flatMaterial(
        Math.sin(t * 2.1 + i * 2) + Math.sin(t * 9 + i) * 0.4 > -0.9 ? '#ffe08a' : '#6a6048',
      );
    });
  });

  // the survivor, up on the containers
  const cx = x0 + 22.6;
  const cz = -9;
  reserveGround(cx - 5.8, cx + 5.8, cz - 2.6, cz + 2.5);
  container(kit, cx, ground, cz, '#b8553f', 3.4);
  container(kit, cx - 0.3, 0.26, cz, '#3f6f8a', 2.6);
  kit.box(0.5, 0.4, 0.5, '#8a6a4a', cx - 1.1, 1.51, cz - 0.2);
  const sv = person(cx + 0.2, 1.51, cz + 0.1, '#f4f3ee', 0.95);
  addBox(0.5, 0.07, 0.07, '#2a2733', 0.3, 0.66, 0.06, { p: sv.g });
  addBox(0.22, 0.3, 0.3, '#6b5a3a', -0.18, 0.62, 0, { p: sv.g });
  const bm = beamCone(1.15, 5.4, '#fff1bd', 0.42);
  const bg = addGroup(cx + 0.2, 2.14, cz + 0.1);
  bm.rotation.z = Math.PI / 2 - 0.52;
  bm.position.x = 0.55;
  bg.add(bm);
  const Z = [];
  for (let i = 0; i < 10; i++) {
    const p = person(0, -1, 0, ['#5a6a4a', '#6a5a5a', '#4f5f6a'][i % 3], 0.74);
    p.g.children.forEach((ch) => {
      if (ch.isMesh && Math.abs(ch.position.y - 0.9) < 0.02) ch.material = paperMaterial('#8fb27a');
    });
    [-0.12, 0.12].forEach((k) => addBox(0.34, 0.07, 0.07, '#8fb27a', 0.22, 0.7, k, { p: p.g }));
    Z.push({ p, a: (i / 10) * TAU, r: 1 + 0.16 * (i % 2), ph: i * 1.7 });
  }
  chapter.animations.push((t) => {
    const r = Math.sin(t * 0.35) * 1.3 - Math.PI * 0.3;
    bg.rotation.y = r;
    sv.g.rotation.y = r;
    Z.forEach((z) => {
      const a = z.a + t * 0.055;
      const x = cx + Math.cos(a) * 4.1 * z.r;
      const zz = cz + Math.sin(a) * 1.95 * z.r;
      z.p.g.position.set(x, -1 + Math.abs(Math.sin(t * 2.6 + z.ph)) * 0.02, zz);
      z.p.g.rotation.y = Math.atan2(-(cz - zz), cx - x) + Math.sin(t * 0.9 + z.ph) * 0.15;
      z.p.g.rotation.z = Math.sin(t * 1.3 + z.ph) * 0.06;
      z.p.legs[0].rotation.z = Math.sin(t * 2.6 + z.ph) * 0.3;
      z.p.legs[1].rotation.z = -Math.sin(t * 2.6 + z.ph) * 0.3;
    });
  });

  lattice(kit, x0 + 15.6, ground, -14.6, 6.6, 1.5, {
    n: 9,
    th: 0.1,
    p: 1.3,
    e: 0.14,
    open: 0,
    col: (t) => (Math.floor(t * 9) % 2 ? '#b8553f' : '#d9d4ca'),
  });
  reserveGround(x0 + 14.6, x0 + 16.6, -15.6, -13.6);

  // the car game: a mountain loop in Japan
  const P = [
    [38, -6.2],
    [44, -4.95],
    [50, -5.7],
    [56, -4.95],
    [63, -5.5],
    [67.2, -7.6],
    [65.6, -10.8],
    [60, -12.2],
    [55, -11],
    [49, -12.6],
    [43, -12.1],
    [38.2, -10.6],
    [36.6, -8.2],
  ].map(([a, b]) => [x0 + a, b]);
  addPassingCar(kit, P, { sp: 3.3 });
  const H = (x, z) => {
    const u = (x - x0 - 52) / 11.5;
    const v = (z + 8.5) / 2.35;
    const d = u * u + v * v;
    return (
      -1.04 + 1.9 * smoothstep(clamp((1 - d) * 1.1, 0, 1)) + 0.1 * Math.sin(x * 1.3) * clamp(1 - d, 0, 1)
    );
  };
  addPaperLand(x0 + 40, x0 + 64, -6.1, -10.9, H, (h, s) => (h > -0.2 ? '#5f8a52' : '#6f8a5a'), 0.7);
  let n = 0;
  for (let i = 0; i < 300 && n < 30; i++) {
    const x = x0 + 41 + random() * 22;
    const z = -7 - random() * 3;
    if (H(x, z) < -0.75 || !isGroundFree(x, z, 0.35)) continue;
    n++;
    kit.fir(x, H(x, z) - 0.05, z, 0.5 + random() * 0.3, grassColours[n % 3]);
    reserveGround(x - 0.45, x + 0.45, z - 0.45, z + 0.45);
  }
  reserveGround(x0 + 40, x0 + 64, -10.9, -6.1);
  torii(x0 + 34.4, -1, -7.4, 0.8);
  kit.toro(x0 + 33.2, ground, -6.8, 1);
  kit.toro(x0 + 35.4, ground, -6.4, 1);
  kit.flat(1, 3, '#bfb4a5', x0 + 34.4, -7.2);
  reserveGround(x0 + 33, x0 + 35.8, -9, -5.8);
  const vx = x0 + 69.2;
  kit.flat(2, 1.4, '#b9b2a6', vx, -5.6);
  [
    ['#d9402f', -0.4],
    ['#2f6fb5', 0.35],
  ].forEach(([col, k]) => {
    kit.box(0.64, 1.15, 0.5, col, vx + k, ground, -5.8);
    kit.win(0.5, 0.5, 0.04, '#f4f6fa', vx + k, -0.2, -5.54);
    for (let i = 0; i < 8; i++)
      kit.win(
        0.07,
        0.15,
        0.05,
        ['#3f9ad0', '#f2b134', '#6fae62', '#e5482f'][i % 4],
        vx + k - 0.18 + (i % 4) * 0.12,
        -0.08 - (i > 3 ? 0.22 : 0),
        -5.53,
      );
    kit.lit(0.42, 0.08, 0.04, '#ffffff', vx + k, -0.62, -5.54);
  });
  const PP = [33.6, 44, 54.4, 64.8].map((k) => x0 + k);
  PP.forEach((x) => {
    kit.pole(x, ground, -14.2, 0.07, 4.4, '#6b5a4a');
    kit.box(1.1, 0.08, 0.08, '#6b5a4a', x, 3, -14.2);
    kit.box(0.8, 0.07, 0.07, '#6b5a4a', x, 2.7, -14.2);
    reserveGround(x - 0.6, x + 0.6, -14.8, -13.6);
  });
  for (let k = 0; k < 3; k++)
    [
      [3.08, -0.45],
      [3.08, 0.45],
      [2.76, 0],
    ].forEach(([y, o]) =>
      chapter.group.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(
            [...Array(15)].map((_, j) => {
              const u = j / 14;
              return new THREE.Vector3(
                lerp(PP[k], PP[k + 1], u) + o,
                y - Math.sin(u * Math.PI) * 0.35,
                -14.2,
              );
            }),
          ),
          new THREE.LineBasicMaterial({ color: '#3a3640' }),
        ),
      ),
    );
  addVerticalSign(x0 + 36.2, 0.1, -5.2, 0.36, 0.9, '峠道', '#2f6f5a', '#ffffff');
  kit.pole(x0 + 36.2, ground, -5.28, 0.03, 1, '#8a919c');

  kit.woods(26, x0 - 21, x0 + 31, -15, -17.3, ['#5f7f5a', '#6b8a5a', '#56704f'], { s: 0.9, v: 0.5 });
  kit.woods(14, x0 + 29.8, x0 + 35, -7.6, -16.8, grassColours, { kind: 'fir', s: 0.75, v: 0.4 });
  kit.woods(36, x0 + 35, x0 + 70, -13.4, -17.3, grassColours, { kind: 'fir', s: 0.75, v: 0.45 });
  [
    [-14.2, -9.6],
    [6.9, -13.8],
    [18.4, -13.4],
  ].forEach(([k, z]) => {
    kit.add('trunk', '#5a4a42', x0 + k, -0.1, z, 0.1, 1.8, 0.1);
    beam(kit, [x0 + k, 0.2, z], [x0 + k + 0.6, 1.1, z], 0.07, '#5a4a42');
    beam(kit, [x0 + k, 0.5, z], [x0 + k - 0.5, 1.3, z + 0.1], 0.06, '#5a4a42');
  });
  kit.done();
  birds(stop, 4, '#2b2b33', 10.6, -20, 1.3);
  addGrass(stop, ['#5a7a4a', '#6f8a5a', '#4a6a42'], 600);
  addMotes(stop, '#fff2c8', 90, { size: 36, op: 0.5 });
}
