import { lerp, random, wave } from '../core/util.js';
import { flatMaterial, waterMaterial } from '../world/materials.js';
import { addCylinder, addInstances, addMesh, reserveGround } from '../world/parts.js';
import { addGrass, addHills, addMotes } from '../world/terrain.js';
import { addPanel, blackboards, drawChalk } from '../world/signs.js';
import { archPath } from '../world/luxembourg.js';
import { createKit } from '../world/kit.js';
import { FRENCH_FLAG, addFlag, addLabel, addStroller } from '../world/street.js';

export function bellevueScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const BR = '#b5614a';
  const ST = '#e3c3a0';
  const SL = '#3f4258';
  const hillColours = ['#2f5a48', '#37664f', '#284d42'];
  addHills(stop, ['#3d3f78', '#4a3f6e', '#4d4168', '#2f4a3e', '#22352d'], {
    far: (x) => 1.5 + 3 * (0.5 + 0.5 * wave(x, stop.i * 5, 0.07)),
    mid1: (x) => 0.6 + 0.9 * (0.5 + 0.5 * wave(x, stop.i * 5 + 2, 0.14)),
  });

  // a lit classroom on the ground floor, dark roofs and late windows above
  const school = (k, lines, fl) => {
    const x = x0 + k;
    const z = -9.6;
    const w = 6.6;
    const d = 3.2;
    const h = 2.35;
    kit.room(x, ground, z, w, h, d, { glow: 1, in: '#f0c98e', in2: '#e0b478', floor: '#a8704a', out: BR });
    const H = fl * 0.95;
    const bw = w + 5.2;
    kit.box(bw, H, d, BR, x, ground + h + 0.1, z);
    [-1, 1].forEach((s) => {
      kit.box(2.6, h + 0.1, d, BR, x + s * (w / 2 + 1.3), ground, z);
      kit.wins(x + s * (w / 2 + 1.3), ground, z, 2.6, h, d, {
        fl: 2,
        n: 3,
        lit: 0.55,
        gl: '#3a4468',
        fr: ST,
        side: s > 0 ? 1 : 0,
        ww: 0.34,
        hh: 0.62,
      });
    });
    kit.wins(x, ground + h + 0.1, z, bw, H, d, {
      fl,
      n: 14,
      lit: 0.42,
      gl: '#3a4468',
      fr: ST,
      ww: 0.34,
      hh: 0.55,
    });
    for (let j = 0; j <= fl; j++) kit.box(bw + 0.06, 0.07, d + 0.06, ST, x, ground + h + 0.08 + j * 0.95, z);
    kit.box(bw + 0.06, 0.16, d + 0.06, '#8a4a3a', x, ground, z - 0.02);
    kit.add('hip', SL, x, ground + h + 0.15 + H, z, bw + 0.5, 1.05, d + 0.6);
    [-3.4, 2.8].forEach((a) => kit.box(0.36, 0.7, 0.36, '#8a4a3a', x + a, ground + h + H + 0.7, z - 0.3));

    const dr = drawChalk(lines, { pad: 24, top: 74 });
    const bd = addPanel(x - 0.35, ground + 1.45, z - d / 2 + 0.16, 4.7, 1.62, dr, {
      frame: '#7a5a3c',
      res: 1024,
    });
    if (blackboards.length > 2) blackboards.length = 0;
    blackboards.push([bd.userData.tex, dr]);

    [-1.6, 0, 1.6].forEach((a) => kit.lit(0.9, 0.05, 0.16, '#fff3cf', x + a, ground + h - 0.1, z + 0.3));
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 5; i++) {
        const dx = x - 2.5 + i * 1.15;
        const dz = z + 0.1 + r * 0.85;
        kit.box(0.8, 0.05, 0.36, '#c98a56', dx, ground + 0.4, dz);
        kit.box(0.06, 0.32, 0.3, '#5a4a42', dx - 0.34, ground + 0.08, dz);
        kit.box(0.06, 0.32, 0.3, '#5a4a42', dx + 0.34, ground + 0.08, dz);
        if ((i + r * 2) % 6 !== 4)
          kit.man(
            dx,
            ground + 0.1,
            dz + 0.34,
            ['#3f7fb0', '#e5684f', '#6f9e5a', '#f2b134', '#8a6ac0', '#e9e2d6'][(i * 2 + r * 3) % 6],
            0.7,
            Math.PI / 2,
            { sit: 1 },
          );
      }
    kit.man(x + 2.35, ground + 0.08, z - 0.95, '#5a4a6a', 0.8, Math.PI, { fw: 1, say: 'teacher' });
  };
  school(
    12,
    [
      [['Year 1 · 2020-2021', 'MPSI · 2020-2021'], 40, '#ffd36e'],
      ['f(x) = f(a) + f′(a)(x − a) + o(x − a)', 44],
      ['m ẍ + k x = 0    ⟹   ω₀ = √(k / m)', 44],
      ['ΔU = W + Q        H(jω) = 1 / (1 + jω/ω₀)', 44],
    ],
    1,
  );
  addLabel(x0 + 12, ground + 2.43, -7.97, 2.6, 0.2, 'LYCÉE BELLEVUE', '#e3c3a0', '#5a2f26', { res: 512 });
  [-1, 1].forEach((k) => addFlag(x0 + 12 + k * 1.6, ground + 2.45, -7.85, FRENCH_FLAG, 0.6));
  school(
    35.6,
    [
      [['Year 2 · 2021-2022', 'MP · 2021-2022'], 40, '#ffd36e'],
      ['div E = ρ / ε₀      rot B = μ₀ j + μ₀ε₀ ∂E/∂t', 42],
      ['δ = 2 e cos i       χ_A(A) = 0', 44],
      ['Σ aₙ xⁿ  ,   R = 1 / limsup |aₙ|^(1/n)', 42],
    ],
    2,
  );
  school(
    61,
    [
      [['Year 2, once more · 2022-2023', 'MP, une fois de plus · 2022-2023 · « 5/2 »'], 40, '#ff9a8a'],
      ['iħ ∂ψ/∂t = − (ħ² / 2m) Δψ + V ψ', 44],
      ['∂T/∂t = D ΔT       F(x) = ∫ f(x, t) dt', 44],
      [['Entrance exams 2023  ✓', 'Concours 2023  ✓'], 44, '#9be564'],
    ],
    1,
  );

  // the château de Bellevue in its park
  {
    const x = x0 + 23.9;
    const z = -14.6;
    const w = '#f0ddd2';
    const r = '#e0a896';
    kit.box(7.2, 2.5, 1.8, w, x, ground, z);
    kit.box(2, 2.7, 2, w, x, ground, z + 0.1);
    kit.tri(2.3, 0.7, 2.1, w, x, ground + 2.7, z + 0.1);
    kit.add('hip', '#5a6078', x, ground + 2.5, z, 7.5, 0.8, 2.2);
    kit.box(7.3, 0.1, 1.95, '#fbf1ea', x, ground + 1.3, z);
    kit.box(7.3, 0.12, 1.95, '#fbf1ea', x, ground + 2.42, z);
    kit.wins(x, ground, z, 7, 2.5, 1.82, {
      fl: 2,
      n: 9,
      lit: 0.6,
      gl: '#4a5274',
      fr: r,
      ww: 0.3,
      hh: 0.72,
      side: 0,
      skip: (i) => i > 2 && i < 6,
    });
    kit.wins(x, ground, z + 0.1, 1.9, 2.5, 2, {
      fl: 2,
      n: 3,
      lit: 0.8,
      gl: '#4a5274',
      fr: r,
      ww: 0.3,
      hh: 0.76,
      side: 0,
    });
    kit.disc(0.2, 0.04, '#fff3cf', x, ground + 2.95, z + 1.17);
    reserveGround(x - 3.8, x + 3.8, z - 1.2, z + 1.3);
    kit.add('win', '#8a8270', x, -0.98, -9.8, 1.1, 0.02, 7.2);
    reserveGround(x - 0.7, x + 0.7, -13.4, -6);
    [-1.5, 1.5].forEach((k) => {
      for (let i = 0; i < 3; i++) kit.cypress(x + k, ground, -12.4 + i * 2.1, 0.62, '#2f5a48');
    });
    addCylinder(0.9, 1, 0.22, 18, '#c9b8a0', x, -0.9, -6.9);
    addCylinder(0.78, 0.78, 0.24, 18, '#4f7fb8', x, -0.885, -6.9, { cast: false }).material =
      waterMaterial('#4f7fb8');
    kit.pole(x, -0.9, -6.9, 0.1, 0.6, '#c9b8a0');
    reserveGround(x - 1.1, x + 1.1, -8, -5.8);
  }

  // Toulouse at night: the Garonne, Pont Neuf, Saint-Sernin and the dome of La Grave
  {
    const a = x0 + 43.4;
    const b = x0 + 53;
    const cx = (a + b) / 2;
    const w = addMesh(new THREE.BoxGeometry(b - a, 0.04, 15), '#3f5f9a', cx, -0.96, -10.8, { cast: false });
    w.material = waterMaterial('#3f5f9a');
    reserveGround(a - 0.4, b + 0.4, -18.4, -3.2);
    [a, b].forEach((q) => kit.box(0.34, 0.3, 14.9, '#a87a62', q, -1, -10.8));
    const z = -12.6;
    const top = 0.95;
    const s = new THREE.Shape();
    s.moveTo(a - 0.6, -1.1);
    s.lineTo(b + 0.6, -1.1);
    s.lineTo(b + 0.6, top - 0.35);
    s.quadraticCurveTo(cx, top + 0.45, a - 0.6, top - 0.35);
    s.closePath();
    const W5 = [1.5, 1.75, 2, 1.75, 1.5];
    const gp = (b - a - 0.4 - 8.5) / 4;
    let q = a + 0.2;
    W5.forEach((ww, i) => {
      const m = q + ww / 2;
      s.holes.push(
        archPath(new THREE.Path(), m, ww - 0.28, -1.05, 0.15 + (i === 2 ? 0.34 : i % 2 ? 0.22 : 0)),
      );
      q += ww + gp;
    });
    addMesh(
      new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: false, curveSegments: 12 }),
      '#bf7a5e',
      0,
      0,
      z - 0.65,
    );
    q = a + 0.2;
    W5.forEach((ww, i) => {
      if (i) {
        kit.disc(0.2, 0.06, '#4a3442', q - gp / 2, 0.28 + (i > 1 && i < 4 ? 0.16 : 0), z + 0.66);
        kit.box(0.34, 0.7, 0.34, '#d9b394', q - gp / 2, -1, z + 0.72);
      }
      q += ww + gp;
    });
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      const lx = lerp(a + 0.3, b - 0.3, u);
      kit.lamp(lx, top - 0.35 + 1.6 * u * (1 - u) * 0.98 - 0.03, z + 0.5, 0.75);
    }
    for (let i = 0; i < 7; i++)
      kit.add('lit', '#ffd58a', a + 0.9 + i * 1.3, -0.932, -9.2 + (i % 3) * 0.5, 0.07, 0.01, 0.9);

    // Saint-Sernin
    {
      const sx = x0 + 46.2;
      const sz = -18.6;
      let y = 1;
      [
        [1.5, 1.05],
        [1.28, 0.95],
        [1.06, 0.85],
        [0.86, 0.75],
        [0.66, 0.65],
      ].forEach(([r, h]) => {
        kit.add('oct', '#b5614a', sx, y + h / 2, sz, r * 0.62, h, r * 0.62, Math.PI / 8);
        kit.add('oct', ST, sx, y + h, sz, r * 0.66, 0.07, r * 0.66, Math.PI / 8);
        for (let k = -1; k <= 1; k++)
          kit.arch(sx + k * r * 0.34, y + h * 0.22, sz + r * 0.6, r * 0.18, h * 0.6, '#ffcf7a');
        y += h;
      });
      kit.add('spire', '#a8563f', sx, y + 0.9, sz, 0.36, 1.8, 0.36);
      kit.box(5.4, 2.3, 1.4, '#a8583f', sx + 0.2, -0.4, sz);
      kit.add('gab', '#8a4a3a', sx + 0.2, 1.9, sz, 5.7, 0.8, 1.8);
    }

    // La Grave
    {
      const sx = x0 + 51.2;
      const sz = -18.4;
      kit.box(3.8, 2, 1.5, '#b5705a', sx, -0.4, sz);
      kit.box(3.95, 0.1, 1.65, ST, sx, 1.6, sz);
      kit.wins(sx, -0.4, sz, 3.7, 2, 1.52, { fl: 2, n: 7, lit: 0.5, gl: '#3a4468', side: 0 });
      kit.cyl(1.02, 1.15, ST, sx, 1.6, sz);
      for (let i = 0; i < 5; i++)
        kit.arch(sx - 0.72 + i * 0.36, 1.75, sz + 1.04 - Math.abs(i - 2) * 0.1, 0.2, 0.8, '#5a4a5c');
      kit.add('dome', '#7fa5a0', sx, 2.75, sz, 1.1, 1.25, 1.1);
      kit.cyl(0.26, 0.42, ST, sx, 3.95, sz);
      kit.add('dome', '#7fa5a0', sx, 4.35, sz, 0.3, 0.36, 0.3);
      kit.pole(sx, 4.6, sz, 0.025, 0.5, '#d2a548');
    }
  }
  for (let i = 0; i < 9; i++) kit.lamp(x0 + 1.5 + i * 5, ground, -5.9, 1.75, '#20243a');
  [55, 60, 65.6].forEach((k) => kit.lamp(x0 + k, ground, -5.9, 1.75, '#20243a'));
  kit.add('win', '#5a6468', x0 + 21.4, -0.98, -6.4, 42.8, 0.02, 1);
  reserveGround(x0, x0 + 42.8, -7, -5.9);
  kit.add('win', '#5a6468', x0 + 61.8, -0.98, -6.4, 16.2, 0.02, 1);
  reserveGround(x0 + 53.6, x0 + 70, -7, -5.9);
  addStroller(x0 + 2, x0 + 10, -6.3, '#e5684f', 0.45);
  addStroller(x0 + 27, x0 + 33, -6.5, '#f2b134', 0.4);
  addStroller(x0 + 56, x0 + 62, -6.4, '#6f9e5a', 0.42);
  kit.bench(x0 + 20.4, -7.4);
  kit.bench(x0 + 27.4, -7.4);
  kit.woods(16, x0 + 18.4, x0 + 29.2, -8, -17, hillColours, { s: 1, v: 0.5 });
  kit.woods(stop.i ? 14 : 26, x0 - (stop.i ? 0 : 20), x0 + 70, -13.4, -17, hillColours, { s: 1.1, v: 0.5 });
  if (!stop.i) kit.woods(9, x0 - 20, x0 - 0.5, -7.6, -12, hillColours, { s: 1, v: 0.4 });
  const mn = addMesh(new THREE.CylinderGeometry(1.9, 1.9, 0.2, 32), '#fff6d5', along(0.3), 13.1, -36, {
    basic: 1,
  });
  mn.rotation.x = Math.PI / 2;
  const st = [];
  for (let i = 0; i < 90; i++)
    st.push([along(random() * 1.1 - 0.05), 9 + random() * 14, -38 - random() * 4, 0.5 + random() * 0.7]);
  addInstances(new THREE.OctahedronGeometry(0.12), flatMaterial('#fff6cf'), st);
  kit.done();
  addGrass(stop, ['#2f4a3e', '#36523f'], 420);
  addMotes(stop, '#d8ff7a', 80, { size: 60, flick: 1, add: 1, op: 0.8, h: 5 });
}
