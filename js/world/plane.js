import { random } from '../core/util.js';
import { scene } from './stage.js';

// plane
export let planePaper;
export const PLANE_WHITE = new THREE.Color('#dedbd3');
export const PLANE_GOLD = new THREE.Color('#e3a92f');
export const plane = new THREE.Group();
export const planeYaw = new THREE.Group();
export const planePitch = new THREE.Group();
export const planeRoll = new THREE.Group();

plane.position.set(0, -50, 0);

plane.add(planeYaw);

planeYaw.add(planePitch);

planePitch.add(planeRoll);

{
  const Nn = [1.3, 0, 0];
  const A = [-0.9, 0, 0];
  const ML = [-0.9, 0.05, 0.34];
  const WL = [-0.85, 0.16, 0.82];
  const MR = [-0.9, 0.05, -0.34];
  const WR = [-0.85, 0.16, -0.82];
  const K = [-0.9, -0.34, 0];
  const pg = new THREE.BufferGeometry();
  pg.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([Nn, A, ML, Nn, ML, WL, Nn, MR, A, Nn, WR, MR, Nn, K, A].flat(), 3),
  );
  pg.computeVertexNormals();
  const pm = new THREE.Mesh(
    pg,
    new THREE.MeshStandardMaterial({
      color: '#dedbd3',
      roughness: 0.9,
      flatShading: true,
      side: THREE.DoubleSide,
    }),
  );
  pm.castShadow = true;
  pm.userData.plane = 1;
  planeRoll.add(pm);
  planePaper = pm.material;
}

plane.scale.setScalar(1.1);

plane.visible = false;

scene.add(plane);

export const speedLines = [...Array(9)].map(() => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.025),
    new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
    }),
  );
  scene.add(m);
  return { m, u: random() * 12 - 6, y: random() * 2.4 - 1.2, z: random() * 2 - 1 };
});
