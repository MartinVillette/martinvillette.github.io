import { smoothstep } from '../core/util.js';
import { chapter } from '../world/chapter.js';
import { addBox, addGroup, addMesh, reserveGround } from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds, smoke, torii } from '../world/scenery.js';
import { addPanel, fitText } from '../world/signs.js';
import { person } from '../world/props.js';
import { createKit } from '../world/kit.js';
import { JAPANESE_FONT, addStroller, addVerticalSign } from '../world/street.js';
import { bays, garland, pBoard, parkAd } from '../world/landmarks.js';

export function appsScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const hillColours = ['#5f9e5a', '#7bb66a', '#4f8f52'];
  addHills(stop, ['#c9d9e8', '#a9cf9c', '#8fc08a', '#9ccb8a', '#6fa860']);

  // Bubulle: the prépa class and its flashcards
  {
    const x = x0 + 10.4;
    const z = -10.4;
    const BR = '#c4705a';
    const ST = '#f1e0c8';
    const w = 5.6;
    const d = 2.8;
    const h = 2;
    kit.room(x, ground, z, w, h, d, { in: '#f6e6c8', in2: '#eed9b6', floor: '#c08a5c', out: BR });
    [-1, 1].forEach((s) => {
      kit.box(2.9, h + 0.1, d, BR, x + s * (w / 2 + 1.45), ground, z);
      kit.wins(x + s * (w / 2 + 1.45), ground, z, 2.9, h, d, {
        fl: 2,
        n: 3,
        fr: ST,
        side: s > 0 ? 1 : 0,
        ww: 0.36,
        hh: 0.56,
      });
    });
    kit.box(w + 5.8, 1, d, BR, x, ground + h + 0.1, z);
    kit.wins(x, ground + h + 0.1, z, w + 5.8, 1, d, { fl: 1, n: 12, fr: ST, ww: 0.36, hh: 0.56 });
    [h + 0.06, h + 1.1].forEach((k) => kit.box(w + 5.9, 0.08, d + 0.08, ST, x, ground + k, z));
    kit.add('hip', '#7a4438', x, ground + h + 1.16, z, w + 6.3, 0.9, d + 0.6);
    addPanel(
      x - 0.3,
      ground + 1.22,
      z - d / 2 + 0.16,
      3.2,
      1.25,
      (g, W, H) => {
        g.fillStyle = '#e6e9ff';
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#5b6fd6';
        g.fillRect(0, 0, W, H * 0.17);
        g.fillStyle = '#fff';
        g.font = `700 ${H * 0.1}px Geist,Arial,sans-serif`;
        g.textBaseline = 'middle';
        g.fillText('Bubulle', W * 0.04, H * 0.09);
        [
          ['thrive', 'prospérer'],
          ['worth', 'valoir'],
          ['although', 'bien que'],
        ].forEach(([a, b], i) => {
          const cx = W * (0.06 + i * 0.31);
          g.fillStyle = '#fff';
          g.fillRect(cx, H * 0.28, W * 0.27, H * 0.52);
          g.fillStyle = '#2a2733';
          g.textAlign = 'center';
          g.font = `700 ${H * 0.1}px Geist,Arial,sans-serif`;
          g.fillText(a, cx + W * 0.135, H * 0.46);
          g.fillStyle = '#5b6fd6';
          g.font = `500 ${H * 0.08}px Geist,Arial,sans-serif`;
          g.fillText(b, cx + W * 0.135, H * 0.64);
          g.textAlign = 'left';
        });
      },
      { res: 512, frame: '#4a5064' },
    );
    for (let i = 0; i < 4; i++) {
      const dx = x - 1.9 + i * 1.15;
      const dz = z + 0.55;
      kit.box(0.8, 0.05, 0.36, '#c98a56', dx, ground + 0.4, dz);
      [-0.34, 0.34].forEach((k) => kit.box(0.06, 0.32, 0.3, '#5a4a42', dx + k, ground + 0.08, dz));
      kit.man(
        dx,
        ground + 0.1,
        dz + 0.34,
        ['#3f7fb0', '#e5684f', '#6f9e5a', '#f2b134'][i],
        0.66,
        Math.PI / 2,
        { sit: 1 },
      );
    }
    kit.man(x + 2, ground + 0.08, z - 0.6, '#5b6fd6', 0.72, Math.PI * 0.8, { fw: 1 });
    kit.flat(12, 1, '#dccfb4', x, -8.2);
    [
      ['although', 'bien que'],
      ['to thrive', 'prospérer'],
      ['however', 'cependant'],
      ['worth', 'valoir'],
      ['to fear', 'craindre'],
    ].forEach(([a, b], i) => {
      const gx = x - 4 + i * 2;
      kit.box(0.5, 0.1, 0.3, '#b9a88a', gx, ground, -6.4);
      kit.pole(gx, ground, -6.4, 0.03, 0.55, '#8a6a4a');
      const card = addGroup(gx, -0.02, -6.4);
      const face = (t, bg, fg, bk) => {
        const pn = addPanel(
          0,
          0,
          0,
          1.3,
          0.84,
          (g2, W, H) => {
            g2.fillStyle = bg;
            g2.fillRect(0, 0, W, H);
            g2.fillStyle = fg;
            fitText(g2, t, W, H, 600, 0.32);
            g2.textAlign = 'center';
            g2.textBaseline = 'middle';
            g2.fillText(t, W / 2, H / 2);
          },
          { res: 256 },
        );
        card.add(pn);
        pn.position.set(0, 0, bk ? -0.012 : 0.012);
        if (bk) pn.rotation.y = Math.PI;
      };
      face(a, '#ffffff', '#2a2733');
      face(b, '#5b6fd6', '#ffffff', 1);
      chapter.animations.push((t) => {
        const k = (t * 0.12 + i * 0.21) % 1;
        card.rotation.y =
          k < 0.4
            ? 0
            : k < 0.5
              ? smoothstep((k - 0.4) / 0.1) * Math.PI
              : k < 0.9
                ? Math.PI
                : Math.PI + smoothstep((k - 0.9) / 0.1) * Math.PI;
      });
    });
    reserveGround(x - 5, x + 5, -6.8, -6);
  }

  // the party planner
  {
    const x = x0 + 28.4;
    const z = -7.2;
    kit.tls(x - 0.5, ground, -12.4, 5.2, 1.95, 2.1, { wall: '#f4e4cc', sh: '#6f93ad', n: 6, fl: 2 });
    kit.flat(9.6, 3.4, '#d8c3a0', x, z, -0.985);
    for (let i = 0; i < 12; i++) kit.add('win', '#c9b18a', x - 4.4 + i * 0.8, -0.972, z, 0.03, 0.01, 3.4);
    garland(kit, x - 4.8, x + 4.8, z - 1.7, 1.9, 10);
    garland(kit, x - 4.8, x + 4.8, z + 1.7, 1.9, 10);
    garland(kit, x - 4.8, x - 4.8, z - 1.7, 1.9, 4, 0, z + 1.7);
    garland(kit, x + 4.8, x + 4.8, z - 1.7, 1.9, 4, 0, z + 1.7);
    kit.box(3.6, 0.06, 0.8, '#fbf8f1', x - 1.4, -0.5, z - 0.7);
    [-1.6, 1.6].forEach((k) => kit.box(0.07, 0.5, 0.7, '#8a6a4a', x - 1.4 + k, ground, z - 0.7));
    kit.box(0.5, 0.16, 0.5, '#f7b6c8', x - 1.4, -0.44, z - 0.7);
    kit.box(0.36, 0.14, 0.36, '#fbf3ea', x - 1.4, -0.28, z - 0.7);
    [-0.08, 0.08].forEach((k) => {
      kit.pole(x - 1.4 + k, -0.14, z - 0.7, 0.015, 0.12, '#5b6fd6');
      kit.bulb(0.025, '#ffd06a', x - 1.4 + k, 0, z - 0.7);
    });
    ['#e5482f', '#f2b134', '#3fa7a0', '#5b6fd6', '#e85d9a', '#6f9e5a'].forEach((col, i) =>
      kit.cyl(
        0.06,
        0.14,
        col,
        x - 2.9 + i * 0.55 + (i > 2 ? 0.35 : 0),
        -0.44,
        z - 0.7 + (i % 2 ? 0.22 : -0.2),
      ),
    );
    kit.box(1.2, 0.6, 0.5, '#2a2f45', x + 2.9, ground, z - 1);
    kit.box(0.5, 0.05, 0.36, '#4a5064', x + 2.65, -0.4, z - 1);
    kit.cyl(0.15, 0.04, '#1d1d22', x + 3.1, -0.4, z - 1);
    [-1, 1].forEach((k) => {
      kit.box(0.4, 1, 0.4, '#2a2733', x + 2.9 + k * 0.95, ground, z - 1.1);
      kit.disc(0.13, 0.05, '#6a7080', x + 2.9 + k * 0.95, -0.3, z - 0.9);
      kit.disc(0.1, 0.05, '#6a7080', x + 2.9 + k * 0.95, -0.65, z - 0.9);
    });
    kit.man(x + 2.9, ground, z - 1.45, '#e85d9a', 0.7, -Math.PI / 2, { fw: 1 });
    [
      ['#e5482f', 0.4, 0.5],
      ['#3fa7a0', 1.3, 0.9],
      ['#f2b134', 2.2, 0.4],
      ['#5b6fd6', 3, 1],
    ].forEach(([col, a, b], i) => {
      const p = person(x + a, -1, z + b, col, 0.72);
      const ar = [-1, 1].map((k) => addBox(0.08, 0.34, 0.08, col, 0, 0.86, k * 0.2, { p: p.g, cast: false }));
      chapter.animations.push((t) => {
        const k = t * 3 + i * 1.4;
        p.g.position.y = -1 + Math.abs(Math.sin(k)) * 0.07;
        p.g.rotation.y = Math.sin(t * 0.8 + i) * 0.9;
        ar.forEach((m, j) => {
          m.rotation.z = Math.sin(k + j) * 0.35;
        });
        p.legs[0].rotation.z = Math.sin(k) * 0.2;
        p.legs[1].rotation.z = -Math.sin(k) * 0.2;
      });
    });
    kit.man(x - 2.5, ground, z + 0.1, '#6f9e5a', 0.7, 0);
    kit.man(x - 1.8, ground, z + 0.1, '#e9a0b0', 0.7, Math.PI);
    {
      const gx = x - 4;
      const gz = z + 0.2;
      kit.cyl(0.3, 0.22, '#2a2733', gx, -0.55, gz);
      kit.add('dome', '#3a3d48', gx, -0.33, gz - 0.22, 0.3, 0.2, 0.12);
      [-0.16, 0.16].forEach((k) => kit.pole(gx + k, ground, gz, 0.025, 0.5, '#4a4f58'));
      kit.lit(0.36, 0.02, 0.3, '#ff8a4a', gx, -0.32, gz);
      smoke(gx, -0.15, gz, 5);
      kit.man(gx + 0.1, ground, gz - 0.6, '#f4f1ea', 0.7, -Math.PI / 2, { fw: 1 });
    }
    [
      ['#e5482f', -0.25, 0.2],
      ['#f2b134', 0.05, 0.42],
      ['#3fa7a0', 0.32, 0.16],
      ['#5b6fd6', 0.1, -0.06],
    ].forEach(([col, a, b], i) => {
      const bx = x + 4.8;
      const bl = addMesh(new THREE.SphereGeometry(0.2, 10, 8), col, bx + a, 2.5 + b, z + 1.7);
      bl.scale.y = 1.2;
      chapter.group.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(bx + a, 2.27 + b, z + 1.7),
            new THREE.Vector3(bx, 1.6, z + 1.7),
          ]),
          new THREE.LineBasicMaterial({ color: '#8a8494' }),
        ),
      );
      chapter.animations.push((t) => {
        bl.position.x = bx + a + Math.sin(t * 0.9 + i) * 0.03;
      });
    });
    reserveGround(x - 5.2, x + 5.2, z - 2, z + 2);
  }

  // learning Japanese
  {
    const x = x0 + 43.6;
    const z = -9.8;
    kit.jh(x - 1.4, ground, z, 4, { door: 3 });
    addPanel(
      x - 1.4,
      0.42,
      z + 1.08,
      2.6,
      0.42,
      (g, W, H) => {
        g.fillStyle = '#2d4f7a';
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#fdf3e0';
        g.font = `700 ${H * 0.62}px ${JAPANESE_FONT}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('あ い う え お', W / 2, H / 2 + 3);
        g.fillStyle = '#24405f';
        [0.25, 0.5, 0.75].forEach((k) => g.fillRect(W * k - 2, H * 0.5, 4, H * 0.5));
      },
      { res: 512 },
    );
    torii(x + 3.2, -1, z + 2.6, 0.72);
    kit.flat(0.9, 3.4, '#cfc3b4', x + 3.2, z + 2);
    [-0.9, 0.9].forEach((k) => kit.toro(x + 3.2 + k, ground, z + 1.2, 1));
    kit.flat(4.4, 0.9, '#cfc3b4', x - 1.2, z + 2.2);
    [
      [-4.6, 1.6, 1],
      [5, 1, 0.95],
      [5.2, -1.6, 0.9],
      [-4.7, -1.7, 0.9],
    ].forEach(([a, b, s]) => {
      kit.sakura(x + a, ground, z + b, s);
      reserveGround(x + a - 0.7, x + a + 0.7, z + b - 0.7, z + b + 0.7);
    });

    kit.box(0.9, 0.06, 0.6, '#8a5a3c', x - 0.6, -0.66, z + 3.4);
    [-0.36, 0.36].forEach((k) => kit.box(0.06, 0.34, 0.5, '#8a5a3c', x - 0.6 + k, ground, z + 3.4));
    kit.man(x - 1.35, ground, z + 3.4, '#e5482f', 0.7, 0, { sit: 1, fw: 1 });
    kit.man(x + 0.15, ground, z + 3.4, '#3f7fb0', 0.7, Math.PI, { sit: 1, fw: 1 });
    kit.box(0.28, 0.02, 0.2, '#fbf8f1', x - 0.75, -0.6, z + 3.4);
    kit.box(0.16, 0.02, 0.26, '#2a2f45', x - 0.4, -0.6, z + 3.4);
    addVerticalSign(x + 1.25, -0.15, z + 1.12, 0.34, 0.9, '日本語', '#b8433a', '#fff6e2');
    reserveGround(x - 2, x + 1, z + 2.8, z + 3.9);
  }

  // Park à Paris
  {
    const x = x0 + 60;
    const z = -5.7;
    [
      [-6.3, 2.6],
      [-3.7, 2.7],
      [-1, 2.5],
      [1.5, 2.8],
      [4.3, 2.6],
      [6.9, 2.5],
    ].forEach(([k, w], i) =>
      kit.haus(x + k, ground, -10.4, w, 4 + (i % 3 === 1 ? 1 : 0), {
        st: ['#eedfc2', '#f2e6cc', '#e8d6b6'][i % 3],
        k: i,
      }),
    );
    kit.flat(16.6, 1.4, '#d8cdb9', x + 0.3, -8.7);
    bays(
      kit,
      x,
      z,
      11,
      [
        [0, '#e85d4a'],
        [1, '#f4f1ea'],
        [3, '#3fa7a0'],
        [5, '#f2b134'],
        [6, '#5b6fd6'],
        [9, '#e9a0b0'],
        [10, '#5a5f6b'],
      ],
      [2, 7],
    );
    pBoard(x - 8, z - 1.35);
    parkAd(kit, x + 8.2, z - 1.5);
    kit.man(x + 7, ground, z - 1.3, '#e5684f', 0.68, 0.1, { fw: 1 });
    [-5.6, -1.4, 2.8].forEach((k) => {
      kit.plat(x + k, ground, -8.6, 0.7);
      kit.lamp(x + k + 2, ground, -8.2, 1.5, '#3f5a4c');
    });
    addStroller(x - 6, x + 5, -7.9, '#3f7fb0', 0.45);
  }
  kit.woods(26, x0, x0 + 70, -14.2, -17.3, hillColours, { s: 1, v: 0.5 });
  kit.woods(5, x0 + 19, x0 + 22.8, -7, -13, hillColours, { s: 0.9 });
  kit.woods(4, x0 + 33.9, x0 + 37.4, -9, -13.6, hillColours, { s: 0.9 });
  kit.woods(3, x0 + 0.5, x0 + 3.5, -6, -13, hillColours, { s: 0.95 });
  kit.woods(2, x0 + 50.6, x0 + 51.8, -6, -13, hillColours, { s: 0.7, v: 0.2 });
  kit.done();
  birds(stop, 5, '#3b3b48', 10.8, -20, 1.5);
  addGrass(stop, ['#6fae62', '#7bb66a', '#5f9e5a'], 640);
  addFlowers(stop, ['#ffffff', '#ffd84a', '#ff9ab3'], 210);
  addMotes(stop, '#fff6d0', 120, { size: 38, op: 0.6 });
}
