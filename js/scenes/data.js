import { TAU } from '../core/config.js';
import { clamp, smoothstep } from '../core/util.js';
import { chapter } from '../world/chapter.js';
import { addBall, addBox, addCone, addCylinder, addGroup, addMesh, reserveGround } from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds } from '../world/scenery.js';
import { addPanel } from '../world/signs.js';
import { neuralNet } from '../world/props.js';
import { createKit } from '../world/kit.js';
import { addBillboard, addLabel, addPaperLand, onStand } from '../world/street.js';
import { robot, turbine } from '../world/landmarks.js';
import { ballDisc, ballStatue, cardFace } from '../world/trading-cards.js';

export function dataScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const hillColours = ['#7a9a4a', '#8aa85a', '#6b8a45'];
  addHills(stop, ['#b4a9d0', '#b8a9b8', '#b3b57e', '#b5b070', '#938a52']);

  // trading cards: the creature steps out of its card when a phone looks at it
  {
    const z = -9.9;
    const eyes = (g, x, y, r, d) =>
      [-1, 1].forEach((k) => {
        g.fillStyle = '#2a2320';
        g.beginPath();
        g.ellipse(x + k * d, y, r, r * 1.35, 0, 0, TAU);
        g.fill();
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(x + k * d + r * 0.3, y - r * 0.5, r * 0.4, 0, TAU);
        g.fill();
      });
    const el = (g, c, x, y, a, b, r = 0) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, a, b, r, 0, TAU);
      g.fill();
    };
    const pt = (g, c, P) => {
      g.fillStyle = c;
      g.beginPath();
      P.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b));
      g.closePath();
      g.fill();
    };
    const CD = [
      {
        n: 'Emberkit',
        hp: 60,
        k: 0,
        wk: 1,
        bg: ['#f2a05a', '#fbd3a4'],
        sk: ['#ffb45e', '#ffe6b0'],
        gr: '#b5563a',
        info: 'No. 004   Fire Cub   0.6 m   8.5 kg',
        eur: '€12.40',
        atk: [
          [[0], 'Scratch', '10'],
          [[0, 4], 'Ember', '40'],
        ],
        art: (g, x, y, r) => {
          pt(g, '#ffcf4a', [
            [x - r * 1.1, y + r * 0.9],
            [x - r * 2, y - r * 0.2],
            [x - r * 1.35, y + r * 0.1],
            [x - r * 1.2, y - r * 0.9],
            [x - r * 0.6, y + r * 0.6],
          ]);
          el(g, '#e8762e', x, y + r * 0.95, r * 0.85, r * 0.8);
          el(g, '#fbe3c8', x, y + r * 1.05, r * 0.5, r * 0.55);
          [-1, 1].forEach((k) =>
            pt(g, '#e8762e', [
              [x + k * r * 0.95, y - r * 1.25],
              [x + k * r * 0.2, y - r * 0.7],
              [x + k * r * 0.95, y - r * 0.1],
            ]),
          );
          el(g, '#f08a3a', x, y - r * 0.15, r * 1.02, r * 0.88);
          el(g, '#fbe3c8', x, y + r * 0.25, r * 0.5, r * 0.36);
          eyes(g, x, y - r * 0.2, r * 0.15, r * 0.45);
          el(g, '#2a2320', x, y + r * 0.12, r * 0.1, r * 0.07);
        },
      },
      {
        n: 'Dropfin',
        hp: 70,
        k: 1,
        wk: 3,
        bg: ['#7fc0ee', '#cfe8fb'],
        sk: ['#8fd0ff', '#e6f7ff'],
        gr: '#3f8fd0',
        info: 'No. 007   Tiny Tide   0.5 m   9.0 kg',
        eur: '€8.90',
        atk: [
          [[1], 'Bubble', '10'],
          [[1, 4], 'Wave Splash', '40'],
        ],
        art: (g, x, y, r) => {
          pt(g, '#5aa8e8', [
            [x, y - r * 1.9],
            [x - r * 0.75, y - r * 0.5],
            [x + r * 0.75, y - r * 0.5],
          ]);
          [-1, 1].forEach((k) => el(g, '#3f8fd0', x + k * r * 1.2, y + r * 0.5, r * 0.5, r * 0.24, k * 0.5));
          el(g, '#5aa8e8', x, y + r * 0.35, r * 1.12, r * 1.15);
          el(g, '#dcefff', x, y + r * 0.8, r * 0.72, r * 0.6);
          eyes(g, x, y + r * 0.1, r * 0.16, r * 0.45);
          el(g, '#2a5f8f', x, y + r * 0.45, r * 0.16, r * 0.07);
        },
      },
      {
        n: 'Sprigling',
        hp: 60,
        k: 2,
        wk: 0,
        bg: ['#8fce6a', '#dcf2c8'],
        sk: ['#b8e88a', '#f2ffd8'],
        gr: '#4f9a42',
        info: 'No. 001   Sprout   0.7 m   6.9 kg',
        eur: '€15.20',
        atk: [
          [[2], 'Tackle', '10'],
          [[2, 4], 'Leaf Dance', '30'],
        ],
        art: (g, x, y, r) => {
          g.fillStyle = '#4f8a3a';
          g.fillRect(x - r * 0.08, y - r * 1.4, r * 0.16, r * 0.8);
          [-1, 1].forEach((k) =>
            el(g, '#8fdc6a', x + k * r * 0.6, y - r * 1.45, r * 0.62, r * 0.26, -k * 0.45),
          );
          [-1, 1].forEach((k) => el(g, '#4f9a42', x + k * r * 0.6, y + r * 1.3, r * 0.32, r * 0.26));
          el(g, '#6fbf5a', x, y + r * 0.3, r * 1.15, r * 1.05);
          eyes(g, x, y + r * 0.1, r * 0.16, r * 0.5);
          g.strokeStyle = '#3a6a2f';
          g.lineWidth = r * 0.08;
          g.beginPath();
          g.arc(x, y + r * 0.35, r * 0.22, 0.2, Math.PI - 0.2);
          g.stroke();
        },
      },
    ];
    [
      [5.6, '#f08a3a', 0],
      [12.1, '#5aa8e8', 1],
      [18.6, '#6fbf5a', 2],
    ].forEach(([k, col, kind], i) => {
      const cx = x0 + k;
      const x = cx + 1.75;
      const zc = -7.3;
      const o = CD[i];
      kit.box(3.2, 0.22, 0.9, '#8a6a4a', cx, ground, z + 0.1);
      kit.box(3.3, 0.06, 1, '#a8835c', cx, ground + 0.22, z + 0.1);
      const cd = addPanel(cx, 1.38, z, 2.75, 3.85, (g, W, H) => cardFace(g, W, H, o), { res: 768 });
      cd.rotation.x = -0.1;
      addBox(2.79, 3.89, 0.07, '#d9ae22', 0, 0, -0.045, { p: cd });
      [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].forEach(([a, b]) => {
        addBox(0.5, 0.07, 0.05, '#5fd0ff', a * 1.3, b * 2.08, 0.03, { p: cd, basic: 1 });
        addBox(0.07, 0.5, 0.05, '#5fd0ff', a * 1.52, b * 1.865, 0.03, { p: cd, basic: 1 });
      });
      reserveGround(cx - 1.8, cx + 1.8, z - 0.6, z + 0.8);
      addLabel(cx + 2.55, 2.5, z + 0.5, 1.35, 0.42, o.eur + ' ▲', '#1f2a44', '#8fe8ff', {
        wt: 700,
        res: 256,
        glow: 1,
      });
      ballDisc(x, zc, 1.25);
      const m = addGroup(x, -0.82, zc);
      m.scale.setScalar(1.55);
      const eye = (a, y, b) => {
        addBall(0.065, '#2a2733', a, y, b, { p: m, basic: 1 });
        addBall(0.022, '#ffffff', a + 0.045, y + 0.03, b + 0.02, { p: m, basic: 1 });
      };
      const sp = (r, cc, a, y, b, sx, sy, sz) => {
        const q = addMesh(new THREE.SphereGeometry(r, 10, 8), cc, a, y, b, { p: m });
        q.scale.set(sx || 1, sy || 1, sz || 1);
        return q;
      };
      if (kind === 0) {
        sp(0.34, col, 0, 0.42, 0, 1.15, 0.95, 0.9);
        sp(0.2, '#fbe3c8', 0.2, 0.36, 0, 0.8, 1, 0.9);
        sp(0.29, col, 0.28, 0.82, 0);
        sp(0.12, '#fbe3c8', 0.5, 0.76, 0, 1.1, 0.7, 1);
        addBall(0.035, '#2a2733', 0.63, 0.78, 0, { p: m });
        eye(0.5, 0.88, 0.13);
        eye(0.5, 0.88, -0.13);
        [0.15, -0.15].forEach((b) => {
          const e = addCone(0.1, 0.3, 4, col, 0.22, 1.16, b, { p: m });
          e.rotation.x = b * 1.2;
        });
        [
          [0.16, 0.14],
          [0.16, -0.14],
          [-0.2, 0.14],
          [-0.2, -0.14],
        ].forEach(([a, b]) => addBox(0.11, 0.2, 0.11, '#c9642a', a, 0.1, b, { p: m }));
        const tl = addGroup(-0.34, 0.46, 0, m);
        const tt = addCone(0.17, 0.62, 6, '#ffcf8a', -0.22, 0.16, 0, { p: tl });
        tt.rotation.z = 1;
        chapter.animations.push((t) => {
          tl.rotation.x = Math.sin(t * 3) * 0.35;
        });
      } else if (kind === 1) {
        sp(0.4, col, 0, 0.42, 0, 1, 1.02, 1);
        addCone(0.24, 0.46, 12, col, -0.02, 0.98, 0, { p: m }).rotation.z = 0.14;
        sp(0.24, '#dcefff', 0.2, 0.34, 0, 0.8, 1, 1);
        eye(0.36, 0.54, 0.14);
        eye(0.36, 0.54, -0.14);
        [-1, 1].forEach((k) => {
          const f = sp(0.14, '#3f8fd0', -0.04, 0.36, k * 0.42, 1.2, 0.4, 0.8);
          f.rotation.x = k * 0.5;
        });
        addBox(0.06, 0.03, 0.1, '#2a5f8f', 0.41, 0.4, 0, { p: m });
      } else {
        sp(0.36, col, 0, 0.4, 0, 1, 0.92, 1);
        [
          [0.16, 0.14],
          [0.16, -0.14],
          [-0.16, 0.14],
          [-0.16, -0.14],
        ].forEach(([a, b]) => addBall(0.11, '#4f9a42', a, 0.1, b, { p: m }));
        addCylinder(0.035, 0.05, 0.32, 5, '#4f8a3a', 0, 0.86, 0, { p: m });
        [-1, 1].forEach((k) => {
          const l = sp(0.2, '#8fdc6a', 0, 1.06, k * 0.2, 0.7, 0.22, 1.3);
          l.rotation.x = -k * 0.45;
        });
        eye(0.32, 0.5, 0.13);
        eye(0.32, 0.5, -0.13);
        addBox(0.05, 0.03, 0.12, '#3a6a2f', 0.35, 0.36, 0, { p: m });
      }
      chapter.animations.push((t) => {
        const h = Math.max(0, Math.sin(t * 1.7 + i * 2));
        m.position.y = -0.82 + h * h * 0.22;
        m.scale.y = 1.55 * (1 + 0.04 * Math.sin(t * 3.4 + i * 4));
        m.rotation.y = -0.75 + Math.sin(t * 0.5 + i) * 0.35;
      });
      kit.man(cx - 0.2, ground, -5.6, ['#e5482f', '#3f7fb0', '#f2b134'][i], 0.78, Math.PI / 2 + 0.25, {
        fw: 1,
      });
      kit.box(0.2, 0.34, 0.04, '#1d1f26', cx - 0.12, -0.42, -5.98);
      kit.lit(0.16, 0.28, 0.02, '#9fd0ff', cx - 0.12, -0.42, -5.95);
      if (i !== 1) kit.man(cx + 0.75, ground, -5.5, i ? '#e85d9a' : '#6f9e5a', 0.72, Math.PI / 2);
    });
    kit.flat(21, 1.1, '#d3c19a', x0 + 12.8, -5.4, -0.986);
    ballStatue(kit, x0 + 9.35, -6.4, 0.42, 0.35);
    ballStatue(kit, x0 + 15.85, -6.4, 0.42, 0.35);
    [9.2, 15.7].forEach((k) => kit.lamp(x0 + k, ground, -11.4, 1.6));
  }

  // ECO-RAG: recipes, documents, less CO2
  {
    const x = x0 + 34.6;
    const z = -10.6;
    const w = 8;
    const d = 2.8;
    kit.flat(12, 4.2, '#d6c9ac', x, -8.2);
    kit.room(x, ground, z, w, 1.9, d, {
      glow: 1,
      in: '#dfeee2',
      in2: '#cbe2d2',
      floor: '#b9c2b4',
      out: '#f1ede2',
    });
    kit.box(w + 0.4, 0.16, d + 0.5, '#f6f2e8', x, ground + 2, z);
    for (let i = 0; i < 5; i++)
      kit.add('win', '#2d4f7a', x - 3.2 + i * 1.6, ground + 2.42, z, 1.35, 0.06, 1.5, 0, 0.35);
    for (let i = 0; i < 5; i++) kit.box(1, 0.22, 0.1, '#8a919c', x - 3.2 + i * 1.6, ground + 2.14, z - 0.5);
    addLabel(x - 2.9, ground + 1.72, z - d / 2 + 0.15, 1.7, 0.3, 'ECO-RAG', '#2f8a5a', '#ffffff', {
      wt: 800,
      res: 512,
    });
    for (let i = 0; i < 4; i++) {
      const a = x + 0.5 + i * 0.85;
      const b = z - d / 2 + 0.5;
      kit.box(0.7, 1.45, 0.62, '#2b3240', a, ground + 0.08, b);
      for (let j = 0; j < 6; j++) {
        kit.win(0.58, 0.15, 0.04, '#3d4658', a, ground + 0.28 + j * 0.21, b + 0.32);
        kit.lit(
          0.05,
          0.05,
          0.05,
          ['#58d68d', '#6ad6ff', '#58d68d', '#f2b134'][(i + j) % 4],
          a + 0.2,
          ground + 0.28 + j * 0.21,
          b + 0.33,
        );
        kit.lit(0.05, 0.05, 0.05, '#58d68d', a + 0.1, ground + 0.28 + j * 0.21, b + 0.33);
      }
    }
    addPanel(
      x - 2.5,
      ground + 0.98,
      z - d / 2 + 0.16,
      2,
      0.9,
      (g, W, H) => {
        g.fillStyle = '#fbfaf4';
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#2a2733';
        g.font = `700 ${H * 0.13}px Geist,Arial,sans-serif`;
        g.fillText('What can I cook tonight?', W * 0.05, H * 0.18);
        [
          ['#8fce8a', 0.72],
          ['#f2d37a', 0.5],
          ['#f0a08a', 0.3],
        ].forEach(([c2, k], i) => {
          g.fillStyle = '#ebe7db';
          g.fillRect(W * 0.05, H * (0.3 + i * 0.22), W * 0.9, H * 0.15);
          g.fillStyle = c2;
          g.fillRect(W * 0.05, H * (0.3 + i * 0.22), W * 0.9 * k, H * 0.15);
          g.fillStyle = '#2a2733';
          g.font = `600 ${H * 0.09}px Geist,Arial,sans-serif`;
          g.fillText(['Lentil curry', 'Pasta, tomato', 'Beef stew'][i], W * 0.08, H * (0.405 + i * 0.22));
        });
      },
      { res: 512, frame: '#3a4a42' },
    );
    kit.box(2.4, 0.08, 0.8, '#c99a6c', x - 2.3, ground + 0.5, z + 0.6);
    [-1.1, 1.1].forEach((k) => kit.box(0.08, 0.46, 0.7, '#8a6a4a', x - 2.3 + k, ground + 0.06, z + 0.6));
    ['#e5482f', '#f08a2a', '#6f9e5a', '#f2b134', '#8a5a8a', '#e5482f', '#6f9e5a'].forEach((col, i) =>
      kit.ball(0.09, col, x - 3.2 + i * 0.28, ground + 0.67, z + 0.5 + (i % 2) * 0.2),
    );
    kit.man(x - 1.5, ground + 0.08, z - 0.1, '#2f8a5a', 0.74, (-Math.PI / 2) * -1, { fw: 1 });
    robot(kit, x - 3.1, z + 1.9, '#2f8a5a', 0.3);
    onStand(kit, neuralNet(0, 0, 0), x - 5.7, 0.45, -7.4, 0.5, 2.6);
    [
      [2.4, -6.3, '#e5684f', Math.PI],
      [-1.7, -6.4, '#5b6fd6', 0],
    ].forEach(([a, b, col, r]) => kit.man(x + a, ground, b, col, 0.7, r));
    for (let j = 0; j < 3; j++) {
      kit.box(0.7, 0.26, 0.5, '#b98a5e', x + 3.6 + j * 0.75, ground, -7.6);
      for (let i = 0; i < 5; i++)
        kit.ball(
          0.1,
          ['#e5482f', '#6f9e5a', '#f08a2a'][j],
          x + 3.36 + j * 0.75 + i * 0.12,
          -0.7,
          -7.6 + (i % 2 ? 0.1 : -0.1),
        );
    }
  }
  turbine(x0 + 25.6, -15.8, 6.4, 2.5, 0.8);
  turbine(x0 + 43.6, -16.2, 7, 2.7, 0.7);
  reserveGround(x0 + 25, x0 + 26.2, -16.4, -15.2);
  reserveGround(x0 + 43, x0 + 44.2, -16.8, -15.6);

  // vineyards, the map and the cellar
  {
    const H = (x, z) => {
      const e = smoothstep(clamp((x - x0 - 46) / 5, 0, 1)) * smoothstep(clamp((x0 + 75 - x) / 5, 0, 1));
      const k = smoothstep(clamp((-5.6 - z) / 9.6, 0, 1));
      return -1.04 + 3.5 * e * k + 0.1 * e * k * Math.sin(x * 0.7);
    };
    addPaperLand(
      x0 + 45.5,
      x0 + 75,
      -5.5,
      -17.7,
      H,
      (h, s, x, z) => (Math.floor(((z + 40) / 0.85) * 2) % 2 ? '#b89f66' : '#ab9059'),
      0.85,
    );
    for (let z = -6.6; z > -13.2; z -= 0.92)
      for (let x = x0 + 48.5; x < x0 + 73; x += 0.46) {
        const y = H(x, z);
        if (y < -0.96) continue;
        const q = Math.round((x - x0) / 0.46);
        if (x > x0 + 60.2 && x < x0 + 61.4) continue;
        kit.add(
          'leaf',
          q % 5 === 0 ? '#8a9a3a' : q % 3 ? '#5f8a3a' : '#6f9a42',
          x,
          y + 0.36,
          z,
          0.27,
          0.24,
          0.17,
          q,
        );
        if (q % 5 === 0) kit.box(0.05, 0.62, 0.05, '#6b4a32', x, y, z);
        if (q % 4 === 1) kit.ball(0.06, '#6a3a6a', x, y + 0.22, z + 0.15);
      }
    const wx = x0 + 62.6;
    const wz = -15.2;
    const y = H(wx, wz) - 0.12;
    kit.box(4, 1.5, 2, '#efe3c8', wx, y, wz);
    kit.add('gab', '#c8643c', wx, y + 1.5, wz, 4.4, 0.8, 2.4);
    kit.wins(wx, y, wz, 4, 1.5, 2, { fl: 1, n: 5, sh: '#7a8a6a', fr: '#fbf3e0', skip: (i) => i === 2 });
    kit.arch(wx, y, wz + 1.02, 0.8, 1.1, '#7a4a34');
    kit.cyl(0.75, 2.8, '#efe3c8', wx + 2.6, y - 0.1, wz + 0.1);
    kit.spire(1, 1.2, '#c8643c', wx + 2.6, y + 2.65, wz + 0.1);
    kit.arch(wx + 2.6, y + 1.4, wz + 0.88, 0.26, 0.6, '#5a6a78');
    [
      [-2.5, 0.9],
      [-2.1, 1],
      [-2.3, 0.8],
    ].forEach(([a, b], i) =>
      kit.cyl(0.17, 0.36, '#8a5a3c', wx + a, H(wx + a, wz + b) + (i > 1 ? 0.34 : -0.04), wz + b),
    );
    [-3.4, 4.4, 5].forEach((k) => kit.cypress(wx + k, H(wx + k, wz) - 0.1, wz, 0.95));
    for (let i = 0; i < 8; i++) {
      const zz = -6 + -i * 1.15;
      const a = x0 + 60.8;
      const b = H(a, zz);
      kit.add('win', '#d9c79a', a, b + 0.04, zz - 0.2, 0.8, 0.02, 0.5);
    }
    kit.man(x0 + 60.8, H(x0 + 60.8, -8.6), -8.6, '#e5684f', 0.68, -0.4);
    kit.man(x0 + 55, H(x0 + 55, -7.1), -7.1, '#3f7fb0', 0.68, 0.3, { fw: 1 });
    kit.box(0.36, 0.24, 0.3, '#b98a5e', x0 + 55.5, H(x0 + 55.5, -7.1), -7.1);
    kit.ball(0.16, '#6a3a6a', x0 + 55.5, H(x0 + 55.5, -7.1) + 0.28, -7.1, 0.6);
    addBillboard(
      kit,
      x0 + 49.6,
      -5,
      1.9,
      1.9,
      (g, W, H2) => {
        g.fillStyle = '#fbf6ea';
        g.fillRect(0, 0, W, H2);
        const F = [
          [0.5, 0.06],
          [0.62, 0.14],
          [0.8, 0.2],
          [0.92, 0.28],
          [0.88, 0.46],
          [0.82, 0.56],
          [0.9, 0.7],
          [0.86, 0.82],
          [0.68, 0.84],
          [0.6, 0.92],
          [0.36, 0.86],
          [0.26, 0.8],
          [0.3, 0.6],
          [0.26, 0.46],
          [0.08, 0.36],
          [0.1, 0.3],
          [0.26, 0.28],
          [0.3, 0.18],
          [0.42, 0.16],
        ];
        g.fillStyle = '#e6ddc8';
        g.beginPath();
        F.forEach(([a, b], i) => (i ? g.lineTo(a * W, b * H2) : g.moveTo(a * W, b * H2)));
        g.closePath();
        g.fill();
        [
          [0.62, 0.26, 0.07, '#e9c25a'],
          [0.86, 0.36, 0.05, '#e9c25a'],
          [0.4, 0.42, 0.07, '#d98a6a'],
          [0.7, 0.48, 0.05, '#a8384a'],
          [0.32, 0.68, 0.08, '#8a2a42'],
          [0.72, 0.66, 0.06, '#a8384a'],
          [0.8, 0.78, 0.06, '#e59aa0'],
          [0.56, 0.82, 0.07, '#8a2a42'],
        ].forEach(([a, b, r, c2]) => {
          g.fillStyle = c2;
          g.beginPath();
          g.arc(a * W, b * H2, r * W, 0, TAU);
          g.fill();
        });
      },
      { frame: '#6b4a3a', lift: 0.5 },
    );
    kit.man(x0 + 50.6, ground, -4.4, '#f2b134', 0.7, Math.PI * 0.6);
  }
  kit.woods(14, x0, x0 + 46, -13.4, -17.3, hillColours, { s: 0.95, v: 0.5 });
  kit.woods(6, x0 - 0.5, x0 + 3.6, -6, -13, hillColours, { s: 0.9 });
  kit.woods(6, x0 + 22, x0 + 28, -6.4, -13, hillColours, { s: 0.9 });
  kit.woods(4, x0 + 42, x0 + 46, -7, -12.5, hillColours, { s: 0.85 });
  kit.done();
  birds(stop, 4, '#3b3b48', 11, -20, 1.4);
  addGrass(stop, ['#a8a860', '#9aa056', '#8f9a50'], 520);
  addFlowers(stop, ['#c9a6ff', '#ffffff'], 130);
  addMotes(stop, '#ffe8c8', 110, { size: 40, op: 0.55 });
}
