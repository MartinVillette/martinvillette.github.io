import { flatMaterial, paperMaterial, swayingMaterial } from './materials.js';
import { chapter } from './chapter.js';
import { reserveGround } from './parts.js';
import { getKitGeometries } from './kit.js';
import { quickCast, zoneAt } from './things.js';

export function triangleGeometry(F) {
  const p = [];
  const u = [];
  F.forEach((f) => {
    for (let i = 1; i < f.length - 1; i++)
      [f[0], f[i], f[i + 1]].forEach((v) => {
        p.push(...v);
        u.push(v[0] + v[2], v[1]);
      });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.computeVertexNormals();
  return g;
}

// slate roofs on a 1x1x1 footprint: r = half ridge length; mansard = steep lower slope, flatter top
function roofGeometry(r, mans) {
  const a = [-0.5, 0, 0.5];
  const b = [0.5, 0, 0.5];
  const c = [0.5, 0, -0.5];
  const d = [-0.5, 0, -0.5];
  const l = [-r, 1, 0];
  const k = [r, 1, 0];
  if (!mans)
    return triangleGeometry([
      [a, b, k, l],
      [c, d, l, k],
      [b, c, k],
      [d, a, l],
    ]);
  const A = [-0.43, 0.68, 0.36];
  const B = [0.43, 0.68, 0.36];
  const C = [0.43, 0.68, -0.36];
  const D = [-0.43, 0.68, -0.36];
  const L = [-0.33, 1, 0];
  const K = [0.33, 1, 0];
  return triangleGeometry([
    [a, b, B, A],
    [b, c, C, B],
    [c, d, D, C],
    [d, a, A, D],
    [A, B, K, L],
    [C, D, L, K],
    [B, C, K],
    [D, A, L],
  ]);
}

let batchGeometries = null;

export function createBatcher() {
  batchGeometries = batchGeometries || {
    box: new THREE.BoxGeometry(1, 1, 1),
    win: new THREE.BoxGeometry(1, 1, 1),
    hip: roofGeometry(0.3),
    gab: roofGeometry(0.47),
    man: roofGeometry(0, 1),
    pyr: roofGeometry(0),
    ball: new THREE.IcosahedronGeometry(1, 0),
    leaf: new THREE.IcosahedronGeometry(1, 0),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 10),
    spire: new THREE.ConeGeometry(1, 1, 8),
    trunk: new THREE.CylinderGeometry(0.7, 1, 1, 5),
  };
  const M = new Map();
  const d = new THREE.Object3D();
  const add = (k, c, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => {
    const id = k + c;
    if (!M.has(id)) M.set(id, { k, c, l: [] });
    d.position.set(x, y, z);
    d.rotation.set(rx, ry, rz);
    d.scale.set(sx, sy, sz);
    d.updateMatrix();
    const m = d.matrix.clone();
    m.th = chapter.owner || (chapter.zones.length ? zoneAt(x, y, z) : null);
    M.get(id).l.push(m);
  };
  const B = {
    add,
    box: (w, h, dp, c, x, y, z) => {
      if (y < -0.9 && w * dp > 0.5) reserveGround(x - w / 2, x + w / 2, z - dp / 2, z + dp / 2);
      add('box', c, x, y + h / 2, z, w, h, dp);
    },
    win: (w, h, dp, c, x, y, z) => add('win', c, x, y, z, w, h, dp),
    cyl: (r, h, c, x, y, z) => add('cyl', c, x, y + h / 2, z, r, h, r),
    spire: (r, h, c, x, y, z) => add('spire', c, x, y + h / 2, z, r, h, r),
    tree(x, y, z, s, c) {
      add('trunk', '#8a5a3c', x, y + 0.45 * s, z, 0.12 * s, 0.9 * s, 0.12 * s);
      add('leaf', c, x, y + 1.4 * s, z, 0.78 * s, 0.85 * s, 0.78 * s, x);
      add('leaf', c, x + 0.45 * s, y + 1.1 * s, z + 0.15 * s, 0.5 * s, 0.5 * s, 0.5 * s, x * 2);
    },
    house(x, y, z, w, h, dp, wall, o = {}) {
      const roof = o.roof || '#4c5563';
      const rh = o.rh || 0.9;
      B.box(w, h, dp, wall, x, y, z);
      add(o.kind || 'gab', roof, x, y + h, z, w + 0.16, rh, dp + 0.2);
      const fl = o.fl || Math.max(1, Math.round(h / 0.62));
      const n = o.n || Math.max(2, Math.round(w / 0.52));
      const sy = h / fl;
      for (let j = 0; j < fl; j++) {
        for (let i = 0; i < n; i++) {
          const door = j === 0 && i === n >> 1 && !o.nodoor;
          B.win(
            0.19,
            door ? sy * 0.72 : sy * 0.5,
            0.05,
            door ? '#7a5540' : '#50606f',
            x - w / 2 + ((i + 0.5) * w) / n,
            y + j * sy + (door ? sy * 0.36 : sy * 0.54),
            z + dp / 2 + 0.01,
          );
        }
        for (let i = 0; i < 2; i++)
          B.win(
            0.05,
            sy * 0.5,
            0.19,
            '#50606f',
            x + w / 2 + 0.01,
            y + (j + 0.54) * sy,
            z - dp / 4 + (i * dp) / 2,
          );
      }
      if (o.dorm)
        for (let i = 0; i < o.dorm; i++) {
          const dx = x - w / 2 + ((i + 0.5) * w) / o.dorm;
          const dy = y + h + rh * 0.12;
          const dz = z + dp / 2 - 0.16;
          B.box(0.26, 0.34, 0.36, wall, dx, dy, dz);
          B.win(0.15, 0.2, 0.04, '#50606f', dx, dy + 0.18, dz + 0.19);
          add('pyr', roof, dx, dy + 0.34, dz, 0.34, 0.18, 0.44);
        }
      if (o.chim !== 0)
        B.box(
          0.16,
          0.5,
          0.2,
          o.brick || '#c9a78c',
          x + w * (o.chim || 0.3),
          y + h + rh * 0.62,
          z - dp * 0.08,
        );
    },
    done() {
      const K = new Map();
      const cc = new THREE.Color();
      M.forEach(({ k, c, l }) => {
        if (!K.has(k)) K.set(k, { k, n: 0, L: [] });
        const e = K.get(k);
        e.n += l.length;
        e.L.push([c, l]);
      });
      K.forEach(({ k, n, L }) => {
        const W = '#fffffe';
        const im = new THREE.InstancedMesh(
          batchGeometries[k] || getKitGeometries()[k],
          k === 'leaf'
            ? swayingMaterial(W, 0.05, 0.9)
            : k === 'cyp'
              ? swayingMaterial(W, 0.05, 0.5)
              : k === 'lit' || k === 'bulb'
                ? flatMaterial(W)
                : paperMaterial(W),
          n,
        );
        let i = 0;
        const ths = [];
        L.forEach(([c, l]) => {
          cc.set(c);
          l.forEach((m) => {
            im.setMatrixAt(i, m);
            if (m.th) {
              ths[i] = m.th;
              m.th.p.push([im, i, m]);
            }
            im.setColorAt(i++, cc);
          });
        });
        im.userData.ths = ths;
        quickCast(im);
        im.castShadow = !['win', 'lit', 'bulb', 'arch'].includes(k);
        im.receiveShadow = k !== 'lit' && k !== 'bulb';
        im.frustumCulled = false;
        chapter.group.add(im);
      });
    },
  };
  return B;
}
