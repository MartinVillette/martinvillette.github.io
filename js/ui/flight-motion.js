import { PIXELS_PER_UNIT, reducedMotion } from '../core/config.js';
import { clamp, lerp } from '../core/util.js';
import { state } from '../core/state.js';
import { flightEnd, subtitles, voidStart } from '../core/flights.js';
import { setAuto } from './autoplay.js';
import { dragging } from './progress.js';

const MAX_READING_SPEED = 4.5;
const spring = { velocity: 0, position: 0 };

// slow enough to read each subtitle, quicker where there is nothing to read
function readingSpeed() {
  const line = subtitles.find((s) => state.autoplayX >= s.x0 && state.autoplayX < s.x1);
  if (line) return Math.min(MAX_READING_SPEED, (line.x1 - line.x0) / clamp(line.t.length / 15 + 1.4, 3.2, 9));
  return state.autoplayX > voidStart ? 3.2 : 7;
}

export function advanceAutoplay(dt) {
  state.autoplaySpeed = lerp(state.autoplaySpeed, readingSpeed() * state.speed, 1 - Math.exp(-dt * 2));
  state.autoplayX = Math.min(flightEnd, state.autoplayX + state.autoplaySpeed * dt);
  scrollTo(0, state.autoplayX * PIXELS_PER_UNIT);
  if (state.autoplayX >= flightEnd) setAuto(false);
}

// the camera follows the scroll position like a damped spring
export function followScroll(dt) {
  state.targetX = clamp(scrollY / PIXELS_PER_UNIT, 0, flightEnd);
  if (state.cameraX !== spring.position) spring.velocity = 0;

  const smoothTime = reducedMotion ? 0.05 : dragging ? 0.12 : 0.34;
  const offset = state.cameraX - state.targetX;
  const maxOffset = Math.max(105, Math.abs(offset) * 1.5) * smoothTime;
  const change = clamp(offset, -maxOffset, maxOffset);
  const omega = 2 / smoothTime;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const step = (spring.velocity + omega * change) * dt;

  let position = state.cameraX - change + (change + step) * decay;
  spring.velocity = (spring.velocity - omega * step) * decay;
  if (Math.abs(position - state.targetX) < 2e-4) {
    position = state.targetX;
    spring.velocity = 0;
  }
  state.cameraX = spring.position = position;
  state.velocity = lerp(state.velocity, (state.cameraX - state.previousX) / dt, 1 - Math.exp(-dt * 8));
  state.previousX = state.cameraX;
}

// the air gets rough in the void after the last chapter
export function turbulenceAt(x) {
  const voidLevel = clamp((x - voidStart - 6) / 42, 0, 1);
  return { voidLevel, turbulence: reducedMotion ? 0 : Math.pow(voidLevel, 1.2) };
}
