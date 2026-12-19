import { TAU } from '../core/config.js';
import { clamp, hash, smoothstep, wave } from '../core/util.js';
import { addCylinder, reserveGround } from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds } from '../world/scenery.js';
import { addPanel } from '../world/signs.js';
import { riverBed } from '../world/luxembourg.js';
import { createKit } from '../world/kit.js';
import { addLabel, addPaperLand, addStroller } from '../world/street.js';
import {
  arcTriomphe,
  eiffelTower,
  notreDame,
  riverBoat,
  sacreCoeur,
  stoneBridge,
} from '../world/landmarks.js';

export function parisScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const ST = ['#eedfc2', '#f2e6cc', '#e8d6b6'];
  const hillColours = ['#7a9a5a', '#8fae6a', '#6f9050'];
  addHills(stop, ['#c4c2da', '#b4b8cc', '#a9b3a8', '#a3ba7f', '#86a567'], {
    far: (x) => 0.5 + 1.5 * (0.5 + 0.5 * wave(x, stop.i * 5, 0.08)),
    mid2: (x) => 1 + 1.4 * (0.5 + 0.5 * wave(x, stop.i * 5 + 1, 0.1)),
    mid1: (x) => 0.3 + 0.8 * (0.5 + 0.5 * wave(x, stop.i * 5 + 2, 0.14)),
  });

  // the Seine comes in from the back, runs past and leaves again
  riverBed(
    [
      [x0 + 6, -8.6, -18.2],
      [x0 + 7.4, -7.5, -18.2],
      [x0 + 11.6, -7.1, -18.2],
      [x0 + 11.8, -7.1, -10],
      [x0 + 58.4, -7.1, -10],
      [x0 + 58.6, -7.1, -18.2],
      [x0 + 62.6, -7.5, -18.2],
      [x0 + 64, -8.6, -18.2],
    ],
    -0.94,
  );
  reserveGround(x0 + 5.6, x0 + 64.4, -10.2, -6.9);
  reserveGround(x0 + 5.6, x0 + 12, -18.4, -7);
  reserveGround(x0 + 58.2, x0 + 64.4, -18.4, -7);
  stoneBridge(kit, x0 + 6.2, x0 + 11.7, -12.4, 3, 0.35);
  stoneBridge(kit, x0 + 58.5, x0 + 63.8, -12.4, 3, 0.35);
  [7.2, 10.6, 59.6, 62.8].forEach((k) => kit.lamp(x0 + k, 0.3, -11.9, 0.75));
  riverBoat(x0 + 16, x0 + 54, -0.94, -8.5);

  // on the island: quay, plane trees, booksellers, façades
  kit.flat(45.6, 1.7, '#d9cfb8', x0 + 35.1, -11);
  const row = (a, b, z, fl) => {
    let x = a;
    let i = Math.round(a);
    while (x < b - 0.5) {
      let w = 2.3 + hash(i) * 0.9;
      if (b - x - w < 1.6) w = b - x;
      kit.haus(x + w / 2, ground, z, w, fl + (hash(i + 5) > 0.6 ? 1 : 0), { st: ST[i % 3], k: i });
      x += w;
      i++;
    }
  };
  row(x0 + 12.6, x0 + 15.4, -13.2, 5);
  row(x0 + 21.2, x0 + 34, -13.2, 5);
  row(x0 + 46.4, x0 + 50.2, -13.2, 5);
  notreDame(kit, x0 + 18.4, -12.7);
  [
    [16.4, -10.9],
    [20.6, -10.9],
  ].forEach(([k, z]) => kit.man(x0 + k, ground, z, '#e5684f', 0.64, Math.PI / 2));
  {
    const H = (x, z) =>
      -1.04 +
      3.6 *
        smoothstep(clamp((x - x0 - 21.5) / 4, 0, 1)) *
        smoothstep(clamp((x0 + 34.4 - x) / 4, 0, 1)) *
        smoothstep(clamp((-14.6 - z) / 1.4, 0, 1));
    addPaperLand(x0 + 21, x0 + 35, -14.4, -17.7, H, () => '#9fb27a');
    sacreCoeur(kit, x0 + 28, 2.75, -16.2);
    [
      [24.4, -16.2],
      [25.4, -15.8],
      [30.8, -15.8],
      [31.8, -16.3],
      [24.9, -17],
    ].forEach(([k, z], i) => kit.tree(x0 + k, H(x0 + k, z) - 0.05, z, 0.7, hillColours[i % 3]));
  }

  // the tower and its gardens
  kit.flat(11.2, 4.4, '#8fb264', x0 + 40.2, -14.1, -0.982);
  kit.add('win', '#e6dabd', x0 + 40.2, -0.968, -14.1, 1.1, 0.014, 4.4);
  kit.add('win', '#e6dabd', x0 + 40.2, -0.966, -12.4, 11.2, 0.014, 0.5);
  eiffelTower(kit, x0 + 40.2, ground, -14.9, 10.6);
  [-4.9, -3.7, 3.7, 4.9].forEach((k, i) =>
    kit.tree(x0 + 40.2 + k, ground, -13.1 - (i % 2) * 0.9, 0.85, hillColours[i % 3]),
  );
  [
    [-1.4, -11.9, '#3f7fb0'],
    [1.6, -12, '#f2b134'],
    [2.2, -12, '#e9a0b0'],
  ].forEach(([a, z, col], i) => kit.man(x0 + 40.2 + a, ground, z, col, 0.62, -Math.PI / 2, { up: i === 0 }));
  arcTriomphe(kit, x0 + 54.2, -12.9);
  [14.2, 22.4, 25.2, 28, 30.8, 33.6, 36.2, 44.4, 47.2, 50].forEach((k, i) => {
    kit.plat(x0 + k, ground, -10.75, 0.72 + (i % 3) * 0.05, hillColours[i % 3]);
    if (i % 2) kit.lamp(x0 + k + 1.4, ground, -10.4, 1.5, '#3f5a4c');
  });
  [
    [23.8, 0],
    [26.6, 1],
    [32.2, 2],
  ].forEach(([k, i]) => {
    kit.box(1, 0.5, 0.4, '#3f6b52', x0 + k, -0.72, -10.45);
    kit.box(1.04, 0.05, 0.5, '#345a45', x0 + k, -0.2, -10.5);
    for (let j = 0; j < 6; j++)
      kit.box(
        0.1,
        0.16,
        0.14,
        ['#e5482f', '#f2b134', '#3f7fb0', '#f4f1ea'][(j + i) % 4],
        x0 + k - 0.36 + j * 0.15,
        -0.24,
        -10.36,
      );
    kit.man(x0 + k + 0.75, ground, -10.9, ['#3f4f66', '#e5684f', '#6f9e5a'][i], 0.62, 2);
  });
  addStroller(x0 + 23, x0 + 36, -11.4, '#5b6fd6', 0.45);
  addStroller(x0 + 43, x0 + 51.5, -11.3, '#e5684f', 0.42);

  // this bank: somewhere to park
  {
    const x = x0 + 35.4;
    const z = -5.1;
    kit.flat(31, 2.5, '#85838d', x, z, -0.986);
    kit.add('win', '#d8cdb9', x, -0.97, z - 1.42, 31, 0.05, 0.5);
    for (let i = 0; i <= 18; i++)
      kit.add('win', '#f6f3ea', x - 11.7 + i * 1.3, -0.972, z - 0.55, 0.05, 0.012, 1.25);
    kit.add('win', '#f6f3ea', x, -0.972, z + 0.12, 23.4, 0.012, 0.05);
    [
      [0, '#e85d4a'],
      [1, '#f4f1ea'],
      [3, '#3fa7a0'],
      [4, '#2d5d8a'],
      [6, '#f2b134'],
      [8, '#5a5f6b'],
      [11, '#e9a0b0'],
      [12, '#f4f1ea'],
      [14, '#6f9e5a'],
      [16, '#e85d4a'],
      [17, '#3f7fb0'],
    ].forEach(([i, col]) => kit.car(x - 11.05 + i * 1.3, z - 0.55, col, Math.PI / 2));
    [2, 7].forEach((i) => {
      kit.add('lit', '#58d68d', x - 11.05 + i * 1.3, -0.968, z - 0.55, 0.9, 0.012, 0.9);
      addLabel(x - 11.05 + i * 1.3, -0.95, z - 0.55, 0.6, 0.6, 'P', '#58d68d', '#ffffff', {
        wt: 800,
        k: 0.8,
        glow: 1,
      }).rotation.x = -Math.PI / 2;
    });
    addCylinder(0.05, 0.05, 2.3, 6, '#7b8794', x - 12.6, 0.15, z - 1.35);
    addPanel(
      x - 12.6,
      1.55,
      z - 1.3,
      0.85,
      0.85,
      (g, W, H) => {
        g.fillStyle = '#2a5fb8';
        g.fillRect(0, 0, W, H);
        g.strokeStyle = '#fff';
        g.lineWidth = 10;
        g.strokeRect(14, 14, W - 28, H - 28);
        g.fillStyle = '#fff';
        g.font = '800 170px Geist,Arial,sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('P', W / 2, H / 2 + 8);
      },
      { res: 256, frame: '#1f4a94' },
    );
    {
      const a = x + 13.6;
      const b = z - 1.5;
      kit.box(1.4, 0.3, 0.36, '#3f5a4c', a, ground, b);
      kit.box(1.2, 2.1, 0.2, '#3f5a4c', a, -0.72, b);
      kit.add('vault', '#3f5a4c', a, 1.38, b, 1.24, 0.2, 0.14);
      addPanel(
        a,
        0.34,
        b + 0.12,
        1.02,
        1.86,
        (g, W, H) => {
          g.fillStyle = '#eef2f6';
          g.fillRect(0, 0, W, H);
          g.strokeStyle = '#cfd6de';
          g.lineWidth = 14;
          for (let i = 0; i < 8; i++) {
            g.beginPath();
            g.moveTo(0, 40 + i * 80);
            g.lineTo(W, i * 90);
            g.stroke();
            g.beginPath();
            g.moveTo(40 + i * 60, 0);
            g.lineTo(i * 70, H);
            g.stroke();
          }
          g.strokeStyle = '#a9cbe8';
          g.lineWidth = 26;
          g.beginPath();
          g.moveTo(0, H * 0.42);
          g.quadraticCurveTo(W * 0.5, H * 0.26, W, H * 0.48);
          g.stroke();
          [
            [70, 110],
            [180, 180],
            [60, 300],
            [200, 320],
          ].forEach(([p, q]) => {
            g.fillStyle = '#2a5fb8';
            g.beginPath();
            g.arc(p, q, 24, 0, TAU);
            g.fill();
            g.fillStyle = '#fff';
            g.font = '800 30px Geist,Arial,sans-serif';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText('P', p, q + 2);
          });
          g.fillStyle = '#2a5fb8';
          g.fillRect(18, H - 84, W - 36, 62);
          g.fillStyle = '#fff';
          g.font = '700 34px Geist,Arial,sans-serif';
          g.fillText('Book · 2 h', W / 2, H - 52);
        },
        { glow: 1, res: 256 },
      );
      reserveGround(a - 1, a + 1, b - 0.4, b + 0.4);
      kit.man(a - 1.2, ground, b + 0.5, '#e5684f', 0.68, 0.9, { fw: 1 });
    }
  }
  {
    const x = x0 + 16.6;
    const z = -5.3;
    const g = '#3f6b52';
    kit.flat(2, 1, '#3a3e48', x, z, -0.98);
    for (let i = 0; i < 6; i++) kit.add('win', '#8a8f98', x - 0.7 + i * 0.26, -0.965, z, 0.12, 0.012, 0.8);
    [-1, 1].forEach((k) => {
      kit.box(2, 0.45, 0.06, g, x, ground, z + k * 0.5);
    });
    kit.box(0.06, 0.45, 1, g, x - 1, ground, z);
    [-0.5, 0.5].forEach((k) => {
      kit.pole(x + 1, ground, z + k, 0.05, 1.5, g);
      kit.bulb(0.12, '#ffb04a', x + 1, 0.62, z + k);
    });
    const l = addLabel(x + 1.04, 0.32, z, 1, 0.26, 'MÉTRO', '#f2d36a', '#2f5a44', { wt: 800 });
    l.rotation.y = Math.PI / 2;
    addLabel(x, -0.2, z + 0.55, 1.5, 0.26, 'MÉTRO', '#f2d36a', '#2f5a44', { wt: 800 });

    kit.man(x + 1.7, ground, z + 0.2, '#5b6fd6', 0.66, Math.PI);
  }
  kit.flat(6, 1.4, '#d8cdb9', x0 + 16.2, -5.3, -0.988);
  addStroller(x0 + 21, x0 + 30, -6.5, '#3f4f66', 0.5);

  // left and right banks
  [
    [1.2, 2.6],
    [3.8, 2.5],
  ].forEach(([k, w], i) => kit.haus(x0 + k, ground, -9.6, w, 5, { st: ST[i], k: i }));
  [
    [1.4, 2.8],
    [4.2, 2.7],
  ].forEach(([k, w], i) => kit.haus(x0 + k, ground, -13.6, w, 6, { st: ST[i + 1], k: i + 2, shop: 0 }));
  kit.haus(x0 + 66, ground, -10.4, 2.6, 5, { st: ST[0], k: 1 });
  kit.haus(x0 + 68.6, ground, -10.4, 2.5, 5, { st: ST[2], k: 2 });
  [
    [12.2, -5],
    [51.9, -5.2],
    [55, -5.6],
    [60.4, -5.4],
    [64.8, -6],
    [68, -6.8],
  ].forEach(([k, z], i) => kit.plat(x0 + k, ground, z, 0.95, hillColours[i % 3]));
  kit.man(x0 + 2.4, ground, -8, '#f2b134', 0.66, 0);
  kit.man(x0 + 67, ground, -8.8, '#3f7fb0', 0.66, 0);
  kit.bench(x0 + 57.6, -5.4);
  kit.bench(x0 + 9.4, -5.6);
  kit.woods(24, x0 - 1, x0 + 70, -15.4, -17.4, hillColours, { s: 0.9, v: 0.4 });
  kit.woods(2, x0 + 65, x0 + 69, -4.4, -5.4, hillColours, { s: 0.7, v: 0.2 });
  kit.woods(3, x0, x0 + 10, -4.6, -6.4, hillColours, { s: 0.75, v: 0.3 });
  kit.done();
  birds(stop, 5, '#5a5f6b', 10.8, -20, 1.4);
  addGrass(stop, ['#8fac62', '#7f9e55'], 420, undefined, 0.36);
  addFlowers(stop, ['#ffffff', '#ffd84a'], 90);
  addMotes(stop, '#fff2e8', 90, { size: 36, op: 0.5 });
}
