import { state } from '../core/state.js';
import { camera, renderer, scene, sunLight } from './stage.js';
import { chapterGroups } from './parts.js';
import { scrapMesh, sparkMesh } from './confetti.js';
import { touchableMeshes } from './touch.js';

const LIGHT_DIRECTION = new THREE.Vector3(-16, -16, -26).normalize();
const lightRight = new THREE.Vector3().crossVectors(LIGHT_DIRECTION, new THREE.Vector3(0, 1, 0)).normalize();
const lightUp = new THREE.Vector3().crossVectors(lightRight, LIGHT_DIRECTION);
const lightCentre = new THREE.Vector3();
let lastShadowTime = 0;
let shadowInterval = 2;
let lightOffset = 0;

// the light moves by whole shadow pixels, so edges of shadows stay put while flying
export function moveSun(yw, dt) {
  const sz = sunLight.shadow.mapSize.x;
  const tx = 76 / sz;
  const ty = 48 / sz;
  const qx = tx * Math.round(2.4 / tx);
  const qy = ty * Math.round(2.4 / ty);
  lightOffset += ((yw < 0 ? 16 : 0) - lightOffset) * (1 - Math.exp(-dt * 4));
  if (Math.abs((yw < 0 ? 16 : 0) - lightOffset) < 0.05) lightOffset = yw < 0 ? 16 : 0;
  lightCentre.set(state.cameraX - 10 + lightOffset, 0, -8);
  const a = Math.round(lightCentre.dot(lightRight) / qx);
  const b = Math.round(lightCentre.dot(lightUp) / qy);
  const c = Math.round(lightCentre.dot(LIGHT_DIRECTION) / 4);
  const k = a + ',' + b + ',' + c;
  if (k !== state.lightKey) {
    state.lightKey = k;
    sunLight.target.position
      .set(0, 0, 0)
      .addScaledVector(lightRight, a * qx)
      .addScaledVector(lightUp, b * qy)
      .addScaledVector(LIGHT_DIRECTION, c * 4);
    sunLight.position.copy(sunLight.target.position).addScaledVector(LIGHT_DIRECTION, -34.5);
    return true;
  }
  return false;
}

export function updateShadow(moved) {
  const n = performance.now();
  if (n - lastShadowTime >= shadowInterval * 15) {
    lastShadowTime = n;
    renderer.shadowMap.needsUpdate = true;
  }
}

// parts of a chapter that are out of sight are not drawn
const viewFrustum = new THREE.Frustum();
const viewMatrix = new THREE.Matrix4();

function measureParts(g) {
  const L = (g.userData.cull = []);
  const b = new THREE.Box3();
  const m = new THREE.Matrix4();
  const s = new THREE.Sphere();
  for (const o of g.children)
    if (o.isInstancedMesh && o.userData.ths && o.count) {
      const ge = o.geometry;
      if (!ge.boundingSphere) ge.computeBoundingSphere();
      b.makeEmpty();
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m);
        s.copy(ge.boundingSphere).applyMatrix4(m);
        b.expandByPoint(lightCentre.copy(s.center).addScalar(s.radius));
        b.expandByPoint(lightCentre.copy(s.center).addScalar(-s.radius));
      }
      b.expandByScalar(2.5);
      L.push({ o, b: b.clone() });
    }
}

export function cullParts() {
  camera.updateMatrixWorld();
  viewMatrix.multiplyMatrices(camera.projectionMatrix, viewMatrix.copy(camera.matrixWorld).invert());
  viewFrustum.setFromProjectionMatrix(viewMatrix);
  for (const g of chapterGroups)
    if (g.visible && g.userData.cull)
      for (const c of g.userData.cull) c.o.visible = viewFrustum.intersectsBox(c.b);
}

// if the machine cannot keep up, draw fewer pixels: one step at a time, and only while it helps
const basePixelRatio = Math.min(devicePixelRatio, Math.min(innerWidth, innerHeight) < 700 ? 1.35 : 1.75);

const qualityTiers = [
  [1, 2],
  [0.8, 3],
  [0.66, 3],
  [0.54, 4],
];

let qualityTier = 0;
let paceTime = 0;
let paceFrames = 0;
let previousPace = 0;
let lastFrameTime = 0;
let paceSettled = false;

function setQuality(k) {
  qualityTier = k;
  shadowInterval = qualityTiers[k][1];
  renderer.setPixelRatio(Math.max(0.6, basePixelRatio * qualityTiers[k][0]));
  state.lightKey = '';
}

export function watchPace(raw) {
  if (paceSettled || raw > 0.25 || document.hidden) {
    paceTime = paceFrames = 0;
    return;
  }
  const one = raw > 0.07 && lastFrameTime < 0.05;
  lastFrameTime = raw;
  if (one) return;
  paceTime += raw;
  if (++paceFrames < 100) return;
  const avg = (paceTime / paceFrames) * 1000;
  paceTime = paceFrames = 0;
  if (previousPace) {
    if (avg > previousPace * 0.94) {
      setQuality(Math.max(0, qualityTier - 1));
      paceSettled = true;
      return;
    }
    previousPace = 0;
  }
  if (avg > 22.5 && qualityTier < qualityTiers.length - 1) {
    previousPace = avg;
    setQuality(qualityTier + 1);
    paceFrames = -20;
    paceTime = 0;
  }
}

// everything a first click or a first glance needs is made ready while loading
export function prepareParts(g) {
  measureParts(g);
  const rc = new THREE.Raycaster(new THREE.Vector3(0, 900, 0), new THREE.Vector3(0, 1, 0));
  const o = [];
  for (const m of touchableMeshes(g)) {
    const ge = m.geometry;
    if (!ge.boundingSphere) ge.computeBoundingSphere();
    if (m.isInstancedMesh) m.raycast(rc, o);
  }
}

export function prepareEffects() {
  const z = new THREE.Matrix4().makeScale(0, 0, 0);
  const L = [];
  for (const m of [scrapMesh, sparkMesh]) {
    m.setMatrixAt(0, z);
    m.count = 1;
  }
  const r = new THREE.Mesh(
    new THREE.RingGeometry(0.86, 1, 28),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }),
  );
  r.position.set(camera.position.x, camera.position.y, camera.position.z - 5);
  r.frustumCulled = false;
  scene.add(r);
  L.push(r);
  return () => {
    scrapMesh.count = sparkMesh.count = 0;
    L.forEach((m) => {
      scene.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    });
  };
}
