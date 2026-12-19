import { TAU } from '../core/config.js';
import { lerp } from '../core/util.js';
import { chapter } from '../world/chapter.js';
import { addBall, addBox, addCone, addGroup, addMesh, reserveGround } from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds, smoke } from '../world/scenery.js';
import { addPanel } from '../world/signs.js';
import { createKit } from '../world/kit.js';
import { addStroller } from '../world/street.js';
import { beam } from '../world/landmarks.js';

export function homeScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const hillColours = ['#5f8a4f', '#6f9a52', '#4f7a3f'];
  addHills(stop, ['#c8b8d8', '#b9a8b4', '#8fae7a', '#93b77a', '#5f8a4f']);

  // the kitchen garden
  {
    const x = x0 + 10;
    const z = -7.2;
    kit.flat(13, 4.6, '#c4a984', x, z - 0.2, -0.986);
    kit.fence(x - 6.4, x + 6.4, z - 2.6);
    kit.fence(x - 6.4, x - 0.8, z + 2.1);
    kit.fence(x + 0.8, x + 6.4, z + 2.1);
    for (let b = 0; b < 4; b++) {
      const bx = x - 4.9 + b * 2.5;
      [-1, 1].forEach((k) => {
        const bz = z + k * 0.95 - 0.15;
        kit.box(2, 0.26, 1.3, '#8a5a3c', bx, ground, bz);
        kit.box(1.84, 0.04, 1.14, '#5a3f2c', bx, -0.76, bz);
        for (let r = 0; r < 2; r++)
          for (let i = 0; i < 5; i++) {
            const px = bx - 0.72 + i * 0.36;
            const pz = bz - 0.28 + r * 0.56;
            const q = (b * 2 + (k > 0 ? 1 : 0)) % 6;
            if (q === 0) kit.add('leaf', i % 2 ? '#7fb66a' : '#9fce7a', px, -0.64, pz, 0.15, 0.12, 0.15, i);
            else if (q === 1) {
              kit.pole(px, -0.74, pz, 0.015, 0.62, '#cfc2a4');
              kit.add('leaf', '#5f9e5a', px, -0.36, pz, 0.14, 0.2, 0.14, i);
              kit.ball(0.055, '#e5482f', px + 0.09, -0.36, pz + 0.09);
              kit.ball(0.055, '#e5482f', px - 0.06, -0.5, pz + 0.1);
            } else if (q === 2) {
              kit.add('cyp', '#7fbf5a', px, -0.58, pz, 0.07, 0.32, 0.07);
              kit.ball(0.06, '#f08a2a', px, -0.74, pz);
            } else if (q === 3)
              kit.add('leaf', i % 2 ? '#8a5a8a' : '#6f9a6a', px, -0.62, pz, 0.14, 0.15, 0.14, i);
            else if (q === 4) {
              kit.add('leaf', '#6f9a52', px, -0.66, pz, 0.17, 0.09, 0.17, i);
              if (i % 2) kit.ball(0.12, '#f08a2a', px, -0.66, pz + 0.1, 0.8);
            } else {
              kit.add('cyp', '#8fbf6a', px, -0.5, pz, 0.04, 0.5, 0.04);
              kit.add('cyp', '#a4cf7a', px + 0.07, -0.54, pz, 0.03, 0.42, 0.03);
            }
          }
      });
    }
    {
      const a = x + 4.9 + 0.4;
      const b = z - 0.2;
      kit.box(2.2, 0.25, 2.9, '#b9ada0', a, ground, b);

      [-1.05, -0.35, 0.35, 1.05].forEach((k) => {
        [-1.4, 1.4].forEach((q) => kit.box(0.06, 1.1, 0.06, '#f4f4ee', a + k, -0.75, b + q));
        [-1, 1].forEach((s) => beam(kit, [a + k, 0.35, b + s * 1.4], [a + k, 1.05, b], 0.05, '#f4f4ee'));
      });
      [-1.4, 1.4].forEach((q) => {
        kit.box(2.15, 0.05, 0.05, '#f4f4ee', a, 0.35, b + q);
        kit.box(2.15, 0.05, 0.05, '#f4f4ee', a, -0.2, b + q);
      });
      kit.box(2.15, 0.06, 0.06, '#f4f4ee', a, 1.03, b);
      const gm = new THREE.MeshStandardMaterial({
        color: '#cfeaf2',
        transparent: true,
        opacity: 0.3,
        roughness: 0.4,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      [-1.4, 1.4].forEach((q) =>
        addMesh(new THREE.PlaneGeometry(2.1, 1.1), '#fff', a, -0.2, b + q, { m: gm, cast: false }),
      );
      [-1, 1].forEach((s) => {
        const m = addMesh(new THREE.PlaneGeometry(2.1, 1.57), '#fff', a, 0.7, b + s * 0.7, {
          m: gm,
          cast: false,
        });
        m.rotation.x = -s * (Math.PI / 2 - 0.4636);
      });
      for (let i = 0; i < 8; i++) {
        kit.cyl(0.11, 0.16, '#c8643c', a - 0.75 + (i % 4) * 0.5, -0.75, b + (i > 3 ? 0.7 : -0.6));
        kit.add(
          'leaf',
          ['#6fa35a', '#8fbf6a'][i % 2],
          a - 0.75 + (i % 4) * 0.5,
          -0.42,
          b + (i > 3 ? 0.7 : -0.6),
          0.2,
          0.24,
          0.2,
          i,
        );
      }
    }
    kit.man(x - 2.4, ground, z + 1.55, '#3f7fb0', 0.7, Math.PI / 2, { fw: 1 });
    {
      const a = x + 0.9;
      const b = z + 1.6;
      kit.cyl(0.14, 0.26, '#6f9aa8', a, ground, b);
      beam(kit, [a + 0.1, -0.9, b], [a + 0.36, -0.66, b], 0.05, '#6f9aa8');
      beam(kit, [a - 0.14, -0.95, b], [a - 0.2, -0.72, b], 0.03, '#6f9aa8');
      beam(kit, [a - 0.2, -0.72, b], [a, -0.68, b], 0.03, '#6f9aa8');
    }
    {
      const a = x - 5.6;
      const b = z + 1.5;
      kit.box(0.7, 0.5, 0.6, '#9a7a5a', a, ground, b);
      kit.add('leaf', '#8a6a42', a, -0.5, b, 0.3, 0.16, 0.26);
      kit.pole(a + 0.9, ground, b, 0.025, 1, '#8a6a4a');
      kit.box(0.2, 0.22, 0.04, '#8a919c', a + 0.9, -1, b);
    }
  }

  // Potage: the kitchen
  {
    const x = x0 + 26.6;
    const z = -10;
    const w = 7.4;
    const d = 2.8;
    const h = 2;
    const W = '#f1dcc0';
    kit.room(x, ground, z, w, h, d, { glow: 1, in: '#ffe2b4', in2: '#f2cf9a', floor: '#b9794c', out: W });
    kit.box(w + 0.1, 1.15, d, W, x, ground + h + 0.08, z);
    kit.wins(x, ground + h + 0.1, z, w, 1.1, d, { fl: 1, n: 6, sh: '#b3604e', fr: '#fbf3e4', lit: 0.5 });
    kit.add('gab', '#b8573f', x, ground + h + 1.22, z, w + 0.6, 1, d + 0.7);
    kit.box(0.5, 1.1, 0.5, '#c9a88a', x + 2.4, 2.5, z - 0.3);
    smoke(x + 2.4, 3.7, z - 0.3, 7);
    const y = ground + 0.08;
    const bz = z - d / 2 + 0.42;
    kit.box(5.6, 0.62, 0.6, '#6f9a8a', x - 0.6, y, bz);
    kit.box(5.7, 0.06, 0.66, '#f3ece0', x - 0.6, y + 0.62, bz);
    for (let i = 0; i < 7; i++) kit.win(0.66, 0.42, 0.04, '#87ac9c', x - 3 + i * 0.8, y + 0.32, bz + 0.31);
    kit.box(0.9, 0.64, 0.62, '#3a3e48', x + 0.4, y, bz + 0.01);
    kit.lit(0.5, 0.22, 0.03, '#ffb04a', x + 0.4, y + 0.3, bz + 0.33);
    [0.2, 0.62].forEach((k) => kit.cyl(0.14, 0.03, '#2a2733', x + k, y + 0.68, bz));
    kit.cyl(0.2, 0.28, '#d9603a', x + 0.2, y + 0.7, bz);
    kit.cyl(0.21, 0.04, '#b84a2a', x + 0.2, y + 0.98, bz);
    smoke(x + 0.2, y + 1.05, bz, 4);
    kit.cyl(0.13, 0.14, '#8a919c', x + 0.64, y + 0.7, bz);
    kit.box(0.9, 0.16, 0.5, '#cfd4dc', x + 0.4, y + 1.5, bz);
    kit.box(0.36, 0.4, 0.36, '#cfd4dc', x + 0.4, y + 1.6, bz);
    [-2.6, -1.2].forEach((k) => {
      kit.box(1.2, 0.05, 0.24, '#a8744a', x + k, y + 1.1, bz - 0.14);
      kit.box(1.2, 0.05, 0.24, '#a8744a', x + k, y + 1.5, bz - 0.14);
      for (let i = 0; i < 5; i++) {
        kit.cyl(
          0.07,
          0.16,
          ['#e5684f', '#f2b134', '#6f9e5a', '#c98a5a', '#f4efe4'][(i + (k < -2 ? 2 : 0)) % 5],
          x + k - 0.46 + i * 0.23,
          y + 1.15,
          bz - 0.14,
        );
        kit.cyl(
          0.08,
          0.1,
          ['#fbf3e4', '#3fa7a0', '#fbf3e4'][i % 3],
          x + k - 0.46 + i * 0.23,
          y + 1.55,
          bz - 0.14,
        );
      }
    });
    kit.box(0.8, 1.5, 0.66, '#eef1f4', x + 2.9, y, bz);
    kit.win(0.8, 0.03, 0.68, '#b9c0c8', x + 2.9, y + 0.95, bz);
    kit.win(0.04, 0.4, 0.06, '#8a919c', x + 2.6, y + 0.6, bz + 0.35);
    kit.box(2.5, 0.07, 0.9, '#a8744a', x - 1.1, y + 0.5, z + 0.55);
    [-1.1, 1.1].forEach((a) =>
      [-0.35, 0.35].forEach((b) => kit.box(0.08, 0.5, 0.08, '#8a5a3c', x - 1.1 + a, y, z + 0.55 + b)),
    );
    kit.box(0.6, 0.04, 0.4, '#d9b98a', x - 1.4, y + 0.57, z + 0.6);
    [
      ['#f08a2a', -1.95],
      ['#e5482f', -1.8],
      ['#6f9e5a', -0.7],
      ['#8a5a8a', -0.5],
      ['#f2b134', -0.6],
    ].forEach(([col, a], i) => kit.ball(0.08, col, x + a, y + 0.65, z + 0.45 + (i % 2) * 0.25));
    for (let i = 0; i < 4; i++) kit.cyl(0.05, 0.03, '#f08a2a', x - 1.55 + i * 0.1, y + 0.61, z + 0.6);
    {
      const p = addPanel(
        x - 0.15,
        y + 0.82,
        z + 0.35,
        0.5,
        0.38,
        (g, W1, H) => {
          g.fillStyle = '#fffaf2';
          g.fillRect(0, 0, W1, H);
          g.fillStyle = '#d9603a';
          g.fillRect(0, 0, W1, H * 0.22);
          g.fillStyle = '#fff';
          g.font = `700 ${H * 0.15}px Geist,Arial,sans-serif`;
          g.textBaseline = 'middle';
          g.fillText('Potage', W1 * 0.06, H * 0.12);
          g.fillStyle = '#e5684f';
          g.fillRect(W1 * 0.06, H * 0.32, W1 * 0.36, H * 0.56);
          g.fillStyle = '#c9c0b2';
          for (let i = 0; i < 5; i++)
            g.fillRect(W1 * 0.5, H * (0.34 + i * 0.11), W1 * (0.42 - 0.05 * (i % 3)), H * 0.05);
        },
        { glow: 1, res: 256, frame: '#2a2733' },
      );
      p.scale.setScalar(0.8);
    }
    kit.man(x - 0.1, y, bz + 0.75, '#f4f1ea', 0.76, Math.PI / 2, { fw: 1 });
    kit.man(x - 1.9, y, z + 1.12, '#e5684f', 0.74, Math.PI / 2, { fw: 1 });
    [-1, 1.8].forEach((k) => {
      kit.pole(x + k, y + 1.5, z + 0.5, 0.012, 0.46, '#4a4238');
      kit.add('spire', '#e5684f', x + k, y + 1.5, z + 0.5, 0.2, 0.16, 0.2);
      kit.bulb(0.07, '#fff0c0', x + k, y + 1.4, z + 0.5);
    });
    kit.box(1.3, 0.12, 0.5, '#d9cdb9', x + 2.3, ground, z + d / 2 + 0.4);
    kit.hedge(x - 3.8, x - 0.4, z + d / 2 + 0.4);
  }

  // the washing, the cat, a swing
  {
    const a = x0 + 33.4;
    const b = x0 + 38.4;
    const z = -6.8;
    [a, b].forEach((q) => {
      kit.pole(q, ground, z, 0.05, 1.9, '#8a6a4a');
      kit.box(0.06, 0.06, 0.6, '#8a6a4a', q, 0.85, z);
    });
    chapter.group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(
          [...Array(21)].map(
            (_, k) => new THREE.Vector3(lerp(a, b, k / 20), 0.88 - Math.sin((k / 20) * Math.PI) * 0.22, z),
          ),
        ),
        new THREE.LineBasicMaterial({ color: '#4a4238' }),
      ),
    );
    ['#ffffff', '#e5684f', '#5b6fd6', '#f2b134', '#ffffff', '#6f9e5a'].forEach((col, i) => {
      const u = (i + 1) / 7;
      const g = addGroup(lerp(a, b, u), 0.87 - Math.sin(u * Math.PI) * 0.22, z);
      addBox(0.5, i % 3 === 1 ? 0.5 : 0.66, 0.02, col, 0, i % 3 === 1 ? -0.25 : -0.33, 0, { p: g });
      if (i % 3 === 1)
        [-1, 1].forEach((k) => {
          const s = addBox(0.2, 0.16, 0.02, col, k * 0.3, -0.1, 0, { p: g });
          s.rotation.z = k * -0.5;
        });
      chapter.animations.push((t) => {
        g.rotation.x = Math.sin(t * 1.2 + i * 0.6) * 0.13;
      });
    });
    reserveGround(a - 0.3, b + 0.3, z - 0.5, z + 0.5);
    kit.box(0.7, 0.3, 0.45, '#c9a27a', a + 1.2, ground, z + 0.6);
    const g = addGroup(x0 + 41, -1, -6);
    addBox(0.5, 0.22, 0.2, '#e08a4a', 0, 0.22, 0, { p: g });
    [
      [-0.18, -0.06],
      [-0.18, 0.06],
      [0.18, -0.06],
      [0.18, 0.06],
    ].forEach(([p, q]) => addBox(0.06, 0.14, 0.06, '#c9733a', p, 0.07, q, { p: g }));
    const hd = addGroup(0.3, 0.38, 0, g);
    addBall(0.13, '#e08a4a', 0, 0, 0, { p: hd });
    [-0.06, 0.06].forEach((k) => addCone(0.045, 0.1, 4, '#e08a4a', -0.01, 0.14, k, { p: hd }));
    const tl = addGroup(-0.25, 0.28, 0, g);
    const tb = addBox(0.05, 0.4, 0.05, '#e08a4a', -0.06, 0.18, 0, { p: tl });
    tb.rotation.z = 0.3;
    chapter.animations.push((t) => {
      tl.rotation.z = Math.sin(t * 1.6) * 0.25;
      hd.rotation.y = Math.sin(t * 0.5) * 0.6;
    });
    reserveGround(x0 + 40.3, x0 + 41.7, -6.4, -5.6);
  }

  // Anime Nikki: the living room
  {
    const x = x0 + 51.6;
    const z = -10;
    const w = 7.2;
    const d = 2.8;
    const h = 2.05;
    const W = '#e6d6dc';
    kit.room(x, ground, z, w, h, d, { glow: 1, in: '#e8c8b8', in2: '#d9b4a8', floor: '#a8704a', out: W });
    kit.box(w + 0.1, 1.1, d, W, x, ground + h + 0.08, z);
    kit.wins(x, ground + h + 0.1, z, w, 1.05, d, { fl: 1, n: 6, sh: '#6a6a9a', fr: '#fbf3f0', lit: 0.6 });
    kit.add('gab', '#5a4f6a', x, ground + h + 1.18, z, w + 0.6, 1, d + 0.7);
    const y = ground + 0.08;
    const bz = z - d / 2 + 0.3;
    kit.box(2.5, 0.34, 0.4, '#6b4a3a', x + 0.2, y, bz + 0.05);
    kit.box(1.9, 1.06, 0.06, '#1d1f28', x + 0.2, y + 0.46, bz);
    const tv = addPanel(x + 0.2, y + 0.99, bz + 0.05, 1.76, 0.94, () => {}, { glow: 1, res: 256 });
    const tx = tv.userData.tex;
    const { g, cv } = tx.userData;
    let ac = 1;
    const dr = (t) => {
      const W1 = cv.width;
      const H = cv.height;
      const s = Math.floor(t / 5) % 3;
      const q = g.createLinearGradient(0, 0, 0, H);
      [
        ['#2f3f8f', '#f08aa0'],
        ['#6fc0f0', '#e8f6ff'],
        ['#f2a05a', '#7a3a6a'],
      ][s].forEach((k, i) => q.addColorStop(i, k));
      g.fillStyle = q;
      g.fillRect(0, 0, W1, H);
      g.fillStyle = ['#fff2c0', '#ffffff', '#ffe08a'][s];
      g.beginPath();
      g.arc(W1 * (0.75 - 0.03 * Math.sin(t * 0.4)), H * 0.3, H * 0.14, 0, TAU);
      g.fill();
      g.fillStyle = ['#2a2a5a', '#5fae62', '#4a2a52'][s];
      g.beginPath();
      g.moveTo(0, H);
      for (let i = 0; i <= 16; i++) g.lineTo((i * W1) / 16, H * (0.74 + 0.07 * Math.sin(i * 0.9 + t * 0.5)));
      g.lineTo(W1, H);
      g.fill();
      const a = W1 * 0.36 + Math.sin(t * 0.8) * 8;
      g.fillStyle = '#f1c7a5';
      g.beginPath();
      g.arc(a, H * 0.5, H * 0.13, 0, TAU);
      g.fill();
      g.fillStyle = ['#5b6fd6', '#e5482f', '#f4f1ea'][s];
      g.beginPath();
      for (let i = 0; i < 9; i++) {
        const r = H * (i % 2 ? 0.12 : 0.22);
        const an = Math.PI + (i / 8) * Math.PI;
        g.lineTo(a + Math.cos(an) * r, H * 0.47 + Math.sin(an) * r);
      }
      g.fill();
      g.fillRect(a - H * 0.13, H * 0.63, H * 0.26, H * 0.4);
      tx.needsUpdate = true;
    };
    dr(0);
    chapter.animations.push((t, dt) => {
      ac += dt;
      if (ac > 0.12) {
        ac = 0;
        dr(t);
      }
    });
    kit.box(2.2, 0.3, 0.7, '#6a6a9a', x, y, z + 0.55);
    kit.box(2.2, 0.5, 0.2, '#5a5a8a', x, y, z + 0.95);
    [-1.1, 1.1].forEach((k) => kit.box(0.22, 0.46, 0.8, '#5a5a8a', x + k, y, z + 0.6));
    kit.man(x - 0.45, y + 0.14, z + 0.52, '#e5482f', 0.7, Math.PI / 2, { sit: 1 });
    kit.man(x + 0.45, y + 0.14, z + 0.52, '#3fa7a0', 0.7, Math.PI / 2, { sit: 1 });
    kit.box(1.2, 0.05, 0.5, '#a8744a', x + 0.2, y + 0.26, z - 0.25);
    [-0.5, 0.5].forEach((k) => kit.box(0.06, 0.26, 0.4, '#8a5a3c', x + 0.2 + k, y, z - 0.25));
    kit.cyl(0.07, 0.12, '#f2b134', x - 0.1, y + 0.31, z - 0.25);
    kit.box(0.3, 0.03, 0.22, '#2a2f45', x + 0.45, y + 0.31, z - 0.25);
    kit.box(1.1, 1.6, 0.3, '#8a5a3c', x - 2.75, y, bz);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 8; i++)
        kit.box(
          0.09,
          0.27,
          0.2,
          ['#e5482f', '#f2b134', '#3fa7a0', '#5b6fd6', '#e85d9a', '#f4f1ea'][(i * 3 + j * 2) % 6],
          x - 3.15 + i * 0.115,
          y + 0.06 + j * 0.39,
          bz + 0.08,
        );
    kit.box(1, 0.05, 0.3, '#8a5a3c', x + 2.6, y + 0.7, bz - 0.02);
    kit.box(1, 0.05, 0.3, '#8a5a3c', x + 2.6, y + 1.2, bz - 0.02);
    [
      ['#e5482f', 2.25],
      ['#f4f1ea', 2.6],
      ['#5b6fd6', 2.95],
    ].forEach(([col, a], i) => {
      kit.man(x + a, y + 0.75, bz, col, 0.28, -0.8);
      kit.ball(0.1, ['#f2b134', '#6fae62', '#e85d9a'][i], x + a, y + 1.34, bz);
    });
    addPanel(
      x + 2.6,
      y + 0.36,
      bz - 0.1,
      0.9,
      0.56,
      (g2, W1, H) => {
        g2.fillStyle = '#fbf4ec';
        g2.fillRect(0, 0, W1, H);
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 7; i++) {
            g2.fillStyle = ['#e9c0c8', '#f2b134', '#e5684f', '#c9d6f2', '#eadfd2'][(i * 5 + j * 3) % 5];
            g2.fillRect(W1 * (0.05 + i * 0.13), H * (0.1 + j * 0.22), W1 * 0.11, H * 0.18);
          }
      },
      { res: 256 },
    );
    kit.pole(x - 1.75, y, bz + 0.1, 0.03, 1.15, '#6b7079');
    kit.add('spire', '#ffe0a0', x - 1.75, y + 1.2, bz + 0.1, 0.24, 0.28, 0.24);
    kit.hedge(x - 3.6, x + 3.6, z + d / 2 + 0.4);
  }

  // the neighbours
  kit.tls(x0 + 60.6, ground, -9.9, 3.2, 1.9, 2, { wall: '#e8c4a8', sh: '#86a88f', lit: 0.6 });
  kit.tls(x0 + 65.4, ground, -10, 3, 1.05, 2, { wall: '#f1dcc0', sh: '#8fb3c9', lit: 0.7 });
  kit.tls(x0 + 63, ground, -13.4, 3, 1.9, 1.9, { wall: '#d9b09a', sh: '#c9d0c8', lit: 0.5 });
  kit.hedge(x0 + 59, x0 + 62.2, -8.2);
  kit.hedge(x0 + 64, x0 + 66.8, -8.2);
  kit.flat(38, 1.1, '#cfc0a8', x0 + 50, -5.6, -0.984);
  [x0 + 33, x0 + 44, x0 + 58, x0 + 67.4].forEach((k) => kit.lamp(k, ground, -5, 1.6));
  kit.bench(x0 + 46.4, -6.5);
  addStroller(x0 + 34, x0 + 45, -5.5, '#3f7fb0', 0.5);
  addStroller(x0 + 52, x0 + 66, -5.8, '#e9a0b0', 0.45);
  kit.woods(30, x0, x0 + 70, -13.8, -17.3, hillColours, { s: 1, v: 0.5 });
  kit.woods(5, x0 + 41.4, x0 + 46.6, -8.4, -12.6, hillColours, { s: 0.95 });
  kit.woods(4, x0 + 31.6, x0 + 36.4, -9.4, -13, hillColours, { s: 0.95 });
  kit.woods(3, x0 + 0.4, x0 + 2.6, -6, -13, hillColours, { s: 0.9 });
  kit.woods(4, x0 + 17.8, x0 + 21.6, -6, -13, hillColours, { s: 0.9 });
  kit.done();
  birds(stop, 3, '#3b3b48', 10.8, -20, 1.3);
  addGrass(stop, ['#6f9a52', '#7fa860', '#5f8a4f'], 580);
  addFlowers(stop, ['#ffffff', '#ffd84a', '#ff9ab3'], 200);
  addMotes(stop, '#ffe89a', 90, { size: 46, flick: 1, add: 1, op: 0.8, h: 5 });
}
