import { TAU } from '../core/config.js';
import { clamp, hash, lerp, random, smoothstep, wave } from '../core/util.js';
import { waterMaterial } from '../world/materials.js';
import { chapter } from '../world/chapter.js';
import { addMesh, addPolygon, reserveGround } from '../world/parts.js';
import { addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds, torii } from '../world/scenery.js';
import { addPanel } from '../world/signs.js';
import { createKit } from '../world/kit.js';
import { addAvenue, bullet } from '../world/vehicles.js';
import { JAPANESE_FONT, addLabel, addStroller, addVerticalSign } from '../world/street.js';
import { drumBridge, keioLibrary, lattice, shrine, tokyoBlock } from '../world/landmarks.js';

export function japanScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const cx = along(0.55);
  const fy = (x) => {
    const d = Math.abs(x - cx);
    const k = smoothstep(clamp((d - 14) / 12, 0, 1));
    return (
      (d < 26 ? 9.4 * Math.pow(1 - d / 26, 1.5) : 0) +
      lerp(0.4 * wave(x, 3, 0.3), 0.8 + 0.7 * wave(x, 5, 0.12), k)
    );
  };
  addHills(stop, ['#9a86c0', '#b48fc6', '#d79ab3', '#6f9467', '#4f6b52'], { far: fy });
  {
    const top = [];
    const bot = [];
    for (let x = cx - 5.6; x <= cx + 5.6; x += 0.25) top.push([x, 5 + fy(x) + 0.04]);
    let i = 0;
    for (let x = cx + 5.6; x >= cx - 5.6; x -= 0.8, i++)
      bot.push([x, Math.min(11.4 + (i % 2 ? 0.5 : -0.35), 5 + fy(x) - 0.05)]);
    addPolygon([...top, ...bot], -29.5, '#fdf7f2', 0.08);
  }

  // an old street
  kit.flat(13.4, 1.5, '#cfc3b4', x0 + 7, -6.7);
  for (let i = 0; i < 24; i++)
    kit.add(
      'win',
      i % 2 ? '#c2b5a6' : '#d8cdc0',
      x0 + 0.8 + i * 0.55,
      -0.972,
      -6.3 - (i % 3) * 0.4,
      0.42,
      0.012,
      0.3,
    );
  [
    [2.4, 2.6, 1],
    [6.1, 2.8, 2],
    [9.9, 2.5, 1],
  ].forEach(([k, w, fl], i) => {
    kit.jh(x0 + k, ground, -9.3, w, { fl, door: 1, roof: ['#454258', '#4a4a5e', '#3f4a58'][i] });
    for (let j = 0; j < 3; j++)
      kit.bulb(0.1, '#ff9a5c', x0 + k - w / 2 + 0.4 + (j * (w - 0.8)) / 2, ground + 1, -8.1);
  });
  [
    [4.2, 2.4, 1],
    [8.3, 2.6, 2],
    [12.4, 2.4, 1],
  ].forEach(([k, w, fl]) => kit.jh(x0 + k, ground, -12.6, w, { fl, h: 0.95 }));
  [
    [1.6, 'のれん'],
    [5.2, '茶'],
    [9.2, 'そば'],
  ].forEach(([k, t], i) =>
    addVerticalSign(x0 + k + 2.05, -0.1, -8.02, 0.3, 0.8, t, ['#2d4f7a', '#3f7a5a', '#b8433a'][i], '#fdf3e0'),
  );
  kit.box(0.62, 1.05, 0.5, '#d9402f', x0 + 12.1, ground, -8.1);
  kit.win(0.5, 0.46, 0.04, '#f4f6fa', x0 + 12.1, -0.25, -7.84);
  for (let i = 0; i < 8; i++)
    kit.win(
      0.07,
      0.14,
      0.05,
      ['#3f9ad0', '#f2b134', '#6fae62', '#e5482f'][i % 4],
      x0 + 11.92 + (i % 4) * 0.12,
      -0.14 - (i > 3 ? 0.2 : 0),
      -7.83,
    );
  kit.lit(0.4, 0.08, 0.04, '#ffffff', x0 + 12.1, -0.62, -7.84);
  [
    [3.4, -6.9, '#e5684f', 0],
    [3.9, -6.6, '#5b6fd6', Math.PI],
    [11.2, -7.3, '#f2b134', Math.PI / 2],
    [7.6, -6.4, '#e9a0b0', 0],
  ].forEach(([k, z, col, r]) => kit.man(x0 + k, ground, z, col, 0.66, r));
  addStroller(x0 + 1.5, x0 + 10.5, -6.2, '#3f7fb0', 0.45);

  // the shrine and its gate
  kit.flat(1.5, 6.4, '#d2c8ba', x0 + 17, -7.2);
  for (let i = 0; i < 9; i++) kit.add('win', '#bfb4a5', x0 + 17, -0.975, -4.4 - i * 0.72, 1.5, 0.012, 0.05);
  torii(x0 + 17, -1, -5.6, 1.05);
  shrine(kit, x0 + 17, -12);
  [-1.5, 1.5].forEach((k) => [-6.8, -8.9].forEach((z) => kit.toro(x0 + 17 + k, ground, z, 1.15)));
  kit.man(x0 + 17.2, ground, -7.8, '#f4f1ea', 0.68, (-Math.PI / 2) * -1);
  kit.man(x0 + 16.8, ground, -9.4, '#3f4f66', 0.68, Math.PI / 2);
  reserveGround(x0 + 15, x0 + 19, -10.4, -4.4);

  // pond, red bridge, pagoda
  const px = x0 + 25.6;
  const pz = -7.1;
  const blob = (r, rz, c, y, w) => {
    const s = new THREE.Shape();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU;
      const k = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 2);
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * k, Math.sin(a) * rz * k);
    }
    const g = new THREE.ShapeGeometry(s);
    g.rotateX(-Math.PI / 2);
    const m = addMesh(g, c, px, y, pz, { cast: false });
    if (w) m.material = waterMaterial(c);
    return m;
  };
  blob(2.5, 1.78, '#b9b2a2', -0.985);
  blob(2.28, 1.58, '#6f9ec4', -0.965, 1);
  reserveGround(px - 4.5, px + 4.5, pz - 1.9, pz + 1.9);
  drumBridge(kit, px, pz + 0.05, 6.2);
  [-1, 1].forEach((k) => {
    kit.box(0.7, 0.1, 1.1, '#a39c90', px + k * 3.2, -1, pz + 0.05);
    kit.box(0.5, 0.06, 0.9, '#b5aea2', px + k * 3.62, -1, pz + 0.05);
    [
      [4.05, 0.1],
      [4.45, -0.08],
    ].forEach(([a, b], i) => kit.cyl(0.2, 0.05, ['#b5aea2', '#a39c90'][i], px + k * a, -1, pz + b));
  });
  [
    [-1.2, 1],
    [1.25, -0.95],
    [0.7, 1.12],
  ].forEach(([a, b], i) => {
    kit.cyl(0.2, 0.03, '#5f9550', px + a, -0.955, pz + b);
    kit.cyl(0.14, 0.03, '#6fa35a', px + a + 0.32, -0.955, pz + b - 0.14);
    kit.ball(0.065, '#f7b6c8', px + a + 0.3, -0.88, pz + b - 0.14);
  });
  [
    [-2.1, 1.35, 0.3],
    [2.2, 1.2, 0.26],
    [2, -1.45, 0.34],
    [-1.5, -1.6, 0.24],
  ].forEach(([a, b, s], i) => kit.add('ball', '#a39c90', px + a, -0.93, pz + b, s, s * 0.62, s * 0.8, i));

  kit.pagoda(x0 + 27.6, ground, -12.3, 1);
  kit.toro(x0 + 25, ground, -10.2, 1.1);
  kit.toro(x0 + 30.2, ground, -10.2, 1.1);
  kit.man(x0 + 29.2, ground, -9.6, '#e5684f', 0.66, Math.PI * 0.7);
  kit.bench(x0 + 22.4, -9.6);

  // Tokyo
  addAvenue(kit, x0 + 33.5, x0 + 51.2, -5.75, { n: 4, cross: [x0 + 37.8, x0 + 45.6], tree: 0 });
  kit.flat(17, 1.2, '#cbc6c4', x0 + 42.2, -7.5);
  tokyoBlock(kit, x0 + 34.4, -9.6, 2.2, 4.4, '#d8c4bc', [['ラーメン', '#e5482f', '#fff6d8', 1.9]], {
    sc: '#f2b134',
  });
  tokyoBlock(
    kit,
    x0 + 37,
    -9.8,
    2.5,
    6.6,
    '#b9c0d0',
    [
      ['カラオケ', '#e0409a', '#ffffff', 2.2, 2],
      ['本', '#2f6fb5', '#ffffff', 0.6, 1.4],
    ],
    { rib: 1, sc: '#3fa7a0' },
  );
  tokyoBlock(kit, x0 + 39.9, -9.6, 2.6, 5, '#e6d6c6', [['喫茶', '#6a4636', '#fdf0d8', 1.1]], {
    sc: '#e5684f',
  });
  tokyoBlock(kit, x0 + 43, -9.8, 2.7, 7.4, '#a9b4c8', [['ゲーム', '#f2b134', '#2a2733', 1.8, 2.4]], {
    rib: 1,
    sc: '#e5482f',
  });
  tokyoBlock(kit, x0 + 45.9, -9.6, 2.3, 4.6, '#e2c9c0', [['居酒屋', '#b8302a', '#ffe9c0', 1.6]], {
    sc: '#3f7a5a',
  });
  tokyoBlock(kit, x0 + 48.6, -9.8, 2.3, 5.8, '#c6c2d2', [['薬', '#3fa76a', '#ffffff', 0.6, 2.2]], {
    sc: '#2f6fb5',
  });
  [
    [35.8, 2.4, 6],
    [38.6, 2.2, 7.6],
    [41.4, 2.4, 6.4],
    [47.4, 2.4, 6.8],
    [50.2, 2.2, 5],
  ].forEach(([k, w, h], i) =>
    tokyoBlock(kit, x0 + k, -12.9, w, h, ['#c2b6c4', '#b0b8ca', '#d2c4c0'][i % 3], [], { rib: i % 2 }),
  );
  addPanel(
    x0 + 43.3,
    3.7,
    -8.74,
    1.9,
    1.15,
    (g, W, H) => {
      const q = g.createLinearGradient(0, 0, W, H);
      q.addColorStop(0, '#3b2f7a');
      q.addColorStop(1, '#e0609a');
      g.fillStyle = q;
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#ffe27a';
      g.beginPath();
      g.moveTo(W * 0.56, H * 0.12);
      g.lineTo(W * 0.4, H * 0.54);
      g.lineTo(W * 0.52, H * 0.54);
      g.lineTo(W * 0.44, H * 0.9);
      g.lineTo(W * 0.64, H * 0.42);
      g.lineTo(W * 0.52, H * 0.42);
      g.lineTo(W * 0.62, H * 0.12);
      g.closePath();
      g.fill();
    },
    { glow: 1, res: 256, frame: '#2f3340' },
  );
  lattice(kit, x0 + 44.6, ground, -16.6, 12.4, 4.4, {
    n: 14,
    th: 0.2,
    open: 1,
    col: (t) => (t > 0.6 && Math.floor(t * 14) % 2 ? '#fbf3ea' : '#e5562f'),
    decks: [
      [0.34, 0.55, 0.55, '#fbf3ea'],
      [0.66, 0.3, 0.34, '#fbf3ea'],
    ],
    trim: '#e5562f',
  });
  kit.box(3.4, 0.9, 1.8, '#d8c8c0', x0 + 44.6, ground, -16.6);
  [
    [37.3, '#f4f1ea'],
    [38.3, '#3f4f66'],
    [45.2, '#e9a0b0'],
    [46.1, '#5b6fd6'],
    [41.4, '#e5684f'],
    [35.6, '#6f9e5a'],
  ].forEach(([k, col], i) =>
    kit.man(x0 + k, ground, -7.3 - (i % 2) * 0.35, col, 0.66, i % 2 ? Math.PI / 2 : -Math.PI / 2),
  );
  addStroller(x0 + 38.5, x0 + 45, -7.6, '#f2b134', 0.5);
  addStroller(x0 + 40, x0 + 50, -7.25, '#3f7fb0', 0.42);
  [36.2, 40.3, 44.4, 48.4].forEach((k) => kit.lamp(x0 + k, ground, -6.98, 1.75, '#4a4f60'));

  // Keio: the old library under its ginkgos
  keioLibrary(kit, x0 + 58.4, -10.4);
  kit.flat(9.6, 2.2, '#d6cabb', x0 + 58.4, -7.6);
  addLabel(x0 + 54.2, -0.2, -6.76, 1.5, 0.5, '慶應義塾大学', '#3a3340', '#f6ecd8', {
    font: JAPANESE_FONT,
    res: 512,
  });
  kit.box(1.8, 0.75, 0.18, '#8a4a3c', x0 + 54.2, ground, -6.9);
  kit.box(1.9, 0.08, 0.26, '#f3e8da', x0 + 54.2, -0.25 + 0.75 - 0.5, -6.9);
  const gk = (k, z, s) => {
    kit.add('trunk', '#7a5a42', x0 + k, ground + 0.7 * s, z, 0.11 * s, 1.4 * s, 0.11 * s);
    kit.add('leaf', '#f0bd3a', x0 + k, ground + 1.9 * s, z, 0.62 * s, 1.05 * s, 0.62 * s, k);
    kit.add(
      'leaf',
      '#f7d05a',
      x0 + k + 0.2 * s,
      ground + 1.5 * s,
      z + 0.2 * s,
      0.46 * s,
      0.6 * s,
      0.46 * s,
      k * 2,
    );
    reserveGround(x0 + k - 0.7, x0 + k + 0.7, z - 0.7, z + 0.7);
  };
  gk(54.1, -9.6, 1.1);
  gk(63.2, -9.3, 1.2);
  gk(64.9, -11.4, 1.05);
  [
    [56.6, -7.6, '#3f4f66', 0],
    [57.2, -7.6, '#e5684f', Math.PI],
    [60.6, -7.2, '#f4f1ea', Math.PI / 2],
    [61.8, -8, '#6f9e5a', -Math.PI / 2],
  ].forEach(([k, z, col, r]) => kit.man(x0 + k, ground, z, col, 0.68, r));
  addStroller(x0 + 55, x0 + 63, -7, '#5b6fd6', 0.5);
  kit.bench(x0 + 62.2, -8.5);
  bullet(kit, x0 + 1.5, x0 + 68.5, -15.1);
  for (let i = 0; i < 5; i++)
    kit.sakura(x0 + 14.2 + (i % 2) * 0.5 - (i > 2 ? 0.2 : 0), ground, -5.4 - i * 1.75, 0.9 + hash(i) * 0.25);
  [
    [20.1, -6],
    [20.4, -8.6],
    [20.6, -11],
    [22.2, -11.8],
    [31.6, -9],
    [32, -11.6],
    [30.9, -6.1],
    [52.4, -8],
    [52.2, -11.4],
    [66.4, -7.4],
    [67.4, -9.4],
    [65.6, -13],
    [68.4, -12],
  ].forEach(([k, z], i) => {
    kit.sakura(x0 + k, ground, z, 0.9 + hash(i + 20) * 0.3);
    reserveGround(x0 + k - 0.8, x0 + k + 0.8, z - 0.8, z + 0.8);
  });
  reserveGround(x0 + 13.4, x0 + 15.4, -13, -4.8);
  kit.woods(16, x0 - 1, x0 + 33, -16.3, -17.4, ['#5c8556', '#4f7a5a'], { s: 0.9, v: 0.4 });
  kit.woods(12, x0 + 49, x0 + 71, -16.3, -17.4, ['#5c8556', '#4f7a5a'], { s: 0.9, v: 0.4 });
  kit.woods(3, x0 + 65, x0 + 69.5, -5, -7, ['#e7a0b4'], { kind: 'sakura', s: 0.8 });
  kit.done();
  birds(stop, 4, '#2b2b33', 10.8, -20, -1.4);
  const PN = 110;
  const PD = [...Array(PN)].map(() => ({
    x: along(random()),
    y: random() * 9,
    z: -8 + random() * 12,
    a: random() * 6,
    sp: 0.5 + random(),
  }));
  const pm = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.14, 0.1),
    new THREE.MeshBasicMaterial({ color: '#f7a8c0', side: THREE.DoubleSide }),
    PN,
  );
  const d = new THREE.Object3D();
  chapter.group.add(pm);
  chapter.animations.push((t) => {
    PD.forEach((p, j) => {
      const v = 0.42 + 0.3 * p.sp;
      const H = 10.5;
      const h = (p.y + t * v) % H;
      const y = 9.5 - h;
      const k = clamp(Math.min(h, H - h) / 0.8, 0, 1);
      d.position.set(p.x + 3 - h * 0.75 + Math.sin(t * p.sp + p.a) * 0.4, y, p.z);
      d.rotation.set(t * p.sp + p.a, t * 0.7 + p.a, 0);
      d.scale.setScalar(k);
      d.updateMatrix();
      pm.setMatrixAt(j, d.matrix);
    });
    pm.instanceMatrix.needsUpdate = true;
  });
  addGrass(stop, ['#5c8556', '#6f9467'], 520);
  addMotes(stop, '#ffd1dc', 120, { size: 46, op: 0.75 });
}
