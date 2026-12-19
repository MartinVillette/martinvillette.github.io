import { paperMap } from './materials.js';

const stillMaterials = new Map();
export const sharedMaterials = new Set();

function stillMaterial(m) {
  const k = [m.roughness, m.metalness, m.side, m.flatShading ? 1 : 0, m.map ? 1 : 0, m.type[4]].join();
  let r = stillMaterials.get(k);
  if (!r) {
    r = m.clone();
    r.color.set('#ffffff');
    r.vertexColors = true;
    stillMaterials.set(k, r);
    sharedMaterials.add(r);
  }
  return r;
}

export function mergeStillParts(g) {
  const no = new Set();
  (g.userData.things || []).forEach((t) => t.o.forEach((o) => no.add(o)));
  (g.userData.pv || []).forEach((p) => p && p.isObject3D && no.add(p));
  const L = [];
  (function walk(o) {
    for (const c of o.children) {
      if (no.has(c) || c.userData.th || c.userData.item || c.visible === false) continue;
      if (c.isMesh && !c.isInstancedMesh && !Array.isArray(c.material) && !c.children.length) {
        const m = c.material;
        if (
          (m.type === 'MeshStandardMaterial' || m.type === 'MeshBasicMaterial') &&
          !m.transparent &&
          !m.vertexColors &&
          (!m.map || m.map === paperMap) &&
          !m.emissiveMap &&
          !(m.emissive && m.emissive.getHex()) &&
          !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') &&
          !c.customDepthMaterial &&
          !c.renderOrder &&
          c.geometry.attributes.position &&
          !c.geometry.morphAttributes.position &&
          m.blending === THREE.NormalBlending &&
          m.depthWrite &&
          m.fog !== false
        )
          L.push(c);
      }
      walk(c);
    }
  })(g);
  if (L.length < 3) return;
  g.updateMatrixWorld(true);
  const see = (o) => {
    while (o && o !== g) {
      if (!o.visible) return 0;
      o = o.parent;
    }
    return 1;
  };
  const snap = (o) =>
    [
      ...o.matrixWorld.elements.map((v) => Math.round(v * 2e3)),
      o.material.color.getHex(),
      o.material.opacity,
      see(o),
      o.geometry.uuid,
    ].join();
  const A = L.map(snap);
  const ok = L.map(() => true);
  for (const t of [0.7, 3.1, 8.3, 17.9, 41.3]) {
    for (const a of g.userData.an) a(t, 0.016);
    g.updateMatrixWorld(true);
    L.forEach((o, i) => {
      if (ok[i] && snap(o) !== A[i]) ok[i] = false;
    });
  }
  const B = new Map();
  const v = new THREE.Vector3();
  const n3 = new THREE.Matrix3();
  L.forEach((o, i) => {
    if (!ok[i]) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    v.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
    const big = o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > 12;
    const m = stillMaterial(o.material);
    const k =
      m.uuid +
      (o.castShadow ? 1 : 0) +
      (o.receiveShadow ? 1 : 0) +
      (o.frustumCulled ? 1 : 0) +
      (big ? 'b' : Math.floor((v.x - (g.userData.c ? g.userData.c.x0 : 0)) / 24));
    let b = B.get(k);
    if (!b) B.set(k, (b = { m, o, L: [] }));
    b.L.push(o);
  });
  for (const b of B.values()) {
    if (b.L.length < 2) continue;
    let nv = 0;
    let ni = 0;
    for (const o of b.L) {
      const e = o.geometry;
      nv += e.attributes.position.count;
      ni += e.index ? e.index.count : e.attributes.position.count;
    }
    const P = new Float32Array(nv * 3);
    const M = new Float32Array(nv * 3);
    const C = new Float32Array(nv * 3);
    const V = new Float32Array(nv * 2);
    const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let p = 0;
    let q = 0;
    for (const o of b.L) {
      const e = o.geometry;
      if (!e.attributes.normal) e.computeVertexNormals();
      const ps = e.attributes.position;
      const ns = e.attributes.normal;
      const uv = e.attributes.uv;
      const w = o.matrixWorld;
      const fl = w.determinant() < 0;
      const c = o.material.color;
      const b0 = p;
      n3.getNormalMatrix(w);
      for (let i = 0; i < ps.count; i++, p++) {
        v.fromBufferAttribute(ps, i).applyMatrix4(w);
        P[p * 3] = v.x;
        P[p * 3 + 1] = v.y;
        P[p * 3 + 2] = v.z;
        v.fromBufferAttribute(ns, i).applyMatrix3(n3).normalize();
        M[p * 3] = v.x;
        M[p * 3 + 1] = v.y;
        M[p * 3 + 2] = v.z;
        C[p * 3] = c.r;
        C[p * 3 + 1] = c.g;
        C[p * 3 + 2] = c.b;
        if (uv) {
          V[p * 2] = uv.getX(i);
          V[p * 2 + 1] = uv.getY(i);
        }
      }
      const n = e.index ? e.index.count : ps.count;
      const at = e.index ? (i) => e.index.getX(i) : (i) => i;
      for (let i = 0; i < n; i += 3) {
        I[q++] = b0 + at(i);
        I[q++] = b0 + at(fl ? i + 2 : i + 1);
        I[q++] = b0 + at(fl ? i + 1 : i + 2);
      }
      o.parent.remove(o);
    }
    const e = new THREE.BufferGeometry();
    e.setAttribute('position', new THREE.BufferAttribute(P, 3));
    e.setAttribute('normal', new THREE.BufferAttribute(M, 3));
    e.setAttribute('color', new THREE.BufferAttribute(C, 3));
    e.setAttribute('uv', new THREE.BufferAttribute(V, 2));
    e.setIndex(new THREE.BufferAttribute(I, 1));
    const m = new THREE.Mesh(e, b.m);
    m.castShadow = b.o.castShadow;
    m.receiveShadow = b.o.receiveShadow;
    m.frustumCulled = b.o.frustumCulled;
    m.matrixAutoUpdate = false;
    m.userData.still = 1;
    g.add(m);
  }
}

// a button or a hat has no shadow anyone could see
export function trimShadows(g) {
  const s = new THREE.Vector3();
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || !o.castShadow || o.userData.still) return;
    const e = o.geometry;
    if (!e.boundingSphere) e.computeBoundingSphere();
    if ((e.boundingSphere.radius * s.setFromMatrixScale(o.matrixWorld).length()) / 1.732 < 0.13)
      o.castShadow = false;
  });
}
