import { hash } from '../core/util.js';
import { waterMaterial } from '../world/materials.js';
import { addCylinder, reserveGround } from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds, boat } from '../world/scenery.js';
import { addPanel } from '../world/signs.js';
import { createKit } from '../world/kit.js';
import { addAvenue } from '../world/vehicles.js';
import { FRENCH_FLAG, addFlag, addLabel, addStroller } from '../world/street.js';

export function tournefeuilleScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const hillColours = ['#5f9e5a', '#6fae62', '#7bb66a', '#4f8f52'];
  const W = ['#f1dcc0', '#e8b79c', '#f4e4cc', '#dd9f82', '#efd2b2'];
  const SH = ['#8fb3c9', '#86a88f', '#c9d0c8', '#b3604e', '#6f93ad'];
  const RF = ['#c2623e', '#b8573a', '#cb6f48'];
  addHills(stop, ['#b9d6c8', '#a6cf9c', '#e2cf7e', '#86bd6e', '#5a9a4f']);
  addAvenue(kit, x0 + (stop.i ? 4 : -15), x0 + 45, -5.55, { n: 6, cross: [x0 + 18.2, x0 + 32] });

  // the street where it started: houses, hedges, gardens
  for (let i = 0; i < 6; i++) {
    const x = x0 - 11.4 + i * 4.35;
    const w = 2.5 + hash(i) * 0.5;
    const h = i % 3 === 1 ? 1.9 : 1.05;
    if (stop.i && x < x0 + 5) continue;
    kit.tls(x, ground, -9.6, w, h, 1.9, {
      wall: W[i % 5],
      sh: SH[i % 5],
      roof: RF[i % 3],
      chim: i % 2 ? -0.28 : 0.28,
    });
    kit.hedge(x - w / 2 - 0.2, x + w / 2 - 0.75, -7.85);
    kit.hedge(x + w / 2 + 0.95, x + w / 2 + 1.6, -7.85);
    if (i % 2) {
      kit.car(x + w / 2 + 0.8, -9, ['#4f7fb0', '#f4f1ea', '#b3483c'][i % 3], Math.PI / 2);
      reserveGround(x + w / 2 + 0.2, x + w / 2 + 1.4, -10, -8);
    } else {
      kit.tree(x + w / 2 + 0.85, ground, -9.5, 0.72, hillColours[i % 4]);
      reserveGround(x + w / 2 + 0.2, x + w / 2 + 1.5, -10.2, -8.8);
    }
    kit.man(x + 0.1, ground, -8.25, ['#e5684f', '#3f7fb0', '#f2b134'][i % 3], 0.64, i);
  }
  for (let i = 0; i < 6; i++) {
    const x = x0 - 13.2 + i * 4.35 + hash(i + 9) * 0.6;
    if (stop.i && x < x0 + 4) continue;
    kit.tls(x, ground, -13.6, 2.7, i % 2 ? 1.9 : 1.05, 1.9, {
      wall: W[(i + 2) % 5],
      sh: SH[(i + 3) % 5],
      roof: RF[(i + 1) % 3],
    });
  }

  // church square: the brick bell wall of Saint-Pierre
  kit.flat(16.5, 3.6, '#e6d8bb', x0 + 24.4, -9.3, -0.985);
  for (let i = 0; i < 8; i++) kit.add('win', '#d8c8a6', x0 + 17.2 + i * 2.05, -0.97, -9.3, 0.05, 0.01, 3.6);
  {
    const x = x0 + 18.2;
    const z = -12.6;
    const b = '#c96a42';
    const s = '#e9c9a4';
    kit.box(3, 4.1, 1.5, b, x, ground, z);
    kit.box(3.14, 0.12, 1.6, s, x, ground + 2.15, z);
    kit.box(3.14, 0.12, 1.6, s, x, ground + 4.05, z);
    kit.box(2.5, 1.15, 1, b, x, ground + 4.1, z);
    kit.box(1.7, 0.95, 0.94, b, x, ground + 5.25, z);
    kit.tri(1.9, 0.62, 1, b, x, ground + 6.2, z);
    kit.box(2.6, 0.09, 1.08, s, x, ground + 5.2, z);
    kit.box(1.8, 0.09, 1.02, s, x, ground + 6.15, z);
    [-0.95, 0, 0.95].forEach((k) => {
      kit.arch(x + k * 0.86, ground + 4.28, z + 0.51, 0.46, 0.8, '#5a3426');
      kit.bulb(0.13, '#d2a548', x + k * 0.86, ground + 4.6, z + 0.56);
    });
    [-0.4, 0.4].forEach((k) => {
      kit.arch(x + k, ground + 5.36, z + 0.48, 0.42, 0.7, '#5a3426');
      kit.bulb(0.11, '#d2a548', x + k, ground + 5.64, z + 0.53);
    });
    kit.disc(0.42, 0.06, '#fbf6ea', x, ground + 3.3, z + 0.76);
    kit.box(0.04, 0.28, 0.03, '#3a3238', x, ground + 3.3, z + 0.8);
    kit.box(0.2, 0.04, 0.03, '#3a3238', x + 0.08, ground + 3.3, z + 0.8);
    kit.arch(x, ground, z + 0.77, 1.15, 1.75, s);
    kit.arch(x, ground, z + 0.78, 0.85, 1.5, '#7a4a34');
    [-1.1, 1.1].forEach((k) => kit.arch(x + k, ground + 0.5, z + 0.77, 0.3, 0.95, '#8a4a32'));
    kit.pole(x, ground + 6.8, z, 0.025, 0.7, '#4a4f58');
    kit.box(0.3, 0.04, 0.04, '#4a4f58', x, ground + 7.25, z);
    kit.box(1.5, 0.1, 0.5, s, x, ground, z + 1);
    kit.box(3.4, 2.3, 3, '#f3ead8', x - 0.1, ground, z - 2.2);
    kit.add('gab', '#c2623e', x - 0.1, ground + 2.3, z - 2.2, 3.7, 0.8, 3.4);
    kit.box(2.2, 1.75, 2.4, '#f3ead8', x - 2.6, ground, z - 1);
    kit.add('gab', '#c2623e', x - 2.6, ground + 1.75, z - 1, 2.6, 0.6, 2.8);
    [-3.1, -2.2].forEach((k) => kit.arch(x + k, ground + 0.5, z + 0.21, 0.34, 0.8, '#8fb3c9'));
  }

  // town hall, café terrace and market under the plane trees
  {
    const x = x0 + 25.4;
    const z = -12.6;
    kit.tls(x, ground, z, 6.2, 2.2, 2, { wall: '#f4e4cc', sh: '#8fb3c9', fl: 2, n: 7, door: 3, rh: 0.7 });
    kit.tri(1.7, 0.6, 0.3, '#f3e7d2', x, ground + 2.2, z + 1.05);
    kit.disc(0.18, 0.04, '#fbf6ea', x, ground + 2.45, z + 1.22);
    addLabel(x, ground + 1.12, z + 1.06, 1.1, 0.2, 'MAIRIE', '#f3e7d2', '#6a4a36');
    [-0.4, 0.4].forEach((k) => addFlag(x + k, ground + 1.35, z + 1.2, FRENCH_FLAG, 0.42));
  }
  {
    const x = x0 + 31.4;
    const z = -12.4;
    kit.tls(x, ground, z, 3.6, 2.1, 2, { wall: '#e8b79c', sh: '#b3604e', fl: 2, n: 4, door: 1 });
    kit.awning(x + 0.5, ground + 0.95, z + 1.05, 2.2, '#b8433a');
    addLabel(x + 0.4, ground + 1.24, z + 1.06, 1.5, 0.2, 'CAFÉ DU CENTRE', '#7a3a2c', '#fbf0dc', {
      res: 512,
    });
  }
  [
    [29.3, '#e5684f'],
    [31, '#f4efe4'],
    [32.6, '#e5684f'],
  ].forEach(([k, col]) => kit.parasol(x0 + k, -9.6, col));
  [
    [29.75, -9.6, '#3f7fb0'],
    [30.55, -9.6, '#f2b134'],
    [33.05, -9.6, '#6f9e5a'],
  ].forEach(([k, z, col]) => kit.man(x0 + k, ground + 0.16, z, col, 0.6, 0, { sit: 1 }));
  [
    [21.4, '#3f8f7f'],
    [23.6, '#e0a33a'],
    [25.8, '#c8553f'],
  ].forEach(([k, col], i) => {
    const x = x0 + k;
    const z = -9.2;
    kit.box(1.5, 0.4, 0.6, '#b98a5e', x, ground, z);
    [-0.7, 0.7].forEach((a) => kit.pole(x + a, ground, z + 0.3, 0.025, 1.1, '#8a6a4a'));
    kit.awning(x, ground + 1.2, z - 0.2, 1.6, col);
    for (let j = 0; j < 9; j++)
      kit.ball(
        0.085,
        ['#e5482f', '#f2b134', '#6fae62'][(j + i) % 3],
        x - 0.6 + j * 0.15,
        ground + 0.46,
        z + (j % 2 ? 0.14 : -0.06),
      );
    kit.man(x + 0.1, ground, z - 0.55, '#f4f1ea', 0.64, -Math.PI / 2);
    kit.man(x - 0.35 + i * 0.3, ground, z + 0.75, ['#5b6fd6', '#e9a0b0', '#3f4f66'][i], 0.64, Math.PI / 2);
  });
  [15.3, 20.2, 22.6, 27.6].forEach((k, i) =>
    kit.plat(x0 + k, ground, k === 15.3 ? -9.6 : -10.6, 0.95 + i * 0.04),
  );
  kit.bench(x0 + 27.6, -8.2);
  kit.lamp(x0 + 16.6, ground, -7.9, 1.6);
  kit.lamp(x0 + 28, ground, -7.9, 1.6);
  addStroller(x0 + 15.4, x0 + 20.5, -8.1, '#3f7fb0', 0.4);

  // the house where the games were made: its front is open on the first floor
  {
    const x = x0 + 41;
    const z = -10.6;
    const w = 5;
    const d = 2.2;
    kit.box(w, 1.3, d, '#f1dcc0', x, ground, z);
    kit.box(w + 0.06, 0.16, d + 0.06, '#cdb69a', x, ground, z);
    kit.wins(x, ground, z, w, 1.3, d, {
      fl: 1,
      n: 5,
      sh: '#8fb3c9',
      fr: '#f3e7d2',
      hh: 0.5,
      skip: (i) => i === 2,
    });
    kit.win(0.44, 0.86, 0.04, '#f3e7d2', x, ground + 0.43, z + d / 2 + 0.01);
    kit.win(0.34, 0.8, 0.06, '#3f7f8f', x, ground + 0.4, z + d / 2 + 0.02);
    kit.room(x, ground + 1.36, z, w, 1.7, d, {
      in: '#bcd3e6',
      in2: '#a9c4dc',
      out: '#f1dcc0',
      floor: '#c99a6c',
    });
    kit.add('gab', '#c2623e', x, ground + 3.15, z, w + 0.5, 0.85, d + 0.6);
    kit.box(0.26, 0.6, 0.26, '#b8705a', x - 1.6, ground + 3.5, z - 0.3);
    const y = ground + 1.44;
    kit.box(1.5, 0.28, 0.8, '#f4f1ea', x - 1.5, y, z - 0.5);
    kit.box(1.5, 0.1, 0.82, '#e5684f', x - 1.42, y + 0.28, z - 0.5);
    kit.box(0.3, 0.1, 0.5, '#fbf8f1', x - 2.05, y + 0.36, z - 0.5);
    kit.box(1.5, 0.05, 0.55, '#8a5a3c', x + 0.75, y + 0.46, z - 0.65);
    [0.05, 1.45].forEach((k) => kit.box(0.06, 0.46, 0.5, '#8a5a3c', x + k, y, z - 0.65));
    addPanel(
      x + 0.7,
      y + 0.87,
      z - 0.78,
      1,
      0.56,
      (g, W1, H) => {
        const gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, '#6fbbe8');
        gr.addColorStop(1, '#cfe9f6');
        g.fillStyle = gr;
        g.fillRect(0, 0, W1, H);
        g.fillStyle = '#5aa35e';
        g.fillRect(0, H * 0.6, W1, H);
        g.fillStyle = '#3a3d48';
        g.beginPath();
        g.moveTo(W1 * 0.06, H);
        g.lineTo(W1 * 0.44, H * 0.6);
        g.lineTo(W1 * 0.56, H * 0.6);
        g.lineTo(W1 * 0.94, H);
        g.fill();
        g.fillStyle = '#e5482f';
        g.fillRect(W1 * 0.42, H * 0.74, W1 * 0.16, H * 0.12);
      },
      { glow: 1, res: 256 },
    );
    kit.box(1.06, 0.62, 0.05, '#22242c', x + 0.7, y + 0.56, z - 0.82);
    kit.box(0.34, 0.06, 0.34, '#3f4f66', x + 0.7, y + 0.26, z - 0.05);
    kit.box(0.34, 0.4, 0.06, '#3f4f66', x + 0.7, y + 0.28, z + 0.13);
    kit.pole(x + 0.7, y, z - 0.05, 0.04, 0.26, '#3f4f66');
    kit.man(x + 0.7, y + 0.16, z - 0.08, '#e5482f', 0.66, Math.PI / 2, { sit: 1, fw: 1 });
    kit.box(0.9, 0.9, 0.22, '#8a5a3c', x + 1.95, y, z - 0.85);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5; i++)
        kit.box(
          0.1,
          0.2,
          0.14,
          ['#e5482f', '#f2b134', '#3fa7a0', '#5b6fd6'][(i + j) % 4],
          x + 1.65 + i * 0.14,
          y + 0.08 + j * 0.28,
          z - 0.7,
        );
    addPanel(
      x - 1.5,
      y + 1.05,
      z - 0.96,
      0.62,
      0.46,
      (g, W1, H) => {
        g.fillStyle = '#2a2d3a';
        g.fillRect(0, 0, W1, H);
        g.fillStyle = '#7a8a4a';
        g.fillRect(W1 * 0.2, H * 0.5, W1 * 0.5, H * 0.2);
        g.fillRect(W1 * 0.35, H * 0.34, W1 * 0.24, H * 0.18);
        g.fillRect(W1 * 0.55, H * 0.39, W1 * 0.3, H * 0.06);
      },
      { res: 128 },
    );
    kit.win(0.5, 0.5, 0.04, '#fbf6ea', x - 0.35, y + 1, z - 0.97);
    kit.win(0.4, 0.4, 0.05, '#8fd0f0', x - 0.35, y + 1, z - 0.96);
    kit.pole(x - 2.3, y, z + 0.2, 0.03, 0.9, '#6b7079');
    kit.add('spire', '#ffd98a', x - 2.3, y + 1, z + 0.2, 0.2, 0.24, 0.2);
    kit.hedge(x - 2.7, x - 0.6, -8.35);
    kit.hedge(x + 0.6, x + 2.7, -8.35);
    kit.add('win', '#d8cdb9', x, -0.975, -8.4, 0.7, 0.02, 2.2);
    kit.tree(x - 3.7, ground, -10.4, 1, hillColours[0]);
    reserveGround(x - 4.6, x + 3, -12, -8);
  }
  {
    const x = x0 + 36.2;
    const z = -10.4;
    kit.tls(x, ground, z, 2.7, 1.9, 1.9, { wall: W[1], sh: SH[0] });
    kit.hedge(x - 1.4, x + 1.4, -8.35);
  }

  // the lake at La Ramée: sand, jetty, small sails
  {
    const x = x0 + 60.5;
    const z = -11.2;
    const e = (r, s, col, y) => {
      const m = addCylinder(r, r, 0.03, 40, col, x, y, z, { cast: false });
      m.scale.z = s;
      return m;
    };
    e(9.6, 0.36, '#ecd9a8', -0.985);
    e(8.8, 0.335, '#5fa6cf', -0.965).material = waterMaterial('#5fa6cf');
    reserveGround(x - 9.6, x + 9.6, z - 3.4, z + 3.4);
    [
      [-4.6, -0.9, '#e5482f'],
      [0.2, -1.5, '#3f7fd6'],
      [4.7, -0.7, '#f2b134'],
    ].forEach(([a, b, col]) => boat(x + a, -0.94, z + b, col, 0.9));
    kit.box(0.8, 0.08, 2.6, '#b98a5e', x - 1.9, -0.94, z + 2.1);
    for (let i = 0; i < 4; i++)
      [-0.34, 0.34].forEach((k) => kit.pole(x - 1.9 + k, -1, z + 1 + i * 0.75, 0.04, 0.26, '#7a5a42'));
    [
      [-1.9, 1.2],
      [-1.75, 2.4],
    ].forEach(([a, b], i) => kit.man(x + a, -0.86, z + b, ['#f2b134', '#5b6fd6'][i], 0.64, Math.PI / 2));
    [
      [2.2, 3.1],
      [4, 2.8],
    ].forEach(([a, b], i) => {
      kit.parasol(x + a, z + b, ['#e5684f', '#3fa7a0'][i], -0.97);
    });
    kit.tls(x + 7, ground, -6.3, 2.5, 1, 1.6, {
      wall: '#f4f1ea',
      sh: '#3f7fb0',
      roof: '#6f93ad',
      chim: 0,
      door: 0,
    });
    addLabel(x + 7.3, ground + 0.83, -5.48, 1.2, 0.18, 'BASE NAUTIQUE', '#f4f1ea', '#2f5f8f', { res: 512 });
    for (let i = 0; i < 3; i++)
      kit.add(
        'box',
        ['#e5482f', '#f2b134', '#3fa7a0'][i],
        x + 4.9 + i * 0.28,
        -0.6,
        -6.1,
        0.12,
        0.8,
        0.3,
        0,
        0,
        0.12,
      );
    addStroller(x - 8, x + 1, -5.2, '#e5684f', 0.9, 0.68);
    [
      [-8.4, -5.9],
      [-6, -6.2],
      [-3, -6.6],
      [0.6, -6.1],
    ].forEach(([a, b], i) => kit.pine(x + a, ground, b, 0.95 + i * 0.07));
  }
  kit.woods(stop.i ? 20 : 34, x0 - (stop.i ? 0 : 21), x0 + 70, -15.2, -17.2, hillColours, { s: 1, v: 0.5 });
  kit.woods(12, x0 + 46, x0 + 70, -14.4, -17, ['#4f7a3f', '#5f8a4a'], { kind: 'pine', s: 1, v: 0.4 });
  kit.woods(8, x0 - (stop.i ? -2 : 20), x0 + 36, -11.2, -12.2, hillColours, { s: 0.7, v: 0.3 });
  if (!stop.i) kit.woods(5, x0 - 22, x0 - 17, -6, -13, hillColours, { s: 1 });
  kit.done();
  birds(stop, 5, '#4a4f5c', 10.6, -20, 1.5);
  addGrass(stop, ['#5aa35e', '#6fb36a', '#4f9a52'], 620);
  addFlowers(stop, ['#ffffff', '#ffd84a', '#ff9ab3'], 190);
  addMotes(stop, '#fff6d0', 120, { size: 42, op: 0.6 });
}
