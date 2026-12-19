import { PIXELS_PER_UNIT } from '../core/config.js';
import { $ } from '../core/util.js';
import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { flightEnd } from '../core/flights.js';
import { camera, renderer } from '../world/stage.js';
import { uniforms } from '../world/materials.js';
import { hintEl } from './elements.js';
import { progressEl } from './progress.js';

export const updateHint = () => {
  const tch = matchMedia('(hover:none)').matches;
  hintEl.classList.toggle('tch', tch);
  hintEl.querySelector('span').textContent = translate(
    tch ? 'Swipe up to fly, tap the scenery' : 'Scroll to fly, click the scenery',
  );
};

updateHint();

export function resize() {
  state.width = innerWidth;
  state.height = innerHeight;
  state.progressWidth = progressEl.clientWidth;
  uniforms.uPx.value = renderer.getPixelRatio();
  renderer.setSize(state.width, state.height, false);
  camera.aspect = state.width / state.height;
  state.cameraZoom = camera.aspect < 1 ? 1 + (1 - camera.aspect) * 1.1 : 1;
  camera.updateProjectionMatrix();
  $('#spacer').style.height = flightEnd * PIXELS_PER_UNIT + state.height + 'px';
  state.planeOffset = camera.aspect < 0.8 ? 0.9 : camera.aspect < 1 ? -0.3 : -1;
}

addEventListener('resize', resize);
