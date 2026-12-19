import { state } from '../core/state.js';
import { camera, renderer, scene } from '../world/stage.js';
import { updateAtmosphere, updateChapters, updatePins, updateSky } from '../world/atmosphere.js';
import { placeCamera } from '../world/camera-motion.js';
import { movePlane, moveSpeedLines } from '../world/plane-motion.js';
import { updateWorld } from '../world/life.js';
import { watchPace } from '../world/performance.js';
import { advanceAutoplay, followScroll, turbulenceAt } from './flight-motion.js';
import { updateFocusLabel, updateFocusTarget, updateOpenCard } from './focus-label.js';
import { updateChapterTitle, updateEnding, updateProgress, updateSubtitle } from './flight-overlay.js';
import { updateYearLabels } from './year-labels.js';
import { updateSpeech } from './speech.js';

const RUSH_SPEED = 26;

export function loop(now) {
  requestAnimationFrame(loop);
  const elapsed = (now - state.lastFrame) / 1000;
  const dt = Math.min(0.05, Math.max(0.001, elapsed));
  state.lastFrame = now;
  if (state.paused) return;
  if (state.started && !state.boarding && state.introStart === -2) watchPace(elapsed);
  state.time += dt;

  if (state.autoplay) advanceAutoplay(dt);
  followScroll(dt);
  const rushing = Math.abs(state.velocity) > RUSH_SPEED;
  const { voidLevel, turbulence } = turbulenceAt(state.cameraX);

  updateAtmosphere(turbulence);
  updateChapters(dt);
  updatePins(turbulence);
  updateOpenCard();
  updateFocusTarget(dt, rushing);

  const climb = updateSky(now, dt);
  const pose = movePlane(now, dt, turbulence, climb);
  placeCamera(dt, pose, turbulence, climb);
  moveSpeedLines(dt, pose, turbulence);

  updateProgress();
  updateChapterTitle(now, rushing);
  updateSubtitle();
  updateYearLabels(now, dt);
  updateFocusLabel();
  updateEnding(now, voidLevel);
  updateWorld(now, dt);
  updateSpeech(now);

  const loaderVisible = document.getElementById('loader');
  if (!state.skyReady || state.started || state.landingOpen || !loaderVisible) renderer.render(scene, camera);
  state.skyReady = true;
}
