import { state } from '../core/state.js';
import { camera } from '../world/stage.js';
import { yearMarks } from '../world/parts.js';
import { chapterEl, projected } from './elements.js';

// where the chapter title ends, so nothing is drawn over it
export const titleEdge = { right: 0, bottom: 0 };
let measuredAt = 0;

function measureTitle(now) {
  if (now - measuredAt <= 400) return;
  measuredAt = now;
  const { right, bottom } = chapterEl.getBoundingClientRect();
  Object.assign(titleEdge, { right, bottom });
}

export function updateYearLabels(now, dt) {
  measureTitle(now);
  const current = yearMarks.reduce((last, mark, i) => (mark.x <= state.cameraX + 2 ? i : last), -1);
  yearMarks.forEach((mark, i) => {
    projected.set(mark.x, 9, -15).project(camera);
    const onScreen = state.started && projected.z < 1 && Math.abs(projected.x) < 1.15;
    mark.el.style.display = onScreen ? '' : 'none';
    if (!onScreen) return;
    const x = ((projected.x + 1) / 2) * state.width;
    const y = ((1 - projected.y) / 2) * state.height;
    mark.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-140%)`;
    mark.el.classList.toggle('now', i === current);
    const target = x < titleEdge.right + 46 ? 0 : 1;
    mark.o += (target - mark.o) * Math.min(1, dt * 7);
    mark.el.style.opacity = (mark.o * (i === current ? 1 : 0.7)).toFixed(2);
    mark.l.material.opacity = 0.6 * mark.o;
    mark.bl.scale.setScalar(Math.max(0.001, mark.o));
  });
}
