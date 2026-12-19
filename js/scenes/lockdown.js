import { TAU } from '../core/config.js';
import { random } from '../core/util.js';
import { chapter } from '../world/chapter.js';
import { addBox, addGroup, addMesh, reserveGround } from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds } from '../world/scenery.js';
import { addSign } from '../world/signs.js';
import { person, ribbon } from '../world/props.js';
import { SKIN_COLOUR, createKit } from '../world/kit.js';
import { addAvenue } from '../world/vehicles.js';
import { addLabel } from '../world/street.js';

export function lockdownScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const hillColours = ['#5f9e5a', '#6fae62', '#7bb66a', '#4f8f52'];
  addHills(stop, ['#c4dcc8', '#a9d1a0', '#93c38a', '#9ccb8a', '#6fa860']);

  // an empty road
  addAvenue(kit, x0 + 4.5, x0 + 64.5, -5.4, { n: 0, cross: [x0 + 24.2, x0 + 33] });

  // eight in the evening: people at their windows and balconies
  [
    [4.2, '#f1dcc0', 3],
    [9.6, '#e8b79c', 4],
    [15, '#f4e4cc', 3],
  ].forEach(([k, w, fl], b) => {
    const x = x0 + k;
    const z = -10.4;
    const W = 4.2;
    const h = fl * 0.95 + 0.1;
    kit.box(W, h, 2, w, x, ground, z);
    kit.box(W + 0.1, 0.16, 2.1, '#f3e7d2', x, ground + h, z);
    kit.box(W + 0.05, 0.2, 2.05, '#cdb69a', x, ground, z);
    kit.wins(x, ground, z, W, h, 2, {
      fl,
      n: 4,
      fr: '#f3e7d2',
      sh: b % 2 ? '#8fb3c9' : '#86a88f',
      skip: (i, j) => (j > 0 && (i === 1 || i === 2)) || (j === 0 && i === 1),
    });
    kit.win(0.4, 0.76, 0.05, '#6f5a4a', x - W / 8, ground + 0.38, z + 1.02);
    for (let j = 1; j < fl; j++)
      [-1, 1].forEach((s, i) => {
        const bx = x + (s * W) / 8;
        const by = ground + j * 0.97;
        kit.win(0.42, 0.72, 0.05, '#5a7186', bx, by + 0.42, z + 1.02);
        kit.box(0.92, 0.06, 0.5, '#e6dac4', bx, by, z + 1.25);
        kit.win(0.92, 0.3, 0.03, '#4a5360', bx, by + 0.2, z + 1.49);
        if ((i + j + b) % 3) {
          const p = person(
            bx,
            by + 0.06,
            z + 1.28,
            ['#e5684f', '#3f7fb0', '#f2b134', '#6f9e5a', '#e9a0b0'][(i + j * 2 + b) % 5],
            0.62,
          );
          p.g.rotation.y = -Math.PI / 2;
          const hs = [-1, 1].map((k) =>
            addBox(0.3, 0.07, 0.07, SKIN_COLOUR, 0.2, 0.72, k * 0.12, { p: p.g, cast: false }),
          );
          const ph = random() * 6;
          chapter.animations.push((t) => {
            const a = Math.abs(Math.sin(t * 5 + ph));
            hs[0].position.z = -0.04 - a * 0.12;
            hs[1].position.z = 0.04 + a * 0.12;
          });
        } else kit.bush(bx, by + 0.06, z + 1.3, 0.4, '#5f9e5a');
      });
  });
  [2, 6.9, 12.3, 17.8].forEach((k, i) => {
    kit.plat(x0 + k, ground, -8, 0.82 + i * 0.04);
    reserveGround(x0 + k - 0.7, x0 + k + 0.7, -8.6, -7.4);
  });
  kit.bench(x0 + 9.6, -7.3);

  // the shops: one open, three shut
  const shop = (k, w, wall, name, bg, open) => {
    const x = x0 + k;
    const z = -10.2;
    kit.tls(x, ground, z, w, 1.9, 1.9, { wall, sh: '#8fb3c9', fl: 2, n: Math.round(w / 0.9), door: -1 });
    kit.win(w - 0.3, 0.8, 0.05, open ? '#ffe2a6' : '#8f959e', x, ground + 0.46, z + 0.98);
    if (!open)
      for (let i = 0; i < 8; i++) kit.win(w - 0.3, 0.02, 0.06, '#767c86', x, ground + 0.1 + i * 0.1, z + 1);
    addLabel(x, ground + 1.02, z + 1.01, w - 0.4, 0.24, name, bg, '#fff7e6', { res: 512 });
    if (!open) addLabel(x, ground + 0.5, z + 1.04, 0.9, 0.3, 'FERMÉ', '#e5482f', '#ffffff');
  };
  shop(21.4, 3.2, '#f4e4cc', 'BOULANGERIE', '#8a4a2a', 1);
  shop(25.2, 3.3, '#e8b79c', 'CAFÉ DU CENTRE', '#7a3a2c');
  shop(29, 3.2, '#f1dcc0', 'LIBRAIRIE', '#2f5f5a');
  shop(33.4, 4.4, '#dcd6cc', 'CINÉMA', '#2a2f45');
  for (let i = 0; i < 4; i++) {
    kit.add('win', '#f2b134', x0 + 21.2 + i * 1.25, -0.968, -8.1, 0.5, 0.012, 0.1);
    kit.man(
      x0 + 21.2 + i * 1.25,
      ground,
      -8.25,
      ['#3f7fb0', '#e9a0b0', '#6f9e5a', '#5b6fd6'][i],
      0.66,
      Math.PI,
    );
  }
  for (let i = 0; i < 4; i++) {
    kit.box(0.26, 0.05, 0.26, '#c98a5a', x0 + 26.6, ground + 0.2 + i * 0.1, -8.6);
    kit.box(0.26, 0.05, 0.26, '#c98a5a', x0 + 27.1, ground + 0.2 + i * 0.1, -8.6);
  }
  kit.man(x0 + 20.3, ground, -8.7, '#f4f1ea', 0.64, 0);
  kit.lamp(x0 + 19.4, ground, -7.6, 1.6);
  kit.lamp(x0 + 30.8, ground, -7.6, 1.6);

  // one kilometre around home, again and again
  {
    const cx = x0 + 45.4;
    const cz = -10.1;
    const A = 7.3;
    const Bz = 2.2;
    const n = 76;
    reserveGround(cx - A - 0.6, cx + A + 0.6, cz - Bz - 0.6, cz + Bz + 0.6);
    const cv = new THREE.CatmullRomCurve3(
      [...Array(40)].map((_, i) => {
        const a = (i / 40) * TAU;
        return new THREE.Vector3(cx + Math.cos(a) * A, -1, cz + Math.sin(a) * Bz);
      }),
      true,
    );
    ribbon(cv, 120, 0.62, '#d9c08e', -0.98);
    for (let i = 0; i < n; i++) {
      const p = cv.getPointAt(i / n);
      const q = cv.getTangentAt(i / n);
      if (i % 2) kit.add('win', '#ffffff', p.x, -0.972, p.z, 0.3, 0.012, 0.06, Math.atan2(-q.z, q.x));
    }
    kit.tls(cx - 0.6, ground, cz, 3.4, 1.9, 1.7, { wall: '#f4e4cc', sh: '#3f7f8f', dc: '#3f7f8f' });
    kit.tree(cx - 3.3, ground, cz - 0.2, 0.95, hillColours[0]);
    kit.tree(cx + 3.6, ground, cz - 0.4, 0.8, hillColours[2]);
    kit.hedge(cx + 1.5, cx + 3, cz + 0.85);
    kit.man(cx + 2.5, ground, cz + 0.3, '#e9a0b0', 0.66, -Math.PI / 2, { up: 1 });
    kit.add('win', '#7a6ac0', cx + 2.5, -0.97, cz + 0.35, 0.9, 0.02, 0.4);
    {
      const p = person(0, -1, 0, '#e5482f', 0.82);
      let u = 0;
      chapter.animations.push((t, dt) => {
        u = (u + (dt * 1.5) / cv.getLength()) % 1;
        const a = cv.getPointAt(u);
        const q = cv.getTangentAt(u);
        p.g.position.set(a.x, -1 + Math.abs(Math.sin(t * 9)) * 0.05, a.z);
        p.g.rotation.y = Math.atan2(-q.z, q.x);
        p.legs[0].rotation.z = Math.sin(t * 9) * 0.75;
        p.legs[1].rotation.z = -Math.sin(t * 9) * 0.75;
      });
    }
    addSign(cx - 5, -7.2, '1 km · 1 h', '#fbf8f1', '#e5482f', 1.1, 1.5);
  }

  // Pathfinder, laid out in paving stones: it explores, finds the way, starts again
  {
    const n = 15;
    const m = 6;
    const s = 0.6;
    const ax = x0 + 55.6;
    const az = -11.8;
    const idx = (i, j) => j * n + i;
    const wall = new Set(
      [
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3],
        [6, 5],
        [6, 4],
        [6, 3],
        [6, 2],
        [9, 0],
        [9, 1],
        [9, 2],
        [9, 3],
        [12, 5],
        [12, 4],
        [12, 3],
        [11, 1],
      ].map(([i, j]) => idx(i, j)),
    );
    const S0 = idx(0, 4);
    const G0 = idx(14, 4);
    const gx = 14;
    const gy = 4;
    const f = new Map([[S0, 0]]);
    const came = {};
    const open = [S0];
    const ord = [];
    const sc = (k) => f.get(k) + Math.abs((k % n) - gx) + Math.abs(((k / n) | 0) - gy);
    while (open.length) {
      open.sort((a, b) => sc(a) - sc(b));
      const k = open.shift();
      if (ord.includes(k)) continue;
      ord.push(k);
      if (k === G0) break;
      const i = k % n;
      const j = (k / n) | 0;
      [
        [1, 0],
        [0, 1],
        [0, -1],
        [-1, 0],
      ].forEach(([a, b]) => {
        const p = i + a;
        const q = j + b;
        if (p < 0 || q < 0 || p >= n || q >= m) return;
        const k2 = idx(p, q);
        const g = f.get(k) + 1;
        if (wall.has(k2) || (f.has(k2) && f.get(k2) <= g)) return;
        f.set(k2, g);
        came[k2] = k;
        open.push(k2);
      });
    }
    const path = [];
    for (let k = G0; k !== undefined; k = came[k]) path.unshift(k);
    kit.flat(n * s + 0.5, m * s + 0.5, '#b9b2a6', ax + (n * s) / 2 - s / 2, az + (m * s) / 2 - s / 2, -0.985);
    const im = new THREE.InstancedMesh(
      new THREE.BoxGeometry(s * 0.9, 0.05, s * 0.9),
      new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.9, flatShading: true }),
      n * m,
    );
    const d = new THREE.Object3D();
    const cc = new THREE.Color();
    const c0 = new THREE.Color('#f3efe6');
    im.receiveShadow = true;
    for (let k = 0; k < n * m; k++) {
      d.position.set(ax + (k % n) * s, -0.95, az + ((k / n) | 0) * s);
      d.updateMatrix();
      im.setMatrixAt(k, d.matrix);
      im.setColorAt(k, c0);
    }
    chapter.group.add(im);
    wall.forEach((k) =>
      kit.box(s * 0.9, 0.5, s * 0.9, '#4a5478', ax + (k % n) * s, -0.95, az + ((k / n) | 0) * s),
    );
    kit.box(0.06, 1, 0.06, '#e9e6dc', ax + gx * s, -0.95, az + gy * s);
    kit.add('win', '#e5482f', ax + gx * s + 0.22, -0.1, az + gy * s, 0.4, 0.26, 0.03);
    const T = 9;
    const rk = new Map(ord.map((k, i) => [k, (i / ord.length) * 4.6]));
    const pk = new Map(path.map((k, i) => [k, 4.9 + (i / path.length) * 1.6]));
    chapter.animations.push((t) => {
      const u = t % T;
      for (let k = 0; k < n * m; k++) {
        if (wall.has(k)) continue;
        const fade = u > 8.2 ? (u - 8.2) / 0.8 : 0;
        cc.set(
          k === S0
            ? '#3fa7a0'
            : pk.has(k) && u > pk.get(k)
              ? '#e5684f'
              : rk.has(k) && u > rk.get(k)
                ? '#a9cbf2'
                : '#f3efe6',
        );
        if (fade && k !== S0) cc.lerp(c0, fade);
        im.setColorAt(k, cc);
      }
      im.instanceColor.needsUpdate = true;
    });
    [
      [-1.1, 2.2],
      [-0.9, 4.6],
    ].forEach(([a, b], i) => kit.man(ax + a, ground, az + b * s, ['#5b6fd6', '#f2b134'][i], 0.66, 0));
  }

  // with nobody around, the animals come to town
  const deer = (x, z, s, ry) => {
    const g = addGroup(x, -1, z);
    g.rotation.y = ry;
    g.scale.setScalar(s);
    const k = '#b07a4c';
    const b = addMesh(new THREE.IcosahedronGeometry(0.3, 0), k, 0, 0.66, 0, { p: g });
    b.scale.set(1.5, 0.9, 0.75);
    [
      [-0.28, -0.1],
      [-0.28, 0.1],
      [0.28, -0.1],
      [0.28, 0.1],
    ].forEach(([a, e]) => addBox(0.07, 0.5, 0.07, '#8f5f38', a, 0.25, e, { p: g }));
    const h = addGroup(0.4, 0.78, 0, g);
    const nk = addBox(0.13, 0.48, 0.13, k, 0.06, 0.18, 0, { p: h });
    nk.rotation.z = -0.35;
    addBox(0.32, 0.17, 0.16, k, 0.26, 0.44, 0, { p: h });
    [-1, 1].forEach((e) => {
      const a = addBox(0.03, 0.36, 0.03, '#7a5a3c', 0.14, 0.68, e * 0.08, { p: h });
      a.rotation.x = e * 0.35;
      addBox(0.03, 0.2, 0.03, '#7a5a3c', 0.22, 0.72, e * 0.15, { p: h });
    });
    addBox(0.1, 0.14, 0.1, '#fbf3e4', -0.45, 0.72, 0, { p: g });
    const ph = random() * 6;
    chapter.animations.push((t) => {
      h.rotation.z = -0.35 * Math.max(0, Math.sin(t * 0.45 + ph));
    });
  };
  deer(x0 + 60, -5.1, 0.85, 0.3);
  deer(x0 + 61.6, -5.8, 0.78, -0.5);
  deer(x0 + 58.2, -5.7, 0.7, 2.8);
  for (let i = 0; i < 4; i++) {
    kit.ball(0.11, '#6b5a3c', x0 + 38.6 + i * 0.5, -0.88, -5.2 + (i % 2) * 0.18, 0.8);
    kit.ball(0.07, i ? '#8a7a4a' : '#2f7a4a', x0 + 38.5 + i * 0.5 - 0.12, -0.74, -5.2 + (i % 2) * 0.18);
  }
  [
    [19.2, -9.6],
    [37.2, -7.6],
    [53.6, -13.6],
    [67, -8.4],
  ].forEach(([k, z]) => kit.sakura(x0 + k, ground, z, 0.85));
  kit.woods(34, x0, x0 + 70, -13.6, -17, hillColours, { s: 1, v: 0.5 });
  kit.woods(6, x0 + 65.5, x0 + 69.5, -7.4, -12.6, hillColours, { s: 0.9 });
  kit.done();
  birds(stop, 6, '#4a4f5c', 10.4, -20, 1.3);
  addGrass(stop, ['#6fae62', '#7bb66a', '#5f9e5a'], 720);
  addFlowers(stop, ['#ffffff', '#ffd84a', '#ff9ab3', '#c9a6ff'], 280);
  addMotes(stop, '#fff6d0', 130, { size: 40, op: 0.6 });
}
