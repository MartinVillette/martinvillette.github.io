import { TAU } from '../core/config.js';
import { clamp, random, smoothstep, wave } from '../core/util.js';
import { flatMaterial } from '../world/materials.js';
import { chapter } from '../world/chapter.js';
import {
  addBall,
  addBox,
  addCylinder,
  addGroup,
  addInstances,
  addMesh,
  isGroundFree,
  reserveGround,
} from '../world/parts.js';
import { addGrass, addHills, addMotes } from '../world/terrain.js';
import { torii } from '../world/scenery.js';
import { addPanel } from '../world/signs.js';
import { coupe, person } from '../world/props.js';
import { SKIN_COLOUR, createKit } from '../world/kit.js';
import { addPassingCar } from '../world/vehicles.js';
import { JAPANESE_FONT, addPaperLand, addStroller } from '../world/street.js';
import { beamCone, bigWheel, lattice, tokyoBlock } from '../world/landmarks.js';

export function tougeScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const grassColours = ['#33604a', '#3c6b50', '#2d5644'];
  addHills(stop, ['#5a4f8a', '#6e5a8f', '#4f6a5a', '#4a6a4f', '#3a5640'], {
    far: (x) => 3 + 5 * (0.5 + 0.5 * wave(x, stop.i * 5, 0.09)),
    mid2: (x) => 1.5 + 3 * (0.5 + 0.5 * wave(x, stop.i * 5 + 1, 0.12)),
  });

  // a night meet in a Yokohama-style parking area
  {
    const x = x0 + 7;
    const z = -7.6;
    kit.flat(13, 5.4, '#4b4c5c', x, z, -0.987);
    for (let i = 0; i <= 8; i++)
      kit.add('win', '#e9e6da', x - 5.2 + i * 1.3, -0.972, z - 1.5, 0.05, 0.012, 1.4);
    kit.add('win', '#e9e6da', x, -0.972, z - 0.8, 10.4, 0.012, 0.05);
    [
      [0, '#e5482f'],
      [1, '#f4f3ee'],
      [3, '#5b6fd6'],
      [4, '#f2b134'],
      [6, '#3fa7a0'],
      [7, '#b48ad0'],
    ].forEach(([i, col]) => kit.car(x - 4.55 + i * 1.3, z - 1.5, col, -Math.PI / 2));
    const cp = coupe();
    cp.position.set(x - 2.6, -1, z + 1.3);
    cp.rotation.y = 0.35;
    kit.car(x + 2.4, z + 1.2, '#d94f8a', -0.3);
    [
      ['#f4f1ea', -1.1, 1.3, Math.PI],
      ['#e9a0b0', -2.4, 0.1, -1.4],
      ['#f2b134', 0.5, 0.9, 0.2],
      ['#5b6fd6', 3.9, 1.1, Math.PI],
    ].forEach(([col, a, b, r]) => kit.man(x + a, ground, z + b, col, 0.7, r));
    [-6, -1, 4].forEach((k) => {
      kit.pole(x + k, ground, z - 2.9, 0.07, 3.6, '#7a8098');
      kit.box(1, 0.08, 0.1, '#7a8098', x + k + 0.4, 2.56, z - 2.9);
      kit.lit(0.5, 0.06, 0.16, '#fff0c8', x + k + 0.7, 2.52, z - 2.86);
      const b = beamCone(1.7, 3.4, '#ffe9b8', 0.2);
      b.position.set(x + k + 0.7, 2.5, z - 2.8);
      chapter.group.add(b);
    });
    const sx = x + 6.2;
    const sz = z - 2.2;
    [-0.8, 0.8].forEach((k) => kit.pole(sx + k, ground, sz, 0.07, 2.9, '#7a8098'));
    addPanel(
      sx,
      1.5,
      sz + 0.1,
      2.3,
      1.1,
      (g, W, H) => {
        g.fillStyle = '#1f7a5a';
        g.fillRect(0, 0, W, H);
        g.strokeStyle = '#fff';
        g.lineWidth = 8;
        g.strokeRect(12, 12, W - 24, H - 24);
        g.fillStyle = '#fff';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = `700 ${H * 0.3}px ${JAPANESE_FONT}`;
        g.fillText('大黒  P', W / 2, H * 0.38);
        g.font = `600 ${H * 0.17}px Geist,Arial,sans-serif`;
        g.fillText('DAIKOKU PA', W / 2, H * 0.72);
      },
      { glow: 1, res: 512 },
    );
    kit.box(5, 1.5, 1.5, '#d8d2cc', x - 0.6, ground, -12.6);
    kit.box(5.2, 0.14, 1.8, '#6a6f88', x - 0.6, 0.5, -12.5);
    kit.lit(3.2, 0.8, 0.05, '#ffe6b0', x - 1.2, -0.4, -11.83);
    kit.win(5, 0.24, 0.06, '#e5684f', x - 0.6, 0.3, -11.83);
    for (let i = 0; i < 4; i++) kit.win(0.05, 0.8, 0.07, '#d8d2cc', x - 2.4 + i * 0.8, -0.4, -11.82);
    [
      ['#d9402f', 2.1],
      ['#2f6fb5', 2.8],
    ].forEach(([col, k]) => {
      kit.box(0.6, 1.15, 0.5, col, x + k - 0.6, ground, -11.5);
      kit.lit(0.46, 0.5, 0.04, '#f4f9ff', x + k - 0.6, -0.2, -11.24);
      for (let i = 0; i < 8; i++)
        kit.win(
          0.06,
          0.13,
          0.05,
          ['#3f9ad0', '#f2b134', '#6fae62', '#e5482f'][i % 4],
          x + k - 0.76 + (i % 4) * 0.11,
          -0.08 - (i > 3 ? 0.22 : 0),
          -11.22,
        );
    });
    reserveGround(x - 3.6, x + 3, -13.6, -11.1);
  }

  // the sim rig at home
  {
    const x = x0 + 22.2;
    const z = -9.6;
    const w = 7.6;
    const d = 3.6;
    const h = 2.3;
    const y = ground + 0.08;
    kit.room(x, ground, z, w, h, d, {
      glow: 1,
      in: '#6a5f96',
      in2: '#5a5086',
      floor: '#7a6a72',
      out: '#d9cfd6',
    });
    kit.add('gab', '#454258', x, ground + h + 0.1, z, w + 0.7, 1.1, d + 0.8);
    kit.box(w + 0.3, 0.2, 0.2, '#8a86a0', x, ground + h - 0.12, z + d / 2 + 0.02);
    for (let i = 0; i < 3; i++)
      kit.box(w - 0.1, 0.06, 0.06, '#b9b4c6', x, ground + h - 0.2 - i * 0.07, z + d / 2 - 0.14 - i * 0.04);
    kit.flat(w + 1, 1.6, '#9a94a4', x, z + d / 2 + 0.9);
    kit.lit(w - 0.6, 0.05, 0.05, '#ff7ad0', x, ground + h - 0.16, z - d / 2 + 0.12);
    kit.box(1.5, 0.05, 0.5, '#a8744a', x - 2.8, y + 0.8, z - d / 2 + 0.4);
    [-0.65, 0.65].forEach((k) => kit.box(0.06, 0.8, 0.4, '#8a5a3c', x - 2.8 + k, y, z - d / 2 + 0.4));
    [
      ['#e5482f', -3.2],
      ['#f2b134', -2.8],
      ['#3fa7a0', -2.4],
    ].forEach(([col, a]) => kit.box(0.26, 0.26, 0.26, col, x + a, y + 0.85, z - d / 2 + 0.35));
    for (let i = 0; i < 4; i++) kit.cyl(0.3, 0.19, '#24242c', x - 3.1, y + i * 0.19, z + 0.7);
    kit.cyl(0.14, 0.02, '#b9bfca', x - 3.1, y + 0.77, z + 0.7);
    addPanel(
      x - 2.5,
      y + 1.55,
      z - d / 2 + 0.13,
      1.2,
      0.8,
      (g, W, H) => {
        const q = g.createLinearGradient(0, 0, 0, H);
        q.addColorStop(0, '#f08a6a');
        q.addColorStop(1, '#f7d8a0');
        g.fillStyle = q;
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#fff3cf';
        g.beginPath();
        g.arc(W * 0.7, H * 0.4, H * 0.16, 0, TAU);
        g.fill();
        g.fillStyle = '#5a4f8a';
        g.beginPath();
        g.moveTo(W * 0.1, H * 0.75);
        g.lineTo(W * 0.4, H * 0.3);
        g.lineTo(W * 0.7, H * 0.75);
        g.fill();
        g.fillStyle = '#2f2b48';
        g.fillRect(0, H * 0.75, W, H * 0.25);
        g.fillStyle = '#f4f3ee';
        g.fillRect(W * 0.3, H * 0.72, W * 0.36, H * 0.1);
        g.fillRect(W * 0.39, H * 0.65, W * 0.17, H * 0.08);
      },
      { res: 256, frame: '#2f2b48' },
    );
    [
      ['#e5482f', 2.4],
      ['#f4f3ee', 3],
    ].forEach(([col, a]) => {
      kit.box(0.06, 0.06, 0.3, '#8a86a0', x + a, y + 1.25, z - d / 2 + 0.24);
      kit.ball(0.17, col, x + a, y + 1.46, z - d / 2 + 0.36);
      kit.win(0.2, 0.07, 0.04, '#24242c', x + a, y + 1.46, z - d / 2 + 0.52);
    });
    kit.box(0.9, 1, 0.4, '#c8503f', x + 2.7, y, z - d / 2 + 0.35);
    for (let i = 0; i < 4; i++)
      kit.win(0.8, 0.03, 0.05, '#8a352a', x + 2.7, y + 0.2 + i * 0.22, z - d / 2 + 0.57);
    const g = addGroup(x + 0.75, y, z + 0.45);
    g.rotation.y = Math.PI / 2 + 1.1;
    g.scale.setScalar(0.8);
    const K = '#2b2d38';
    [-0.3, 0.3].forEach((k) => {
      addBox(2, 0.08, 0.08, '#b9bfca', 0.1, 0.08, k, { p: g });
      addBox(0.08, 0.62, 0.08, '#b9bfca', 0.5, 0.38, k, { p: g });
      const s = addBox(0.6, 0.06, 0.06, '#b9bfca', 0.74, 0.36, k, { p: g });
      s.rotation.z = -0.85;
    });
    [-0.75, 1].forEach((k) => addBox(0.08, 0.08, 0.68, '#b9bfca', k, 0.08, 0, { p: g }));
    addBox(0.12, 0.07, 0.62, '#b9bfca', 0.5, 0.68, 0, { p: g });
    addBox(0.3, 0.2, 0.22, K, 0.58, 0.82, 0, { p: g });
    const ax = addCylinder(0.04, 0.04, 0.16, 8, '#b9bfca', 0.36, 0.82, 0, { p: g });
    ax.rotation.z = Math.PI / 2;
    const wh = addGroup(0.28, 0.82, 0, g);
    const rm = addMesh(new THREE.TorusGeometry(0.18, 0.03, 8, 20), K, 0, 0, 0, { p: wh });
    rm.rotation.y = Math.PI / 2;
    addBox(0.03, 0.05, 0.34, '#4a4d5c', 0, 0, 0, { p: wh });
    addBox(0.03, 0.17, 0.05, '#4a4d5c', 0, -0.08, 0, { p: wh });
    addBox(0.035, 0.05, 0.05, '#e5482f', -0.005, 0.17, 0, { p: wh, cast: false });
    [-0.12, 0, 0.12].forEach((k) => {
      const p = addBox(0.05, 0.22, 0.08, '#cfd4dc', 1, 0.24, k, { p: g });
      p.rotation.z = 0.35;
    });
    addBox(0.5, 0.1, 0.5, '#e5482f', -0.3, 0.28, 0, { p: g });
    [-0.23, 0.23].forEach((k) => addBox(0.5, 0.1, 0.08, K, -0.3, 0.36, k, { p: g }));
    const bk = addBox(0.12, 0.8, 0.5, '#e5482f', -0.62, 0.66, 0, { p: g });
    bk.rotation.z = 0.2;
    addBox(0.08, 0.06, 0.3, K, -0.72, 1.02, 0, { p: g });
    const p = person(0, 0, 0, '#f4f3ee', 1.2);
    const hr = addBall(0.14, '#3a2a20', -0.03, 0.955, 0, { p: p.g });
    hr.scale.y = 0.75;
    g.add(p.g);
    p.g.position.set(-0.36, -0.14, 0);
    p.legs.forEach((l) => {
      l.rotation.z = 1.25;
    });
    p.g.rotation.z = 0;
    [-0.16, 0.16].forEach((k) => {
      const a = addBox(0.52, 0.09, 0.09, '#f4f3ee', -0.04, 0.79, k * 1.15, { p: g });
      a.rotation.z = 0.04;
      a.rotation.y = k * 0.35;
      addBall(0.06, SKIN_COLOUR, 0.24, 0.81, k * 0.95, { p: g });
    });
    const sc = addPanel(0, 0, 0, 2.5, 0.8, () => {}, { glow: 1, res: 512, frame: '#1d1d28' });
    g.add(sc);
    sc.position.set(1.36, 1.14, 0);
    sc.rotation.y = -Math.PI / 2;
    addBox(0.1, 0.8, 0.1, K, 1.46, 0.4, 0, { p: g });
    addBox(0.4, 0.05, 0.6, K, 1.4, 0.03, 0, { p: g });
    const tx = sc.userData.tex;
    const { g: q, cv } = tx.userData;
    let ac = 1;
    let bend = 0;
    const dr = (t) => {
      const W = cv.width;
      const H = cv.height;
      const hz = H * 0.46;
      bend = Math.sin(t * 0.55) * 0.8 + Math.sin(t * 0.23) * 0.4;
      const s = q.createLinearGradient(0, 0, 0, hz);
      s.addColorStop(0, '#6fb0e8');
      s.addColorStop(1, '#fbe3c0');
      q.fillStyle = s;
      q.fillRect(0, 0, W, hz);
      q.fillStyle = '#7a8fb0';
      q.beginPath();
      q.moveTo(0, hz);
      for (let i = 0; i <= 20; i++)
        q.lineTo((i * W) / 20, hz - H * (0.1 + 0.07 * Math.sin(i * 0.9 + bend * 2)));
      q.lineTo(W, hz);
      q.fill();
      for (let i = 0; i < 26; i++) {
        const a = Math.pow(i / 26, 2);
        const b = Math.pow((i + 1) / 26, 2);
        const y0 = hz + a * (H - hz);
        const y1 = hz + b * (H - hz) + 1;
        const k = 1 - i / 26;
        const cx = W / 2 + bend * W * 0.3 * k * k;
        const w2 = W * (0.02 + 0.42 * a);
        const z2 = Math.floor(8 / (a + 0.06) + t * 9) % 2;
        q.fillStyle = z2 ? '#5f9a52' : '#6aa85a';
        q.fillRect(0, y0, W, y1 - y0);
        q.fillStyle = z2 ? '#e5482f' : '#ffffff';
        q.fillRect(cx - w2 * 1.12, y0, w2 * 2.24, y1 - y0);
        q.fillStyle = '#5a5c68';
        q.fillRect(cx - w2, y0, w2 * 2, y1 - y0);
        if (z2) {
          q.fillStyle = '#ffffff';
          q.fillRect(cx - w2 * 0.03, y0, w2 * 0.06, y1 - y0);
        }
      }
      q.fillStyle = '#f4f3ee';
      q.fillRect(W * 0.36, H * 0.82, W * 0.28, H * 0.18);
      tx.needsUpdate = true;
      wh.rotation.x = bend * 0.7;
    };
    dr(0);
    chapter.animations.push((t, dt) => {
      ac += dt;
      if (ac > 0.05) {
        ac = 0;
        dr(t);
      }
    });
    kit.box(1.9, 0.1, 0.6, '#8a86a0', x, ground + h + 0.06, z + d / 2 + 0.2);
  }

  // the pass
  {
    const P = [
      [30.2, -8.4],
      [31.6, -5.9],
      [36, -4.95],
      [41, -5.6],
      [46, -4.95],
      [49, -6.8],
      [48.2, -10.4],
      [44, -12.2],
      [39.6, -10.9],
      [35, -12.3],
      [31.4, -11.4],
    ].map(([a, b]) => [x0 + a, b]);
    addPassingCar(kit, P, { sp: 3.4 });
    const H = (x, z) => {
      const u = (x - x0 - 40) / 7.6;
      const v = (z + 8.2) / 1.9;
      const d = u * u + v * v;
      return -1.04 + 1.5 * smoothstep(clamp((1 - d) * 1.1, 0, 1));
    };
    addPaperLand(x0 + 32.6, x0 + 47.4, -6.4, -10.1, H, (h) => (h > -0.3 ? '#4f7558' : '#4a6a4f'), 0.6);
    for (let i = 0, n = 0; i < 240 && n < 15; i++) {
      const x = x0 + 33 + random() * 14;
      const z = -7.1 - random() * 2.1;
      if (H(x, z) < -0.7 || !isGroundFree(x, z, 0.35)) continue;
      n++;
      reserveGround(x - 0.55, x + 0.55, z - 0.45, z + 0.45);
      kit.fir(x, H(x, z) - 0.05, z, 0.5 + random() * 0.25, grassColours[n % 3]);
    }
    reserveGround(x0 + 32.6, x0 + 47.4, -10.1, -6.4);
    [30, 50.4].forEach((k) => kit.lamp(x0 + k, ground, -4.6, 1.8, '#5a5a72', '#ffcf8a'));
    torii(x0 + 27.8, -1, -12.6, 0.75);
    [-1.2, 1.2].forEach((k) => kit.toro(x0 + 27.8 + k, ground, -12, 1));
    reserveGround(x0 + 26.4, x0 + 29.2, -13.4, -11.4);
  }

  // Tokyo by night
  [
    [53, -10.6, 2.1, 4.4, '#4a4672', [['カラオケ', '#e5482f', '#ffffff', 1.8, 1.5]], {}],
    [55.6, -11, 2.2, 6, '#3f4a76', [['電気街', '#2f7fd0', '#ffffff', 1.5, 2]], { rib: 1 }],
    [
      58.2,
      -10.5,
      2.1,
      4.8,
      '#55487a',
      [
        ['寿司', '#f2b134', '#3a2418', 1.1, 1.5],
        ['酒場', '#b8433a', '#ffffff', 1.1, 1.5],
      ],
      {},
    ],
    [60.8, -10.8, 2.2, 5.6, '#3f4a76', [['ホテル', '#e85d9a', '#ffffff', 1.5, 2]], { rib: 1 }],
  ].forEach(([a, z, w, h, col, s, o]) => {
    tokyoBlock(kit, x0 + a, z, w, h, col, s, o);
    reserveGround(x0 + a - 1.2, x0 + a + 1.2, z - 1.2, z + 1.3);
  });
  kit.flat(12, 1.2, '#6a6788', x0 + 57, -8.8);
  kit.flat(12, 1.5, '#4b4c5c', x0 + 57, -7.2, -0.985);
  for (let i = 0; i < 7; i++) kit.add('win', '#f2e6b8', x0 + 52 + i * 1.6, -0.972, -7.2, 0.6, 0.012, 0.06);
  kit.car(x0 + 54.2, -6.85, '#f2b134', 0);
  kit.car(x0 + 59.4, -7.55, '#f4f1ea', Math.PI);
  addStroller(x0 + 52.4, x0 + 61, -8.7, '#e9a0b0', 0.45);
  addStroller(x0 + 53, x0 + 60, -9.1, '#3f7fb0', 0.55);
  [52, 57, 62].forEach((k) => kit.lamp(x0 + k, ground, -6.2, 1.7, '#5a5a72', '#ffcf8a'));
  lattice(kit, x0 + 57, ground, -15.4, 9.4, 3.4, {
    n: 11,
    th: 0.16,
    col: (t) => (Math.floor(t * 7) % 2 ? '#f4efe6' : '#ee5a3a'),
    decks: [
      [0.36, 0.3, 0.34, '#f4efe6'],
      [0.68, 0.16, 0.22, '#f4efe6'],
    ],
    trim: '#ffcf8a',
    mast: '#f4efe6',
  });
  reserveGround(x0 + 55, x0 + 59, -17.2, -13.6);
  bigWheel(kit, x0 + 52, -15.4, 2.5, { n: 12, glow: '#ff9ad0' });
  reserveGround(x0 + 49, x0 + 55, -16.6, -14.2);

  const st = [];
  for (let i = 0; i < 60; i++)
    st.push([along(random() * 1.1 - 0.05), 12 + random() * 12, -38 - random() * 4, 0.5 + random() * 0.6]);
  addInstances(new THREE.OctahedronGeometry(0.12), flatMaterial('#fff2e0'), st);
  kit.woods(40, x0, x0 + 49, -13.4, -17.3, grassColours, { kind: 'fir', s: 0.85, v: 0.5 });
  kit.woods(4, x0 + 14.4, x0 + 17.4, -6, -13, grassColours, { kind: 'fir', s: 0.75, v: 0.3 });
  kit.woods(3, x0 + 26.8, x0 + 29, -5.4, -10.8, grassColours, { kind: 'fir', s: 0.65, v: 0.2 });
  kit.woods(3, x0 + 63.4, x0 + 65.4, -7, -11.6, grassColours, { kind: 'fir', s: 0.75, v: 0.2 });
  kit.done();
  addGrass(stop, ['#3f5a40', '#4a6a4f'], 420);
  addMotes(stop, '#ffe28a', 80, { size: 56, flick: 1, add: 1, op: 0.8, h: 6 });
}
