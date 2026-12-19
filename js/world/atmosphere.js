import { reducedMotion } from '../core/config.js';
import { clamp, lerp, smoothstep } from '../core/util.js';
import { state } from '../core/state.js';
import { scene, skyGeometry, skyLight, sunLight } from './stage.js';
import { uniforms } from './materials.js';
import { environment, setEnvironmentAt } from './environment.js';
import { chapter } from './chapter.js';
import { chapterGroups, pins } from './parts.js';
import { view } from '../ui/camera-panel.js';

// wind, sky colours, fog and lights for where the plane is
export function updateAtmosphere(turbulence) {
  const wind = 1 + Math.min(Math.abs(state.velocity), 30) * 0.035 + turbulence * 2;
  uniforms.uTime.value = state.time;
  uniforms.uWind.value = reducedMotion ? 0.4 : lerp(uniforms.uWind.value, wind, 0.05);

  setEnvironmentAt(state.cameraX);
  const { top, bot: horizon } = environment;
  const skyColours = skyGeometry.attributes.color;
  [top, top, horizon, horizon].forEach((c, i) => skyColours.setXYZ(i, c.r, c.g, c.b));
  skyColours.needsUpdate = true;

  const extraDistance = view.dist * state.cameraZoom - 14;
  scene.fog.color.copy(horizon);
  scene.fog.near = environment.fn + extraDistance;
  scene.fog.far = environment.ff + extraDistance;
  skyLight.color.copy(environment.hemi);
  skyLight.intensity = environment.hi;
  sunLight.color.copy(environment.dir);
  sunLight.intensity = environment.di;
}

// only the chapters around the plane are drawn and animated
export function updateChapters(dt) {
  for (const group of chapterGroups) {
    const { lo, hi, an: animations } = group.userData;
    group.visible = lo < state.cameraX + 70 && hi > state.cameraX - 115;
    if (group.visible) for (const animate of animations) animate(state.time, dt);
  }
}

export function updatePins(turbulence) {
  const yaw = (view.yaw * Math.PI) / 180;
  for (const pin of pins) {
    if (!pin.parent.visible) continue;
    const { ph: phase, inner, item } = pin.userData;
    const highlighted = state.hovered === item || (state.focusItem === item && state.focusAmount > 0.5);
    pin.rotation.z = Math.sin(state.time * 0.9 + phase) * 0.035 * (1 + turbulence * 4);
    inner.rotation.y = yaw * 0.6 + Math.sin(state.time * 0.6 + phase) * 0.14;
    inner.scale.setScalar(lerp(inner.scale.x, highlighted ? 1.72 : 1.55, 0.2));
  }
}

// moves between the landing page in the sky (1) and the flight (0); returns the vertical speed
export function updateSky(now, dt) {
  const move = state.skyMove;
  if (move) {
    const k = reducedMotion ? 1 : clamp((now - move.t0) / move.d, 0, 1);
    state.skyLevel = lerp(move.a, move.b, smoothstep(k));
    if (k >= 1) state.skyMove = null;
  }
  if (chapter.frontRange) chapter.frontRange.position.y = -34 * state.skyLevel;
  const climb = (state.skyLevel - state.previousSky) / dt;
  state.previousSky = state.skyLevel;
  return climb;
}
