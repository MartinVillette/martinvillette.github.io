import { TAU } from '../core/config.js';
import { lerp, random } from '../core/util.js';
import { isGroundFree, reserveGround } from './parts.js';
import { createBatcher, triangleGeometry } from './batches.js';
import { wrapKit } from './things.js';

export const kitGeometries = {};

export function getKitGeometries() {
  if (kitGeometries.tri) return kitGeometries;
  kitGeometries.tri = triangleGeometry([
    [
      [-0.5, 0, 0.5],
      [0.5, 0, 0.5],
      [0, 1, 0.5],
    ],
    [
      [0.5, 0, -0.5],
      [-0.5, 0, -0.5],
      [0, 1, -0.5],
    ],
    [
      [0.5, 0, 0.5],
      [0.5, 0, -0.5],
      [0, 1, -0.5],
      [0, 1, 0.5],
    ],
    [
      [-0.5, 0, -0.5],
      [-0.5, 0, 0.5],
      [0, 1, 0.5],
      [0, 1, -0.5],
    ],
  ]);

  const o = [
    [-0.5, 0.5],
    [0, 0.5],
    [0.5, 0.5],
    [0.5, 0],
    [0.5, -0.5],
    [0, -0.5],
    [-0.5, -0.5],
    [-0.5, 0],
  ];
  const F = [];
  o.forEach((p, i) => {
    const q = o[(i + 1) % 8];
    const a = [p[0], i % 2 ? 0 : 0.3, p[1]];
    const b = [q[0], i % 2 ? 0.3 : 0, q[1]];
    const m = 0.5;
    F.push([a, b, [q[0] * m, 1, q[1] * m], [p[0] * m, 1, p[1] * m]], [b, a, [0, 0.35, 0]]);
  });
  kitGeometries.eave = triangleGeometry(F);

  {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++)
      if (p.getY(i) > 0) {
        p.setX(i, p.getX(i) * 0.68);
        p.setZ(i, p.getZ(i) * 0.84);
      }
    g.computeVertexNormals();
    kitGeometries.cab = g;
  }

  const s = new THREE.Shape();
  s.moveTo(-0.5, 0);
  s.lineTo(0.5, 0);
  s.lineTo(0.5, 0.62);
  s.absellipse(0, 0.62, 0.5, 0.38, 0, Math.PI, false);
  s.lineTo(-0.5, 0);
  kitGeometries.arch = new THREE.ShapeGeometry(s, 7);

  {
    const g = new THREE.CylinderGeometry(1, 1, 1, 12);
    g.rotateX(Math.PI / 2);
    kitGeometries.disc = g;
  }
  {
    const g = new THREE.CylinderGeometry(1, 1, 1, 10);
    g.rotateZ(Math.PI / 2);
    kitGeometries.tube = g;
  }
  kitGeometries.pole = new THREE.CylinderGeometry(1, 1, 1, 6);
  kitGeometries.lit = new THREE.BoxGeometry(1, 1, 1);
  kitGeometries.bulb = new THREE.IcosahedronGeometry(1, 0);
  kitGeometries.dome = new THREE.SphereGeometry(1, 10, 5, 0, TAU, 0, Math.PI / 2);
  kitGeometries.cyp = new THREE.ConeGeometry(1, 1, 7);
  kitGeometries.oct = new THREE.CylinderGeometry(1, 1, 1, 8);
  kitGeometries.vault = new THREE.CylinderGeometry(1, 1, 1, 14, 1, false, 0, Math.PI);
  kitGeometries.vault.rotateZ(Math.PI / 2);
  return kitGeometries;
}

export const SKIN_COLOUR = '#f1c7a5';
const HAIR_COLOURS = ['#3a2a20', '#5a3a24', '#2a2733', '#8a5a34'];

export function createKit() {
  const kit = createBatcher();
  const add = kit.add;
  const T = [];
  kit.lit = (w, h, d, c, x, y, z) => add('lit', c, x, y, z, w, h, d);
  kit.arch = (x, y, z, w, h, c = '#4a3f36', ry = 0) => add('arch', c, x, y, z, w, h, 1, ry);
  kit.pole = (x, y, z, r, h, c) => add('pole', c, x, y + h / 2, z, r, h, r);
  kit.tri = (w, h, d, c, x, y, z, ry) => add('tri', c, x, y, z, w, h, d, ry);
  kit.disc = (r, d, c, x, y, z) => add('disc', c, x, y, z, r, r, d);
  kit.bulb = (r, c, x, y, z) => add('bulb', c, x, y, z, r, r, r);
  kit.ball = (r, c, x, y, z, sy = 1) => add('ball', c, x, y, z, r, r * sy, r, x);
  kit.flat = (w, d, c, x, z, y = -0.99) => {
    reserveGround(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
    add('win', c, x, y, z, w, 0.02, d);
  };
  kit.bush = (x, y, z, s, c) => add('leaf', c, x, y + s * 0.45, z, s * 0.6, s * 0.55, s * 0.6, x * 3);
  kit.fir = (x, y, z, s, c) => {
    add('trunk', '#7a5238', x, y + 0.25 * s, z, 0.11 * s, 0.5 * s, 0.11 * s);
    add('cyp', c, x, y + 1.05 * s, z, 0.72 * s, 1.3 * s, 0.72 * s, x);
    add('cyp', c, x, y + 1.65 * s, z, 0.55 * s, 1.1 * s, 0.55 * s, x * 2);
    add('cyp', c, x, y + 2.2 * s, z, 0.36 * s, 0.85 * s, 0.36 * s, x * 3);
  };
  kit.cypress = (x, y, z, s, c = '#3f6a44') => {
    add('trunk', '#6b4a3a', x, y + 0.15 * s, z, 0.08 * s, 0.3 * s, 0.08 * s);
    add('cyp', c, x, y + 1.45 * s, z, 0.34 * s, 2.6 * s, 0.34 * s);
  };
  kit.plat = (x, y, z, s, c = '#7aa65a') => {
    add('trunk', '#cfc2a4', x, y + 0.65 * s, z, 0.12 * s, 1.3 * s, 0.12 * s);
    add('leaf', c, x, y + 1.85 * s, z, 0.85 * s, 0.75 * s, 0.85 * s, x);
    add('leaf', '#8fb86a', x + 0.5 * s, y + 1.55 * s, z + 0.18 * s, 0.52 * s, 0.48 * s, 0.52 * s, x * 2);
    add('leaf', c, x - 0.48 * s, y + 1.6 * s, z - 0.1 * s, 0.5 * s, 0.45 * s, 0.5 * s, x * 3);
  };
  kit.sakura = (x, y, z, s) => {
    add('trunk', '#6d4a4a', x, y + 0.5 * s, z, 0.12 * s, 1 * s, 0.12 * s);
    add('leaf', '#f7b6c8', x, y + 1.4 * s, z, 0.78 * s, 0.66 * s, 0.78 * s, x);
    add('leaf', '#f39bb6', x + 0.5 * s, y + 1.2 * s, z + 0.15 * s, 0.5 * s, 0.44 * s, 0.5 * s, x * 2);
    add('leaf', '#fbd0dc', x - 0.45 * s, y + 1.6 * s, z - 0.1 * s, 0.48 * s, 0.42 * s, 0.48 * s, x * 3);
  };
  kit.pine = (x, y, z, s, c = '#4f7a3f') => {
    add('trunk', '#7a5a42', x, y + 0.95 * s, z, 0.1 * s, 1.9 * s, 0.1 * s);
    add('leaf', c, x, y + 2.05 * s, z, 1 * s, 0.42 * s, 1 * s, x);
    add('leaf', c, x + 0.35 * s, y + 2.35 * s, z, 0.6 * s, 0.3 * s, 0.6 * s, x * 2);
  };

  kit.woods = (n, x0, x1, z0, z1, cols, o = {}) => {
    const K = o.kind || 'tree';
    for (let i = 0, k = 0; i < n && k < n * 9; k++) {
      const x = lerp(x0, x1, random());
      const z = lerp(z0, z1, random());
      const s = (o.s || 0.95) + random() * (o.v ?? 0.5);
      const r = 0.8 * s;
      if (
        !isGroundFree(x, z, r) ||
        T.some((q) => Math.hypot(q[0] - x, q[1] - z) < (q[2] + r) * (o.gap || 0.8))
      )
        continue;
      T.push([x, z, r]);
      i++;
      const kd = typeof K === 'function' ? K() : K;
      const c = cols[(random() * cols.length) | 0];
      if (kd === 'plat') {
        kit.plat(x, -1, z, s, c);
      } else {
        if (kd === 'sakura') {
          kit.sakura(x, -1, z, s);
        } else {
          if (kd === 'pine') {
            kit.pine(x, -1, z, s, c);
          } else {
            if (kd === 'fir') kit.fir(x, -1, z, s, c);
            else kit.tree(x, -1, z, s, c);
          }
        }
      }
    }
  };
  kit.lamp = (x, y, z, h = 1.7, c = '#3a4250', g = '#ffe9b0') => {
    kit.pole(x, y, z, 0.035, h, c);
    kit.pole(x, y, z, 0.07, 0.18, c);
    kit.bulb(0.12, g, x, y + h + 0.06, z);
    kit.add('cab', c, x, y + h + 0.2, z, 0.22, 0.08, 0.22);
  };
  const at = (x, z, ry) => {
    const a = Math.cos(ry);
    const b = Math.sin(ry);
    return (dx, dz) => [x + dx * a + dz * b, z - dx * b + dz * a];
  };
  kit.car = (x, z, c, ry = 0, y = -1) => {
    const f = at(x, z, ry);
    const put = (k, col, dx, yy, dz, w, h, d) => {
      const [p, q] = f(dx, dz);
      add(k, col, p, y + yy, q, w, h, d, ry);
    };
    put('box', c, 0, 0.25, 0, 1.3, 0.24, 0.6);
    put('cab', '#2f4252', -0.06, 0.47, 0, 0.86, 0.24, 0.54);
    put('win', c, -0.06, 0.6, 0, 0.5, 0.03, 0.44);
    put('win', '#fff3cf', 0.655, 0.27, 0, 0.02, 0.07, 0.5);
    put('win', '#e0453a', -0.655, 0.29, 0, 0.02, 0.06, 0.5);
    [-0.4, 0.4].forEach((a) =>
      [-0.28, 0.28].forEach((b) => put('disc', '#24242a', a, 0.14, b, 0.14, 0.14, 0.1)),
    );
  };
  kit.man = (x, y, z, c, s = 0.68, ry = 0, o = {}) => {
    const f = at(x, z, ry);
    const put = (k, col, dx, yy, dz, w, h, d) => {
      const [p, q] = f(dx * s, dz * s);
      add(k, col, p, y + yy * s, q, w * s, h * s, d * s, ry);
    };
    if (!o.sit) [-0.07, 0.07].forEach((b) => put('box', o.leg || '#33405a', 0, 0.21, b, 0.12, 0.42, 0.12));
    const u = o.sit ? 0.2 : 0.42;
    if (o.sit) put('box', o.leg || '#33405a', 0.16, 0.2, 0, 0.36, 0.12, 0.26);
    put('cab', c, 0, u + 0.21, 0, 0.26, 0.42, 0.36);
    put('ball', SKIN_COLOUR, 0, u + 0.55, 0, 0.14, 0.15, 0.14);
    put('ball', o.hair || HAIR_COLOURS[(Math.abs(x * 7) | 0) % 4], -0.03, u + 0.62, 0, 0.145, 0.11, 0.15);
    if (o.up) [-0.2, 0.2].forEach((b) => put('box', c, 0.08, u + 0.5, b, 0.08, 0.34, 0.08));
    else
      [-0.2, 0.2].forEach((b) =>
        put('box', c, o.fw ? 0.14 : 0.02, u + 0.24, b, o.fw ? 0.32 : 0.09, o.fw ? 0.08 : 0.32, 0.08),
      );
  };
  kit.bench = (x, z, y = -1) => {
    kit.box(0.9, 0.05, 0.28, '#a8764a', x, y + 0.2, z);
    kit.box(0.9, 0.16, 0.04, '#a8764a', x, y + 0.3, z - 0.14);
    [-0.35, 0.35].forEach((k) => kit.box(0.05, 0.2, 0.24, '#4a4f58', x + k, y, z));
  };
  kit.hedge = (x0, x1, z, c = '#5f9550', h = 0.42) => {
    kit.box(x1 - x0, h, 0.32, c, (x0 + x1) / 2, -1, z);
  };
  kit.fence = (x0, x1, z, c = '#efe6d4', h = 0.36, y = -1) => {
    const n = Math.max(2, Math.round((x1 - x0) / 0.22));
    for (let i = 0; i <= n; i++) kit.box(0.06, h, 0.04, c, lerp(x0, x1, i / n), y, z);
    kit.box(x1 - x0, 0.04, 0.05, c, (x0 + x1) / 2, y + h * 0.35, z);
    kit.box(x1 - x0, 0.04, 0.05, c, (x0 + x1) / 2, y + h * 0.72, z);
  };
  kit.parasol = (x, z, c, y = -1) => {
    kit.pole(x, y, z, 0.025, 0.95, '#f4efe4');
    kit.add('spire', c, x, y + 1, z, 0.62, 0.24, 0.62);
    kit.cyl(0.24, 0.04, '#f6f1e6', x, y + 0.36, z);
    kit.pole(x, y, z, 0.03, 0.36, '#8a8f98');
    [-1, 1].forEach((k) => {
      kit.box(0.18, 0.05, 0.18, '#c98a5a', x + k * 0.42, y + 0.2, z);
      kit.box(0.04, 0.28, 0.18, '#c98a5a', x + k * 0.52, y + 0.2, z);
      kit.box(0.14, 0.2, 0.14, '#8a5a3c', x + k * 0.42, y, z);
    });
  };
  kit.awning = (x, y, z, w, cA, cB = '#fbf7ee') => {
    const n = Math.max(3, Math.round(w / 0.22));
    for (let i = 0; i < n; i++)
      add('win', i % 2 ? cB : cA, x - w / 2 + ((i + 0.5) * w) / n, y, z + 0.22, w / n, 0.04, 0.52, 0, 0.42);
  };

  kit.wins = (x, y, z, w, h, d, o = {}) => {
    const fl = o.fl;
    const n = o.n;
    const sy = h / fl;
    const ww = o.ww || 0.24;
    const hh = o.hh || sy * 0.48;
    for (let j = 0; j < fl; j++)
      for (let i = 0; i < n; i++) {
        if (o.skip && o.skip(i, j)) continue;
        const px = x - w / 2 + ((i + 0.5) * w) / n;
        const py = y + (j + 0.52) * sy;
        const on = o.lit && random() < o.lit;
        if (o.fr) kit.win(ww + 0.1, hh + 0.1, 0.03, o.fr, px, py, z + d / 2 + 0.01);
        (on ? kit.lit : kit.win)(
          ww,
          hh,
          0.05,
          on ? (random() < 0.3 ? '#ffe6ad' : '#ffcf7a') : o.gl || '#5a7186',
          px,
          py,
          z + d / 2 + 0.02,
        );
        if (o.sh)
          [-1, 1].forEach((k) =>
            kit.win(ww * 0.5, hh + 0.06, 0.06, o.sh, px + k * (ww * 0.78 + 0.02), py, z + d / 2 + 0.02),
          );
        if (o.sill) kit.win(ww + 0.14, 0.04, 0.1, o.sill, px, py - hh / 2 - 0.05, z + d / 2 + 0.04);
      }
    if (o.side !== 0)
      for (let j = 0; j < fl; j++)
        for (let i = 0; i < 2; i++) {
          const on = o.lit && random() < o.lit;
          (on ? kit.lit : kit.win)(
            0.05,
            hh,
            ww,
            on ? '#ffcf7a' : o.gl || '#5a7186',
            x + w / 2 + 0.01,
            y + (j + 0.52) * sy,
            z - d / 4 + (i * d) / 2,
          );
        }
  };

  kit.tls = (x, y, z, w, h, d, o = {}) => {
    const wall = o.wall || '#e6b196';
    const roof = o.roof || '#c2623e';
    const fl = o.fl || Math.max(1, Math.round(h / 0.95));
    const n = o.n || Math.max(2, Math.round(w / 0.82));
    const dr = o.door ?? n >> 1;

    kit.box(w, h, d, wall, x, y, z);
    add('gab', roof, x, y + h, z, w + 0.34, o.rh || 0.62, d + 0.5);
    kit.box(w + 0.1, 0.09, d + 0.1, '#f3e7d2', x, y + h - 0.09, z);
    if (o.base !== 0) kit.box(w + 0.05, 0.16, d + 0.05, '#cdb69a', x, y, z);
    kit.wins(x, y, z, w, h, d, {
      fl,
      n,
      sh: o.sh || '#8fb3c9',
      fr: '#f3e7d2',
      lit: o.lit,
      skip: (i, j) => j === 0 && i === dr,
    });
    if (dr >= 0 && dr < n) {
      const px = x - w / 2 + ((dr + 0.5) * w) / n;
      kit.win(0.4, 0.74, 0.04, '#f3e7d2', px, y + 0.37, z + d / 2 + 0.01);
      kit.win(0.3, 0.68, 0.06, o.dc || '#7a5540', px, y + 0.34, z + d / 2 + 0.02);
      kit.box(0.44, 0.07, 0.26, '#d9cbb2', px, y, z + d / 2 + 0.13);
    }
    if (o.chim !== 0)
      kit.box(0.24, 0.5, 0.24, '#b8705a', x + w * (o.chim || 0.28), y + h + 0.22, z - d * 0.12);
  };

  kit.haus = (x, y, z, w, fl, o = {}) => {
    const d = o.d || 1.8;
    const f = 0.56;
    const g0 = 0.82;
    const h = g0 + (fl - 1) * f;
    const st = o.st || '#eedfc2';
    const n = Math.max(3, Math.round(w / 0.52));
    const zf = z + d / 2;
    kit.box(w - 0.02, h, d, st, x, y, z);
    add('man', '#8391a3', x, y + h, z, w + 0.06, 1, d + 0.14);
    kit.box(w + 0.04, 0.08, d + 0.1, '#f8efdc', x, y + h - 0.04, z);
    kit.box(w + 0.02, 0.06, d + 0.04, '#dccba8', x, y + g0 - 0.05, z);
    for (let i = 0; i < n; i++) {
      const px = x - w / 2 + ((i + 0.5) * w) / n;
      for (let j = 1; j < fl; j++) {
        kit.win(0.2, 0.38, 0.04, '#566577', px, y + g0 + (j - 0.5) * f, zf + 0.01);
        if (j !== 1 && j !== fl - 1)
          kit.win(0.24, 0.1, 0.05, '#3b414d', px, y + g0 + (j - 0.5) * f - 0.15, zf + 0.03);
      }
      if (i % 2 === 0) {
        kit.box(0.26, 0.32, 0.3, '#8391a3', px, y + h + 0.14, zf - 0.12);
        kit.win(0.16, 0.2, 0.04, '#566577', px, y + h + 0.31, zf + 0.04);
      }
    }
    [1, fl - 1].forEach((j) => {
      kit.box(w - 0.1, 0.04, 0.16, '#f8efdc', x, y + g0 + (j - 1) * f + 0.04, zf + 0.06);
      kit.win(w - 0.1, 0.14, 0.03, '#3b414d', x, y + g0 + (j - 1) * f + 0.15, zf + 0.13);
    });
    for (let j = 1; j < fl; j++)
      for (let i = 0; i < 2; i++)
        kit.win(0.04, 0.34, 0.2, '#566577', x + w / 2, y + g0 + (j - 0.5) * f, z - d / 4 + (i * d) / 2);
    if (o.shop !== 0) {
      const k = Math.max(1, Math.round(w / 1.5));
      const C = o.aw || ['#b8433a', '#2f6f5f', '#3a5a8a', '#c9973a'];
      for (let i = 0; i < k; i++) {
        const sx = x - w / 2 + ((i + 0.5) * w) / k;
        const sw = w / k - 0.22;
        kit.win(sw, 0.52, 0.05, '#3f4b58', sx, y + 0.34, zf + 0.01);
        kit.win(sw + 0.08, 0.12, 0.07, C[(i + (o.k || 0)) % 4], sx, y + 0.66, zf + 0.02);
        if ((i + (o.k || 0)) % 2 === 0) kit.awning(sx, y + 0.6, zf + 0.02, sw, C[(i + (o.k || 0)) % 4]);
      }
    }
    kit.box(0.5, 0.42, 0.3, '#d8b894', x + w * 0.32, y + h + 0.72, z - 0.2);
    for (let i = 0; i < 3; i++)
      kit.pole(x + w * 0.32 - 0.16 + i * 0.16, y + h + 1.14, z - 0.2, 0.04, 0.16, '#c9683f');
  };

  kit.jh = (x, y, z, w, o = {}) => {
    const d = o.d || 1.9;
    const h = o.h || 1.05;
    const r = o.roof || '#454258';
    const tb = '#5a4334';
    const fl = o.fl || 1;
    const zf = z + d / 2;
    for (let j = 0; j < fl; j++) {
      const yy = y + 0.14 + j * (h + 0.34);
      const ww = w - j * 0.5;
      const dd = d - j * 0.4;
      const zz = z - j * 0.1;
      const f = zz + dd / 2;
      kit.box(ww, h, dd, '#f4ead8', x, yy, zz);
      const n = Math.max(2, Math.round(ww / 0.62));
      for (let i = 0; i <= n; i++) kit.box(0.06, h, 0.06, tb, x - ww / 2 + (i * ww) / n, yy, f);
      kit.box(ww, 0.06, 0.07, tb, x, yy + h * 0.82, f);
      for (let i = 0; i < n; i++)
        if (i !== (o.door ?? 1) || j)
          (o.lit !== 0 ? kit.lit : kit.win)(
            ww / n - 0.14,
            h * 0.52,
            0.04,
            '#ffedc4',
            x - ww / 2 + ((i + 0.5) * ww) / n,
            yy + h * 0.46,
            f + 0.01,
          );
        else
          kit.win(
            ww / n - 0.12,
            h * 0.78,
            0.04,
            '#8a6a4e',
            x - ww / 2 + ((i + 0.5) * ww) / n,
            yy + h * 0.39,
            f + 0.01,
          );
      add('eave', r, x, yy + h - 0.04, zz, ww + 0.95, 0.42, dd + 0.95);
    }
    const yt = y + 0.14 + fl * h + (fl - 1) * 0.34;
    const ww = w - (fl - 1) * 0.5;
    const dz = z - (fl - 1) * 0.1;
    add('gab', r, x, yt + 0.12, dz, ww + 0.1, 0.72, d * 0.72);
    kit.box(ww * 0.86, 0.09, 0.14, '#2f2d40', x, yt + 0.8, dz);
    kit.box(w + 0.3, 0.14, d + 0.36, '#b9a98e', x, y, z);
    kit.box(w + 0.1, 0.05, 0.34, '#a8805a', x, y + 0.14, zf + 0.16);
    reserveGround(x - w / 2 - 0.5, x + w / 2 + 0.5, z - d / 2 - 0.4, zf + 0.5);
  };
  kit.pagoda = (x, y, z, s) => {
    kit.box(3.1 * s, 0.3 * s, 3.1 * s, '#c2b59c', x, y, z);
    let yy = y + 0.3 * s;
    for (let i = 0; i < 5; i++) {
      const w = (1.75 - i * 0.2) * s;
      const h = 0.72 * s;
      kit.box(w, h, w, '#f3e6cf', x, yy, z);
      [-0.5, -0.17, 0.17, 0.5].forEach((k) =>
        kit.box(0.07 * s, h, 0.05 * s, '#c8402f', x + k * w * 0.96, yy, z + w / 2),
      );
      kit.box(w * 1.02, 0.07 * s, w * 1.02, '#c8402f', x, yy + h * 0.8, z);
      kit.win(w * 0.24, h * 0.5, 0.05, '#7a3a2c', x, yy + h * 0.36, z + w / 2 + 0.02);
      add('eave', '#454258', x, yy + h - 0.03, z, w * 1.95, 0.42 * s, w * 1.95);
      yy += h + 0.3 * s;
    }
    add('pyr', '#454258', x, yy - 0.12 * s, z, 1.1 * s, 0.5 * s, 1.1 * s);
    kit.pole(x, yy + 0.2 * s, z, 0.035 * s, 1.3 * s, '#d2a548');
    for (let i = 0; i < 4; i++)
      kit.cyl(0.12 * s - 0.015 * i, 0.035, '#d2a548', x, yy + (0.45 + i * 0.2) * s, z);
    reserveGround(x - 2.1 * s, x + 2.1 * s, z - 2.1 * s, z + 2.1 * s);
  };
  kit.toro = (x, y, z, s = 1) => {
    kit.box(0.3 * s, 0.1 * s, 0.3 * s, '#a9a69c', x, y, z);
    kit.pole(x, y, z, 0.07 * s, 0.6 * s, '#b6b3a8');
    kit.box(0.28 * s, 0.08 * s, 0.28 * s, '#a9a69c', x, y + 0.55 * s, z);
    kit.lit(0.18 * s, 0.18 * s, 0.18 * s, '#ffd58a', x, y + 0.72 * s, z);
    add('eave', '#98958b', x, y + 0.8 * s, z, 0.46 * s, 0.2 * s, 0.46 * s);
  };

  kit.room = (x, y, z, w, h, d, o = {}) => {
    const k = o.glow ? 'lit' : 'box';
    const iw = o.in || '#f3dfc0';
    const ow = o.out || '#e6b196';
    add(k, iw, x, y + h / 2, z - d / 2 + 0.05, w, h, 0.1);
    add('box', ow, x - w / 2 - 0.04, y + h / 2, z, 0.1, h, d);
    add(k, o.in2 || iw, x - w / 2 + 0.04, y + h / 2, z, 0.06, h, d - 0.04);
    add('box', ow, x + w / 2, y + h / 2, z, 0.12, h, d);
    add(k, o.floor || '#b98a5e', x, y + 0.04, z, w, 0.08, d);
    add('box', ow, x, y + h + 0.03, z, w + 0.16, 0.12, d + 0.04);
    add('box', ow, x, y + h / 2, z - d / 2 - 0.04, w, h, 0.08);
    if (y < -0.9) reserveGround(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  };
  const done = kit.done;
  kit.done = () => done();
  return wrapKit(kit);
}
