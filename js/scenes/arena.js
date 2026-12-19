import { TAU } from '../core/config.js';
import { hash, lerp } from '../core/util.js';
import { paperMaterial } from '../world/materials.js';
import { chapter } from '../world/chapter.js';
import { addBox, addGroup, addInstances, addMesh, reserveGround } from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds } from '../world/scenery.js';
import { puffs, ribbon } from '../world/props.js';
import { createKit } from '../world/kit.js';
import { clearLoop, loopOf, raceCar, tankModel } from '../world/vehicles.js';
import { addBillboard, addFlag, addLabel, addVerticalSign } from '../world/street.js';
import { beam, neonTower, ruin } from '../world/landmarks.js';

export function arenaScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const hillColours = ['#6fb36a', '#5aa35e', '#7dbb6a'];
  addHills(stop, ['#b9d6e8', '#9cc58e', '#86b870', '#8cc07a', '#5f9a52']);

  // racing games: a little circuit
  {
    const C = (a, b) => [x0 + a, b];
    const cv = loopOf([
      C(-6, -7.6),
      C(-3.4, -5.3),
      C(3, -4.9),
      C(10, -5.1),
      C(16.4, -5),
      C(20.2, -6.6),
      C(19.6, -9.2),
      C(15.6, -10.2),
      C(12, -8.9),
      C(8, -8.7),
      C(5, -10.3),
      C(0, -10.9),
      C(-4.6, -10.2),
    ]);
    ribbon(cv, 320, 1.9, '#e9e4d8', -0.986);
    ribbon(cv, 320, 1.72, '#55565f', -0.982);
    clearLoop(cv, 1.1);
    const len = cv.getLength();
    const nk = Math.round(len / 0.42);
    for (let i = 0; i < nk; i++) {
      const p = cv.getPointAt(i / nk);
      const q = cv.getTangentAt(i / nk);
      [-1, 1].forEach((k) =>
        kit.add(
          'win',
          i % 2 ? '#e5482f' : '#ffffff',
          p.x - q.z * 0.94 * k,
          -0.965,
          p.z + q.x * 0.94 * k,
          0.42,
          0.03,
          0.16,
          Math.atan2(-q.z, q.x),
        ),
      );
    }
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 2; j++)
        kit.add(
          'win',
          (i + j) % 2 ? '#26262c' : '#ffffff',
          x0 + 6.5 + j * 0.2,
          -0.968,
          -5.68 + i * 0.2,
          0.2,
          0.012,
          0.2,
        );
    [-3.4, -1.9].forEach((k, j) =>
      [-5.35, -4.7].forEach((z, i) =>
        kit.add('win', '#ffffff', x0 + 6 + k + i * 0.7, -0.968, z, 0.05, 0.012, 0.42),
      ),
    );
    {
      const a = x0 + 6.6;
      kit.box(0.12, 2, 0.12, '#b9c0ca', a, ground, -6.3);
      kit.box(1.5, 0.5, 0.12, '#e5482f', a + 0.62, 0.78, -6.25);
      for (let i = 0; i < 5; i++)
        kit.bulb(0.085, i < 3 ? '#ffd84a' : '#7dffa8', a + 0.12 + i * 0.25, 1.03, -6.15);
    }
    ['#e5482f', '#f4f3ee', '#3fa7a0', '#f2b134'].forEach((col, i) => {
      const g = raceCar(col, ['#f4f3ee', '#e5482f', '#f4f3ee', '#2b2f3a'][i]);
      let u = i * 0.21 + 0.03 * (i % 2);
      chapter.animations.push((t, dt) => {
        u = (u + (dt * 4.4) / len) % 1;
        const p = cv.getPointAt(u);
        const q = cv.getTangentAt(u);
        const k = i % 2 ? 0.24 : -0.24;
        g.position.set(p.x - q.z * k, -0.97, p.z + q.x * k);
        g.rotation.y = Math.atan2(-q.z, q.x);
      });
    });

    // infield
    kit.flat(5, 1.7, '#cfc6b4', x0 + 1.4, -7.75);
    [
      [0, 0.62, '#f2b134'],
      [-0.62, 0.44, '#cfd4dc'],
      [0.62, 0.3, '#c98a5a'],
    ].forEach(([a, h, col], i) => {
      kit.box(0.6, h, 0.6, '#f4f1ea', x0 + 1.6 + a, ground, -7.8);
      addLabel(x0 + 1.6 + a, ground + h * 0.5, -7.48, 0.4, 0.26, String(i + 1), '#f4f1ea', '#2b2f3a', {
        res: 128,
        k: 0.8,
      });
      kit.man(x0 + 1.6 + a, ground + h, -7.8, ['#e5482f', '#5b6fd6', '#3fa7a0'][i], 0.68, -Math.PI / 2, {
        up: i === 0,
      });
      kit.disc(0.07, 0.03, col, x0 + 1.6 + a, ground + h + 0.38, -7.62);
    });
    addBillboard(
      kit,
      x0 + 13,
      -7,
      2.6,
      1.1,
      (g, W, H) => {
        g.fillStyle = '#1f2430';
        g.fillRect(0, 0, W, H);
        g.textBaseline = 'middle';
        [
          ['1', 'XQZ', '1:42.318'],
          ['2', 'K7B', '1:42.507'],
          ['3', 'R2M', '1:43.020'],
        ].forEach(([a, b, k], i) => {
          const y = H * (0.2 + i * 0.3);
          g.fillStyle = ['#f2b134', '#58d68d', '#cfd4dc'][i];
          g.font = `700 ${H * 0.18}px "Geist Mono",Consolas,monospace`;
          g.fillText(a, W * 0.05, y);
          g.fillStyle = '#ffffff';
          g.fillText(b, W * 0.2, y);
          g.fillText(k, W * 0.52, y);
        });
      },
      { lift: 0.4, frame: '#3a4250', leg: '#6b7079' },
    );
    for (let i = 0; i < 9; i++)
      kit.cyl(
        0.17,
        0.34,
        i % 2 ? '#e5482f' : '#f4f1ea',
        x0 + 21.9 - (i > 4 ? 0.36 : 0),
        ground,
        -5.2 - (i % 5) * 0.4,
      );

    // grandstand
    {
      const x = x0 + 5.2;
      const z = -13.8;
      const w = 12;
      for (let r = 0; r < 4; r++) {
        kit.box(w, 0.4 + r * 0.4, 0.62, ['#e9e2d6', '#dfd6c6'][r % 2], x, ground, z + 1.1 - r * 0.62);
        for (let i = 0; i < 22; i++)
          if (hash(i * 3 + r * 17) > 0.2)
            kit.man(
              x - w / 2 + 0.4 + i * 0.535,
              ground + 0.4 + r * 0.4,
              z + 1.05 - r * 0.62,
              ['#e5482f', '#f4f1ea', '#5b6fd6', '#f2b134', '#3fa7a0', '#e85d9a'][(i * 5 + r * 3) % 6],
              0.62,
              -Math.PI / 2,
              { sit: 1, up: (i + r * 2) % 7 === 0 },
            );
      }
      kit.box(w, 2.6, 0.2, '#cdbfa8', x, ground, z - 1.16);
      for (let i = 0; i < 5; i++)
        kit.box(0.14, 3.3, 0.14, '#6b7688', x - w / 2 + 0.2 + (i * (w - 0.4)) / 4, ground, z - 1);
      kit.add('box', '#e5684f', x, 2.42, z + 0.1, w + 0.6, 0.12, 3, 0, 0.1);
      for (let i = 0; i < 5; i++)
        beam(
          kit,
          [x - w / 2 + 0.2 + (i * (w - 0.4)) / 4, 2.3, z - 1],
          [x - w / 2 + 0.2 + (i * (w - 0.4)) / 4, 2.36, z + 1.3],
          0.08,
          '#6b7688',
        );
      [-5.6, -2.8, 0, 2.8, 5.6].forEach((k, i) =>
        addFlag(
          x + k,
          2.45,
          z - 0.6,
          [
            ['#e5482f', '#ffffff'],
            ['#3fa7a0', '#ffffff'],
            ['#f2b134', '#ffffff'],
          ][i % 3],
          0.5,
        ),
      );
      reserveGround(x - w / 2 - 0.4, x + w / 2 + 0.4, z - 1.4, z + 1.6);
    }

    // pits
    {
      const x = x0 + 17;
      const z = -13.2;
      kit.box(6, 1.5, 1.9, '#f0ebe0', x, ground, z);
      kit.box(6.2, 0.16, 2.2, '#3f5f8a', x, 0.5, z + 0.05);
      for (let i = 0; i < 4; i++) {
        const a = x - 2.25 + i * 1.5;
        kit.win(1.2, 1.05, 0.05, '#3a4250', a, -0.47, z + 0.96);
        kit.win(1.2, 0.1, 0.07, ['#e5482f', '#f4f3ee', '#3fa7a0', '#f2b134'][i], a, 0.14, z + 0.97);
        addLabel(a, 0.32, z + 0.99, 0.6, 0.2, 'PIT ' + (i + 1), '#f0ebe0', '#3a4250', { res: 128 });
      }
      kit.flat(6.6, 1.3, '#b9b4ac', x, z + 1.7);
      kit.man(x - 1.4, ground, z + 1.5, '#e5482f', 0.68, 0.4);
      kit.man(x + 1.6, ground, z + 1.6, '#3fa7a0', 0.68, 2.6, { fw: 1 });
      for (let i = 0; i < 3; i++) kit.cyl(0.18, 0.14, '#24242a', x + 0.2, ground + i * 0.14, z + 1.5);
    }
  }

  // tank games, since 2012: a ruined village and two tanks
  {
    const cx = x0 + 34;
    const cz = -8.4;
    const rx = 7.2;
    const rz = 2.75;
    const cv = loopOf(
      [...Array(20)].map((_, k) => {
        const a = (k / 20) * TAU;
        const e = 1 + 0.05 * Math.cos(2 * a);
        return [cx + Math.cos(a) * rx * e, cz + Math.sin(a) * rz];
      }),
    );
    const len = cv.getLength();
    ribbon(cv, 200, 1.75, '#a88f66', -0.986);
    [-0.5, 0.5].forEach((k) => {
      const P = [];
      for (let i = 0; i < 60; i++) {
        const p = cv.getPointAt(i / 60);
        const q = cv.getTangentAt(i / 60);
        P.push([p.x - q.z * k, p.z + q.x * k]);
      }
      ribbon(loopOf(P), 200, 0.24, '#8f7751', -0.98);
    });
    clearLoop(cv, 1.15);
    ruin(kit, cx - 1.7, cz, 2.9, 1.2, '#b8a88f', 1);
    ruin(kit, cx + 2.2, cz + 0.05, 2.6, 2, '#a99a86', 2);
    [
      [-9.6, -12.6, 3, 2.1, '#b8a88f', 3],
      [-5.4, -13.4, 3.2, 1.3, '#a99a86', 0],
      [6, -13.4, 3, 1.3, '#b5a592', 1],
      [9.8, -12.8, 2.8, 2.1, '#a99a86', 2],
    ].forEach(([a, z, w, h, col, k]) => ruin(kit, cx + a, z, w, h, col, k));
    {
      const x = cx + 0.3;
      const z = -13.6;
      kit.box(1.5, 3.1, 1.5, '#b8a88f', x, ground, z);
      kit.arch(x, ground, z + 0.76, 0.7, 1.2, '#4a4038');
      kit.arch(x, ground + 1.9, z + 0.76, 0.4, 0.8, '#4a4038');
      kit.box(1.6, 0.12, 1.6, '#9a8c76', x, ground + 3.1, z);
      kit.add('pyr', '#5a5560', x, ground + 3.2, z, 1.3, 2, 1.3);
      kit.box(0.06, 0.5, 0.06, '#4a4850', x, ground + 5, z);
      kit.box(0.3, 0.06, 0.06, '#4a4850', x, ground + 5.25, z);
      reserveGround(x - 1, x + 1, z - 1, z + 1);
    }
    [
      [-8.9, -4.9],
      [8.7, -4.9],
      [-0.2, -4.5],
    ].forEach(([a, z], i) => {
      for (let j = 0; j < 2; j++)
        for (let k = 0; k < 5 - j; k++)
          kit.add(
            'cab',
            ['#b9a67c', '#a8956c'][(k + j) % 2],
            cx + a - 0.9 + k * 0.44 + j * 0.22,
            ground + 0.1 + j * 0.19,
            z,
            0.46,
            0.2,
            0.28,
            (k % 2) * 0.1,
          );
    });
    [
      [-10.2, -7],
      [10.2, -7.4],
      [10.8, -9.8],
    ].forEach(([a, z]) => {
      beam(kit, [cx + a - 0.45, ground, z - 0.3], [cx + a + 0.45, -0.2, z + 0.3], 0.09, '#5f5a55');
      beam(kit, [cx + a + 0.45, ground, z - 0.3], [cx + a - 0.45, -0.2, z + 0.3], 0.09, '#5f5a55');
      beam(kit, [cx + a, ground, z + 0.45], [cx + a, -0.2, z - 0.4], 0.09, '#5f5a55');
    });
    addFlag(cx - 11.4, ground, -9.4, ['#3fa7a0', '#3fa7a0'], 1.5);
    {
      const r = addMesh(new THREE.RingGeometry(1.05, 1.2, 36), '#ffffff', cx - 11.4, -0.975, -9.4, {
        basic: 1,
        cast: false,
      });
      r.rotation.x = -Math.PI / 2;
      r.scale.y = 0.8;
    }
    const A = tankModel('#6b7a4a', '#4c5836');
    const D = tankModel('#b09a68', '#7a6a48');
    const pf = puffs(18, '#efe8da', 0.55);
    let u = 0.05;
    let ft = 2;
    let who = 0;
    const put = (T, v) => {
      const p = cv.getPointAt(v % 1);
      const q = cv.getTangentAt(v % 1);
      T.g.position.set(p.x, -1, p.z);
      T.g.rotation.y = Math.atan2(-q.z, q.x);
    };
    chapter.animations.push((t, dt) => {
      u = (u + (dt * 0.62) / len) % 1;
      put(A, u);
      put(D, u + 0.5);
      [
        [A, D],
        [D, A],
      ].forEach(([p, q], i) => {
        const a = p.g.position;
        const b = q.g.position;
        const y = Math.atan2(-(b.z - a.z), b.x - a.x);
        p.tu.rotation.y = y - p.g.rotation.y;
        p.y = y;
        p.gun.position.x = lerp(p.gun.position.x, 0.36, 1 - Math.exp(-dt * 4));
      });
      ft -= dt;
      if (ft < 0) {
        ft = 3.6;
        const s = who ? A : D;
        who ^= 1;
        s.gun.position.x = 0.12;
        const a = s.g.position;
        for (let i = 0; i < 4; i++)
          pf.emit(a.x + Math.cos(s.y) * (1.5 + i * 0.16), -0.15, a.z - Math.sin(s.y) * (1.5 + i * 0.16));
      }
      pf.tick(dt);
    });
  }

  // block games
  {
    const S = 0.7;
    const nx = 17;
    const nz = 9;
    const ax = x0 + 48;
    const az = -5.6;
    const D = [];
    const T = [];
    const SD = [];
    const W = [];
    const hAt = (i, k) => {
      if (i < 0 || k < 0 || i >= nx || k >= nz) return 0;
      const r = Math.hypot((i - 11.5) / 5, (k - 6) / 3.2);
      let h = 1 + Math.round(3.4 * Math.max(0, 1 - r * r) + 0.5 * hash(i * 7 + k * 3));
      if (i < 6 && k < 6) h = 1;
      if (Math.hypot(i - 3, (k - 2.2) * 1.3) < 1.9) h = 0;
      return h;
    };
    reserveGround(ax - 0.6, ax + nx * S + 0.2, az - nz * S, az + 0.6);
    for (let i = 0; i < nx; i++)
      for (let k = 0; k < nz; k++) {
        const h = hAt(i, k);
        const px = ax + i * S;
        const pz = az - k * S;
        if (!h) {
          W.push([px, pz]);
          continue;
        }
        const lo = Math.max(0, Math.min(hAt(i, k - 1), hAt(i + 1, k), hAt(i - 1, k)) - 1);
        for (let j = lo; j < h; j++) (h > 4 || j < h - 2 ? SD : D).push([px, ground + S * (j + 0.5), pz, 1]);
        T.push([px, ground + S * h - 0.06, pz, 1]);
      }
    const bg = new THREE.BoxGeometry(S * 0.985, S * 0.985, S * 0.985);
    addInstances(bg, paperMaterial('#9a6f4a'), D);
    addInstances(bg, paperMaterial('#9b9a98'), SD);
    addInstances(new THREE.BoxGeometry(S * 1.0, 0.16, S * 1.0), paperMaterial('#74b84f'), T);
    W.forEach(([p, z]) => kit.box(S, 0.12, S, '#4f9ad0', p, ground, z));
    const top = (i, k) => ground + S * hAt(i, k) + 0.02;
    const at = (i, k) => [ax + i * S, top(i, k), az - k * S];
    const cb = (c2, p, y, z, s = S) => kit.box(s * 0.985, s * 0.985, s * 0.985, c2, p, y, z);
    [
      [14, 3],
      [8, 7],
      [15, 7],
    ].forEach(([i, k], q) => {
      const [p, y, z] = at(i, k);
      const n = 2 + (q % 2);
      for (let j = 0; j < n; j++) kit.box(S * 0.6, S, S * 0.6, '#7a5638', p, y + j * S, z);
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++)
          for (let j = 0; j < 2; j++)
            if (j === 0 || !(a && b))
              cb((a + b + j) % 2 ? '#4f9a3f' : '#5faa4a', p + a * S, y + (n - 0.25 + j) * S, z + b * S);
    });
    {
      const [p, , z] = at(2, 6);
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 3; b++)
          for (let j = 0; j < 3; j++) {
            if (a && a < 3 && b === 1) continue;
            if (b === 0 && a === 1 && j < 2) continue;
            cb(
              a % 3 === 0 && b % 2 === 0 ? '#7a5638' : '#c79a62',
              p + a * S,
              ground + S + j * S,
              z - b * S + S,
            );
          }
      kit.win(S * 0.9, S * 1.95, 0.06, '#8a5f3a', p + S, ground + S * 2, z + S * 1.35);
      kit.lit(S * 0.6, S * 0.6, 0.06, '#ffe2a0', p + S * 2, ground + S * 2.5, z + S * 1.52);
      for (let j = 0; j < 3; j++)
        kit.box(
          S * (5.2 - j * 1.7),
          S * 0.5,
          S * 4.2,
          j % 2 ? '#a8603f' : '#b86a46',
          p + S * 1.5,
          ground + S * 4 + j * S * 0.5,
          z,
        );
    }
    [
      [6.6, 1.6, '#f0a5b0'],
      [8.4, 0.6, '#f4f1ea'],
    ].forEach(([i, k, col], n) => {
      const g = addGroup(ax + i * S, ground + S * hAt(Math.round(i), Math.round(k)) + 0.02, az - k * S);
      g.rotation.y = 0.4 + n * 2.4;
      addBox(0.62, 0.32, 0.36, col, 0, 0.38, 0, { p: g });
      [-0.2, 0.2].forEach((a) =>
        [-0.1, 0.1].forEach((b) => addBox(0.12, 0.24, 0.12, n ? '#d9cbb8' : '#e08f9c', a, 0.12, b, { p: g })),
      );
      const h = addGroup(0.38, 0.5, 0, g);
      addBox(0.28, 0.28, 0.28, n ? '#e8c7a8' : col, 0, 0, 0, { p: h });
      addBox(0.05, 0.1, 0.14, n ? '#d9a98a' : '#e08090', 0.16, -0.04, 0, { p: h, cast: false });
      chapter.animations.push((t) => {
        h.rotation.z = -0.25 + 0.25 * Math.sin(t * 0.8 + n * 2);
      });
    });
  }

  // and the neon city
  {
    const z = -10.8;
    kit.flat(8.8, 1.5, '#3b3a58', x0 + 65.6, -7.4, -0.985);
    kit.flat(8.8, 1.2, '#5a5680', x0 + 65.6, -8.9);
    [
      [62.4, 0, 2, 4.4, '#37346a', '#ff5fd0', { sh: '#ffb8e8' }],
      [64.9, -0.4, 2.3, 6.6, '#2f3260', '#4fe6ff', { sh: '#b8f2ff', mast: 1 }],
      [67.5, 0.1, 2.2, 5.2, '#403064', '#ffd84f', { sh: '#ffe9a8' }],
      [63.6, -3.2, 2.1, 7.6, '#2c2c56', '#b48aff', {}],
      [66.4, -3.4, 2.3, 8.6, '#34305f', '#ff5fd0', { mast: 1 }],
      [69, -3, 2, 6.2, '#2f3260', '#4fe6ff', {}],
    ].forEach(([a, b, w, h, col, n, o]) => neonTower(kit, x0 + a, z + b, w, h, col, n, o));
    [
      [63.1, 1.3, '夜市', '#ff4fb0'],
      [65.8, 2, '電脳横丁', '#2fb8d8'],
      [68.35, 1.5, 'ラーメン', '#e5684f'],
    ].forEach(([a, y, t, bg]) => {
      kit.box(
        0.5,
        [...t].length * 0.46 + 0.14,
        0.12,
        '#24224a',
        x0 + a,
        y - ([...t].length * 0.46 + 0.14) / 2,
        z + 1.12,
      );
      addVerticalSign(x0 + a, y, z + 1.2, 0.44, [...t].length * 0.46, t, bg, '#ffffff');
    });
    kit.car(x0 + 63.6, -7.2, '#c9b8ff', 0);
    kit.car(x0 + 67.6, -7.6, '#ff8ad0', Math.PI);
    kit.man(x0 + 65.4, ground, -8.9, '#5b6fd6', 0.68, 0.3);
    kit.man(x0 + 66.1, ground, -8.8, '#e85d9a', 0.68, 2.8);
    [62, 69.4].forEach((a) => kit.lamp(x0 + a, ground, -8.6, 1.7, '#3a3560', '#ffb8f0'));
  }
  kit.woods(9, x0 - 21, x0 - 8.4, -6, -16.6, hillColours, { s: 1, v: 0.5 });
  kit.woods(34, x0 - 8, x0 + 62, -14.8, -17.3, hillColours, { s: 0.95, v: 0.5 });
  kit.woods(3, x0 + 22.6, x0 + 24.4, -9.6, -13.6, hillColours, { s: 0.8 });
  kit.woods(4, x0 + 45, x0 + 47, -6, -13, hillColours, { s: 0.85, v: 0.3 });
  kit.done();
  birds(stop, 3, '#3b3b48', 11, -20, 1.5);
  addGrass(stop, ['#6fb36a', '#5aa35e', '#4f9a52'], 620);
  addFlowers(stop, ['#ffffff', '#ffd84a'], 140);
  addMotes(stop, '#ffffff', 80, { size: 34, op: 0.5 });
}
