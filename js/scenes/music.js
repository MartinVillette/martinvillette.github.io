import { TAU } from '../core/config.js';
import { clamp, hash, random, smoothstep } from '../core/util.js';
import { chapter } from '../world/chapter.js';
import {
  addBall,
  addBox,
  addCylinder,
  addGroup,
  addMesh,
  isGroundFree,
  reserveGround,
} from '../world/parts.js';
import { addGrass, addHills, addMotes } from '../world/terrain.js';
import { smoke } from '../world/scenery.js';
import { addPanel } from '../world/signs.js';
import { person } from '../world/props.js';
import { SKIN_COLOUR, createKit } from '../world/kit.js';
import { beam, beamCone, fire, garland, kiosk, tent } from '../world/landmarks.js';

export function musicScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const hillColours = ['#4f7a45', '#5f8a4f', '#456f4a'];
  addHills(stop, ['#6a5a8a', '#7a6a8f', '#6f7a6a', '#6f9a5f', '#4f7a45']);
  const gtr = (p, s) => {
    const g = addGroup(0, 0, 0, p);
    g.scale.setScalar(s);
    const a = addCylinder(0.3, 0.3, 0.14, 14, '#c9762a', -0.14, 0, 0, { p: g });
    a.rotation.x = Math.PI / 2;
    const b = addCylinder(0.23, 0.23, 0.14, 14, '#c9762a', 0.2, 0, 0, { p: g });
    b.rotation.x = Math.PI / 2;
    const h = addCylinder(0.09, 0.09, 0.16, 10, '#3a2418', 0.04, 0, 0, { p: g, cast: false });
    h.rotation.x = Math.PI / 2;
    addBox(0.85, 0.08, 0.06, '#5a3a28', 0.78, 0, 0.04, { p: g });
    addBox(0.2, 0.14, 0.06, '#3a2418', 1.28, 0, 0.04, { p: g });
    return g;
  };

  // at home, on the porch
  {
    const x = x0 + 10.4;
    const z = -10.2;
    const W = '#b9835a';
    kit.box(5.6, 0.3, 4.2, '#9a6e4a', x, ground, z + 0.7);
    kit.box(5.2, 1.6, 2.3, W, x, ground + 0.3, z);
    for (let i = 0; i < 6; i++) kit.win(5.22, 0.03, 2.32, '#a06f48', x, ground + 0.5 + i * 0.25, z);
    kit.add('gab', '#5d4a5e', x, ground + 1.9, z, 5.8, 1.15, 2.9);
    kit.box(0.4, 1, 0.4, '#a08a7a', x + 1.6, ground + 2.2, z - 0.3);
    smoke(x + 1.6, ground + 3.3, z - 0.3, 6);
    [
      [-1.7, 0.6],
      [1.5, 0.7],
    ].forEach(([a, w]) => {
      kit.box(w + 0.5, 0.86, 0.06, '#f1e2c8', x + a, ground + 0.72, z + 1.15);
      kit.lit(w + 0.36, 0.72, 0.05, '#ffd07a', x + a, ground + 1.15, z + 1.19);
      kit.win(0.04, 0.72, 0.07, '#f1e2c8', x + a, ground + 1.15, z + 1.2);
    });
    kit.box(0.8, 1.3, 0.06, '#f1e2c8', x - 0.1, ground + 0.3, z + 1.15);
    kit.win(0.62, 1.2, 0.08, '#6a4a5a', x - 0.1, ground + 0.9, z + 1.17);
    kit.add('box', '#6b566b', x, ground + 1.98, z + 2, 5.9, 0.1, 1.9, 0, 0.2);
    [-2.65, -0.95, 0.95, 2.65].forEach((k) =>
      kit.box(0.12, 1.5, 0.12, '#f1e2c8', x + k, ground + 0.3, z + 2.7),
    );
    [
      [-2.65, -0.95],
      [0.95, 2.65],
    ].forEach(([a, b]) => kit.fence(x + a, x + b, z + 2.7, '#f1e2c8', 0.42, ground + 0.3));
    kit.box(1.3, 0.18, 0.4, '#9a6e4a', x, ground, z + 3);
    kit.flat(1.2, 2.6, '#b8a08a', x, z + 4.4);
    garland(kit, x - 2.65, x + 2.65, z + 2.78, 0.72, 9, 0);
    const px = x + 1.7;
    const pz = z + 2.1;
    const yy = ground + 0.3;
    kit.box(0.42, 0.05, 0.4, '#7a5238', px, yy + 0.28, pz);
    [-0.17, 0.17].forEach((a) =>
      [-0.15, 0.15].forEach((b) => kit.box(0.05, 0.28, 0.05, '#7a5238', px + a, yy, pz + b)),
    );
    kit.box(0.42, 0.44, 0.05, '#7a5238', px, yy + 0.3, pz - 0.2);
    kit.man(px, yy + 0.17, pz, '#5b6fd6', 0.78, -Math.PI / 2, { sit: 1 });
    const gg = addGroup(px + 0.02, yy + 0.58, pz + 0.3);
    gtr(gg, 0.62).rotation.z = 0.32;
    const ha = addGroup(px - 0.17, yy + 0.72, pz + 0.2);
    addBox(0.07, 0.07, 0.26, '#5b6fd6', 0, -0.06, 0.08, { p: ha });
    addBall(0.05, SKIN_COLOUR, 0.02, -0.1, 0.22, { p: ha });
    chapter.animations.push((t) => {
      ha.rotation.z = 0.2 * Math.sin(t * 7);
      gg.rotation.z = 0.02 * Math.sin(t * 1.7);
    });
    {
      const d = addGroup(x - 1.7, yy, z + 2.2);
      d.rotation.y = -0.6;
      addBox(0.44, 0.2, 0.2, '#d9a066', 0, 0.12, 0, { p: d });
      const h = addGroup(0.28, 0.22, 0, d);
      addBox(0.2, 0.16, 0.17, '#d9a066', 0, 0, 0, { p: h });
      addBox(0.1, 0.08, 0.1, '#f1dcc0', 0.12, -0.03, 0, { p: h });
      [-0.09, 0.09].forEach((k) => addBox(0.07, 0.13, 0.03, '#a8744a', -0.04, -0.02, k, { p: h }));
      const tl = addBox(0.22, 0.05, 0.05, '#d9a066', -0.3, 0.2, 0, { p: d });
      chapter.animations.push((t) => {
        tl.rotation.y = Math.sin(t * 6) * 0.5;
        h.rotation.z = 0.08 * Math.sin(t * 1.7);
      });
    }
    const ns = ['♪', '♫', '♩'].map((ch, i) => {
      const g0 = addPanel(
        px,
        0,
        pz + 0.5,
        0.42,
        0.54,
        (g, W2, H) => {
          g.clearRect(0, 0, W2, H);
          g.fillStyle = '#fff1cf';
          g.font = `${H * 0.8}px Georgia,serif`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(ch, W2 / 2, H / 2);
        },
        { res: 128, glow: 1 },
      );
      g0.children.forEach((m) => {
        m.castShadow = false;
      });
      g0.children[0].material.transparent = true;
      g0.children[0].material.depthWrite = false;
      return [g0, i];
    });
    chapter.animations.push((t) =>
      ns.forEach(([g0, i]) => {
        const k = (t * 0.16 + i / 3) % 1;
        g0.position.set(px + 0.5 + k * 0.9 + Math.sin(t * 1.3 + i * 2) * 0.15, yy + 1 + k * 1.1, pz + 1.1);
        g0.children[0].material.opacity =
          smoothstep(clamp(k / 0.2, 0, 1)) * smoothstep(clamp((1 - k) / 0.35, 0, 1));
      }),
    );
    kit.fence(x - 6, x - 1, -5);
    kit.fence(x + 1, x + 5.6, -5);
    kit.hedge(x + 3.2, x + 5.4, -8.6, '#4f7a45');
    kit.bush(x - 3.4, ground, -7.4, 0.8, '#5f8a4f');
  }
  {
    const g = addGroup(x0 + 19.6, 0.36, -8.6);
    const q = gtr(g, 2.5);
    q.rotation.z = 1.26;
    for (let i = 0; i < 4; i++)
      addBox(1.25, 0.008, 0.008, '#f4ead2', 0.52, -0.03 + i * 0.02, 0.09, { p: q, cast: false });
  }
  kit.box(1.7, 0.36, 1, '#d9cdb9', x0 + 19.6, ground, -8.6);
  reserveGround(x0 + 18.4, x0 + 20.8, -9.4, -7.8);

  // the concert
  {
    const x = x0 + 36.4;
    const z = -11;
    const tp = 3.9;
    kit.box(10.6, 0.8, 4.6, '#4a4460', x, ground, z);
    kit.box(10.8, 0.1, 4.8, '#8a6a58', x, -0.2, z);
    for (let i = 0; i < 15; i++)
      kit.win(0.03, 0.6, 0.05, '#3a3550', x - 5 + i * 0.71, ground + 0.4, z + 2.31);
    kit.box(10.2, tp + 0.5, 0.3, '#2f2b48', x, -0.1, z - 2.1);
    const tr = (p, q) => {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
      const n = Math.max(2, Math.round(Math.hypot(...d) / 0.5));
      const h =
        Math.abs(d[1]) > 1
          ? [
              [0.1, 0, 0],
              [-0.1, 0, 0],
            ]
          : [
              [0, 0.11, 0],
              [0, -0.11, 0],
            ];
      h.forEach((o) =>
        beam(
          kit,
          p.map((v, i) => v + o[i]),
          q.map((v, i) => v + o[i]),
          0.06,
          '#b9bfca',
        ),
      );
      for (let i = 0; i < n; i++) {
        const a = i / n;
        const b = (i + 1) / n;
        const s = i % 2 ? 1 : -1;
        beam(
          kit,
          p.map((v, j) => v + d[j] * a + h[0][j] * s),
          p.map((v, j) => v + d[j] * b - h[0][j] * s),
          0.035,
          '#b9bfca',
        );
      }
    };
    [-5.3, 5.3].forEach((k) => {
      tr([x + k, ground, z + 2.2], [x + k, tp, z + 2.2]);
      tr([x + k, ground, z - 2], [x + k, tp + 0.5, z - 2]);
      tr([x + k, tp, z + 2.2], [x + k, tp + 0.5, z - 2]);
    });
    tr([x - 5.3, tp, z + 2.2], [x + 5.3, tp, z + 2.2]);
    kit.add('box', '#5a4f7a', x, tp + 0.44, z + 0.1, 11.2, 0.12, 4.9, 0, 0.12);
    const sc = addPanel(x, 1.9, z - 1.9, 6.6, 2.6, () => {}, { glow: 1, res: 512, frame: '#1d1a2e' });
    const tx = sc.userData.tex;
    const { g, cv } = tx.userData;
    let ac = 1;
    const dr = (t) => {
      const W = cv.width;
      const H = cv.height;
      const q = g.createLinearGradient(0, 0, 0, H);
      q.addColorStop(0, '#3a2a6a');
      q.addColorStop(1, '#c2567a');
      g.fillStyle = q;
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#ffd88a';
      g.beginPath();
      g.arc(W / 2, H * 0.62, H * (0.3 + 0.02 * Math.sin(t * 4)), 0, TAU);
      g.fill();
      for (let i = 0; i < 28; i++) {
        const v = 0.12 + 0.3 * Math.abs(Math.sin(i * 0.7 + t * 2.3) * Math.sin(i * 0.31 + t * 1.1));
        g.fillStyle = i % 2 ? '#2a1f4a' : '#3a2a5f';
        g.fillRect((i * W) / 28, H * (1 - v), W / 28 - 3, H * v);
      }
      tx.needsUpdate = true;
    };
    dr(0);
    chapter.animations.push((t, dt) => {
      ac += dt;
      if (ac > 0.07) {
        ac = 0;
        dr(t);
      }
    });
    [-4.2, 4.2].forEach((k) => {
      for (let j = 0; j < 4; j++) {
        kit.box(0.95, 0.6, 0.6, '#24222e', x + k, -0.1 + j * 0.62, z + 1.5);
        kit.disc(0.2, 0.05, '#4a4860', x + k, 0.2 + j * 0.62, z + 1.82);
      }
    });
    [-2.7, 2.7].forEach((k) => {
      kit.box(1.1, 0.95, 0.5, '#24222e', x + k, -0.1, z - 1.2);
      kit.win(0.94, 0.6, 0.05, '#4a4455', x + k, 0.32, z - 0.93);
      kit.win(0.94, 0.1, 0.06, '#d8b46a', x + k, 0.74, z - 0.93);
    });

    // drums
    {
      const a = x;
      const b = z - 0.7;
      kit.box(2.2, 0.22, 1.6, '#5a4f7a', a, -0.1, b);
      kit.disc(0.34, 0.4, '#e5482f', a, 0.46, b + 0.42);
      kit.disc(0.3, 0.42, '#f4f1ea', a, 0.46, b + 0.42);
      [
        [-0.5, 0.2],
        [0.5, 0.2],
      ].forEach(([p, q]) => {
        kit.cyl(0.2, 0.24, '#e5482f', a + p, 0.46, b + q);
        kit.pole(a + p, 0.12, b + q, 0.02, 0.36, '#b9bfca');
      });
      [-0.85, 0.85].forEach((p) => {
        kit.pole(a + p, 0.12, b + 0.1, 0.018, 0.9, '#b9bfca');
        kit.cyl(0.28, 0.025, '#e8c25a', a + p, 1.02, b + 0.1);
      });
      kit.man(a, 0.32, b - 0.3, '#3fa7a0', 0.78, -Math.PI / 2, { sit: 1, fw: 1 });
    }
    [
      [-1.7, 0.9, '#f2b134', 0],
      [1.8, 1, '#e85d9a', 1.4],
    ].forEach(([a, b, col, ph]) => {
      const p = person(x + a, -0.1, z + b, col, 0.82);
      p.g.rotation.y = -Math.PI / 2;
      const gg = gtr(p.g, 0.6);
      gg.position.set(0.26, 0.62, 0);
      gg.rotation.set(0, Math.PI / 2, 0.25);
      chapter.animations.push((t) => {
        p.g.position.y = -0.1 + Math.abs(Math.sin(t * 3 + ph)) * 0.05;
        p.g.rotation.y = -Math.PI / 2 + 0.25 * Math.sin(t * 1.1 + ph);
      });
    });
    {
      const p = person(x, -0.1, z + 1.5, '#f4f1ea', 0.84);
      p.g.rotation.y = -Math.PI / 2;
      kit.pole(x, -0.1, z + 1.82, 0.02, 0.98, '#b9bfca');
      kit.ball(0.06, '#24222e', x, 0.92, z + 1.8);
      chapter.animations.push((t) => {
        p.g.rotation.z = 0.05 * Math.sin(t * 1.5);
      });
    }
    ['#ff7ab8', '#ffd36e', '#6ad6ff', '#b48aff'].forEach((col, i) => {
      const a = x - 3.3 + i * 2.2;
      kit.cyl(0.16, 0.3, '#24222e', a, tp - 0.46, z + 2.2);
      const b = beamCone(1.25, 4, col, 0.34);
      b.position.set(a, tp - 0.4, z + 2.15);
      chapter.group.add(b);
      chapter.animations.push((t) => {
        b.rotation.z = Math.sin(t * 0.7 + i * 1.3) * 0.3;
        b.rotation.x = 0.28 + 0.12 * Math.sin(t * 0.5 + i);
      });
    });
    let n = 0;
    for (let i = 0; i < 60 && n < 22; i++) {
      const a = x - 4.8 + random() * 9.6;
      const b = -7.5 + random() * 2.4;
      if (!isGroundFree(a, b, 0.28)) continue;
      reserveGround(a - 0.3, a + 0.3, b - 0.3, b + 0.3);
      const col = ['#e5482f', '#3fa7a0', '#f2b134', '#5b6fd6', '#e85d9a', '#f4f3ee'][n % 6];
      if (n < 8) {
        const p = person(a, -1, b, col, 0.7);
        p.g.rotation.y = Math.PI / 2;
        [-0.2, 0.2].forEach((k) => addBox(0.08, 0.34, 0.08, col, 0.05, 0.98, k, { p: p.g, cast: false }));
        chapter.animations.push((t) => {
          p.g.position.y = -1 + Math.abs(Math.sin(t * 3 + n + a)) * 0.09;
        });
      } else kit.man(a, ground, b, col, 0.7, Math.PI / 2 + (hash(i) - 0.5) * 0.5, { up: n % 3 === 0 });
      n++;
    }
    reserveGround(x - 5.9, x + 5.9, z - 2.8, z + 2.8);
    reserveGround(x - 5.4, x + 5.4, -8, -4.8);
    garland(kit, x - 7.4, x - 5.3, z + 2.3, 2.2, 4, 1);
  }

  // food trucks, tables
  kit.flat(12.6, 3.6, '#a8917c', x0 + 51, -8);
  kiosk(kit, x0 + 47.6, -9.4, '#e5684f', 'TACOS', '#b8433a');
  kiosk(kit, x0 + 51.6, -9.6, '#3fa7a0', 'GYOZA', '#2a6f78');
  kiosk(kit, x0 + 55.4, -9.4, '#f2b134', 'CRÊPES', '#b8742a');
  [
    [47.2, '#e5684f'],
    [50.2, '#f2b134'],
    [53.4, '#3fa7a0'],
    [56, '#e9a0b0'],
  ].forEach(([a, col]) => kit.parasol(x0 + a, -6.9, col));
  [
    [48.6, -7.9, 0],
    [51.8, -7.9, 1],
    [55.1, -7.8, 2],
    [52.4, -7.7, 3],
  ].forEach(([a, z, i]) =>
    kit.man(x0 + a, ground, z, ['#5b6fd6', '#e85d9a', '#f4f1ea', '#6f9e5a'][i], 0.7, Math.PI / 2, {
      fw: i % 2,
    }),
  );
  garland(kit, x0 + 45, x0 + 50.6, -6.2, 1.9, 9);
  garland(kit, x0 + 50.6, x0 + 57, -6.2, 1.9, 10);

  // the camp
  tent(kit, x0 + 61, -10.4, '#e5684f', '#8a3a30');
  tent(kit, x0 + 67.2, -10, '#3fa7a0', '#1f5f64');
  tent(kit, x0 + 64.2, -12.4, '#f2b134', '#9a6a1f');
  {
    const x = x0 + 64.2;
    const z = -7.6;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      kit.add('cab', '#8f8a88', x + Math.cos(a) * 0.55, -0.93, z + Math.sin(a) * 0.5, 0.24, 0.16, 0.2, -a);
    }
    [0, 1, 2].forEach((i) =>
      beam(
        kit,
        [x + Math.cos(i * 2.1) * 0.36, -0.95, z + Math.sin(i * 2.1) * 0.36],
        [x, -0.6, z],
        0.09,
        '#6b4a38',
      ),
    );
    fire(x, -0.95, z + 0.02, 1.15);
    kit.add('tube', '#7a5238', x - 1.7, -0.86, z, 0.16, 0.14, 0.14);
    beam(kit, [x - 1.75, -0.84, z - 0.8], [x - 1.5, -0.84, z + 0.8], 0.26, '#7a5238');
    beam(kit, [x + 1.75, -0.84, z - 0.8], [x + 1.5, -0.84, z + 0.8], 0.26, '#7a5238');
    kit.man(x - 1.62, -0.8, z - 0.3, '#5b6fd6', 0.7, 0, { sit: 1 });
    kit.man(x - 1.55, -0.8, z + 0.35, '#e9a0b0', 0.7, 0, { sit: 1 });
    kit.man(x + 1.62, -0.8, z, '#6f9e5a', 0.7, Math.PI, { sit: 1 });
    reserveGround(x - 2.2, x + 2.2, z - 1.2, z + 1.2);
  }
  kit.woods(34, x0, x0 + 70, -14.6, -17.3, hillColours, { s: 1, v: 0.5 });
  kit.woods(5, x0 + 0.6, x0 + 4.4, -6, -13.6, hillColours, { s: 0.95 });
  kit.woods(5, x0 + 21.6, x0 + 27.4, -7.4, -13.6, hillColours, { s: 0.95 });
  kit.woods(3, x0 + 57.8, x0 + 59.4, -7, -13.4, hillColours, { s: 0.8, v: 0.2 });
  [17, 23.6, 44, 59].forEach((k) => kit.lamp(x0 + k, ground, -5.6, 1.7, '#3a3346', '#ffd88a'));
  const mn = addMesh(new THREE.CylinderGeometry(1.6, 1.6, 0.2, 32), '#fff6d5', along(0.82), 12, -34, {
    basic: 1,
  });
  mn.rotation.x = Math.PI / 2;
  kit.done();
  addGrass(stop, ['#4f7a45', '#5f8a4f'], 560);
  addMotes(stop, '#ffe89a', 90, { size: 50, flick: 1, add: 1, op: 0.8, h: 5 });
}
