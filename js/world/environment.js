import { clamp, lerp, smoothstep } from '../core/util.js';
import { lightKeys } from '../core/flights.js';

// environment keyframes
export const toEnvironment = (e) => ({
  top: new THREE.Color(e.top),
  bot: new THREE.Color(e.bot),
  hemi: new THREE.Color(e.hemi),
  hi: e.hi,
  dir: new THREE.Color(e.dir),
  di: e.di,
  fn: e.fn ?? 30,
  ff: e.ff ?? 95,
});

export const environment = toEnvironment({
  top: '#000',
  bot: '#000',
  hemi: '#000',
  hi: 0,
  dir: '#000',
  di: 0,
});

export function setEnvironmentAt(x) {
  let i = 0;
  while (i < lightKeys.length - 2 && lightKeys[i + 1][0] < x) i++;
  const [xa, a] = lightKeys[i];
  const [xb, b] = lightKeys[i + 1];
  const t = smoothstep(clamp((x - xa) / (xb - xa), 0, 1));
  for (const k of ['top', 'bot', 'hemi', 'dir']) environment[k].copy(a[k]).lerp(b[k], t);
  for (const k of ['hi', 'di', 'fn', 'ff']) environment[k] = lerp(a[k], b[k], t);
}
