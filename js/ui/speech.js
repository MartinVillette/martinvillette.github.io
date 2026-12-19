import { clamp, escapeHTML } from '../core/util.js';
import { state } from '../core/state.js';
import { camera } from '../world/stage.js';
import { projected } from './elements.js';
import { titleEdge } from './year-labels.js';

export const speechLines = [];

export function speak(txt, x, y, z, o, id) {
  if (!txt) return;
  speechLines.slice().forEach(endSpeech);
  const el = document.createElement('p');
  el.className = 'say';
  el.innerHTML = `<i></i><span>${escapeHTML(txt)}</span>`;
  document.body.appendChild(el);
  speechLines.push({
    el,
    o,
    id,
    x: o ? x - o.position.x : x,
    y: o ? y - o.position.y : y,
    z: o ? z - o.position.z : z,
    t0: performance.now(),
    d: 1700 + txt.length * 55,
  });
}

export function endSpeech(s) {
  const i = speechLines.indexOf(s);
  if (i >= 0) speechLines.splice(i, 1);
  s.el.classList.add('off');
  setTimeout(() => s.el.remove(), 180);
}

export function updateSpeech(now) {
  for (let i = speechLines.length - 1; i >= 0; i--) {
    const s = speechLines[i];
    const b = s.o ? s.o.position : { x: 0, y: 0, z: 0 };
    projected.set(s.x + b.x, s.y + b.y, s.z + b.z).project(camera);
    if (!s.w) {
      s.w = s.el.offsetWidth;
      s.h = s.el.offsetHeight;
    }
    if (now - s.t0 > s.d || projected.z > 1 || Math.abs(projected.x) > 1.1 || state.landingOpen) {
      endSpeech(s);
      continue;
    }
    const px = ((projected.x + 1) / 2) * state.width;
    const hw = s.w / 2 + 14;
    const cx = clamp(px, hw, state.width - hw);
    const top = cx - hw < titleEdge.right ? titleEdge.bottom + 10 : 70;
    const sy = ((1 - projected.y) / 2) * state.height;
    const py = Math.max(top + s.h + 4, sy);
    if (py - sy > 40) {
      endSpeech(s);
      continue;
    }
    s.el.style.transform = `translate(${cx.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%)`;
    const k = clamp(px - cx, -s.w / 2 + 4, s.w / 2 - 4).toFixed(0);
    if (k !== s.k) {
      s.k = k;
      s.el.style.setProperty('--k', k + 'px');
    }
  }
}
