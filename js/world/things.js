import { chapter } from './chapter.js';

// landmarks made of many loose parts: [kind, x0,x1, z0,z1, y0,y1] from the start of the chapter
export const landmarkZones = {
  tournefeuille: [['church', 14.2, 20, -16.5, -11.4]],
  lockdown: [
    ['deer', 57.4, 59.2, -6.3, -4.7],
    ['deer', 59.2, 60.85, -6.3, -4.7],
    ['deer', 60.85, 62.6, -6.4, -4.7],
  ],
  bellevue: [['moon', -5, 75, -37, -35, 12, 17]],
  japan: [['shrine', 14.4, 19.6, -14.5, -10.2]],
  home: [['cat', 40.2, 41.9, -6.5, -5.5]],
  data: [
    ['creature', 5, 10, -8.3, -6.4],
    ['creature', 11.5, 16.5, -8.3, -6.4],
    ['creature', 18, 23, -8.3, -6.4],
  ],
  arena: [
    ['pig', 52, 53.3, -7.2, -5.6],
    ['sheep', 53.3, 55, -7.2, -5.6],
  ],
  music: [['guitar', 18.3, 21, -9.5, -7.7]],
  woods: [
    ['deer', 18.2, 20.2, -9.7, -8.5],
    ['deer', 20.2, 22.2, -9.7, -8.5],
    ['deer', 59.6, 61.4, -8.6, -7.4],
  ],
};

export function zoneAt(x, y, z) {
  for (const b of chapter.zones)
    if (x > b.a && x < b.b && z > b.c && z < b.d && y > b.e && y < b.f)
      return b.th || (b.th = newThing(b.k, (b.a + b.b) / 2, -1, (b.c + b.d) / 2));
  return null;
}

function newThing(k, x, y, z, o = {}) {
  const t = { k, x, y, z, p: [], o: [], r: {}, n: 0, cool: 0, g: chapter.group, ...o };
  (chapter.group.userData.things || (chapter.group.userData.things = [])).push(t);
  return t;
}

function thing(k, x, y, z, o, fn) {
  if (chapter.owner) return fn();
  chapter.owner = newThing(k, x, y, z, o);
  try {
    return fn();
  } finally {
    chapter.owner = null;
  }
}

// thousands of parts share a few meshes: skip the ones whose bounds the ray misses
const probeMesh = new THREE.Mesh();
const probeHits = [];
const probeMatrix = new THREE.Matrix4();

export function quickCast(im) {
  let bs = null;
  im.raycast = (rc, out) => {
    const n = im.count;
    if (!bs) {
      const g = im.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      const c = g.boundingSphere.center;
      const r = g.boundingSphere.radius;
      const a = im.instanceMatrix.array;
      bs = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        const o = i * 16;
        const q = (j) => a[o + j] * a[o + j] + a[o + j + 1] * a[o + j + 1] + a[o + j + 2] * a[o + j + 2];
        for (let k = 0; k < 3; k++)
          bs[i * 4 + k] = a[o + k] * c.x + a[o + 4 + k] * c.y + a[o + 8 + k] * c.z + a[o + 12 + k];
        bs[i * 4 + 3] = 1.2 * r * r * Math.max(q(0), q(4), q(8)) + 0.01;
      }
    }
    const O = rc.ray.origin;
    const D = rc.ray.direction;
    probeMesh.geometry = im.geometry;
    probeMesh.material = im.material;
    for (let i = 0; i < n; i++) {
      const x = bs[i * 4] - O.x;
      const y = bs[i * 4 + 1] - O.y;
      const z = bs[i * 4 + 2] - O.z;
      const b = x * D.x + y * D.y + z * D.z;
      if (x * x + y * y + z * z - b * b > bs[i * 4 + 3]) continue;
      im.getMatrixAt(i, probeMatrix);
      probeMesh.matrixWorld.multiplyMatrices(im.matrixWorld, probeMatrix);
      probeMesh.raycast(rc, probeHits);
      for (const h of probeHits) {
        h.instanceId = i;
        h.object = im;
        out.push(h);
      }
      probeHits.length = 0;
    }
  };
}

export function tagOwner(o) {
  const t = chapter.owner || (chapter.zones.length ? zoneAt(o.position.x, o.position.y, o.position.z) : null);
  if (t) {
    o.userData.th = t;
    t.o.push(o);
  }
}

const TREE_COLOURS = {
  fir: '#4f8a52',
  cypress: '#4a7a4c',
  pine: '#4f7a3f',
  sakura: '#f7b6c8',
  plat: '#7aa65a',
};

export function wrapKit(kit) {
  const at = (n, k, f) => {
    const o = kit[n];
    if (o && !o.w) {
      kit[n] = (...a) => {
        const [x, y, z, e] = f(a);
        return thing(k, x, y, z, e, () => o(...a));
      };
      kit[n].w = 1;
    }
  };
  for (const n of ['tree', 'fir', 'cypress', 'plat', 'sakura', 'pine', 'bush'])
    at(n, 'tree', (a) => [
      a[0],
      a[1],
      a[2],
      {
        c: typeof a[4] === 'string' ? a[4] : TREE_COLOURS[n] || '#6fae62',
        h: n === 'bush' ? 0.7 : 1.9 * a[3],
      },
    ]);
  at('man', 'man', (a) => [
    a[0],
    a[1],
    a[2],
    { h: a[4] || 0.68, c: a[3], ry: a[5] || 0, say: a[6] && a[6].say },
  ]);
  at('car', 'car', (a) => [a[0], a[4] ?? -1, a[1], { c: a[2] }]);
  for (const n of ['house', 'tls', 'haus', 'jh']) at(n, 'house', (a) => [a[0], a[1], a[2], { h: a[4] }]);
  at('toro', 'lamp', (a) => [a[0], a[1], a[2], {}]);
  at('lamp', 'lamp', (a) => [a[0], a[1], a[2], { h: a[3] || 1.7 }]);
  at('parasol', 'parasol', (a) => [a[0], a[3] ?? -1, a[1], { c: a[2] }]);
  return kit;
}

// makes what a drawing function adds to the scene answer to clicks as one thing
export function interactive(kind, draw, describe = () => ({}), place = ([x, y, z]) => [x, y, z]) {
  return (...args) => thing(kind, ...place(args), describe(args), () => draw(...args));
}

export function onGround(args) {
  return [args[1], -1, args[2]];
}

export function atOrigin() {
  return [0, -1, 0];
}
