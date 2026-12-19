import { reducedMotion } from '../core/config.js';
import { state } from '../core/state.js';
import { SKY_HEIGHT, camera, skyDome } from './stage.js';
import { plane } from './plane.js';
import { cullParts, moveSun, updateShadow } from './performance.js';
import { view } from '../ui/camera-panel.js';

const spot = new THREE.Vector3();

// follows the plane, leaning a little towards the project in focus
export function placeCamera(dt, pose, turbulence, climb) {
  const t = state.time;
  const yaw = (view.yaw * Math.PI) / 180;
  const tilt = (view.tilt * Math.PI) / 180;
  const item = state.focusItem;
  const lean = item ? state.focusAmount : 0;
  const shake = reducedMotion ? 0 : turbulence * 0.07;
  const distance = view.dist * state.cameraZoom * (1 - 0.1 * lean);
  const skyHeight = state.skyLevel * SKY_HEIGHT;

  const x = state.cameraX + 0.4 + (item ? (item.x - state.cameraX - 0.4) * 0.35 * lean : 0);
  const y = 3.5 + (pose.y - 3.4) * 0.2 + (item ? (item.y - 3.5) * 0.3 * lean : 0) + skyHeight;
  const z = -1.5;
  camera.position.set(
    x + Math.sin(yaw) * Math.cos(tilt) * distance + Math.sin(t * 23) * shake,
    y + Math.sin(tilt) * distance + Math.sin(t * 31) * shake,
    z + Math.cos(yaw) * Math.cos(tilt) * distance,
  );
  camera.lookAt(x, y, z);
  camera.updateMatrixWorld();

  plane.position.set(pose.x, pose.y + skyHeight + climb * (climb < 0 ? 0.95 : 1.5), 4);
  if (state.skyLevel > 0) holdLoaderSpot(climb);

  updateShadow(moveSun(yaw, dt));
  cullParts();
  skyDome.position.set(state.cameraX - Math.sin(yaw) * 110, camera.position.y - 105 * state.skyLevel, -78);
}

// in the sky the plane stays where the loading screen folded it (planeSpot comes from loader.js)
function holdLoaderSpot(climb) {
  const [x, y, z] = planeSpot().c;
  const hover = reducedMotion ? 0 : Math.sin(state.time * 1.1) * 0.05 * state.wobble;
  spot
    .set(x, y + hover + climb * (climb < 0 ? 0.76 : 1.2), z)
    .applyQuaternion(camera.quaternion)
    .add(camera.position);
  plane.position.lerp(spot, state.skyLevel);
}
