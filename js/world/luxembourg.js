import { clamp, hash, lerp, smoothstep } from '../core/util.js';
import { waterMaterial } from './materials.js';
import { addBox, addMesh, reserveGround } from './parts.js';
import { vertexPaperMaterial } from './terrain.js';
import { tram } from './props.js';
import { addPaperLand } from './street.js';
import { beam } from './landmarks.js';

// sandstone rock below, rampart wall above: one faceted surface that curves back at both ends. line(x) = how far the front bulges
export function rampart(x0, x1, y0, y1, z, D, o = {}) {
  const R0 = o.r || 1.8;
  const line = o.line || (() => 0);
  const P = [
    [x0, z - D],
    [x0, z - R0 - 0.6],
  ];
  const n = Math.ceil((x1 - x0 - R0 * 2) / 0.62);
  for (let i = 0; i <= 4; i++) {
    const a = ((i / 4) * Math.PI) / 2;
    P.push([x0 + R0 - R0 * Math.cos(a), z - R0 + R0 * Math.sin(a) + (line(x0 + R0) * i) / 4]);
  }
  for (let i = 1; i < n; i++) {
    const x = lerp(x0 + R0, x1 - R0, i / n);
    P.push([x, z + line(x)]);
  }
  for (let i = 4; i >= 0; i--) {
    const a = ((i / 4) * Math.PI) / 2;
    P.push([x1 - R0 + R0 * Math.cos(a), z - R0 + R0 * Math.sin(a) + (line(x1 - R0) * i) / 4]);
  }
  P.push([x1, z - R0 - 0.6], [x1, z - D]);
  const T = [0, 0.1, 0.2, 0.29, 0.38, 0.46, 0.54, 0.66, 0.78, 0.88, 0.89, 0.93, 0.94, 1];
  const h = (i, j) => hash(i * 13 + j * 31 + (o.s || 0));
  const pos = [];
  const col = [];
  const uv = [];
  const cc = new THREE.Color();
  const N = P.map((p, i) => {
    const a = P[Math.max(0, i - 1)];
    const b = P[Math.min(P.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const l = Math.hypot(dx, dz) || 1;
    return [-dz / l, dx / l];
  });
  const split = (i) => (o.split ?? 0.42) + 0.17 * Math.sin(i * 0.55 + (o.s || 0)) + 0.07 * Math.sin(i * 1.7);
  const V = (i, j) => {
    const t = T[j];
    const rk = t < split(i);
    const q = rk
      ? 0.28 + 0.55 * (1 - t) + (h(i, j) - 0.5) * 0.5
      : (1 - t) * 0.3 + (j === 10 || j === 11 ? 0.11 : 0);
    return [
      P[i][0] + N[i][0] * q,
      y0 + (y1 - y0) * t + (rk && j ? (h(j, i) - 0.5) * 0.14 : 0),
      P[i][1] + N[i][1] * q,
    ];
  };
  const RC = ['#cdb88e', '#bda579', '#c7ad7f', '#ad9770'];
  const WC = o.wall || ['#bfb196', '#b4a68b', '#c8bb9f'];
  const tri = (a, b, c, k, j) => {
    cc.set(k).offsetHSL(0, 0, j);
    [a, b, c].forEach((v) => {
      pos.push(...v);
      uv.push(v[0] + v[2], v[1]);
      col.push(cc.r, cc.g, cc.b);
    });
  };
  for (let i = 0; i < P.length - 1; i++)
    for (let j = 0; j < T.length - 1; j++) {
      const a = V(i, j);
      const b = V(i + 1, j);
      const c = V(i + 1, j + 1);
      const d = V(i, j + 1);
      const rk = T[j] < split(i);
      const k = rk ? RC[(j + ((h(i, j + 3) * 2) | 0)) % 4] : j === 10 ? '#d9cfb6' : WC[(h(i, j) * 3) | 0];
      const e = (h(i + 5, j) - 0.5) * 0.05;
      tri(a, b, c, k, e);
      tri(a, c, d, k, rk ? e - 0.02 : e);
    }
  for (let i = 1; i < P.length - 2; i++) {
    const a = [P[i][0], y1, P[i][1]];
    const b = [P[i + 1][0], y1, P[i + 1][1]];
    const c = [b[0], y1, z - D];
    const d = [a[0], y1, z - D];
    tri(a, b, c, o.top || '#b9b59c', 0);
    tri(a, c, d, o.top || '#b9b59c', 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return addMesh(g, '#fff', 0, 0, 0, { m: vertexPaperMaterial() });
}

// an opening with a round top, as a hole or as a dark panel
export function archPath(P, x, w, y0, y1) {
  const r = w / 2;
  P.moveTo(x - r, y0);
  P.lineTo(x + r, y0);
  P.lineTo(x + r, y1 - r);
  P.absarc(x, y1 - r, r, 0, Math.PI, false);
  P.lineTo(x - r, y0);
  return P;
}

export function darkArch(x, y, z, w, h, c = '#4a3f36') {
  const m = addMesh(new THREE.ShapeGeometry(archPath(new THREE.Shape(), 0, w, 0, h), 8), c, x, y, z, {
    cast: false,
  });
  return m;
}

// Pont Adolphe: one great stone arch, tall side arches and openings above the haunches
export function pontAdolphe(x0, x1, top, z) {
  const cx = (x0 + x1) / 2;
  const c = '#e0d3b4';
  const a = 3.75;
  const b = 3.35;
  const yc = 0.25;
  const s = new THREE.Shape();
  s.moveTo(x0, -1.7);
  s.lineTo(x1, -1.7);
  s.lineTo(x1, top);
  s.lineTo(x0, top);
  s.closePath();
  const m = new THREE.Path();
  m.moveTo(cx - a, -1.5);
  m.lineTo(cx + a, -1.5);
  m.lineTo(cx + a, yc);
  m.absellipse(cx, yc, a, b, 0, Math.PI, false);
  m.lineTo(cx - a, -1.5);
  s.holes.push(m);
  [-1, 1].forEach((k) => {
    [
      [3.45, 0.42],
      [2.85, 0.42],
      [2.25, 0.42],
    ].forEach(([dx, w]) => {
      const e = yc + (b + 0.42) * Math.sqrt(Math.max(0, 1 - ((dx - w / 2) / (a + 0.42)) ** 2));
      if (top - 0.55 - e > 0.3) s.holes.push(archPath(new THREE.Path(), cx + k * dx, w, e, top - 0.5));
    });
    for (let dx = a + 0.85; dx + 0.5 < (x1 - x0) / 2; dx += 1.15)
      s.holes.push(archPath(new THREE.Path(), cx + k * dx, 0.8, -1.5, top - 0.5));
  });
  addMesh(
    new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false, curveSegments: 22 }),
    c,
    0,
    0,
    z - 0.75,
  );
  const r = new THREE.Shape();
  r.absellipse(cx, yc, a + 0.3, b + 0.3, 0, Math.PI, false);
  r.lineTo(cx - a + 0.03, yc);
  r.absellipse(cx, yc, a - 0.03, b - 0.03, Math.PI, 0, true);
  addMesh(
    new THREE.ExtrudeGeometry(r, { depth: 1.66, bevelEnabled: false, curveSegments: 22 }),
    '#cdbd98',
    0,
    0,
    z - 0.83,
  );
  addBox(x1 - x0 + 0.4, 0.16, 1.8, '#cdbd98', cx, top - 0.16, z);
  [-1, 1].forEach((k) => addBox(x1 - x0 + 0.4, 0.2, 0.08, '#ece2c8', cx, top + 0.14, z + k * 0.82));
}

// the castle bridge to the Bock: two storeys of red sandstone arches
export function castleBridge(x0, x1, top, z, n) {
  const s = new THREE.Shape();
  const w = (x1 - x0) / n;
  s.moveTo(x0, -1.7);
  s.lineTo(x1, -1.7);
  s.lineTo(x1, top);
  s.lineTo(x0, top);
  s.closePath();
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * w;
    s.holes.push(archPath(new THREE.Path(), x, w * 0.62, -1.5, top - 2));
    s.holes.push(archPath(new THREE.Path(), x, w * 0.55, top - 1.6, top - 0.45));
  }
  addMesh(
    new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: false, curveSegments: 14 }),
    '#c68f6d',
    0,
    0,
    z - 0.65,
  );
  addBox(x1 - x0 + 0.3, 0.14, 1.5, '#dcae8c', (x0 + x1) / 2, top - 1.8, z);
  addBox(x1 - x0 + 0.3, 0.16, 1.5, '#dcae8c', (x0 + x1) / 2, top - 0.1, z);
  [-1, 1].forEach((k) => addBox(x1 - x0 + 0.3, 0.22, 0.1, '#c68f6d', (x0 + x1) / 2, top + 0.1, z + k * 0.66));
}

// water between stone quays, following a list of [x,front z,back z]
export function riverBed(P, y) {
  const sh = new THREE.Shape();
  P.forEach(([x, a], i) => (i ? sh.lineTo(x, -a) : sh.moveTo(x, -a)));
  [...P].reverse().forEach(([x, , b]) => sh.lineTo(x, -b));
  const g = new THREE.ShapeGeometry(sh);
  g.rotateX(-Math.PI / 2);
  const m = addMesh(g, '#5f9ac4', 0, y, 0, { m: waterMaterial('#5f9ac4'), cast: false });
  for (let i = 1; i < P.length; i++)
    [1, 2].forEach((k) => {
      const a = P[i - 1];
      const b = P[i];
      const dx = b[0] - a[0];
      const dz = b[k] - a[k];
      const w = addBox(
        Math.hypot(dx, dz) + 0.12,
        y + 1.1,
        0.18,
        '#cbbd9c',
        (a[0] + b[0]) / 2,
        (y - 1) / 2 + 0.05,
        (a[k] + b[k]) / 2,
        { cast: false },
      );
      w.rotation.y = Math.atan2(-dz, dx);
    });
  return m;
}

// a wooded height with steep rocky sides: [x0,x1] wide, its flat top at y
export function plateau(kit, x0, x1, z0, z1, y, sl, sr, cols, seedv, clear) {
  const ph = seedv * 1.7;
  const H = (x, z) => {
    const j = 0.35 * Math.sin(z * 1.9 + ph);
    const e = smoothstep(clamp((x - x0 + j) / sl, 0, 1)) * smoothstep(clamp((x1 - x + j) / sr, 0, 1));
    const k = smoothstep(clamp((z0 - z + 0.4 * Math.sin(x * 1.3 + ph)) / 1.7, 0, 1));
    const m = e * k;
    return -1.05 + (y + 1.05) * m + m * (1 - m) * 0.9 * Math.sin(x * 2.3 + z * 1.7 + ph);
  };
  addPaperLand(
    x0,
    x1,
    z0,
    z1,
    H,
    (h, s) => (s > 0.66 ? (h > y * 0.55 ? '#c9b48d' : '#b9a57f') : s > 0.4 ? '#86ab66' : '#97c07c'),
    0.62,
  );
  let sd = seedv * 9973;
  const rn = () => (sd = (sd * 16807 + 11) % 2147483647) / 2147483647;
  const T = [];
  for (let i = 0; i < 900 && T.length < 46; i++) {
    const x = lerp(x0 + 0.3, x1 - 0.3, rn());
    const z = lerp(z0 - 0.2, z1 + 0.5, rn());
    const h = H(x, z);
    if (clear(x, z, h) || T.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.62)) continue;
    const k = 0.5 + rn() * 0.38;
    T.push([x, z]);
    kit.tree(x, h - 0.12, z, k, cols[(rn() * cols.length) | 0]);
  }
  return H;
}

// the Grand Duchess Charlotte Bridge: one red steel box girder on two slanted legs, the tram on top
export function charlotte(kit, x0, x1, y, z) {
  const L = x1 - x0;
  const cx = (x0 + x1) / 2;
  const red = '#d8392b';
  const dk = '#a92a20';
  const lt = '#ea5746';
  const D = 1.5;
  const gw = 0.78;
  const u = (k) => x0 + L * k;
  const T = [0.315, 0.685];
  const F = [0.2, 0.8];
  const dep = (k) =>
    0.27 + 0.42 * Math.exp(-(((k - T[0]) / 0.085) ** 2)) + 0.42 * Math.exp(-(((k - T[1]) / 0.085) ** 2));
  const s = new THREE.Shape();
  const n = 56;
  s.moveTo(x0, 0);
  s.lineTo(x1, 0);
  for (let i = n; i >= 0; i--) s.lineTo(u(i / n), -dep(i / n));
  s.closePath();
  addMesh(new THREE.ExtrudeGeometry(s, { depth: gw, bevelEnabled: false }), red, 0, y, z - gw / 2);

  T.forEach((t, j) => {
    const k = j ? -1 : 1;
    const a = u(F[j]);
    const b = u(t);
    const yt = y - dep(t) + 0.04;
    const g = new THREE.Shape();
    g.moveTo(a - 0.15, -0.55);
    g.lineTo(a + 0.15, -0.55);
    g.lineTo(b + (k > 0 ? 0.5 : 0.36), yt);
    g.lineTo(b - (k > 0 ? 0.36 : 0.5), yt);
    g.closePath();
    addMesh(new THREE.ExtrudeGeometry(g, { depth: 0.6, bevelEnabled: false }), red, 0, 0, z - 0.3);
    beam(kit, [a, -0.5, z + 0.31], [b + k * 0.07, yt, z + 0.31], 0.05, lt);
    kit.box(1, 0.75, 1.15, '#cbc3b2', a, -1, z);
    kit.box(0.7, 0.2, 0.9, '#ddd6c6', a, -0.25, z);
  });

  const m = Math.round(L / 0.36);
  for (let i = 1; i < m; i++) {
    const k = i / m;
    const d = dep(k);
    kit.win(0.035, d - 0.03, 0.03, dk, u(k), y - d / 2, z + gw / 2 + 0.01);
    kit.add('win', dk, u(k), y - 0.07, z + gw / 2 + 0.16, 0.05, 0.1, 0.34);
  }
  kit.box(L, 0.1, D, red, cx, y, z);
  kit.win(L, 0.04, 0.03, lt, cx, y + 0.06, z + D / 2 + 0.01);
  kit.win(L, 0.03, D - 0.14, '#6e727b', cx, y + 0.115, z);
  kit.win(L, 0.02, 0.5, '#8f939b', cx, y + 0.135, z - 0.12);
  [-0.28, 0.04].forEach((k) => kit.win(L, 0.02, 0.04, '#d5d8dc', cx, y + 0.15, z + k));
  const p = Math.round(L / 0.42);
  [-1, 1].forEach((q) => {
    for (let i = 0; i <= p; i++)
      kit.win(0.03, 0.34, 0.03, '#f3f1ea', u(i / p), y + 0.27, z + q * (D / 2 - 0.05));
    kit.win(L, 0.035, 0.04, '#f3f1ea', cx, y + 0.44, z + q * (D / 2 - 0.05));
    kit.win(L, 0.02, 0.02, '#f3f1ea', cx, y + 0.28, z + q * (D / 2 - 0.05));
  });
  for (let i = 0; i < 7; i++) {
    const x = u((i + 0.5) / 7);
    kit.add('pole', '#565c66', x, y + 0.62, z - D / 2 + 0.14, 0.022, 1.04, 0.022);
    kit.win(0.03, 0.03, 0.5, '#565c66', x, y + 1.14, z - D / 2 + 0.36);
    kit.add('bulb', '#ffedb8', x, y + 1.11, z - D / 2 + 0.56, 0.06, 0.06, 0.06);
  }
  tram(x0 - 1.6, x1 + 1.6, y + 0.14, z - 0.1, 24, 9);
}

// a red suspension footbridge over the Saône
export function passerelle(kit, a, b, z) {
  const r = '#cf3a2c';
  const dk = '#a62c21';
  const q0 = a - 0.35;
  const q1 = b + 0.35;
  const L = q1 - q0;
  const N = 20;
  const w = 0.46;
  const Y = (k) => -0.24 + 0.34 * Math.sin(k * Math.PI);
  const X = (k) => q0 + L * k;
  const pa = 0.155;
  const pb = 0.845;
  const yp = 2.02;
  const ym = 0.5;
  [
    [q0, -1],
    [q1, 1],
  ].forEach(([x, k]) => {
    kit.box(1, 0.78, 1.32, '#d3c5a4', x + k * 0.3, -1, z);
    kit.box(1.06, 0.08, 1.4, '#e6dabd', x + k * 0.3, -0.26, z);
    for (let i = 0; i < 4; i++)
      kit.box(0.26, 0.62 - i * 0.155, 1.1, '#dccfb0', x + k * (0.93 + i * 0.26), -1, z);
    [-1, 1].forEach((s) => {
      kit.box(0.2, 0.62, 0.2, '#e6dabd', x + k * 0.7, -0.2, z + s * 0.56);
      kit.add('ball', '#f0e6cc', x + k * 0.7, 0.5, z + s * 0.56, 0.13, 0.13, 0.13);
    });
  });
  for (let i = 0; i < N; i++) {
    const u = i / N;
    const v = (i + 1) / N;
    const x = (X(u) + X(v)) / 2;
    const y = (Y(u) + Y(v)) / 2;
    const t = Math.atan2(Y(v) - Y(u), L / N);
    kit.add('box', i % 2 ? '#c99f72' : '#d4ad82', x, y + 0.07, z, (L / N) * 1.02, 0.05, w * 2, 0, 0, t);
    [-1, 1].forEach((s) => {
      const zz = z + s * w;
      beam(kit, [X(u), Y(u), zz], [X(v), Y(v), zz], 0.13, r);
      beam(kit, [X(u), Y(u) + 0.42, zz], [X(v), Y(v) + 0.42, zz], 0.045, r);
      beam(kit, [X(u), Y(u) + 0.08, zz], [X(v), Y(v) + 0.42, zz], 0.022, dk);
      beam(kit, [X(u), Y(u) + 0.42, zz], [X(v), Y(v) + 0.08, zz], 0.022, dk);
      kit.box(0.035, 0.4, 0.035, r, X(u), Y(u) + 0.04, zz);
    });
  }

  [pa, pb].forEach((k) => {
    const x = X(k);
    kit.box(0.66, 0.5, 1.5, '#cbbd9c', x, -1.1, z);
    kit.box(0.76, 0.09, 1.6, '#e0d4b6', x, -0.62, z);
    [-1, 1].forEach((s) => {
      const zz = z + s * 0.6;
      kit.box(0.17, yp + 0.56, 0.15, r, x, -0.55, zz);
      kit.box(0.25, 0.09, 0.23, dk, x, yp, zz);
      kit.add('ball', r, x, yp + 0.16, zz, 0.09, 0.1, 0.09);
    });
    [1.05, 1.72].forEach((h) => kit.box(0.12, 0.1, 1.2, r, x, h, z));
    [-1, 1].forEach((s) => beam(kit, [x, 1.15, z - s * 0.55], [x, 1.72, z + s * 0.55], 0.05, dk));
    if (kit.bulb) kit.bulb(0.08, '#ffe9b0', x, 0.98, z);
  });
  const cab = (k) => {
    const c = (k - 0.5) / (pb - 0.5);
    return ym + (yp - ym) * c * c;
  };
  [-1, 1].forEach((s) => {
    const zz = z + s * 0.54;
    const M = 18;
    for (let i = 0; i < M; i++) {
      const u = lerp(pa, pb, i / M);
      const v = lerp(pa, pb, (i + 1) / M);
      beam(kit, [X(u), cab(u), zz], [X(v), cab(v), zz], 0.055, dk);
      if (i)
        kit.add(
          'pole',
          dk,
          X(u),
          (cab(u) + Y(u) + 0.1) / 2,
          zz - s * 0.04,
          0.014,
          Math.max(0.05, cab(u) - Y(u) - 0.1),
          0.014,
        );
    }
    beam(kit, [X(pa), yp, zz], [q0 - 0.5, -0.2, zz], 0.055, dk);
    beam(kit, [X(pb), yp, zz], [q1 + 0.5, -0.2, zz], 0.055, dk);
  });
  kit.man(X(0.6), Y(0.6) + 0.1, z + 0.05, '#f2b134', 0.6, 0);
  kit.man(X(0.36), Y(0.36) + 0.1, z - 0.05, '#3f7fb0', 0.6, Math.PI);
  reserveGround(q0 - 2, q1 + 2, z - 0.8, z + 0.8);
}
