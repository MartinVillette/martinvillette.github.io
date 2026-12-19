import { CHAPTER_WIDTH, TAU } from '../core/config.js';
import { clamp, hash, lerp, smoothstep, wave } from '../core/util.js';
import { chapterCount, chapters, voidStart } from '../core/flights.js';
import { scene } from './stage.js';
import { chapter } from './chapter.js';
import { addBox, addCylinder, addGroup, addMesh, chapterGroups } from './parts.js';
import { interactive } from './things.js';

let backdropPaper = null;
let backdropGlow = null;

export const backdropMaterial = () =>
  backdropPaper ||
  (backdropPaper = new THREE.MeshStandardMaterial({
    color: '#fff',
    vertexColors: true,
    roughness: 1,
    metalness: 0,
    flatShading: true,
    side: THREE.DoubleSide,
  }));

export const backdropGlowMaterial = () =>
  backdropGlow ||
  (backdropGlow = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));

const icosahedronPoints = (() => {
  const p = new THREE.IcosahedronGeometry(1, 0).attributes.position;
  const a = [];
  for (let i = 0; i < p.count; i++) a.push([p.getX(i), p.getY(i), p.getZ(i)]);
  return a;
})();

function createFarKit() {
  const P = [];
  const C = [];
  const LP = [];
  const LC = [];
  const t = (a, b, c, q, l) => {
    (l ? LP : P).push(...a, ...b, ...c);
    const k = l ? LC : C;
    for (let i = 0; i < 3; i++) k.push(q.r, q.g, q.b);
  };
  const K = {
    tri: t,
    quad: (a, b, c, d, q, l) => {
      t(a, b, c, q, l);
      t(a, c, d, q, l);
    },
    cone(x, y, z, r, h, n, q, ph = 0) {
      for (let i = 0; i < n; i++) {
        const a = ph + (i / n) * TAU;
        const b = ph + ((i + 1) / n) * TAU;
        t(
          [x + Math.cos(a) * r, y, z + Math.sin(a) * r],
          [x + Math.cos(b) * r, y, z + Math.sin(b) * r],
          [x, y + h, z],
          q,
        );
      }
    },
    blob(x, y, z, rx, ry, q, ph = 0) {
      const c = Math.cos(ph);
      const s = Math.sin(ph);
      for (let i = 0; i < icosahedronPoints.length; i += 3)
        t(
          ...[0, 1, 2].map((j) => {
            const v = icosahedronPoints[i + j];
            return [x + (v[0] * c - v[2] * s) * rx, y + v[1] * ry, z + (v[0] * s + v[2] * c) * rx];
          }),
          q,
        );
    },
    box(x, y, z, w, h, d, q, l) {
      const a = x - w / 2;
      const b = x + w / 2;
      const f = z + d / 2;
      const k = z - d / 2;
      const e = y + h;
      K.quad([a, y, f], [b, y, f], [b, e, f], [a, e, f], q, l);
      K.quad([b, y, f], [b, y, k], [b, e, k], [b, e, f], q, l);
      K.quad([a, y, f], [a, y, k], [a, e, k], [a, e, f], q, l);
      K.quad([a, e, f], [b, e, f], [b, e, k], [a, e, k], q, l);
    },
    gable(x, y, z, w, h, d, q) {
      const a = x - w / 2;
      const b = x + w / 2;
      const f = z + d / 2;
      const k = z - d / 2;
      const e = y + h;
      K.quad([a, y, f], [b, y, f], [b, e, z], [a, e, z], q);
      K.quad([a, y, k], [b, y, k], [b, e, z], [a, e, z], q);
      t([b, y, f], [b, y, k], [b, e, z], q);
      t([a, y, f], [a, y, k], [a, e, z], q);
    },
    done() {
      const mk = (p, c, m) => {
        if (!p.length) return;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
        g.computeVertexNormals();
        const o = new THREE.Mesh(g, m);
        o.frustumCulled = false;
        chapter.group.add(o);
      };
      mk(P, C, backdropMaterial());
      mk(LP, LC, backdropGlowMaterial());
    },
  };
  return K;
}

// what grows and stands on the hills of each world. rg: the mountains behind (height, jaggedness, snow line, colour)
const PYRENEES = { a: 17, j: 1, s: 0.56, c: '#8ea4c2' };
const ALPS = { a: 19, j: 1, s: 0.46, c: '#8fa3c4' };
const TOULOUSE_HOUSES = { w: ['#f1dcc0', '#e8b79c', '#f4e4cc'], r: ['#e0633f', '#cf5a3a'] };
const SLATE_HOUSES = { w: ['#f3e6c8', '#efd9ab', '#f6f0e1'], r: ['#57606e', '#4c5563'] };
const JAPANESE_HOUSES = { w: ['#efe4d0', '#e2d3ba'], r: ['#4a4656', '#5a5668'] };

export const backdropSettings = {
  tournefeuille: {
    tr: ['bush', 'bush', 'pop'],
    g: ['#5f9e5a', '#6fae62', '#4f8f52'],
    hs: TOULOUSE_HOUSES,
    ham: 4,
    fld: ['#e6c95a', '#a9c46a', '#d8d27a'],
    cow: 1,
    bal: ['#e5482f', '#fff3d6', 0.62],
    rg: PYRENEES,
  },
  lockdown: {
    tr: ['bush', 'pop'],
    g: ['#5f9e5a', '#6fae62', '#4f8f52'],
    hs: TOULOUSE_HOUSES,
    ham: 3,
    fld: ['#d8d27a', '#a9c46a', '#e6c95a'],
    cow: 1,
    rg: PYRENEES,
  },
  bellevue: {
    tr: ['bush', 'pop'],
    g: ['#2f5a48', '#37664f'],
    hs: TOULOUSE_HOUSES,
    ham: 5,
    nt: 1,
    city: [0.08, 0.6, 1.3, 0],
    rg: { ...PYRENEES, a: 14, c: '#565a92' },
  },
  centrale: {
    tr: ['bush', 'pine'],
    g: ['#4f8f52', '#5f9e5a', '#3f7d4a'],
    hs: TOULOUSE_HOUSES,
    ham: 4,
    fld: ['#c9d27a', '#9cc46a', '#e0cf7a'],
    cow: 1,
    rg: ALPS,
  },
  japan: {
    tr: ['pine', 'pine', 'sakura', 'bush'],
    g: ['#5f8a5a', '#6f9a5f', '#4f7a55'],
    hs: JAPANESE_HOUSES,
    ham: 3,
    cone: [0.55, 25, 3.1],
    rg: { a: 12, j: 0.45, s: 9, c: '#9a88bb' },
  },
  luxembourg: {
    tr: ['bush', 'pine'],
    g: ['#5f9e5a', '#4f8f52', '#6fae62'],
    hs: SLATE_HOUSES,
    ham: 3,
    fld: ['#cdd27e', '#a9c86e'],
    rg: { a: 11, j: 0.15, s: 9, c: '#8fb3ab' },
  },
  lyon: {
    tr: ['bush', 'cyp'],
    g: ['#6f944f', '#7f9f52', '#5f8a48'],
    hs: TOULOUSE_HOUSES,
    ham: 4,
    fld: ['#d3c46a', '#a8ba62'],
    rg: ALPS,
  },
  sfaat: {
    tr: ['bush', 'pop'],
    g: ['#5f8a45', '#6f9a4f', '#7fae5a'],
    hs: TOULOUSE_HOUSES,
    ham: 3,
    fld: ['#ecc94f', '#b7c766', '#e0b94a'],
    cow: 1,
    rg: PYRENEES,
  },
  paris: {
    tr: ['bush'],
    g: ['#7a9a5a', '#6f9050', '#8fae6a'],
    hs: SLATE_HOUSES,
    ham: 3,
    city: [0.12, 0.95, 3.4, 1],
    rg: { a: 10, j: 0.1, s: 9, c: '#a9a6c4' },
  },
  games: {
    tr: ['pine'],
    g: ['#3f6a4a', '#365c42', '#4a7850'],
    hs: JAPANESE_HOUSES,
    ham: 2,
    pyl: 1,
    dense: 1.5,
    rg: { a: 17, j: 1, s: 0.75, c: '#707a9a' },
  },
  apps: {
    tr: ['bush', 'pop'],
    g: ['#5f9e5a', '#7bb66a', '#4f8f52'],
    hs: TOULOUSE_HOUSES,
    ham: 4,
    fld: ['#e6c95a', '#a9d07a', '#f0b8c4'],
    cow: 1,
    bal: ['#5b6fd6', '#fff3d6', 0.3],
    rg: { a: 16, j: 0.9, s: 0.55, c: '#93a9cc' },
  },
  home: {
    tr: ['pine', 'bush'],
    g: ['#4f7a3f', '#5f8a4f', '#6f9a52'],
    hs: SLATE_HOUSES,
    ham: 3,
    fld: ['#d0bf6a', '#a3b860'],
    cow: 1,
    bal: ['#f2b134', '#e5684f', 0.55],
    rg: { a: 16, j: 0.9, s: 0.6, c: '#a093c0' },
  },
  sim: {
    tr: ['pine', 'bush'],
    g: ['#5f7f45', '#6f8a4a', '#4f7040'],
    hs: SLATE_HOUSES,
    ham: 2,
    fld: ['#c9b85a', '#a8ad58'],
    pyl: 1,
    rg: { a: 15, j: 0.8, s: 0.7, c: '#9a94bd' },
  },
  data: {
    tr: ['cyp', 'bush'],
    g: ['#6b8a45', '#7a9a4a', '#5a7a3c'],
    hs: { w: ['#efe3c8', '#f1dcc0'], r: ['#c8643c', '#b9583a'] },
    ham: 4,
    fld: ['#a8b04e', '#c4a952', '#8fa046'],
    rg: { a: 13, j: 0.6, s: 9, c: '#a495bf' },
  },
  arena: {
    tr: ['bush', 'pine'],
    g: ['#5aa35e', '#6fb36a', '#4f8f52'],
    hs: SLATE_HOUSES,
    ham: 3,
    fld: ['#d8d27a', '#9ccb6a'],
    cow: 1,
    rg: { a: 17, j: 1, s: 0.5, c: '#93aacb' },
  },
  music: {
    tr: ['bush', 'pine'],
    g: ['#3f6a42', '#4f7a45', '#456f4a'],
    hs: SLATE_HOUSES,
    ham: 3,
    nt: 1,
    city: [0.35, 0.95, 2.8, 0],
    rg: { a: 13, j: 0.6, s: 9, c: '#7a639a' },
  },
  woods: {
    tr: ['pine'],
    g: ['#3f7d4a', '#37734a', '#4f8f52', '#2f6a3e'],
    dense: 2.2,
    ham: 1,
    hs: SLATE_HOUSES,
    rg: { a: 15, j: 0.8, s: 0.7, c: '#8fb09c' },
  },
  hiking: {
    tr: ['pine', 'bush'],
    g: ['#3f7d4a', '#4f8f52', '#5f9e5a'],
    dense: 1.3,
    hs: SLATE_HOUSES,
    ham: 3,
    fld: ['#cdd27e', '#a9c46a'],
    cow: 1,
    rg: { a: 12, j: 0.3, s: 9, c: '#9fb0c0' },
  },
  touge: {
    tr: ['pine'],
    g: ['#33604a', '#2d5644', '#3c6b50'],
    dense: 1.5,
    hs: JAPANESE_HOUSES,
    ham: 3,
    nt: 1,
    pyl: 1,
    rg: { a: 17, j: 0.6, s: 9, c: '#5d5796' },
  },
  desk: { none: 1, rg: { a: 15, j: 0.6, s: 9, c: '#5d5796' } },
};

const ridgeAt = (L, x) => {
  const P = L.m.userData.P;
  const n = P.length;
  if (x <= P[0][0]) return P[0][1];
  if (x >= P[n - 1][0]) return P[n - 1][1];
  let a = 0;
  let b = n - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (P[m][0] <= x) a = m;
    else b = m;
  }
  const k = (x - P[a][0]) / Math.max(1e-6, P[b][0] - P[a][0]);
  return lerp(P[a][1], P[b][1], k);
};

export function addBackdrop(c) {
  const F = backdropSettings[c.scene];
  if (!F || F.none) return;
  let sd = (c.i + 1) * 7919 + c.scene.length * 131;
  const rn = () => {
    sd |= 0;
    sd = (sd + 0x6d2b79f5) | 0;
    let t = Math.imul(sd ^ (sd >>> 15), 1 | sd);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pk = (a) => a[(rn() * a.length) | 0];
  const K = createFarKit();
  const L = [0, 1, 2].map((k) => c.L.find((l) => l.key === k));
  const A = c.x0 - (c.i ? 0 : 72);
  const Z = c.x1;
  const ht = new THREE.Color();
  const cc = new THREE.Color();

  const onC = (i, x) => F.cone && i === 0 && Math.abs(x - c.x0 - F.cone[0] * CHAPTER_WIDTH) < F.cone[1];
  const span = (i, x) => {
    const hi = onC(i, x) ? Math.min(F.cone[2], ridgeAt(L[i], x)) : ridgeAt(L[i], x);
    const lo = i < 2 ? ridgeAt(L[i + 1], x + 2.4) + 0.35 : 0.35;
    return [lo, hi];
  };
  const tint = (hex, i, k) => {
    cc.set(hex);
    ht.set(L[i].col);
    return cc.clone().lerp(ht, k);
  };
  const NT = [0.5, 0.38, 0.26];
  const tree = (i, x, y, z, s, kd) => {
    const q = tint(kd === 'sakura' ? pk(['#e7a0b4', '#f0b6c6']) : pk(F.g), i, NT[i] * (0.7 + rn() * 0.6));
    const ph = rn() * 3;
    if (kd === 'pine') {
      K.cone(x, y + 0.12 * s, z, 0.36 * s, 0.78 * s, 5, q, ph);
      K.cone(x, y + 0.55 * s, z, 0.26 * s, 0.65 * s, 5, q, ph + 0.5);
    } else if (kd === 'cyp' || kd === 'pop') {
      const w = kd === 'pop' ? 0.2 : 0.15;
      K.cone(x, y + 0.35 * s, z, w * s, 1.05 * s, 5, q, ph);
      K.cone(x, y + 0.35 * s, z, w * s, -0.35 * s, 5, q, ph);
    } else K.blob(x, y + 0.42 * s, z, (0.38 + rn() * 0.12) * s, (0.36 + rn() * 0.1) * s, q, ph);
  };
  const win = F.nt ? new THREE.Color('#ffcf70') : null;
  const house = (i, x, y, z, s) => {
    const w = (0.8 + rn() * 0.6) * s;
    const h = (0.42 + rn() * 0.2) * s;
    const d = 0.6 * s;
    const q = tint(pk(F.hs.w), i, NT[i] * 0.55);
    const r = tint(pk(F.hs.r), i, NT[i] * 0.55);
    const dk = tint('#4a5364', i, 0.3);
    K.box(x, y - 0.5 * s, z, w, h + 0.5 * s, d, q);
    K.gable(x, y + h, z, w * 1.1, 0.3 * s, d * 1.25, r);
    const n = Math.max(2, Math.round(w / (0.34 * s)));
    for (let j = 0; j < n; j++) {
      const a = x - w / 2 + (w * (j + 0.5)) / n;
      const l = win && rn() < 0.75;
      const o = 0.055 * s;
      K.quad(
        [a - o, y + h * 0.35, z + d / 2 + 0.012],
        [a + o, y + h * 0.35, z + d / 2 + 0.012],
        [a + o, y + h * 0.72, z + d / 2 + 0.012],
        [a - o, y + h * 0.72, z + d / 2 + 0.012],
        l ? win : dk,
        l,
      );
    }
  };
  const steeple = (i, x, y, z, s) => {
    const q = tint(pk(F.hs.w), i, NT[i] * 0.5);
    const r = tint(pk(F.hs.r), i, NT[i] * 0.5);
    K.box(x, y - 0.4 * s, z, 0.34 * s, 1.5 * s, 0.34 * s, q);
    K.cone(x, y + 1.1 * s, z, 0.28 * s, 0.75 * s, 4, r, Math.PI / 4);
    K.box(x + 0.55 * s, y - 0.4 * s, z, 0.9 * s, 0.85 * s, 0.45 * s, q);
    K.gable(x + 0.55 * s, y + 0.45 * s, z, 0.95 * s, 0.3 * s, 0.55 * s, r);
  };
  const FZ = (i) => L[i].m.position.z + 0.36;
  const SC = [0.8, 0.78, 0.66];
  const busy = [[], [], []];
  const clear = (i, x, w) => {
    for (const [a, b] of busy[i]) if (x > a - w && x < b + w) return false;
    return true;
  };

  if (F.fld)
    [0, 1].forEach((i) => {
      let x = A + rn() * 6;
      while (x < Z - 6) {
        const N = (1 + rn() * 3.4) | 0;
        const W = [...Array(N)].map(() => 2.6 + rn() * 3.6);
        const tot = W.reduce((a, b) => a + b, 0);
        if (x + tot > Z - 0.5) break;
        let ok = rn() < 0.85;
        for (let k = 0; k <= 6; k++) {
          const [lo, hi] = span(i, x + (tot * k) / 6);
          if (hi - lo < 1.2) ok = false;
        }
        if (ok) {
          const u0 = 0.1 + rn() * 0.14;
          const sk = (rn() - 0.5) * 2.2;
          const U = [0];
          for (let k = 0; k <= N; k++) U[k] = u0 + 0.3 + rn() * 0.34;
          let cx = x;
          let last = -1;
          for (let m = 0; m < N; m++) {
            const w = W[m];
            const ci = (last + 1 + ((rn() * (F.fld.length - 1)) | 0)) % F.fld.length;
            last = ci;
            const col = tint(F.fld[ci], i, i ? 0.42 : 0.56).multiplyScalar(0.97 + rn() * 0.05);
            const dk = col.clone().multiplyScalar(0.93);
            const x1 = cx;
            const rows = rn() < 0.6;
            const at = (k, v) => {
              const bu = lerp(U[m], U[m + 1], k);
              const u = lerp(u0 + 0.05 * Math.sin((x1 + w * k) * 0.5), bu, v);
              const a = x1 + w * k + sk * (u - u0);
              const [lo, hi] = span(i, a);
              return [a, hi - (hi - lo) * u, FZ(i) + 0.012];
            };
            const n = Math.ceil(w / 0.6);
            const R = rows ? 7 : 1;
            for (let k = 0; k < n; k++)
              for (let r = 0; r < R; r++)
                K.quad(
                  at(k / n, (r + 1) / R),
                  at((k + 1) / n, (r + 1) / R),
                  at((k + 1) / n, r / R),
                  at(k / n, r / R),
                  r % 2 ? dk : col,
                );
            const hedge = (k, v, s2, kd) => {
              const p = at(k, v);
              tree(i, p[0], p[1] - 0.12, FZ(i) + 0.1, s2, kd);
            };
            for (let k = 0; k < n * 1.5; k++)
              if (rn() < 0.8) hedge((k + rn() * 0.6) / (n * 1.5), 1, 0.28 + rn() * 0.2, 'bush');
            for (let k = 0; k < 5; k++)
              if (rn() < 0.75) hedge(0, k / 5 + rn() * 0.1, 0.26 + rn() * 0.18, 'bush');
            if (m === N - 1)
              for (let k = 0; k < 4; k++) hedge(1, k / 4 + rn() * 0.15, 0.26 + rn() * 0.2, 'bush');
            if (rn() < 0.5) hedge(rn(), rn() * 0.2, 0.6 + rn() * 0.2, pk(F.tr));
            if (F.cow && !rows && rn() < 0.7) {
              const C = (4 + rn() * 4) | 0;
              for (let k = 0; k < C; k++) {
                const p = at(0.1 + 0.8 * rn(), 0.15 + 0.7 * rn());
                const q = tint(pk(['#ffffff', '#f4efe6', '#b98a66']), i, 0.12);
                K.box(p[0], p[1], FZ(i) + 0.14, 0.2, 0.12, 0.1, q);
                K.box(p[0] + 0.12, p[1] + 0.07, FZ(i) + 0.14, 0.08, 0.08, 0.08, q);
              }
            }
            cx += w;
          }
          busy[i].push([x - 0.4, x + tot + 0.4]);
        }
        x += tot + 2 + rn() * 8;
      }
    });

  for (let h = 0; h < (F.ham || 0) + (c.i ? 0 : 2); h++) {
    for (let tr = 0; tr < 14; tr++) {
      const i = rn() < 0.45 ? 0 : 1;
      const x = A + 4 + rn() * (Z - A - 8);
      const [lo, hi] = span(i, x);
      if (
        hi - lo < 1.3 ||
        onC(i, x) ||
        !clear(i, x, 2.4) ||
        Math.abs(ridgeAt(L[i], x + 2) - ridgeAt(L[i], x - 2)) > 1.8
      )
        continue;
      const n = (5 + rn() * 4) | 0;
      const y0 = lerp(lo, hi, 0.35 + rn() * 0.3);
      const s = SC[i];
      for (let k = 0; k < n; k++) {
        const a = x + (k - (n - 1) / 2) * 1.02 * s + (rn() - 0.5) * 0.3;
        const [l2, h2] = span(i, a);
        const y = Math.min(h2 - 0.2, Math.max(l2, y0 + (k % 2 ? 0.42 : -0.1) + (rn() - 0.5) * 0.16));
        house(i, a, y, FZ(i) + (k % 2 ? 0.2 : 0.62), s);
      }
      steeple(i, x + (rn() - 0.5), Math.min(hi, y0 + 0.6), FZ(i) + 0.14, s);
      for (let k = 0; k < 5; k++) {
        const a = x + (rn() - 0.5) * n * 1.5 * s;
        tree(i, a, y0 - 0.15 + (rn() - 0.5) * 0.5, FZ(i) + 0.75, 0.5 + rn() * 0.25, pk(F.tr));
      }
      busy[i].push([x - n * 0.6 * s, x + n * 0.6 * s]);
      break;
    }
  }

  if (F.city) {
    const [a0, a1, top, def] = F.city;
    for (let x = c.x0 + a0 * CHAPTER_WIDTH; x < c.x0 + a1 * CHAPTER_WIDTH;) {
      const w = 0.7 + rn() * 0.8;
      const e = Math.sin(
        clamp((x - c.x0 - a0 * CHAPTER_WIDTH) / ((a1 - a0) * CHAPTER_WIDTH), 0, 1) * Math.PI,
      );
      const h = (0.7 + rn() * rn() * top * 1.6) * (0.35 + 0.65 * e) + 0.5;
      const y = ridgeAt(L[0], x + w / 2) - 0.5;
      const q = tint(
        F.nt ? pk(['#4b4a78', '#55507f', '#434a74']) : pk(['#c9ccd8', '#b9c4d2', '#d8d2cc', '#a9b6c8']),
        0,
        0.3,
      );
      const z = L[0].m.position.z - 0.5 - rn() * 0.8;
      K.box(x + w / 2, y, z, w, h + 0.5, 0.8, q);
      if (rn() < 0.3) K.box(x + w / 2, y + h + 0.5, z, 0.05, 0.6, 0.05, q);
      const dk = q.clone().multiplyScalar(0.82);
      for (let r = 0; r < h / 0.34 - 1; r++)
        for (let k = 0; k < 3; k++) {
          const l = win && rn() < 0.5;
          const a = x + (w * (k + 0.5)) / 3;
          const b = y + 0.75 + r * 0.34;
          if (b > y + h + 0.3) break;
          if (!win || l)
            K.quad(
              [a - 0.08, b, z + 0.42],
              [a + 0.08, b, z + 0.42],
              [a + 0.08, b + 0.15, z + 0.42],
              [a - 0.08, b + 0.15, z + 0.42],
              l ? win : dk,
              l,
            );
        }
      x += w + 0.08 + rn() * 0.35;
    }
    if (def) {
      const x = c.x0 + 0.34 * CHAPTER_WIDTH;
      const y = ridgeAt(L[0], x) - 0.4;
      const z = L[0].m.position.z - 0.3;
      const q = tint('#eef0f4', 0, 0.12);
      const g = tint('#8fa6c0', 0, 0.2);
      K.box(x - 1.05, y, z, 0.42, 3.2, 0.9, q);
      K.box(x + 1.05, y, z, 0.42, 3.2, 0.9, q);
      K.box(x, y + 3, z, 2.52, 0.42, 0.9, q);
      [
        [-3.2, 4.6, 1],
        [-4.8, 3.7, 1.2],
        [2.9, 5.2, 1],
        [4.6, 4, 1.3],
        [6.2, 4.4, 0.9],
      ].forEach(([a, h, w]) => {
        K.box(x + a, y, z - 0.2, w, h, 0.8, g);
        for (let r = 1; r < h / 0.4; r++) K.box(x + a, y + r * 0.4, z - 0.18, w + 0.02, 0.06, 0.8, q);
      });
    }
  }

  if (F.pyl) {
    const pts = [];
    for (let x = A + 5; x < Z - 3; x += 9.5) {
      const y = ridgeAt(L[0], x) - 0.15;
      const z = L[0].m.position.z + 0.2;
      if (y < 1.5 || y > 8) continue;
      pts.push([x, y, z]);
    }
    const q = tint('#7a8494', 0, 0.25);
    pts.forEach(([x, y, z]) => {
      K.quad([x - 0.3, y, z], [x - 0.22, y, z], [x - 0.02, y + 2.5, z], [x - 0.06, y + 2.5, z], q);
      K.quad([x + 0.3, y, z], [x + 0.22, y, z], [x + 0.02, y + 2.5, z], [x + 0.06, y + 2.5, z], q);
      [0.8, 1.4].forEach((h) => K.box(x, y + h, z, 0.5 - h * 0.18, 0.05, 0.04, q));
      [1.75, 2.15].forEach((h) => K.box(x, y + h, z, 1.1 - (h - 1.75), 0.06, 0.05, q));
    });
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, z] = pts[i];
      const [a2, b2] = pts[i + 1];
      if (a2 - a > 10) continue;
      [-0.5, 0.5].forEach((o) => {
        let p = null;
        for (let k = 0; k <= 8; k++) {
          const u = k / 8;
          const x = lerp(a, a2, u) + o;
          const y = lerp(b, b2, u) + 1.75 - Math.sin(u * Math.PI) * 0.55;
          if (p) K.quad([p[0], p[1], z], [x, y, z], [x, y + 0.025, z], [p[0], p[1] + 0.025, z], q);
          p = [x, y];
        }
      });
    }
  }

  const D = F.dense || 1;
  [0, 1, 2].forEach((i) => {
    const N = Math.round(((i === 2 ? 9 : 13) * D * (Z - A)) / CHAPTER_WIDTH);
    for (let h = 0; h < N; h++) {
      const x = A + rn() * (Z - A);
      const n = ((5 + rn() * 9) * Math.sqrt(D)) | 0;
      const u = rn();
      const wd = 1.2 + rn() * 2.2;
      const T = [];
      for (let k = 0; k < n; k++) {
        const a = x + (rn() + rn() - 1) * wd;
        if (a < A || a > Z || !clear(i, a, 0.15)) continue;
        const [lo, hi] = span(i, a);
        if (hi - lo < 0.3) continue;
        T.push([a, lerp(lo - 0.1, hi - 0.12, clamp(u * 0.8 + rn() * 0.3, 0, 1)), hi]);
      }
      T.sort((a, b) => b[1] - a[1]).forEach(([a, y, hi]) =>
        tree(i, a, y, FZ(i) + 0.05 + (hi - y) * 0.1, SC[i] * (0.75 + rn() * 0.45), pk(F.tr)),
      );
    }
    for (let x = A + rn() * 5; x < Z;) {
      const n = (4 + rn() * 9 * D) | 0;
      const kd = pk(F.tr);
      for (let k = 0; k < n && x < Z; k++) {
        const y = ridgeAt(L[i], x);
        if (y > 0.6 && y < (onC(i, x) ? F.cone[2] : 9))
          tree(i, x, y - 0.14, L[i].m.position.z + 0.12, SC[i] * (0.7 + rn() * 0.5), kd);
        x += ((0.34 + rn() * 0.4) * SC[i]) / 0.75;
      }
      x += (2 + rn() * 7) / D;
    }
  });
  K.done();
  if (F.bal) hotAirBalloon(c.x0 + F.bal[2] * CHAPTER_WIDTH, 8.6, -27, 1.15, F.bal[0], F.bal[1]);
}

// a hot-air balloon that hangs in the air and bobs
const hotAirBalloon = interactive('balloon', function (x, y, z, s, a, b) {
  const g = addGroup(x, y, z);
  g.scale.setScalar(s);
  for (let i = 0; i < 10; i++) {
    const q = addMesh(
      new THREE.SphereGeometry(1, 1, 9, (i / 10) * TAU, TAU / 10, 0, Math.PI * 0.8),
      i % 2 ? a : b,
      0,
      0,
      0,
      { p: g, cast: false },
    );
    q.scale.y = 1.12;
    q.receiveShadow = false;
  }
  addCylinder(0.6, 0.34, 0.42, 10, a, 0, -1.05, 0, { p: g, cast: false });
  addBox(0.36, 0.28, 0.36, '#8a5a3c', 0, -1.75, 0, { p: g, cast: false });
  [
    [-0.15, 0.15],
    [0.15, 0.15],
    [-0.15, -0.15],
    [0.15, -0.15],
  ].forEach(([u, v]) => addBox(0.02, 0.5, 0.02, '#5a4a42', u, -1.42, v, { p: g, cast: false }));
  const ph = x;
  chapter.animations.push((t) => {
    g.position.y = y + Math.sin(t * 0.35 + ph) * 0.35;
    g.position.x = x + Math.sin(t * 0.11 + ph) * 1.2;
    g.rotation.y = t * 0.06;
  });
});

// mountain ranges behind everything: they run through the whole flight and change slowly from one world to the next
export function addMountainRange() {
  chapter.group = chapter.frontRange = new THREE.Group();
  scene.add(chapter.group);
  chapterGroups.push(chapter.group);
  chapter.animations = [];
  chapter.group.userData = { lo: -1e4, hi: 1e4, an: chapter.animations };
  const K = createFarKit();
  const WH = new THREE.Color('#f7f9ff');
  const R0 = chapters
    .map((c) => (backdropSettings[c.scene] || backdropSettings.arena).rg)
    .map((r) => ({ ...r, q: new THREE.Color(r.c).multiplyScalar(0.82), s: r.s + 0.2 }));
  const par = (x) => {
    const u = (x + 20) / CHAPTER_WIDTH - 0.5;
    const i = clamp(Math.floor(u), 0, chapterCount - 1);
    const j = Math.min(chapterCount - 1, i + 1);
    const k = u < 0 ? 0 : smoothstep(clamp((u - i - 0.25) / 0.5, 0, 1));
    const a = R0[i];
    const b = R0[j];
    return {
      a: lerp(a.a, b.a, k),
      j: lerp(a.j, b.j, k),
      s: lerp(Math.min(a.s, 1.25), Math.min(b.s, 1.25), k),
      q: a.q.clone().lerp(b.q, k),
    };
  };
  const nz = (x, o, j) => {
    const i = Math.floor(x);
    const f = x - i;
    return lerp(hash(i + o), hash(i + 1 + o), lerp(smoothstep(f), f, j));
  };
  const E1 = voidStart - 14;
  [
    [-66, 1, 0, 2.7],
    [-52, 0.66, 500, 2.7],
  ].forEach(([z, m, o, st], w) => {
    const col = [];
    let n = 0;
    for (let x = -170; x <= E1 + 0.01; x += st, n++) {
      const p = par(x);
      const jj = w ? p.j * 0.55 : p.j;
      const h0 =
        p.a *
        m *
        (0.42 +
          0.5 * nz(x / 12.5, o, jj) +
          0.24 * nz(x / 5.2, o + 90, jj) +
          0.1 * jj * nz(x / 2.3, o + 190, 1));
      const e = smoothstep(clamp((E1 - x) / 46, 0, 1));
      const h = lerp(-1.6, h0, e);
      const r = (k) => hash(n * 31 + k + o) - 0.5;
      const v = [[x + r(1) * 0.8, h, z]];
      [0.85, 0.69, 0.53, 0.37, 0.2].forEach((f, k) =>
        v.push([
          x + r(k * 3 + 2) * st * 1.15,
          lerp(-1.6, h, f) + r(k * 3 + 3) * 1.5 * e,
          z + 1.5 * (k + 1) + r(k * 3 + 4) * 2.1,
        ]),
      );
      v.push([x, -1.7, z + 9.5]);
      col.push({ p, e, v });
    }
    for (let i = 0; i < col.length - 1; i++)
      for (let r = 0; r < 6; r++) {
        const A = col[i];
        const B = col[i + 1];
        const a = A.v[r];
        const b = B.v[r];
        const d = A.v[r + 1];
        const c = B.v[r + 1];
        const f = (p, q, s2, k) => {
          const y = (p[1] + q[1] + s2[1]) / 3;
          const sl = A.p.s * A.p.a + (hash(i * 7 + r * 3 + k + o) - 0.5) * 2.4;
          const q2 = A.p.q.clone().multiplyScalar(0.93 + 0.14 * hash(i * 5 + r + k * 11 + o));
          if (w) q2.lerp(new THREE.Color('#86a58c'), 0.3);
          if (!w && y > sl) q2.copy(WH);
          K.tri(p, q, s2, q2);
        };
        if ((i + r) % 2) {
          f(a, b, c, 0);
          f(a, c, d, 1);
        } else {
          f(a, b, d, 0);
          f(b, c, d, 1);
        }
      }
  });
  K.done();
}

// the land ends like torn paper: a ragged sheet with a white fibre edge
export function tornEnd(b, zf, zb, col, up = 0) {
  const ed = (z, k) => b - 0.2 + 1.5 * (0.5 + 0.5 * wave(z, 3, 0.35)) + 0.75 * hash(Math.round(z * 9) + k);
  const mk = (k, dx, c2, y) => {
    const s = new THREE.Shape();
    s.moveTo(b - 1.2, -zf);
    for (let z = zf; z >= zb; z -= 0.55)
      s.lineTo(ed(z, 7) + dx + (k ? hash(Math.round(z * 9) + k) * 0.4 : 0), -z);
    s.lineTo(b - 1.2, -zb);
    const g = new THREE.ShapeGeometry(s);
    g.rotateX(-Math.PI / 2);
    addMesh(g, c2, 0, y, 0, { cast: false });
  };
  mk(0, 0, col, -0.985 + up);
  mk(31, 0.22, '#fbf8f0', -1.01 + up);
}

export function tornWall(x0, x1, y0, y1, z, d, col) {
  const mk = (g, c2, zz) => {
    const s = new THREE.Shape();
    const e = (y, k) => 0.55 * hash(Math.round(y * 7) + k) + 0.45 * wave(y, k, 0.6);
    s.moveTo(x0 - g, y0);
    for (let y = y0; y <= y1; y += 0.6) s.lineTo(x1 + g + e(y, 5) + (g ? hash(y * 3) * 0.18 : 0), y);
    for (let y = y1; y >= y0; y -= 0.6) s.lineTo(x0 - g + e(y, 9) - (g ? hash(y * 5) * 0.18 : 0), y);
    return addMesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c2, 0, 0, zz);
  };
  mk(0, col, z - d / 2);
  mk(0.2, '#efe9dc', z - d / 2 - 0.05);
}
