import { clamp } from '../core/util.js';
import { addBox, addMesh } from './parts.js';
import { addPanel } from './signs.js';

export const AMAZON_FLOORS = { EU: 6, LUX18: 6, LUX12: 6, LUX20: 6 };

const LOGO = { width: 603, height: 182, letterA: 244.37 };
const LOGO_SMILE = [
  'm 374.00,142.18 c -34.99,25.79 -85.72,39.56 -129.40,39.56 -61.24,0 -116.37,-22.65 -158.08,-60.32 -3.27,-2.96 -0.34,-6.99 3.59,-4.69 45.01,26.19 100.67,41.94 158.16,41.94 38.77,0 81.42,-8.02 120.64,-24.67 5.92,-2.51 10.87,3.88 5.08,8.17',
  'm 388.55,125.53 c -4.45,-5.71 -29.57,-2.70 -40.84,-1.36 -3.43,0.41 -3.95,-2.56 -0.86,-4.71 20.00,-14.07 52.82,-10.01 56.65,-5.29 3.82,4.74 -0.99,37.64 -19.79,53.35 -2.88,2.41 -5.63,1.12 -4.35,-2.07 4.22,-10.53 13.68,-34.16 9.20,-39.90',
];
const LOGO_LETTER_A =
  'M 55.28,59.75 V 55.72 c -13.47,0 -27.71,2.88 -27.71,18.77 0,8.04 4.16,13.50 11.32,13.50 5.24,0 9.93,-3.22 12.89,-8.46 3.67,-6.44 3.48,-12.50 3.48,-19.76 m 18.79,45.43 c -1.23,1.10 -3.01,1.17 -4.40,0.44 -6.18,-5.13 -7.28,-7.52 -10.69,-12.42 -10.22,10.43 -17.46,13.55 -30.72,13.55 -15.67,0 -27.89,-9.67 -27.89,-29.04 0,-15.12 8.20,-25.43 19.87,-30.46 10.11,-4.45 24.25,-5.24 35.05,-6.47 v -2.41 c 0,-4.43 0.34,-9.67 -2.25,-13.50 -2.28,-3.43 -6.63,-4.85 -10.46,-4.85 -7.10,0 -13.44,3.64 -14.99,11.19 -0.31,1.67 -1.54,3.32 -3.22,3.40 L 6.26,32.67 C 4.74,32.33 3.06,31.10 3.48,28.76 7.65,6.85 27.44,0.24 45.16,0.24 c 9.07,0 20.92,2.41 28.07,9.28 9.07,8.46 8.20,19.76 8.20,32.06 v 29.04 c 0,8.73 3.61,12.55 7.02,17.27 1.20,1.67 1.46,3.69 -0.05,4.95 -3.80,3.17 -10.56,9.07 -14.28,12.37 l -0.05,-0.05';
const LOGO_LETTERS = [
  'M 348.49,20.06 V 6.38 c 0,-2.07 1.57,-3.46 3.46,-3.46 h 61.26 c 1.96,0 3.53,1.41 3.53,3.46 v 11.71 c -0.02,1.96 -1.67,4.53 -4.61,8.59 l -31.74,45.32 c 11.79,-0.28 24.25,1.46 34.94,7.49 2.41,1.36 3.06,3.35 3.25,5.32 V 99.45 c 0,1.99 -2.20,4.32 -4.50,3.11 -18.84,-9.88 -43.88,-10.95 -64.72,0.10 -2.12,1.15 -4.35,-1.15 -4.35,-3.14 V 85.66 c 0,-2.22 0.02,-6.02 2.25,-9.41 l 36.78,-52.74 h -32.01 c -1.96,0 -3.53,-1.38 -3.53,-3.43',
  'm 124.99,105.45 h -18.64 c -1.78,-0.13 -3.19,-1.46 -3.32,-3.17 V 6.61 c 0,-1.91 1.59,-3.43 3.59,-3.43 h 17.38 c 1.80,0.07 3.25,1.46 3.38,3.19 v 12.50 h 0.34 c 4.53,-12.08 13.05,-17.72 24.53,-17.72 11.66,0 18.95,5.63 24.19,17.72 4.50,-12.08 14.76,-17.72 25.74,-17.72 7.81,0 16.35,3.22 21.57,10.46 5.89,8.04 4.69,19.74 4.69,29.99 l -0.02,60.37 c 0,1.91 -1.59,3.46 -3.59,3.46 h -18.61 c -1.86,-0.13 -3.35,-1.62 -3.35,-3.46 V 51.29 c 0,-4.03 0.36,-14.10 -0.52,-17.93 -1.38,-6.42 -5.55,-8.23 -10.95,-8.23 -4.50,0 -9.22,3.01 -11.14,7.83 -1.91,4.82 -1.73,12.89 -1.73,18.32 v 50.70 c 0,1.91 -1.59,3.46 -3.59,3.46 h -18.61 c -1.88,-0.13 -3.35,-1.62 -3.35,-3.46 L 152.94,51.29 c 0,-10.67 1.75,-26.37 -11.48,-26.37 -13.39,0 -12.87,15.31 -12.87,26.37 v 50.70 c 0,1.91 -1.59,3.46 -3.59,3.46',
  'm 469.51,1.16 c 27.65,0 42.62,23.75 42.62,53.95 0,29.17 -16.54,52.32 -42.62,52.32 -27.16,0 -41.94,-23.75 -41.94,-53.35 0,-29.78 14.96,-52.93 41.94,-52.93 m 0.15,19.53 c -13.73,0 -14.60,18.71 -14.60,30.38 0,11.69 -0.18,36.65 14.44,36.65 14.44,0 15.12,-20.13 15.12,-32.40 0,-8.07 -0.34,-17.72 -2.77,-25.37 -2.09,-6.65 -6.26,-9.25 -12.19,-9.25',
  'M 548.00,105.45 H 529.44 c -1.86,-0.13 -3.35,-1.62 -3.35,-3.46 l -0.02,-95.69 c 0.15,-1.75 1.70,-3.11 3.59,-3.11 h 17.27 c 1.62,0.07 2.96,1.17 3.32,2.67 v 14.62 h 0.34 c 5.21,-13.08 12.53,-19.32 25.40,-19.32 8.36,0 16.51,3.01 21.75,11.27 4.87,7.65 4.87,20.52 4.87,29.78 v 60.22 c -0.20,1.67 -1.75,3.01 -3.59,3.01 h -18.69 c -1.70,-0.13 -3.11,-1.38 -3.30,-3.01 V 50.47 c 0,-10.46 1.20,-25.77 -11.66,-25.77 -4.53,0 -8.70,3.04 -10.77,7.65 -2.62,5.84 -2.96,11.66 -2.96,18.11 v 51.51 c -0.02,1.91 -1.65,3.46 -3.64,3.46',
];

function drawLogo(g, W, H) {
  g.fillStyle = '#232f3e';
  g.fillRect(0, 0, W, H);
  const scale = (W * 0.84) / LOGO.width;
  g.translate((W - LOGO.width * scale) / 2, (H - LOGO.height * scale) / 2);
  g.scale(scale, scale);
  g.fillStyle = '#ff9900';
  LOGO_SMILE.forEach((path) => g.fill(new Path2D(path)));
  g.fillStyle = '#ffffff';
  [...LOGO_LETTERS, LOGO_LETTER_A].forEach((path) => g.fill(new Path2D(path), 'evenodd'));
  g.translate(LOGO.letterA, 0);
  g.fill(new Path2D(LOGO_LETTER_A), 'evenodd');
}

// the big rooftop sign: y is the roof it stands on
export function amazonSign(x, y, z, width) {
  const height = width * 0.4;
  const middle = y + 0.35 + height / 2;
  [-0.38, -0.13, 0.13, 0.38].forEach((k) => addBox(0.1, 0.5, 0.1, '#5b6470', x + k * width, y + 0.2, z));
  addBox(width + 0.16, height + 0.16, 0.22, '#37475a', x, middle, z);
  addPanel(x, middle, z + 0.12, width, height, drawLogo, { res: 2048, glow: 1 });
}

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
