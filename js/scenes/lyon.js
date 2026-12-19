import { clamp, hash, random, smoothstep } from '../core/util.js';
import { isGroundFree, reserveGround } from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds, boat } from '../world/scenery.js';
import { MATH_FONT } from '../world/signs.js';
import { neuralNet, office, tram } from '../world/props.js';
import { passerelle } from '../world/luxembourg.js';
import { createKit } from '../world/kit.js';
import { addBillboard, addLabel, addPaperLand, addStroller, onStand } from '../world/street.js';
import { bigWheel, fourviere, horseman, lattice, quays, stoneBridge } from '../world/landmarks.js';

export function lyonScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const hillColours = ['#7f9f52', '#8fae5e', '#6f944f'];
  const F = ['#f0b98a', '#eec38a', '#e39a7a', '#f2d39a', '#d98a6a', '#f4dcb0'];
  addHills(stop, ['#c9b8a8', '#b9c79a', '#a9c08a', '#a6c48a', '#7fa86a']);

  // Fourvière above the old town
  const H = (x, z) => {
    const e = smoothstep(clamp((x - x0 - 1) / 4, 0, 1)) * smoothstep(clamp((x0 + 24.6 - x) / 3, 0, 1));
    const k = smoothstep(clamp((-10.6 - z) / 3.2, 0, 1));
    return -1.04 + 4 * e * k + 0.12 * e * k * Math.sin(x * 1.7 + z);
  };
  addPaperLand(x0 + 1, x0 + 24.5, -10.5, -17.7, H, (h, s) =>
    s > 0.55 ? '#8fa765' : h < -0.8 ? '#a6c48a' : '#9ab86f',
  );

  const bx = x0 + 12.4;
  const bz = -15.2;
  fourviere(kit, bx, H(bx, bz) + 0.1, bz);
  reserveGround(bx - 2, bx + 2, bz - 2, bz + 3.2);
  lattice(kit, x0 + 17.4, H(x0 + 17.4, -15.6) - 0.1, -15.6, 5, 1.5, {
    n: 9,
    th: 0.11,
    p: 1.7,
    e: 0.06,
    open: 0,
    col: () => '#7f8894',
    decks: [[0.5, 0.2, 0.1]],
  });
  reserveGround(x0 + 16.2, x0 + 18.6, -16.8, -14.4);
  [
    [6.4, -14.2],
    [20.4, -14.4],
  ].forEach(([k, z], i) => {
    const C = [-1.1, 0, 1.1].flatMap((a) => [-0.85, 0.85].map((b) => H(x0 + k + a, z + b)));
    const lo = Math.min(...C) - 0.25;
    const hi = Math.max(...C);
    kit.box(2.36, hi + 0.06 - lo, 1.8, '#cdbb98', x0 + k, lo, z);
    kit.tls(x0 + k, hi + 0.04, z, 2.1, 1.3, 1.5, { wall: F[i + 1], n: 3, fl: 1, door: -1, base: 0 });
    reserveGround(x0 + k - 1.3, x0 + k + 1.3, z - 1, z + 1);
  });
  for (let i = 0, n = 0; i < 200 && n < 42; i++) {
    const x = x0 + 2 + random() * 21.5;
    const z = -11.7 - random() * 5.4;
    if (!isGroundFree(x, z, 0.5)) continue;
    n++;
    const s = 0.5 + random() * 0.35;
    if (random() < 0.3) kit.cypress(x, H(x, z) - 0.05, z, s * 0.8, '#5a7f4a');
    else kit.tree(x, H(x, z) - 0.05, z, s, hillColours[n % 3]);
    reserveGround(x - 0.4, x + 0.4, z - 0.4, z + 0.4);
  }

  // Vieux Lyon: tall narrow fronts along the quay
  {
    let x = x0 + 1.6;
    for (let i = 0; x < x0 + 21.8; i++) {
      const w = 1.5 + hash(i + 3) * 0.55;
      const h = 2.5 + hash(i + 11) * 1.2;
      kit.tls(x + w / 2, ground, -9.3, w, h, 1.6, {
        wall: F[(i * 5 + 2) % 6],
        sh: ['#8a6a52', '#7f9a8a', '#b98a6a', '#6f86a0'][i % 4],
        roof: ['#b8573f', '#c2623e', '#a94f3a'][i % 3],
        fl: Math.round(h / 0.72),
        n: w > 1.8 ? 3 : 2,
        rh: 0.45,
        chim: i % 2 ? 0.25 : -0.25,
        door: i % 2,
      });
      if (i % 3 === 1)
        kit.awning(
          x + w / 2 + 0.2,
          ground + 0.8,
          -8.46,
          w * 0.55,
          ['#b8433a', '#2f6f5f', '#c9973a'][((i / 3) | 0) % 3],
        );
      x += w + 0.02;
    }
  }
  kit.flat(22, 1.9, '#d8cbb0', x0 + 12, -7.5);
  [3, 8, 13, 18].forEach((k, i) => {
    kit.plat(x0 + k, ground, -7.1, 0.72);
    kit.lamp(x0 + k + 2.4, ground, -6.75, 1.6);
  });
  [
    [5.6, '#b8433a'],
    [10.8, '#f4efe4'],
  ].forEach(([k, col]) => {
    kit.parasol(x0 + k, -7.6, col);
    kit.man(x0 + k + 0.45, ground + 0.16, -7.6, '#3f7fb0', 0.6, Math.PI, { sit: 1 });
  });
  addStroller(x0 + 2, x0 + 14, -6.7, '#e5684f', 0.5);
  addStroller(x0 + 9, x0 + 21, -7.9, '#5b6fd6', 0.45);

  // the Saône, its red footbridge and a stone bridge
  {
    const a = x0 + 25;
    const b = x0 + 32.4;
    const m = (a + b) / 2;
    quays(kit, a, b, -3.25, -18.2);
    stoneBridge(kit, a, b, -13.6, 4, 0.45);
    for (let i = 0; i < 4; i++) kit.lamp(a + 0.8 + (i * (b - a - 1.6)) / 3, 0.42, -13.1, 0.7);
    passerelle(kit, a, b, -8.2);
    boat(m + 1, -0.94, -5.4, '#f4f1ea', 0.4).scale.setScalar(0.5);
  }

  // place Bellecour
  kit.flat(13, 4.6, '#d98a62', x0 + 40, -9, -0.985);
  horseman(kit, x0 + 38, -8.6);
  bigWheel(kit, x0 + 43.8, -10.9, 2.75);
  {
    let x = x0 + 33.9;
    [2.6, 2.8, 2.5, 2.9, 2.4].forEach((w, i) => {
      kit.tls(x + w / 2, ground, -13.8, w, 3.1 + (i % 2) * 0.4, 1.8, {
        wall: F[(i * 2 + 3) % 6],
        sh: '#e6dccb',
        roof: '#b8573f',
        fl: 4,
        n: Math.round(w / 0.6),
        rh: 0.5,
        chim: i % 2 ? 0.3 : -0.3,
      });
      x += w + 0.02;
    });
  }
  [
    [35.2, -9.8],
    [41, -7.4],
    [35.2, -7.2],
  ].forEach(([k, z]) => kit.plat(x0 + k, ground, z, 0.9));
  [
    [36.6, -7.8, '#e9a0b0', 0],
    [37.1, -7.8, '#3f4f66', Math.PI],
    [40, -9.4, '#6f9e5a', -1],
    [39.4, -7.4, '#f2b134', 2],
  ].forEach(([k, z, col, r]) => kit.man(x0 + k, ground, z, col, 0.66, r));
  addStroller(x0 + 34.5, x0 + 45, -6.9, '#e5684f', 0.5);

  // the towers of La Part-Dieu
  {
    const a = x0 + 49.6;
    const z = -14.2;
    kit.cyl(1.1, 8.6, '#cf9272', a, ground, z);
    for (let k = 0; k < 13; k++) kit.add('cyl', '#8f5f4e', a, -0.2 + k * 0.6, z, 1.12, 0.22, 1.12);
    kit.cyl(1.16, 0.16, '#e0b093', a, 7.6, z);
    kit.add('spire', '#b5654a', a, 8.5, z, 1.02, 1.6, 1.02);
    const tw = (x, z, w, h, c, g) => {
      kit.box(w, h, 1.9, g, x, ground, z);
      const n = Math.round(w / 0.36);
      for (let i = 0; i <= n; i++) kit.box(0.06, h, 0.06, c, x - w / 2 + (i * w) / n, ground, z + 0.97);
      for (let k = 1; k < h / 0.56; k++) kit.win(w + 0.02, 0.06, 1.94, c, x, ground + k * 0.56, z);
      kit.box(w + 0.1, 0.14, 2, c, x, ground + h, z);
    };
    tw(x0 + 52.8, -14.4, 2, 9.6, '#eef3f6', '#86aec6');
    kit.add('tri', '#eef3f6', x0 + 52.8, 8.74, -14.4, 2, 0.9, 1.9);
    kit.pole(x0 + 52.8, 9.4, -14.4, 0.05, 1.8, '#cfd4dc');
    tw(x0 + 56.2, -14, 2.4, 7.6, '#f4efe6', '#5f7486');
    kit.box(8.6, 1.5, 2, '#e6ddd0', x0 + 51.4, ground, -11.2);
    kit.win(8.2, 0.7, 0.05, '#6a8296', x0 + 51.4, -0.35, -10.18);
    for (let i = 0; i < 9; i++) kit.box(0.12, 1.4, 0.12, '#f6f1e8', x0 + 47.5 + i * 0.98, ground, -10.1);
    addLabel(x0 + 51.4, 0.3, -10.02, 2.6, 0.26, 'GARE PART-DIEU', '#e6ddd0', '#3a3f4a', { res: 512 });
  }
  kit.flat(24, 0.9, '#b9b3a8', x0 + 57.4, -8.6);
  [-0.2, 0.2].forEach((k) => kit.add('win', '#7d8087', x0 + 57.4, -0.965, -8.6 + k, 24, 0.02, 0.05));
  tram(x0 + 45.6, x0 + 69.2, -1, -8.6, 34);
  kit.box(2.6, 0.1, 0.8, '#d9d4ca', x0 + 55.4, ground, -9.4);
  kit.box(2.4, 0.07, 0.7, '#e5482f', x0 + 55.4, 0.1, -9.5);
  [-1.05, 1.05].forEach((k) => kit.box(0.06, 1.05, 0.06, '#5a606b', x0 + 55.4 + k, ground, -9.7));
  [54.9, 55.9].forEach((k, i) =>
    kit.man(x0 + k, -0.9, -9.4, ['#5b6fd6', '#f2b134'][i], 0.66, (Math.PI / 2) * -1),
  );

  // Lyon 1: the campus, and what the year was about
  {
    const x = x0 + 63.6;
    const z = -12.4;
    office(x, ground, z, 8.4, 2.5, 2, '#f1ece2', '#5f7a90', {
      fins: 16,
      fl: 0.66,
      roof: false,
      box: (w, h, d, col, a, y, b, o) =>
        kit.add(o && o.cast === false ? 'win' : 'box', col, a, y, b, w, h, d),
    });
    kit.box(8.6, 0.12, 2.2, '#e5482f', x, 1.5, z);
    addLabel(x, 1.28, z + 1.08, 3, 0.28, 'UNIVERSITÉ LYON 1', '#f1ece2', '#2a2f45', { res: 512 });
    reserveGround(x - 4.4, x + 4.4, z - 1.2, z + 1.3);
    onStand(kit, neuralNet(0, 0, 0), x0 + 61.4, 0.55, -6.3, 0.55, 2.6);
    addBillboard(
      kit,
      x0 + 66.8,
      -6.1,
      2.6,
      2.2,
      (g, W, H) => {
        g.fillStyle = '#fbf8f1';
        g.fillRect(0, 0, W, H);
        const n = 10;
        const s = (W * 0.78) / n;
        for (let i = 0; i < n; i++)
          for (let j = 0; j < n; j++) {
            const v = Math.exp(-((i - j) ** 2) / 3) * 0.8 + hash(i * 13 + j) * 0.25;
            g.fillStyle = `rgba(229,72,47,${clamp(v, 0, 1)})`;
            g.fillRect(W * 0.11 + j * s, H * 0.06 + i * s * 0.78, s - 4, s * 0.78 - 4);
          }
        g.fillStyle = '#2a2733';
        g.textAlign = 'center';
        g.font = 'italic 66px ' + MATH_FONT;
        g.fillText('softmax(QKᵀ / √d) V', W / 2, H * 0.93);
        g.textAlign = 'left';
      },
      { frame: '#2a2733', lift: 0.45, leg: '#5a606b' },
    );
    [
      [59.7, -6, '#6f9e5a', 0],
      [63.2, -5.9, '#e5684f', Math.PI],
      [65.9, -5, '#3f7fb0', Math.PI / 2],
      [67.4, -5, '#8a6ac0', Math.PI / 2],
    ].forEach(([k, zz, col, r]) => kit.man(x0 + k, ground, zz, col, 0.7, r));
  }
  kit.woods(34, x0, x0 + 74, -15.2, -17.4, hillColours, { s: 0.9, v: 0.5 });
  kit.woods(5, x0 + 68.6, x0 + 73.5, -5, -13, hillColours, { s: 0.9 });
  kit.woods(2, x0 + 47, x0 + 50, -5.4, -7, hillColours, { s: 0.75, v: 0.2, kind: 'plat' });
  kit.done();
  birds(stop, 4, '#3b3b48', 11, -20, 1.4);
  addGrass(stop, ['#7fae62', '#8fbe6a', '#6f9e5a'], 540);
  addFlowers(stop, ['#ffffff', '#ffd84a', '#ff9ab3'], 140);
  addMotes(stop, '#fff2d8', 110, { size: 38, op: 0.6 });
}
