import { clamp } from '../core/util.js';
import { addMesh } from './parts.js';

export const AMAZON_FLOORS = { EU: 6, LUX18: 6, LUX12: 6, LUX20: 6 };

// several outlines raised into one mesh: L = [[points x,z], y0, height]
function addOfficeBlock(L) {
  const p = [];
  const u = [];
  for (const [P, y0, h] of L) {
    const s = new THREE.Shape();
    P.forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo'](a, -b));
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    g.translate(0, y0, 0);
    const e = g.index ? g.toNonIndexed() : g;
    p.push(...e.attributes.position.array);
    u.push(...e.attributes.uv.array);
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.computeVertexNormals();
  return g;
}

// LUX18: stone wing, a long curved glass front with fine louvres, and a set-back top floor under a wide roof
export function lux18(x, z, bx, n) {
  const y = -1;
  const f = 0.6;
  const W = 5.6;
  const D = 2.9;
  const w = 1.45;
  const a = x - W / 2;
  const zf = z + D / 2;
  const zb = z - D / 2;
  const top = y + (n - 1) * f;
  const front = (x0, o, m = 0) => {
    const P = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14;
      P.push([
        x0 + (a + W + o - x0) * v,
        zf + o - 1.5 * Math.pow(clamp((x0 + (a + W - x0) * v - a - w) / (W - w), 0, 1), 2.3),
      ]);
    }
    return [[x0, zb - o], ...P, [a + W + o, zb - o]];
  };
  const g0 = a + w;
  const put = (L, c, o = {}) => addMesh(addOfficeBlock(L), c, 0, 0, 0, o);
  put([[front(g0 - 0.05, -0.1), y, f]], '#33505f');
  put([[front(g0, 0), y + f, (n - 2) * f]], '#5d8ca8');

  const A = [];
  const B = [];
  for (let k = 1; k < n; k++) A.push([front(g0 + 0.01, 0.06), y + k * f - 0.035, 0.07]);
  for (let k = 1; k < n - 1; k++)
    for (let j = 1; j < 4; j++) B.push([front(g0 + 0.01, 0.025), y + k * f + (j * f) / 4 - 0.012, 0.024]);
  put(A, '#a9cbdc', { cast: false });
  put(B, '#86b2c9', { cast: false });

  put([[front(a + 0.35, -0.34), top + 0.03, f - 0.03]], '#3d5868');
  {
    const L = [];
    const P = front(a + 0.35, -0.31);
    for (let i = 1; i < P.length - 1; i++) {
      const [q, r] = P[i];
      L.push([
        [
          [q - 0.025, r - 0.05],
          [q - 0.025, r + 0.02],
          [q + 0.025, r + 0.02],
          [q + 0.025, r - 0.05],
        ],
        top + 0.03,
        f - 0.03,
      ]);
    }
    put(L, '#cfd6da', { cast: false });
  }
  put([[front(a - 0.16, 0.2), top + f, 0.13]], '#8f989f');
  put([[front(a + 0.1, -0.06), top + f + 0.13, 0.07]], '#a5adb3');

  bx(w - 0.12, f, D - 0.16, '#3a4650', a + w / 2, y + f / 2, z - 0.02);
  [0.12, w / 2, w - 0.16].forEach((k) => bx(0.1, f, 0.1, '#d9c6a8', a + k, y + f / 2, zf - 0.06));
  bx(w, (n - 2) * f, D + 0.02, '#e9d8bd', a + w / 2, y + f + ((n - 2) * f) / 2, z);
  bx(w + 0.04, 0.05, D + 0.08, '#f3e8d4', a + w / 2, top, z);
  for (let k = 1; k < n - 1; k++) {
    const h = y + k * f + f * 0.52;
    bx(w - 0.3, 0.28, 0.05, '#3f5f72', a + w / 2, h, zf + 0.035, { cast: false });
    bx(0.05, 0.28, D - 0.5, '#3f5f72', a - 0.02, h, z, { cast: false });
    for (let i = 1; i < 5; i++)
      bx(0.03, 0.28, 0.02, '#e9d8bd', a + 0.15 + (i * (w - 0.3)) / 5, h, zf + 0.07, { cast: false });
  }
  [
    [1.9, -0.5],
    [3.3, -0.7],
  ].forEach(([k, d], i) => bx([0.8, 0.5][i], 0.24, 0.45, '#b9bfc4', a + k, top + f + 0.31, z + d));
}

// LUX12: bands of glass between pale slabs, a terracotta wall at one end
export function lux12(x, z, bx, n) {
  const y = -1;
  const f = 0.6;
  const W = 5;
  const D = 3;
  const m = n - 1;
  const H = m * f;
  bx(W - 0.1, H, D - 0.1, '#486878', x, y + H / 2, z);
  for (let k = 0; k <= m; k++)
    bx(W + 0.06, k ? 0.09 : 0.12, D + 0.06, '#cfd3d4', x, y + k * f + (k ? 0 : 0.06), z);
  for (let i = 0; i <= 12; i++)
    bx(
      0.03,
      H - 0.1,
      0.03,
      '#9fb6c1',
      x - W / 2 + 0.1 + (i * (W - 1.35)) / 12,
      y + H / 2,
      z + D / 2 - 0.045,
      { cast: false },
    );
  bx(W - 0.9, f - 0.06, D - 0.9, '#3b5666', x - 0.1, y + H + f / 2, z - 0.1);
  bx(W - 0.5, 0.12, D - 0.5, '#aab2b6', x - 0.1, y + H + f + 0.02, z - 0.1);
  bx(0.9, 0.22, 0.6, '#b9bfc4', x - 1, y + H + f + 0.19, z - 0.3);
  const tx = x + W / 2 - 0.42;
  bx(1.1, H + 0.34, D + 0.24, '#c8704a', tx, y + (H + 0.34) / 2, z);
  for (let k = 1; k < n * 2; k++)
    if ((k * f) / 2 < H + 0.2) bx(1.12, 0.018, D + 0.26, '#b4613d', tx, y + (k * f) / 2, z, { cast: false });
  for (let k = 0; k < m; k++)
    bx(0.34, 0.3, 0.04, '#3b5666', tx + 0.18, y + k * f + 0.33, z + D / 2 + 0.145, { cast: false });
}

// LUX20: a white stone grid
export function lux20(x, z, bx, n) {
  const y = -1;
  const f = 0.6;
  const W = 4.8;
  const D = 2.8;
  const H = n * f;
  bx(W - 0.12, H, D - 0.12, '#3f5c6c', x, y + H / 2, z);
  for (let k = 0; k <= n; k++)
    bx(W + 0.08, k && k < n ? 0.1 : 0.16, D + 0.08, '#f1f0ea', x, y + k * f + (k ? 0 : 0.08), z);
  for (let i = 0; i <= 10; i++)
    bx(
      i % 10 ? 0.12 : 0.2,
      H,
      0.14,
      '#e6e5de',
      x - W / 2 + 0.08 + (i * (W - 0.16)) / 10,
      y + H / 2,
      z + D / 2 - 0.05,
    );
  for (let i = 0; i <= 5; i++)
    bx(0.14, H, 0.12, '#e6e5de', x + W / 2 - 0.05, y + H / 2, z - D / 2 + 0.08 + (i * (D - 0.16)) / 5);
  for (let i = 0; i <= 5; i++)
    bx(0.14, H, 0.12, '#e6e5de', x - W / 2 + 0.05, y + H / 2, z - D / 2 + 0.08 + (i * (D - 0.16)) / 5);
  bx(1.4, 0.24, 0.9, '#b9bfc4', x - 0.7, y + H + 0.2, z - 0.3);
  bx(0.6, 0.3, 0.5, '#c6cbcf', x + 1.1, y + H + 0.23, z - 0.2);
}
