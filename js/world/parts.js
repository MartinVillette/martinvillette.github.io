import { flatMaterial, paperMaterial, swayingMaterial } from './materials.js';
import { chapter } from './chapter.js';
import { tagOwner } from './things.js';

export const reserveGround = (a, b, z0, z1) =>
  chapter.reserved.push([Math.min(a, b), Math.max(a, b), Math.min(z0, z1), Math.max(z0, z1)]);

export const isGroundFree = (x, z, m = 0) => {
  for (const r of chapter.reserved)
    if (x > r[0] - m && x < r[1] + m && z > r[2] - m && z < r[3] + m) return false;
  return true;
};

export const chapterGroups = [];
export const pins = [];
export const yearMarks = [];

export function addMesh(geo, c, x, y, z, o = {}) {
  const m = new THREE.Mesh(geo, o.m || (o.basic ? flatMaterial(c) : paperMaterial(c)));
  m.position.set(x, y, z);
  if (!o.basic) {
    m.castShadow = o.cast !== false;
    m.receiveShadow = true;
  }
  (o.p || chapter.group).add(m);
  if (!o.p || o.p === chapter.group) tagOwner(m);
  return m;
}

export function addPolygon(P, z, c, d = 0.35) {
  const s = new THREE.Shape();
  s.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) s.lineTo(P[i][0], P[i][1]);
  return addMesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, 0, 0, z);
}

export const addBox = (w, h, d, c, x, y, z, o) => addMesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, o);
export const unitBox = addBox;

export const addCylinder = (r1, r2, h, n, c, x, y, z, o) =>
  addMesh(new THREE.CylinderGeometry(r1, r2, h, n), c, x, y, z, o);

export const addCone = (r, h, n, c, x, y, z, o) => addMesh(new THREE.ConeGeometry(r, h, n), c, x, y, z, o);
export const addBall = (r, c, x, y, z, o) => addMesh(new THREE.IcosahedronGeometry(r, 0), c, x, y, z, o);

export function addPrism(w, h, d, c, x, y, z, o) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  return addMesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, x, y, z - d / 2, o);
}

export function addGroup(x, y, z, p) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  (p || chapter.group).add(g);
  if (!p || p === chapter.group) tagOwner(g);
  return g;
}

export const addSway = (c, lift) => ({ m: swayingMaterial(c, 0.07, lift) });

export function addInstances(geo, material, list) {
  const im = new THREE.InstancedMesh(geo, material, list.length);
  const d = new THREE.Object3D();
  list.forEach((p, i) => {
    d.position.set(p[0], p[1], p[2]);
    d.rotation.set(0, 0, 0);
    d.scale.setScalar(p[3] || 1);
    d.updateMatrix();
    im.setMatrixAt(i, d.matrix);
  });
  chapter.group.add(im);
  return im;
}
