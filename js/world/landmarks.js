import { TAU } from '../core/config.js';
import { clamp, hash, lerp, random, smoothstep } from '../core/util.js';
import { state } from '../core/state.js';
import { flatMaterial, waterMaterial } from './materials.js';
import { chapter } from './chapter.js';
import { addBall, addBox, addCylinder, addGroup, addMesh, reserveGround } from './parts.js';
import { addPanel } from './signs.js';
import { person } from './props.js';
import { archPath, darkArch } from './luxembourg.js';
import { SKIN_COLOUR } from './kit.js';
import { FRENCH_FLAG, addFlag, addLabel, addVerticalSign } from './street.js';
import { interactive, onGround } from './things.js';

// a thin beam between two points
const noRotation = new THREE.Vector3(0, 1, 0);

export function beam(kit, p, q, th, c, k = 'box') {
  const a = new THREE.Vector3(...p);
  const b = new THREE.Vector3(...q);
  const d = b.clone().sub(a);
  const l = d.length();
  const e = new THREE.Euler().setFromQuaternion(
    new THREE.Quaternion().setFromUnitVectors(noRotation, d.normalize()),
  );
  kit.add(k, c, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, th, l, th, e.y, e.x, e.z);
}

// an iron tower: four curved legs, rings and crossed braces. col(t) gives the colour with height
export function lattice(kit, x, y, z, H, W, o = {}) {
  const n = o.n || 11;
  const pw = o.p || 2.3;
  const e = o.e ?? 0.035;
  const hw = (t) => (W / 2) * (e + (1 - e) * Math.pow(1 - t, pw));
  const T = [...Array(n + 1)].map((_, i) => Math.pow(i / n, 0.86));
  const th = o.th || 0.16;
  const col = o.col || (() => '#8a6a4a');
  const C = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  for (let i = 0; i < n; i++) {
    const a = T[i];
    const b = T[i + 1];
    const wa = hw(a);
    const wb = hw(b);
    const ya = y + H * a;
    const yb = y + H * b;
    const k = col(a);
    const s = th * (1 - 0.68 * a);
    C.forEach(([p, q], j) => {
      beam(kit, [x + p * wa, ya, z + q * wa], [x + p * wb, yb, z + q * wb], s, k);
      const [r, t] = C[(j + 1) % 4];
      if (i) beam(kit, [x + p * wa, ya, z + q * wa], [x + r * wa, ya, z + t * wa], s * 0.6, k);
      if (i > (o.open ?? 1) && j !== 2) {
        beam(kit, [x + p * wa, ya, z + q * wa], [x + r * wb, yb, z + t * wb], s * 0.45, k);
        beam(kit, [x + r * wa, ya, z + t * wa], [x + p * wb, yb, z + q * wb], s * 0.45, k);
      }
    });
  }
  (o.decks || []).forEach(([t, g, h, c]) => {
    const w = hw(t) * 2 + g;
    kit.box(w, h, w, c || col(t), x, y + H * t, z);
    kit.box(w + 0.12, 0.06, w + 0.12, o.trim || col(t), x, y + H * t + h, z);
  });
  kit.pole(x, y + H, z, 0.04, H * 0.1, o.mast || col(1));
}

export const eiffelTower = interactive(
  'eiffel',
  function (kit, x, y, z, H) {
    const c = '#8f6d4c';
    const W = H * 0.44;
    const w1 = W * 0.5 * (0.035 + 0.965 * Math.pow(1 - 0.2, 2.3));

    lattice(kit, x, y, z, H, W, {
      n: 13,
      th: 0.2,
      open: 2,
      col: (t) => (t > 0.6 ? '#9a7856' : c),
      decks: [
        [0.2, 0.3, 0.16],
        [0.42, 0.22, 0.13],
        [0.94, 0.16, 0.12],
      ],
      trim: '#a98a66',
    });
    [1, -1].forEach((k) => {
      const r = w1 * 1.02;
      const N = 10;
      for (let i = 0; i < N; i++) {
        const a = (Math.PI * i) / N;
        const b = (Math.PI * (i + 1)) / N;
        beam(
          kit,
          [x + Math.cos(a) * r, y + H * 0.06 + Math.sin(a) * H * 0.125, z + k * w1 * 1.12],
          [x + Math.cos(b) * r, y + H * 0.06 + Math.sin(b) * H * 0.125, z + k * w1 * 1.12],
          0.1,
          c,
        );
      }
    });
    [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
    ].forEach(([p, q]) => kit.box(W * 0.17, 0.3, W * 0.17, '#d9cdb6', x + p * W * 0.49, y, z + q * W * 0.49));
  },
  (a) => ({ h: a[4] }),
  (a) => [a[1], a[2], a[3]],
);

// a big wheel: cabins stay level
export const bigWheel = interactive(
  'wheel',
  function (kit, x, z, r, o = {}) {
    const y = -1 + r + 0.75;
    const n = o.n || 12;
    const c = o.c || '#f4f4f0';
    const g = addGroup(x, y, z);
    [-0.22, 0.22].forEach((k) => {
      [r, r * 0.82].forEach((q, i) =>
        addMesh(new THREE.TorusGeometry(q, i ? 0.025 : 0.045, 4, 36), c, 0, 0, k, {
          p: g,
          cast: !i,
          m: o.glow ? flatMaterial(o.glow) : 0,
        }),
      );
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        const s = addBox(0.03, r, 0.03, c, (Math.cos(a) * r) / 2, (Math.sin(a) * r) / 2, k, {
          p: g,
          cast: false,
        });
        s.rotation.z = a - Math.PI / 2;
      }
    });
    const hb = addCylinder(0.16, 0.16, 0.7, 10, '#8a919c', 0, 0, 0, { p: g });
    hb.rotation.x = Math.PI / 2;
    const K = o.cab || ['#e5482f', '#f2b134', '#3fa7a0', '#5b6fd6'];
    const cs = [];
    for (let i = 0; i < n; i++) {
      const q = addGroup(0, 0, 0, g);
      addBox(0.36, 0.34, 0.36, K[i % K.length], 0, -0.28, 0, { p: q });
      addBox(0.38, 0.14, 0.3, '#e8f4fb', 0, -0.24, 0, { p: q, cast: false });
      addBox(0.4, 0.05, 0.4, '#f4f4f0', 0, -0.09, 0, { p: q, cast: false });
      cs.push([q, (i / n) * TAU]);
    }
    let wa = 0;
    chapter.animations.push((t, dt) => {
      wa += (dt || 0) * (0.09 + 3.2 * Math.sin(Math.PI * Math.min(1, state.wheelSpeed)));
      g.rotation.z = wa;
      cs.forEach(([q, a]) => {
        q.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
        q.rotation.z = -g.rotation.z;
      });
    });
    [-0.42, 0.42].forEach((k) =>
      [-1, 1].forEach((s) => beam(kit, [x + s * r * 0.5, -1, z + k * 1.5], [x, y, z + k], 0.12, '#cfd4dc')),
    );
    kit.flat(r * 1.5, 1.9, '#b9b2a6', x, z);
    kit.box(0.7, 0.6, 0.6, '#e5482f', x + r * 0.85, -1, z + 0.5);
  },
  undefined,
  onGround,
);

// ---- Japan ----
export function shrine(kit, x, z) {
  const y = -1;
  const r = '#cf3f30';
  kit.box(4.2, 0.34, 2.8, '#b9b2a2', x, y, z);
  kit.box(1.5, 0.2, 0.5, '#c9c2b2', x, y, z + 1.6);
  kit.box(3.1, 1.25, 1.5, '#f6ecd8', x, y + 0.34, z - 0.4);
  [-1.7, -0.6, 0.6, 1.7].forEach((k) => kit.cyl(0.09, 1.32, r, x + k, y + 0.34, z + 0.95));
  [-1.55, -0.5, 0.5, 1.55].forEach((k) => kit.box(0.1, 1.25, 0.1, r, x + k, y + 0.34, z + 0.36));
  kit.box(3.7, 0.12, 0.14, r, x, y + 1.56, z + 0.95);
  kit.win(0.9, 0.85, 0.05, '#7a4a34', x, y + 0.8, z + 0.37);
  [-0.22, 0, 0.22].forEach((k) => kit.win(0.03, 0.85, 0.07, '#d8b48a', x + k, y + 0.8, z + 0.38));
  kit.add('eave', '#4f7f74', x, y + 1.66, z + 0.1, 5.4, 0.62, 3.7);
  kit.add('gab', '#4f7f74', x, y + 1.98, z - 0.1, 3.2, 0.9, 1.9);
  kit.box(3, 0.1, 0.16, '#3d6158', x, y + 2.84, z - 0.1);
  [-1.35, 1.35].forEach((k) =>
    [-1, 1].forEach((s) =>
      beam(kit, [x + k, y + 2.5, z - 0.1 - s * 0.34], [x + k, y + 3.3, z - 0.1 + s * 0.26], 0.07, '#d2a548'),
    ),
  );
  kit.box(0.8, 0.36, 0.4, '#9a6a44', x, y + 0.34, z + 1.15);
  kit.cyl(0.11, 1, '#f4efe0', x, 0, z + 1);
  kit.add('tube', '#e6cf9a', x, y + 1.42, z + 1.02, 1.5, 0.08, 0.08);
}

export function drumBridge(kit, x, z, w) {
  const r = '#d2402f';
  const N = 10;
  const P = [...Array(N + 1)].map((_, i) => {
    const u = i / N;
    return [x - w / 2 + u * w, -1 + 0.06 + Math.sin(u * Math.PI) * 0.85];
  });
  [-0.42, 0.42].forEach((k) => {
    for (let i = 0; i < N; i++) {
      beam(kit, [P[i][0], P[i][1], z + k], [P[i + 1][0], P[i + 1][1], z + k], 0.1, r);
      beam(kit, [P[i][0], P[i][1] + 0.42, z + k], [P[i + 1][0], P[i + 1][1] + 0.42, z + k], 0.06, r);
    }
    P.forEach((p, i) => {
      if (i % 2 === 0) {
        kit.box(0.08, 0.5, 0.08, r, p[0], p[1], z + k);
        kit.ball(0.06, '#d2a548', p[0], p[1] + 0.54, z + k);
      }
    });
  });
  for (let i = 0; i < N; i++) {
    const a = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]);
    kit.add(
      'box',
      '#c99a6c',
      (P[i][0] + P[i + 1][0]) / 2,
      (P[i][1] + P[i + 1][1]) / 2,
      z,
      (w / N) * 1.12,
      0.05,
      0.78,
      0,
      0,
      a,
    );
  }
}

// a Tokyo block: lit windows, roof tank, vertical signs
export function tokyoBlock(kit, x, z, w, h, c, signs = [], o = {}) {
  const y = -1;
  const d = o.d || 2;
  const zf = z + d / 2;
  kit.box(w, h, d, c, x, y, z);
  kit.box(w + 0.08, 0.12, d + 0.08, '#e9e4dc', x, y + h, z);
  const fl = Math.round((h - 1) / 0.56);
  const n = Math.max(3, Math.round(w / 0.44));
  if (o.rib)
    for (let j = 0; j < fl; j++) {
      (j % 3 === 1 ? kit.lit : kit.win)(
        w - 0.3,
        0.3,
        0.05,
        j % 3 === 1 ? '#ffe0a0' : '#5a7590',
        x,
        y + 1.25 + (j * (h - 1.1)) / fl,
        zf + 0.02,
      );
      for (let i = 0; i < 2; i++)
        kit.win(
          0.05,
          0.3,
          d * 0.36,
          '#5a7590',
          x + w / 2 + 0.01,
          y + 1.25 + (j * (h - 1.1)) / fl,
          z - d / 4 + (i * d) / 2,
        );
    }
  else kit.wins(x, y + 1, z, w - 0.1, h - 1.1, d, { fl, n, lit: 0.5, gl: '#50627a', ww: 0.24, hh: 0.28 });
  kit.lit(w - 0.24, 0.6, 0.05, '#ffe6b8', x, y + 0.4, zf + 0.02);
  kit.win(w - 0.1, 0.2, 0.1, o.sc || '#e5482f', x, y + 0.84, zf + 0.04);
  for (let i = 1; i < 3; i++) kit.win(0.05, 0.6, 0.07, c, x - w / 2 + (i * w) / 3, y + 0.4, zf + 0.03);
  if (o.tank !== 0) {
    kit.cyl(0.26, 0.42, '#c9ced3', x - w * 0.22, y + h + 0.3, z - 0.2);
    [-0.16, 0.16].forEach((k) => kit.box(0.05, 0.3, 0.05, '#8a919c', x - w * 0.22 + k, y + h, z - 0.2));
  }
  kit.box(0.5, 0.3, 0.5, '#b9bec4', x + w * 0.22, y + h + 0.1, z - 0.3);
  signs.forEach(([t, bg, fg, sh, yy], i) => {
    const sx = x + w / 2 - 0.26 - i * 0.56;
    const ht = sh || 1.8;
    const sy = y + (yy || 1.5) + ht / 2;
    kit.box(0.46, ht + 0.08, 0.12, '#2f3340', sx, sy - ht / 2 - 0.04, zf + 0.1);
    addVerticalSign(sx, sy, zf + 0.17, 0.42, ht, t, bg, fg || '#ffffff');
  });
}

export function keioLibrary(kit, x, z) {
  const y = -1;
  const b = '#b04a3a';
  const w = '#f3e8da';
  const r = '#5f6472';
  kit.box(5.4, 2.5, 2.2, b, x, y, z);
  kit.add('gab', r, x, y + 2.5, z, 5.7, 1.15, 2.5);
  [0.82, 1.66, 2.42].forEach((k) => kit.box(5.46, 0.08, 2.26, w, x, y + k, z));
  kit.box(5.5, 0.22, 2.3, '#cfc2b2', x, y, z);
  [-0.15, 0.75, 1.65].forEach((k) => {
    kit.arch(x + k, y + 0.34, z + 1.14, 0.5, 1.25, w);
    kit.arch(x + k, y + 0.4, z + 1.15, 0.36, 1.1, '#4f6478');
    kit.win(0.03, 1, 0.03, w, x + k, y + 0.9, z + 1.16);
    kit.box(0.14, 2.2, 0.2, b, x + k + 0.45, y, z + 1.16);
    kit.box(0.16, 0.08, 0.22, w, x + k + 0.45, y + 2.2, z + 1.16);
  });

  const gx = x - 1.65;
  const gz = z + 0.35;
  kit.box(1.9, 2.7, 2.2, b, gx, y, gz);
  kit.tri(2.14, 1.36, 2.2, w, gx, y + 2.66, gz - 0.03);
  kit.tri(1.86, 1.18, 2.24, b, gx, y + 2.7, gz);
  [0.82, 1.66, 2.62].forEach((k) => kit.box(1.96, 0.08, 2.26, w, gx, y + k, gz));
  kit.arch(gx, y + 1.5, gz + 1.14, 1.05, 1.75, w);
  kit.arch(gx, y + 1.56, gz + 1.15, 0.88, 1.58, '#4f7fa0');
  ['#e5a53a', '#d2503f', '#6fa35a'].forEach((c, i) =>
    kit.arch(gx - 0.27 + i * 0.27, y + 1.62, gz + 1.16, 0.2, 1.1 + (i === 1 ? 0.22 : 0), c),
  );
  kit.arch(gx, y, gz + 1.14, 0.9, 1.2, w);
  kit.arch(gx, y, gz + 1.15, 0.66, 1.02, '#6a4636');
  [-0.88, 0.88].forEach((k) => {
    kit.box(0.22, 2.9, 0.3, b, gx + k, y, gz + 1.05);
    kit.add('pyr', w, gx + k, y + 2.9, gz + 1.05, 0.3, 0.42, 0.36);
  });
  kit.box(1.5, 0.12, 0.5, '#cfc2b2', gx, y, gz + 1.35);

  const tx = x + 2.95;
  const tz = z + 0.5;
  kit.add('oct', b, tx, y + 2.1, tz, 0.82, 4.2, 0.82, Math.PI / 8);
  [0.82, 1.66, 2.5, 3.4].forEach((k) => kit.add('oct', w, tx, y + k, tz, 0.86, 0.08, 0.86, Math.PI / 8));
  for (let k = 0; k < 4; k++) {
    kit.arch(tx, y + 0.95 + k * 0.82, tz + 0.78, 0.24, 0.58, w);
    kit.arch(tx, y + 1 + k * 0.82, tz + 0.79, 0.15, 0.48, '#4f6478');
  }
  kit.add('oct', w, tx, y + 4.22, tz, 0.94, 0.14, 0.94, Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    kit.box(0.24, 0.26, 0.24, b, tx + Math.cos(a) * 0.78, y + 4.28, tz + Math.sin(a) * 0.78);
  }
  kit.pole(tx, y + 4.3, tz, 0.025, 1.1, '#e9e6dc');
}

// ---- Lyon ----
export function fourviere(kit, x, y, z) {
  const w = '#f5f0e4';
  const s = '#e2d8c4';
  kit.box(3, 0.3, 3, s, x, y - 0.3, z);
  kit.box(2.1, 1.9, 2.3, w, x, y, z);
  kit.add('gab', '#9aa6a8', x, y + 1.9, z, 2.2, 0.55, 2.4);
  const T = (a, b) => {
    const px = x + a;
    const pz = z + b;
    kit.add('oct', w, px, y + 1.45, pz, 0.42, 2.9, 0.42, Math.PI / 8);
    [0.9, 1.9, 2.6].forEach((k) => kit.add('oct', s, px, y + k, pz, 0.46, 0.07, 0.46, Math.PI / 8));
    kit.add('oct', w, px, y + 3.02, pz, 0.52, 0.3, 0.52, Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * TAU;
      kit.box(0.12, 0.16, 0.12, w, px + Math.cos(q) * 0.44, y + 3.15, pz + Math.sin(q) * 0.44);
    }
    for (let k = 0; k < 2; k++) kit.arch(px, y + 1.1 + k * 0.9, pz + 0.42, 0.16, 0.5, '#6a7a86');
  };
  [
    [-1.15, -1.05],
    [1.15, -1.05],
    [-1.15, 1.05],
    [1.15, 1.05],
  ].forEach(([a, b]) => T(a, b));
  kit.box(1.7, 0.12, 0.5, s, x, y, z + 1.5);
  for (let i = 0; i < 4; i++) kit.cyl(0.07, 1.15, s, x - 0.63 + i * 0.42, y + 0.1, z + 1.42);
  kit.box(1.6, 0.2, 0.5, w, x, y + 1.25, z + 1.3);
  [-0.42, 0, 0.42].forEach((k) => kit.arch(x + k, y + 0.1, z + 1.17, 0.3, 0.95, '#7a6a5a'));
  kit.tri(1.7, 0.75, 0.5, w, x, y + 1.9, z + 1.05);
  kit.disc(0.2, 0.05, '#6f9ac0', x, y + 2.15, z + 1.31);
  kit.box(0.06, 0.3, 0.06, '#d2a548', x, y + 2.65, z + 1.05);
}

export const horseman = interactive(
  'horse',
  function (kit, x, z, c = '#4f7468') {
    const y = -1;
    kit.box(1.7, 0.14, 1.3, '#d9cfbd', x, y, z);
    kit.box(1.15, 1, 0.7, '#f1e9da', x, y + 0.14, z);
    kit.box(1.28, 0.1, 0.82, '#e2d8c6', x, y + 1.1, z);
    const h = y + 1.2;
    [
      [-0.34, -0.1, 0],
      [-0.3, 0.12, 0],
      [0.34, 0.1, 0],
      [0.42, -0.1, 0.14],
    ].forEach(([a, b, k]) => kit.box(0.09, 0.42 - k, 0.09, c, x + a, h + k, z + b));
    kit.add('cab', c, x, h + 0.56, z, 1, 0.34, 0.34);
    beam(kit, [x + 0.38, h + 0.62, z], [x + 0.62, h + 1.02, z], 0.2, c);
    kit.box(0.34, 0.15, 0.15, c, x + 0.74, h + 0.94, z);
    beam(kit, [x - 0.48, h + 0.66, z], [x - 0.68, h + 0.3, z], 0.08, c);
    kit.add('cab', c, x - 0.03, h + 1, z, 0.26, 0.46, 0.28);
    kit.ball(0.12, c, x - 0.03, h + 1.32, z);
    beam(kit, [x + 0.04, h + 1.1, z + 0.12], [x + 0.36, h + 0.98, z + 0.14], 0.07, c);
  },
  undefined,
  onGround,
);

// ---- Paris ----
export function notreDame(kit, x, z) {
  const y = -1;
  const c = '#e9ddc2';
  const d = '#d3c5a6';
  const r = '#6f7a88';
  [-1, 1].forEach((k) => {
    kit.box(1.15, 4, 1.15, c, x + k * 0.98, y, z);
    kit.box(1.22, 0.1, 1.22, d, x + k * 0.98, y + 4, z);
    [-0.24, 0.24].forEach((a) => kit.arch(x + k * 0.98 + a, y + 2.75, z + 0.59, 0.26, 1.05, '#5a5248'));
    kit.arch(x + k * 0.98, y, z + 0.6, 0.62, 1.05, d);
    kit.arch(x + k * 0.98, y, z + 0.61, 0.42, 0.86, '#6a4a38');
  });
  kit.box(0.9, 2.75, 1.05, c, x, y, z);
  kit.arch(x, y, z + 0.6, 0.74, 1.2, d);
  kit.arch(x, y, z + 0.61, 0.5, 1, '#6a4a38');
  kit.disc(0.4, 0.06, d, x, y + 2.02, z + 0.55);
  kit.disc(0.32, 0.08, '#5f7fa8', x, y + 2.02, z + 0.55);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    beam(
      kit,
      [x - Math.cos(a) * 0.32, y + 2.02 - Math.sin(a) * 0.32, z + 0.6],
      [x + Math.cos(a) * 0.32, y + 2.02 + Math.sin(a) * 0.32, z + 0.6],
      0.03,
      d,
    );
  }
  [1.4, 2.62].forEach((k) => kit.box(3.2, 0.1, 1.24, d, x, y + k, z));
  for (let i = 0; i < 12; i++) kit.box(0.07, 0.16, 0.05, d, x - 1.35 + i * 0.245, y + 1.22, z + 0.61);
  kit.box(1.9, 2.5, 3.4, c, x, y, z - 2);

  new THREE.Object3D();

  kit.add('gab', r, x, y + 2.5, z - 2, 3.6, 1.1, 2.1, Math.PI / 2);
  kit.box(3.3, 1.5, 2.8, c, x, y, z - 2);
  kit.add('gab', r, x, y + 2.5, z - 2.4, 3.3, 0.95, 1.5);
  for (let i = 0; i < 3; i++)
    beam(kit, [x + 1.65, y + 1.5, z - 1.1 - i * 0.8], [x + 0.95, y + 2.3, z - 1.1 - i * 0.8], 0.1, d);
  kit.add('spire', r, x, y + 4.5, z - 2.4, 0.16, 2.4, 0.16);
  reserveGround(x - 2, x + 2, z - 3.8, z + 1);
}

export function sacreCoeur(kit, x, y, z) {
  const c = '#fbf7ee';
  const d = '#e8e0d0';
  kit.box(4.2, 0.3, 2.8, d, x, y - 0.3, z);
  kit.box(3, 1.5, 2.2, c, x, y, z);
  kit.box(1.9, 1.2, 0.6, c, x, y, z + 1.2);
  [-0.55, 0, 0.55].forEach((k) => kit.arch(x + k, y, z + 1.51, 0.4, 0.95, '#8a7f72'));
  kit.box(2, 0.1, 0.7, d, x, y + 1.2, z + 1.2);
  [-0.6, 0.6].forEach((k) => kit.box(0.3, 0.34, 0.2, '#6f9a88', x + k, y + 1.3, z + 1.2));
  kit.tri(1.5, 0.6, 0.4, c, x, y + 1.5, z + 0.9);
  kit.cyl(0.8, 0.95, c, x, y + 1.5, z);
  for (let i = 0; i < 5; i++) {
    const a = 0.5 + i * 0.54;
    kit.arch(x - Math.cos(a) * 0.78, y + 1.65, z + Math.sin(a) * 0.82, 0.2, 0.6, '#8a7f72');
  }
  kit.add('dome', c, x, y + 2.42, z, 0.86, 1.45, 0.86);
  kit.cyl(0.2, 0.4, c, x, y + 3.75, z);
  kit.add('dome', c, x, y + 4.12, z, 0.23, 0.42, 0.23);
  kit.pole(x, y + 4.5, z, 0.02, 0.35, '#d2a548');
  [
    [-1.15, 0.5],
    [1.15, 0.5],
    [-1.15, -0.6],
    [1.15, -0.6],
  ].forEach(([a, b]) => {
    kit.cyl(0.33, 0.55, c, x + a, y + 1.5, z + b);
    kit.add('dome', c, x + a, y + 2.02, z + b, 0.36, 0.75, 0.36);
    kit.cyl(0.08, 0.2, c, x + a, y + 2.7, z + b);
  });
  kit.box(0.7, 3.3, 0.7, c, x + 0.2, y, z - 1.1);
  kit.add('dome', c, x + 0.2, y + 3.3, z - 1.1, 0.4, 0.7, 0.4);
}

export function arcTriomphe(kit, x, z) {
  const c = '#eadfc6';
  const d = '#d6c8a8';
  const y = -1;
  const s = new THREE.Shape();
  s.moveTo(-1.75, 0);
  s.lineTo(1.75, 0);
  s.lineTo(1.75, 3);
  s.lineTo(-1.75, 3);
  s.closePath();
  s.holes.push(archPath(new THREE.Path(), 0, 1.15, 0.001, 2.15));
  addMesh(
    new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false, curveSegments: 14 }),
    c,
    x,
    y,
    z - 0.85,
  );
  kit.box(3.7, 0.16, 1.9, d, x, y + 2.62, z);
  kit.box(3.5, 0.62, 1.72, c, x, y + 3, z);
  kit.box(3.76, 0.12, 1.94, d, x, y + 3.56, z);
  for (let i = 0; i < 9; i++) kit.win(0.2, 0.2, 0.05, d, x - 1.45 + i * 0.36, y + 3.28, z + 0.87);
  [-1.18, 1.18].forEach((k) => {
    kit.box(0.8, 0.2, 0.16, d, x + k, y, z + 0.88);
    kit.box(0.6, 1, 0.14, d, x + k, y + 0.35, z + 0.87);
    kit.win(0.7, 0.36, 0.04, d, x + k, y + 2.1, z + 0.86);
    kit.box(0.85, 0.08, 0.1, d, x + k, y + 1.75, z + 0.88);
  });
  const a = darkArch(x + 1.76, y, z, 0.75, 1.5, '#8a7f6c');
  a.rotation.y = Math.PI / 2;
  addFlag(x, y, z + 0.1, FRENCH_FLAG, 0.95);
  kit.flat(6.4, 4, '#cfc3a6', x, z + 0.2);
  reserveGround(x - 2, x + 2, z - 1.2, z + 1.2);
}

export function riverBoat(x0, x1, y, z, T = 90) {
  const g = addGroup(0, y, z);
  addBox(4.6, 0.34, 0.95, '#f7f5ee', 0, 0.17, 0, { p: g });
  addBox(4.62, 0.08, 0.97, '#2d5fa8', 0, 0.26, 0, { p: g, cast: false });
  [-1, 1].forEach((k) => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.475);
    s.lineTo(0.75, 0);
    s.lineTo(0, 0.475);
    s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: false });
    e.rotateX(-Math.PI / 2);
    const m = addMesh(e, '#f7f5ee', k * 2.3, 0, 0, { p: g });
    if (k < 0) m.rotation.y = Math.PI;
  });
  addBox(3.7, 0.34, 0.78, '#a9d2e6', 0, 0.5, 0, { p: g, cast: false });
  for (let i = 0; i < 9; i++)
    addBox(0.05, 0.36, 0.8, '#f7f5ee', -1.85 + i * 0.4625, 0.51, 0, { p: g, cast: false });
  addBox(3.8, 0.06, 0.86, '#f7f5ee', 0, 0.7, 0, { p: g });
  ['#e5684f', '#f2b134', '#3f7fb0', '#6f9e5a', '#e9a0b0'].forEach((c, i) => {
    addBox(0.14, 0.24, 0.16, c, -1.4 + i * 0.66, 0.85, i % 2 ? 0.16 : -0.1, { p: g, cast: false });
    addBall(0.09, SKIN_COLOUR, -1.4 + i * 0.66, 1.06, i % 2 ? 0.16 : -0.1, { p: g, cast: false });
  });
  chapter.animations.push((t) => {
    g.position.x = lerp(x0, x1, 0.5 - 0.5 * Math.cos((t / T) * TAU));
    g.position.y = y + Math.sin(t * 1.1) * 0.02;
  });
  return g;
}

// a stone bridge seen from the side, n arches
export function stoneBridge(kit, a, b, z, n, top, c = '#d9cdb0', d = 1.4) {
  const s = new THREE.Shape();
  const w = (b - a) / n;
  s.moveTo(a - 0.5, -1.1);
  s.lineTo(b + 0.5, -1.1);
  s.lineTo(b + 0.5, top - 0.15);
  s.quadraticCurveTo((a + b) / 2, top + 0.25, a - 0.5, top - 0.15);
  s.closePath();
  for (let i = 0; i < n; i++)
    s.holes.push(archPath(new THREE.Path(), a + (i + 0.5) * w, w - 0.3, -1.05, top - 0.38));
  addMesh(
    new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 12 }),
    c,
    0,
    0,
    z - d / 2,
  );
  for (let i = 1; i < n; i++) kit.box(0.3, top + 0.5, 0.3, '#c9bb9a', a + i * w, -1, z + d / 2 + 0.05);
  reserveGround(a - 0.5, b + 0.5, z - d / 2, z + d / 2);
}

export function quays(kit, a, b, z0, z1, c = '#cbbd9c', w = '#5f9ac4') {
  const m = addMesh(new THREE.BoxGeometry(b - a, 0.04, z0 - z1), w, (a + b) / 2, -0.96, (z0 + z1) / 2, {
    cast: false,
  });
  m.material = waterMaterial(w);
  [a, b].forEach((q) => kit.box(0.34, 0.28, z0 - z1 - 0.1, c, q, -1, (z0 + z1) / 2));
  reserveGround(a - 0.4, b + 0.4, z1, z0);
}

// ---- props for the built things ----
export function pBoard(x, z, h = 2.3) {
  addCylinder(0.05, 0.05, h, 6, '#7b8794', x, -1 + h / 2, z);
  addPanel(
    x,
    -1 + h + 0.25,
    z + 0.05,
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
}

// parking bays: taken = [bay, colour], open = free bays shown in green, as in the app
export function bays(kit, x, z, n, taken, open = []) {
  const L = n * 1.3;
  kit.flat(L + 2.4, 2.6, '#85838d', x, z + 0.1, -0.986);
  kit.add('win', '#d8cdb9', x, -0.97, z - 1.32, L + 2.4, 0.05, 0.4);
  for (let i = 0; i <= n; i++)
    kit.add('win', '#f6f3ea', x - L / 2 + i * 1.3, -0.972, z - 0.4, 0.05, 0.012, 1.25);
  kit.add('win', '#f6f3ea', x, -0.972, z + 0.26, L, 0.012, 0.05);
  taken.forEach(([i, c]) => kit.car(x - L / 2 + 0.65 + i * 1.3, z - 0.4, c, Math.PI / 2));
  open.forEach((i) => {
    const a = x - L / 2 + 0.65 + i * 1.3;
    kit.add('lit', '#58d68d', a, -0.968, z - 0.4, 0.9, 0.012, 0.9);
    addLabel(a, -0.95, z - 0.4, 0.6, 0.6, 'P', '#58d68d', '#ffffff', {
      wt: 800,
      k: 0.8,
      glow: 1,
    }).rotation.x = -Math.PI / 2;
  });
}

export function parkAd(kit, a, b) {
  kit.box(1.4, 0.3, 0.36, '#3f5a4c', a, -1, b);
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
}

// an abandoned house: boarded windows, half a roof, bare rafters
export function ruin(kit, x, z, w, h, c, k = 0) {
  const y = -1;
  const d = 1.9;
  const zf = z + d / 2;
  const r = '#5a4a44';
  const wd = '#7a6250';
  kit.box(w, h, d, c, x, y, z);
  kit.box(w + 0.06, 0.18, d + 0.06, '#6f6a62', x, y, z);
  const s = k % 2 ? 1 : -1;
  const hw = w * 0.56;
  kit.add('gab', r, x + s * w * 0.22, y + h, z, hw + 0.2, 0.75, d + 0.4);
  kit.box(0.12, 0.42, d, c, x - s * w * 0.47, y + h, z);
  const n = 4;
  for (let i = 0; i < n; i++) {
    const px = x - s * (w * 0.1 + i * w * 0.12);
    [-1, 1].forEach((q) =>
      beam(
        kit,
        [px, y + h, z + q * (d / 2 + 0.1)],
        [px, y + h + 0.74 - (i === 2 && q > 0 ? 0.3 : 0), z + (i === 2 && q > 0 ? 0.4 : 0)],
        0.07,
        wd,
      ),
    );
  }
  beam(kit, [x - s * w * 0.04, y + h + 0.72, z], [x - s * w * 0.46, y + h + 0.72, z], 0.07, wd);
  const m = Math.max(2, Math.round(w / 1.1));
  const fl = Math.max(1, Math.round(h / 1.1));
  for (let j = 0; j < fl; j++)
    for (let i = 0; i < m; i++) {
      const px = x - w / 2 + ((i + 0.5) * w) / m;
      const py = y + ((j + 0.55) * h) / fl;
      if (j === 0 && i === k % m) {
        kit.win(0.46, 0.86, 0.05, '#2a2624', px, y + 0.43, zf + 0.01);
        beam(kit, [px - 0.3, y + 0.2, zf + 0.06], [px + 0.3, y + 0.62, zf + 0.06], 0.08, wd);
        beam(kit, [px - 0.3, y + 0.66, zf + 0.07], [px + 0.3, y + 0.4, zf + 0.07], 0.08, wd);
        continue;
      }
      kit.win(0.42, 0.46, 0.05, '#2a2a2c', px, py, zf + 0.01);
      if ((i + j + k) % 3)
        beam(kit, [px - 0.3, py - 0.12, zf + 0.05], [px + 0.3, py + 0.14, zf + 0.05], 0.09, wd);
      if ((i + j + k) % 2)
        beam(kit, [px - 0.3, py + 0.16, zf + 0.06], [px + 0.3, py + 0.06, zf + 0.06], 0.09, wd);
    }
  for (let i = 0; i < 4; i++)
    kit.add(
      'box',
      ['#7d776d', '#8f8a80'][i % 2],
      x - s * w * 0.3 + (hash(i + k) - 0.5) * 1.1,
      -0.92,
      zf + 0.35 + hash(i * 3 + k) * 0.3,
      0.3,
      0.16,
      0.22,
      i,
    );
}

export function container(kit, x, y, z, c, L = 3.2) {
  kit.box(L, 1.25, 1.3, c, x, y, z);
  for (let i = 0; i < Math.round(L / 0.24); i++)
    kit.win(0.06, 1.1, 0.05, c, x - L / 2 + 0.14 + i * 0.24, y + 0.62, z + 0.67);
  kit.box(L + 0.04, 0.08, 1.36, '#3a3e44', x, y, z);
  kit.box(L + 0.04, 0.08, 1.36, '#3a3e44', x, y + 1.19, z);
  [-0.3, 0.3].forEach((k) => kit.win(0.04, 1.05, 0.05, '#d9dcdf', x + L / 2 + 0.02, y + 0.62, z + k));
}

// fire: flames that breathe, in a drum or on logs
export function fire(x, y, z, s = 1) {
  const F = [
    ['#f2813a', 0.2, 0.62, 0, 0],
    ['#ffb04a', 0.14, 0.46, 0.06, 0.05],
    ['#ffe07a', 0.08, 0.3, -0.04, 0.08],
  ].map(([c, r, h, a, b]) => {
    const g = new THREE.ConeGeometry(r * s, h * s, 6);
    g.translate(0, (h * s) / 2, 0);
    return addMesh(g, c, x + a * s, y, z + b * s, { basic: 1 });
  });
  const ph = random() * 6;
  chapter.animations.push((t) =>
    F.forEach((m, i) => {
      m.scale.y = 1 + 0.22 * Math.sin(t * (8 + i * 2) + ph + i) + 0.1 * Math.sin(t * 13 + i);
      m.rotation.z = Math.sin(t * 5 + i + ph) * 0.12;
    }),
  );
}

export const robot = interactive(
  'robot',
  function (kit, x, z, c, ry = 0) {
    const g = addGroup(x, -1, z);
    g.rotation.y = ry;
    addBox(0.3, 0.36, 0.34, '#eef1f4', 0, 0.5, 0, { p: g });
    addBox(0.32, 0.1, 0.36, c, 0, 0.36, 0, { p: g, cast: false });
    const h = addGroup(0, 0.84, 0, g);
    addBox(0.3, 0.26, 0.34, '#eef1f4', 0, 0, 0, { p: h });
    addBox(0.02, 0.14, 0.26, '#1f2a38', 0.155, 0, 0, { p: h, cast: false });
    [-0.06, 0.06].forEach((k) => addBox(0.02, 0.05, 0.05, '#7fe8ff', 0.168, 0.01, k, { p: h, basic: 1 }));
    addCylinder(0.012, 0.012, 0.16, 4, '#8a919c', 0, 0.2, 0, { p: h });
    addBall(0.04, c, 0, 0.3, 0, { p: h });
    addCylinder(0.13, 0.17, 0.3, 8, '#8a919c', 0, 0.15, 0, { p: g });
    [-0.21, 0.21].forEach((k) => addBox(0.3, 0.07, 0.07, '#cfd4dc', 0.12, 0.52, k, { p: g }));
    const ph = random() * 6;
    chapter.animations.push((t) => {
      h.rotation.y = Math.sin(t * 0.7 + ph) * 0.4;
    });
  },
  undefined,
  onGround,
);

export function turbine(x, z, h, r, sp = 0.9) {
  addCylinder(0.07, 0.15, h, 8, '#f4f5f6', x, -1 + h / 2, z);
  addBox(0.2, 0.22, 0.5, '#e6e9ec', x, -1 + h + 0.05, z);
  const g = addGroup(x, -1 + h + 0.05, z + 0.32);
  addBall(0.12, '#e6e9ec', 0, 0, 0, { p: g });
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Shape();
    s.moveTo(-0.05, 0);
    s.lineTo(0.09, r * 0.2);
    s.lineTo(0.02, r);
    s.lineTo(-0.03, r);
    s.closePath();
    const m = addMesh(
      new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }),
      '#f4f5f6',
      0,
      0,
      0,
      { p: g },
    );
    m.rotation.z = (i * TAU) / 3;
  }
  chapter.animations.push((t) => {
    g.rotation.z = -t * sp;
  });
}

// lights strung between two poles
export function garland(kit, a, b, z, y, n, pole = 1, z2 = z) {
  const P = [...Array(n * 2 + 1)].map((_, k) => {
    const u = k / (n * 2);
    return new THREE.Vector3(lerp(a, b, u), y - Math.sin(u * Math.PI) * 0.35, lerp(z, z2, u));
  });
  chapter.group.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(P),
      new THREE.LineBasicMaterial({ color: '#3a3238' }),
    ),
  );
  P.forEach((p, i) => {
    if (i % 2) kit.bulb(0.07, ['#ffe08a', '#ffd06a'][(i % 4) >> 1], p.x, p.y - 0.08, p.z);
  });
  if (pole)
    [
      [a, z],
      [b, z2],
    ].forEach(([x, q]) => kit.pole(x, -1, q, 0.045, y + 1.06, '#6b4a3a'));
}

// a little drone carrying a parcel along an arc from one pad to another, and back
export function courier(p, q, hgt, T, ph, c) {
  const g = addGroup(0, 0, 0);
  addBox(0.34, 0.1, 0.34, '#2b2f3a', 0, 0, 0, { p: g });
  const R4 = [];
  [
    [-0.26, -0.26],
    [0.26, -0.26],
    [-0.26, 0.26],
    [0.26, 0.26],
  ].forEach(([a, b]) => {
    beamless(g, a, b);
    const r = addCylinder(0.16, 0.16, 0.015, 12, '#dfe4ea', a, 0.1, b, { p: g, cast: false });
    R4.push(r);
  });
  const pk = addBox(0.24, 0.2, 0.24, '#c99a6c', 0, -0.18, 0, { p: g });
  addBox(0.03, 0.03, 0.02, c, 0.1, 0.04, 0.18, { p: g, basic: 1 });
  const pos = (k) => [lerp(p[0], q[0], k), 0, lerp(p[2], q[2], k)];
  chapter.animations.push((t) => {
    const u = ((t + ph) % T) / T;
    const seg =
      u < 0.06 ? 0 : u < 0.46 ? (u - 0.06) / 0.4 : u < 0.56 ? 1 : u < 0.96 ? 1 - (u - 0.56) / 0.4 : 0;
    const k = smoothstep(clamp((seg - 0.14) / 0.72, 0, 1));
    const lift = smoothstep(clamp(seg / 0.2, 0, 1)) * smoothstep(clamp((1 - seg) / 0.2, 0, 1));
    const y0 = lerp(p[1], q[1], k);
    const a = pos(k);
    g.position.set(a[0], y0 + 0.32 + hgt * lift + Math.sin(t * 2 + ph) * 0.03 * lift, a[2]);
    g.rotation.z =
      (u < 0.5 ? -1 : 1) *
      Math.sin(clamp((seg - 0.14) / 0.72, 0, 1) * Math.PI) *
      0.12 *
      Math.sign(q[0] - p[0]);
    pk.scale.setScalar(
      u > 0.06 && u < 0.5 ? 1 : u <= 0.06 ? clamp(u / 0.03, 0.001, 1) : clamp(1 - (u - 0.5) / 0.03, 0.001, 1),
    );
    R4.forEach((r) => (r.rotation.y = t * 20));
  });
}

function beamless(g, a, b) {
  const m = addBox(Math.hypot(a, b), 0.04, 0.05, '#2b2f3a', a / 2, 0.03, b / 2, { p: g, cast: false });
  m.rotation.y = -Math.atan2(b, a);
}

export function dpad(kit, x, y, z) {
  kit.add('cyl', '#e8eaec', x, y + 0.03, z, 0.48, 0.06, 0.48);
  kit.add('cyl', '#e5684f', x, y + 0.04, z, 0.38, 0.06, 0.38);
  kit.add('cyl', '#e8eaec', x, y + 0.05, z, 0.28, 0.06, 0.28);
  kit.win(0.05, 0.07, 0.26, '#e5684f', x - 0.08, y + 0.05, z);
  kit.win(0.05, 0.07, 0.26, '#e5684f', x + 0.08, y + 0.05, z);
  kit.win(0.16, 0.07, 0.05, '#e5684f', x, y + 0.05, z);
}

// ---- light, machines and rocks for the hobbies ----
// a beam of light that fades out instead of ending on a hard disc; its tip is the origin, it points down
export function beamCone(r, h, col, op = 0.3) {
  const g = new THREE.ConeGeometry(r, h, 22, 8, true);
  const p = g.attributes.position;
  const C = [];
  const cc = new THREE.Color(col);
  g.translate(0, -h / 2, 0);
  for (let i = 0; i < p.count; i++) {
    const k = Math.pow(clamp(1 + p.getY(i) / h, 0, 1), 1.5);
    C.push(cc.r * k, cc.g * k, cc.b * k);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: op,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
}

// angular rock: stacked slabs with flat tops, the way sandstone breaks
export function crag(kit, x, y, z, w, h, d, cols = ['#b3a284', '#a39273', '#c0b092'], seed = 0) {
  const n = Math.max(1, Math.round(h / 0.55));
  for (let i = 0; i < n; i++) {
    const k = 1 - (0.16 * i) / n;
    const q = hash(seed + i * 3.1);
    kit.add(
      'cab',
      cols[((i + seed) % cols.length) | 0],
      x + (q - 0.5) * 0.16 * w,
      y + ((i + 0.5) * h) / n,
      z + (hash(seed + i) - 0.5) * 0.1,
      w * k,
      h / n + 0.02,
      d * k,
      (q - 0.5) * 0.22,
    );
  }
}

// a path laid over shaped ground
export function trail(P, w, H, c, lift = 0.05) {
  const cv = new THREE.CatmullRomCurve3(
    P.map((p) => new THREE.Vector3(p[0], 0, p[1])),
    false,
    'centripetal',
  );
  cv.arcLengthDivisions = 600;
  const n = Math.round(cv.getLength() / 0.22);
  const pos = [];
  const idx = [];
  for (let i = 0; i <= n; i++) {
    const p = cv.getPointAt(i / n);
    const t = cv.getTangentAt(i / n);
    const y = H(p.x, p.z) + lift;
    [-1, 1].forEach((k) => {
      const x = p.x - ((t.z * w) / 2) * k;
      const z = p.z + ((t.x * w) / 2) * k;
      pos.push(x, Math.max(y, H(x, z) + lift), z);
    });
    if (i < n) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  addMesh(g, c, 0, 0, 0, {
    cast: false,
    m: new THREE.MeshStandardMaterial({ color: c, roughness: 1, side: THREE.DoubleSide }),
  });
  return cv;
}

// a hiker who goes to the end of the path, turns round, and comes back
export function hiker(cv, H, col, T, ph, s = 0.62) {
  const p = person(0, 0, 0, col, s);
  addBox(0.18, 0.3, 0.26, '#8a4a3a', -0.16, 0.66, 0, { p: p.g });
  const st = addBox(0.03, 0.62, 0.03, '#6b4a3a', 0.2, 0.32, 0.2, { p: p.g });
  st.rotation.z = -0.2;
  let yw = 0;
  chapter.animations.push((t, dt) => {
    const k = ((t + ph) % T) / T;
    const f = k < 0.5;
    const u = smoothstep(clamp(f ? k / 0.47 : (k - 0.5) / 0.47, 0, 1));
    const v = f ? u : 1 - u;
    const a = cv.getPointAt(v);
    const q = cv.getTangentAt(v);
    const m = f ? 1 : -1;
    const mv = u > 0.002 && u < 0.998 ? 1 : 0;
    p.g.position.set(a.x, H(a.x, a.z) + 0.04, a.z);
    const ty = Math.atan2(-q.z * m, q.x * m);
    let d = ty - yw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    yw += d * (1 - Math.exp(-(dt || 0.016) * 5));
    p.g.rotation.y = yw;
    p.legs[0].rotation.z = mv * Math.sin(t * 5 + ph) * 0.45;
    p.legs[1].rotation.z = -mv * Math.sin(t * 5 + ph) * 0.45;
  });
  return p;
}

export function tent(kit, x, z, c, c2, s = 1) {
  kit.add('gab', c, x, -1, z, 1.5 * s, 1.05 * s, 1.7 * s, Math.PI / 2);
  kit.tri(0.66 * s, 0.8 * s, 0.04, c2, x, -1, z + 0.76 * s);
  [-1, 1].forEach((k) =>
    beam(kit, [x + k * 0.85 * s, -1, z + 0.8 * s], [x, -1 + 1.05 * s, z + 0.74 * s], 0.025, '#e9e2d0'),
  );
  reserveGround(x - 1, x + 1, z - 1, z + 1.1);
}

export function kiosk(kit, x, z, c, name, bg) {
  kit.box(2.9, 1.35, 1.15, c, x, -0.74, z);
  kit.box(3, 0.1, 1.25, '#f6f1e6', x, 0.6, z);
  kit.box(2.9, 0.12, 1.17, '#f6f1e6', x, -0.62, z);
  kit.lit(1.6, 0.56, 0.05, '#ffe2a0', x - 0.3, 0.1, z + 0.58);
  kit.box(1.8, 0.06, 0.3, '#c99a6c', x - 0.3, -0.24, z + 0.7);
  kit.awning(x - 0.3, 0.5, z + 0.58, 1.8, bg);
  kit.man(x - 0.5, -0.72, z + 0.3, '#f4f1ea', 0.7, -Math.PI / 2, { fw: 1 });
  addLabel(x + 0.98, 0.12, z + 0.6, 0.72, 0.5, name, bg, '#ffffff', { k: 0.8 });
  [-1, 0.9].forEach((a) =>
    [-0.5, 0.5].forEach((b) => kit.add('disc', '#24242a', x + a, -0.8, z + b, 0.2, 0.2, 0.12)),
  );
  kit.add('tube', '#8a919c', x - 1.7, -0.72, z, 0.6, 0.04, 0.04);
  reserveGround(x - 2, x + 1.7, z - 0.8, z + 1.1);
}

// a fire-lit dark tower with neon
export function neonTower(kit, x, z, w, h, c, n, o = {}) {
  const d = o.d || 2;
  const zf = z + d / 2;
  kit.box(w, h, d, c, x, -1, z);
  kit.box(w + 0.1, 0.14, d + 0.1, '#3a3560', x, -1 + h, z);
  const fl = Math.round((h - 1.2) / 0.5);
  const m = Math.max(3, Math.round(w / 0.4));
  kit.wins(x, 0.1, z, w - 0.2, h - 1.3, d, { fl, n: m, lit: 0.55, gl: '#2e2c52', ww: 0.2, hh: 0.22 });
  kit.lit(w - 0.3, 0.5, 0.05, o.sh || '#ffb8e8', x, -0.6, zf + 0.02);
  kit.lit(w + 0.04, 0.06, 0.08, n, x, -0.22, zf + 0.03);
  kit.lit(0.06, h - 1.2, 0.06, n, x - w / 2, -1 + h / 2 + 0.5, zf + 0.02);
  kit.lit(w + 0.04, 0.06, 0.06, n, x, -1 + h - 0.05, zf + 0.04);
  if (o.mast) {
    kit.pole(x, -1 + h, z, 0.04, 1.1, '#6a6690');
    kit.bulb(0.08, '#ff5a6a', x, h + 0.2, z);
  }
  reserveGround(x - w / 2 - 0.2, x + w / 2 + 0.2, z - d / 2 - 0.2, zf + 0.2);
}
