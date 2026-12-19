import { SECRETS } from '../data/secrets.js';
import { PIXELS_PER_UNIT, TAU, reducedMotion } from '../core/config.js';
import { clamp, lerp, random, smoothstep } from '../core/util.js';
import { state } from '../core/state.js';
import { environment } from './environment.js';
import { pointerLean } from './touch.js';
import { PLANE_GOLD, PLANE_WHITE, planePaper, planePitch, planeRoll, planeYaw, speedLines } from './plane.js';
import { foundSecrets, goldenPlane } from '../ui/secrets.js';
import { setAuto } from '../ui/autoplay.js';
import { dragging } from '../ui/progress.js';

const WARP_TIME = 650;
const REST_ROLL = 0.28;
const warpEl = document.getElementById('warpfx');
let lastWarpOpacity = 0;
let lastMoveTime = 0;
const direction = () => (state.heading > 1.5 ? -1 : 1);

// the plane looks where it is going, and forward again after a pause
function chooseHeading(now, dt) {
  const ahead = state.targetX - state.cameraX;
  if (ahead < -0.3 || state.velocity < -1.2) state.targetHeading = Math.PI;
  else if (ahead > 0.3 || state.velocity > 1.2) state.targetHeading = 0;
  if (state.landingOpen) state.targetHeading = 0;
  if (state.introStart !== -2 && !state.landingOpen && !state.warp) {
    state.heading = state.targetHeading = 0;
    state.turn = state.flip = null;
  }
  if (Math.abs(ahead) > 0.05 || Math.abs(state.velocity) > 0.15 || dragging) lastMoveTime = now;
  if (state.targetHeading && now - lastMoveTime > 1600) state.targetHeading = 0;

  if (reducedMotion) {
    state.heading = lerp(state.heading, state.targetHeading, 1 - Math.exp(-dt * 3));
    return;
  }
  const busy = state.turn || state.flip || state.warp || state.introStart !== -2;
  if (!busy && Math.abs(state.targetHeading - state.heading) > 0.01)
    state.turn = { k: 0, h1: state.targetHeading };
}

function glidePose(dt) {
  const t = state.time;
  const bob = reducedMotion ? 0 : 0.14 * Math.sin(t * 1.7) + 0.05 * Math.sin(t * 3.1);
  const altitude = 3.4 + 0.35 * Math.sin(state.cameraX * 0.09) + bob;
  const climb = (altitude - state.previousAltitude) / dt;
  state.previousAltitude = altitude;

  const speed = Math.abs(state.velocity);
  const sway = reducedMotion ? 0.01 : 0.045 + Math.min(speed, 25) * 0.007;
  const nose = clamp(climb * 0.12, -0.35, 0.35) - clamp(speed * 0.004, 0, 0.08);
  const pose = {
    x: state.cameraX + state.planeOffset,
    y: altitude,
    pitch: nose + Math.sin(t * 1.9) * sway * 0.6,
    roll: REST_ROLL + Math.sin(t * 2.3) * sway + Math.sin(t * 5.3) * sway * 0.3,
  };
  if (state.started && !state.landingOpen) {
    pose.pitch += pointerLean.y * 0.13 * state.wobble;
    pose.roll -= pointerLean.y * 0.1 * state.wobble;
  }
  return pose;
}

function shakePose(pose, turbulence) {
  const t = state.time;
  pose.y += Math.sin(t * 9.1) * Math.sin(t * 3.3 + 1) * turbulence * 0.7;
  pose.roll += Math.sin(t * 7.7) * turbulence * 0.5;
  pose.pitch += Math.sin(t * 6.1) * turbulence * 0.25;
}

// fast travel: up into the clouds, then down at the destination
function applyWarp(pose, now) {
  const k = clamp((now - state.warp.t0) / WARP_TIME, 0, 1);
  const eased = k * k;
  pose.y += eased * 10;
  pose.x += eased * 4 * direction();
  pose.pitch += eased * 1.1;
  pose.roll += eased * 0.6;
  if (k < 1) return;

  scrollTo({ top: state.warp.x * PIXELS_PER_UNIT, behavior: 'instant' });
  state.targetX = state.cameraX = state.previousX = state.warp.x;
  state.velocity = 0;
  state.heading = state.targetHeading = 0;
  state.turn = state.flip = null;
  state.currentChapter = -2;
  state.chapterShown = -1;
  setAuto(false);
  state.introStart = now;
  state.introDuration = 1900;
  state.warp = null;
  pose.x = state.cameraX + state.planeOffset;
}

function applyIntro(pose, now) {
  const k = clamp((now - state.introStart) / state.introDuration, 0, 1);
  if (!state.fromSky) {
    pose.y += Math.pow(1 - k, 3) * 10;
    pose.pitch -= 1.25 * Math.pow(1 - k, 2);
    pose.roll += (1 - k) * Math.sin(k * 14) * 0.8;
  }
  if (k < 1) return;

  state.introStart = -2;
  state.introDuration = 2400;
  state.fromSky = false;
  if (state.autoplayLater) {
    state.autoplayLater = false;
    setAuto(true);
  }
}

function applyFlip(pose, now) {
  const k = clamp((now - state.flip.t0) / state.flip.d, 0, 1);
  const angle = TAU * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  if (state.flip.k === 'roll') pose.roll += angle;
  else {
    pose.pitch += angle;
    pose.x += Math.sin(angle) * 1.1 * direction();
    pose.y += (1 - Math.cos(angle)) * 1.3;
  }
  if (k >= 1) state.flip = null;
}

// half a loop, then half a roll
function applyTurn(pose, dt) {
  const { turn } = state;
  const rate = 1.05;
  const goingOn = Math.abs(state.targetHeading - turn.h1) < 0.01 || turn.k >= 0.5;
  turn.k = goingOn ? Math.min(1, turn.k + dt * rate) : turn.k - dt * rate * 1.3;
  if (turn.k <= 0) {
    state.turn = null;
    return;
  }
  const loopPart = smoothstep(clamp(turn.k / 0.56, 0, 1));
  const rollPart = smoothstep(clamp((turn.k - 0.46) / 0.54, 0, 1));
  const radius = 1.15;
  const loopAngle = Math.PI * loopPart;
  pose.pitch = pose.pitch * (1 - 2 * rollPart) + loopAngle;
  pose.roll += Math.PI * rollPart + Math.sin(loopAngle) * 0.25;
  pose.x += (Math.sin(loopAngle) * radius - rollPart * (1 - rollPart) * 1.6) * direction();
  pose.y += (1 - Math.cos(loopAngle)) * radius * (1 - rollPart) + Math.sin(Math.PI * rollPart) * 0.25;
  if (turn.k < 1) return;

  state.heading = turn.h1;
  state.turn = null;
  pose.pitch = Math.PI - pose.pitch;
  pose.roll -= Math.PI;
}

function showWarpClouds(now) {
  let opacity = 0;
  if (state.warp) opacity = clamp(((now - state.warp.t0) / WARP_TIME - 0.45) / 0.55, 0, 1);
  else if (state.introStart > 0 && state.introDuration < 2400 && !state.fromSky)
    opacity = 1 - clamp((now - state.introStart) / WARP_TIME, 0, 1);
  if (opacity === lastWarpOpacity) return;
  lastWarpOpacity = opacity;
  warpEl.style.opacity = opacity.toFixed(3);
}

export function movePlane(now, dt, turbulence, climb) {
  state.wobble = state.started || state.landingOpen ? Math.min(1, state.wobble + dt * 0.5) : 0;
  chooseHeading(now, dt);
  const pose = glidePose(dt);
  if (turbulence > 0) shakePose(pose, turbulence);
  if (state.warp) applyWarp(pose, now);
  if (state.introStart > 0) applyIntro(pose, now);
  if (state.flip) applyFlip(pose, now);
  if (state.turn) applyTurn(pose, dt);
  showWarpClouds(now);

  if (!state.turn && !state.flip && !state.warp && state.wobble < 1) {
    pose.pitch *= state.wobble;
    pose.roll = REST_ROLL + (pose.roll - REST_ROLL) * state.wobble;
  }
  pose.pitch += clamp(climb * (climb < 0 ? 0.6 : 0.95), -0.5, 0.35);
  planeYaw.rotation.y = state.heading + Math.sin(state.time * 0.8) * 0.05 * state.wobble;
  planePitch.rotation.z = pose.pitch;
  planeRoll.rotation.x = pose.roll;
  return pose;
}

export function moveSpeedLines(dt, pose, turbulence) {
  const speed = Math.abs(state.velocity);
  const forward = direction();
  const flying = state.started && !state.landingOpen;
  const strength = flying ? clamp(0.04 + speed * 0.025 + turbulence * 0.35, 0, 0.6) : 0;
  for (const line of speedLines) {
    line.u -= dt * (7 + speed * 1.3) * forward;
    if (line.u < -7 || line.u > 7) {
      line.u = forward > 0 ? 6 + random() : -6 - random();
      line.y = random() * 2.4 - 1.2;
      line.z = random() * 2 - 1;
    }
    line.m.position.set(pose.x + line.u, pose.y + line.y, 4 + line.z);
    line.m.material.opacity = strength * clamp((7 - Math.abs(line.u)) / 2, 0, 1);
  }
}

// the paper keeps a steady white under every light, and turns to gold once all secrets are found
export function tintPlane(dt) {
  const earned = goldenPlane || foundSecrets.size === SECRETS.length;
  const gold = earned && ((state.started && !state.landingOpen) || state.goldLevel > 0) ? 1 : 0;
  if (Math.abs(gold - state.goldLevel) > 0.002)
    state.goldLevel = lerp(state.goldLevel, gold, 1 - Math.exp(-dt * 2.5));

  const ground = 1 - state.skyLevel;
  const { hi, hemi, di, dir } = environment;
  const light = ['r', 'g', 'b'].map((k) => hi * hemi[k] + di * dir[k] * 0.86);
  const brightest = Math.max(...light);
  const exposure = lerp(1, clamp(1.085 / (0.87 * brightest), 0.6, 1.15), ground);
  const balance = (v) => exposure * lerp(1, Math.min(1.7, brightest / v), 0.48 * ground);
  planePaper.color.copy(PLANE_WHITE).lerp(PLANE_GOLD, state.goldLevel);
  planePaper.color.r *= balance(light[0]);
  planePaper.color.g *= balance(light[1]);
  planePaper.color.b *= balance(light[2]);
}
