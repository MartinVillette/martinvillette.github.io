import { state } from '../core/state.js';
import { camera, scene } from './stage.js';
import { chapter } from './chapter.js';
import { chapterGroups } from './parts.js';
import { addSwimmer, swimmer } from './water.js';
import { plantFlower } from './garden.js';
import { reactToTouch } from './touch-reactions.js';
import { speak } from '../ui/speech.js';
import { unlockSecret } from '../ui/secrets.js';
import { getLine } from '../ui/dialogue.js';

export const raycaster = new THREE.Raycaster();
export const pointer = new THREE.Vector2(0, 0);
export const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1);
export const probePoint = new THREE.Vector3();
export const pointerLean = { x: 0, y: 0 };
const isWater = (object) => object.material?.customProgramCacheKey?.() === 'water';

function isPartOfPin(object) {
  for (let o = object; o; o = o.parent) if (o.userData.item) return true;
  return false;
}

function isTouchable(object) {
  if (!object.isMesh || isPartOfPin(object)) return false;
  const material = Array.isArray(object.material) ? object.material[0] : object.material;
  if (material.visible === false || material.type === 'ShaderMaterial') return false;
  if (material.blending === THREE.AdditiveBlending) return false;
  if (material.transparent && material.opacity < 0.9) return false;
  return !(object.isInstancedMesh && material.side === THREE.DoubleSide);
}

export function touchableMeshes(group) {
  const { userData } = group;
  if (!userData.hit) {
    userData.hit = [];
    group.traverse((object) => isTouchable(object) && userData.hit.push(object));
  }
  return userData.hit;
}

const isClose = ({ visible, userData }) =>
  visible && userData.lo < state.cameraX + 34 && userData.hi > state.cameraX - 34;

function thingOf(hit) {
  const { object, instanceId } = hit;
  if (object.isInstancedMesh) return object.userData.ths?.[instanceId] || null;
  for (let o = object; o; o = o.parent) if (o.userData.th) return o.userData.th;
  return null;
}

// the first thing under the pointer, with nothing seen through walls
export function thingUnder(point) {
  raycaster.setFromCamera(point, camera);
  const groups = chapterGroups.filter((group) => group !== chapter.frontRange && isClose(group));
  const hit = raycaster.intersectObjects(groups.flatMap(touchableMeshes), false)[0];
  if (!hit) return null;
  let group = hit.object;
  while (group.parent && group.parent !== scene) group = group.parent;
  return { h: hit, th: thingOf(hit), g: group };
}

function touchWater(point, sceneName) {
  if (sceneName === 'luxembourg' && !swimmer && Math.abs(point.z) < 14) {
    addSwimmer('mermaid', point.x, -0.95, point.z);
    unlockSecret('mermaid');
    setTimeout(() => speak(getLine('mermaid'), point.x, 1.15, point.z, null, 'mer'), 700);
    return;
  }
  addSwimmer('fish', point.x, point.y, point.z);
  unlockSecret('fish');
}

function isOpenGround({ object, face, point }, group) {
  if (object.isInstancedMesh || !face || point.z <= -13 || point.y >= 3) return false;
  if (face.normal.clone().transformDirection(object.matrixWorld).y <= 0.55) return false;
  const reserved = group.userData.pv || [];
  return !reserved.some(([x0, x1, z0, z1]) => point.x > x0 && point.x < x1 && point.z > z0 && point.z < z1);
}

export function touchThing(pointerPosition) {
  const found = thingUnder(pointerPosition);
  if (!found) return false;
  const { h: hit, th: thing, g: group } = found;
  const sceneName = group.userData.c?.scene;
  if (thing) return reactToTouch(thing, hit.point, sceneName);
  if (isWater(hit.object)) {
    touchWater(hit.point, sceneName);
    return true;
  }
  if (!sceneName || sceneName === 'desk' || !isOpenGround(hit, group)) return false;
  plantFlower(group, hit.point);
  return true;
}
