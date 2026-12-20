import { reducedMotion } from '../core/config.js';
import { $ } from '../core/util.js';
import { state } from '../core/state.js';
import { pointer } from '../world/touch.js';

export const cursor = { x: 0, y: 0, s: 1, tx: 0, ty: 0, on: false, vx: 0 };
export const finePointer = matchMedia('(hover:hover) and (pointer:fine)');

addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'touch') return;
    cursor.tx = e.clientX;
    cursor.ty = e.clientY;
    if (!cursor.on) {
      cursor.on = true;
      cursor.x = e.clientX;
      cursor.y = e.clientY;
    }
    cursor.el = e.target;
    pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    state.pointerSeen = true;
    state.pointerMovedAt = performance.now();
    state.lookAgain = true;
  },
  { passive: true },
);

document.documentElement.addEventListener('pointerleave', () => {
  cursor.on = false;
  state.pointerSeen = false;
});

addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType === 'touch') {
      cursor.on = false;
      return;
    }
    cursor.dn = 1;
    cursor.tx = e.clientX;
    cursor.ty = e.clientY;
  },
  { passive: true },
);

addEventListener(
  'pointerup',
  () => {
    cursor.dn = 0;
  },
  { passive: true },
);

let cursorMode = '';

function updateCursor(now) {
  requestAnimationFrame(updateCursor);
  const el = $('#cur');
  if (!finePointer.matches || !cursor.on) {
    if (cursorMode !== 'off') {
      cursorMode = 'off';
      el.className = 'off';
    }
    return;
  }
  const dt = Math.min(0.05, (now - (cursor.t || now)) / 1000);
  cursor.t = now;
  const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 15);
  cursor.x += (cursor.tx - cursor.x) * k;
  cursor.y += (cursor.ty - cursor.y) * k;
  const t = cursor.el && cursor.el.closest ? cursor.el : null;
  const ui = t && t.closest('a,button,input,label,#prog');
  const lt = t && t.closest('#page,#view,.sheet,.bsheet,.mapsheet');
  const wd = t && t.id === 'c';
  const m =
    (lt ? 'ink ' : '') +
    (ui
      ? ui.id === 'viewbtn'
        ? 'ring'
        : 'ui'
      : wd && state.hovered === 'plane'
        ? 'tag loop'
        : wd && state.hovered
          ? 'tag open'
          : wd && state.hotThing
            ? 'hot'
            : '') +
    (cursor.dn ? ' dn' : '');
  if (m !== cursorMode) {
    cursorMode = m;
    el.className = m;
  }
  const dx = cursor.tx - cursor.x;
  const dy = cursor.ty - cursor.y;
  const v = Math.min(0.35, Math.hypot(dx, dy) / 260);
  const a = Math.atan2(dy, dx);
  el.style.transform = `translate(${cursor.x.toFixed(1)}px,${cursor.y.toFixed(1)}px) rotate(${a.toFixed(3)}rad) scale(${(1 + v).toFixed(3)},${(1 - v * 0.6).toFixed(3)}) rotate(${(-a).toFixed(3)}rad)`;
}

requestAnimationFrame(updateCursor);
