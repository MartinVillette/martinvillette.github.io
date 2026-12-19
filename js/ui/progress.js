import { CHAPTER_WIDTH } from '../core/config.js';
import { $, clamp, padNumber } from '../core/util.js';
import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { chapterCount, chapters, flightEnd, voidStart } from '../core/flights.js';
import { goTo } from './chapters.js';
import { setAuto } from './autoplay.js';

// progress scrubber
export const progressEl = $('#prog');
const progressTip = $('#ptip');
export const timecodeEl = $('#tc');
export let dragging = false;

const positionAt = (e) => {
  const r = progressEl.getBoundingClientRect();
  return clamp((e.clientX - r.left) / r.width, 0, 1) * flightEnd;
};

export const labelAt = (x) => {
  if (x >= voidStart) return `${padNumber(chapterCount + 1)} ${translate('Uncharted')}`;
  const c = chapters[Math.min(chapterCount - 1, Math.floor(x / CHAPTER_WIDTH))];
  return `${padNumber(c.i + 1)} ${c.title} · ${Math.min(c.years[1], Math.floor(c.years[0] + ((x - c.x0) / CHAPTER_WIDTH) * (c.years[1] - c.years[0] + 1)))}`;
};

function showTip(x) {
  const r = progressEl.getBoundingClientRect();
  progressTip.textContent = labelAt(x);
  progressTip.style.left = clamp((x / flightEnd) * r.width, 80, r.width - 80) + 'px';
}

progressEl.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  dragging = true;
  progressEl.setPointerCapture(e.pointerId);
  progressEl.classList.add('drag');
  setAuto(false);
  const x = positionAt(e);
  showTip(x);
  goTo(x, false);
});

progressEl.addEventListener('pointermove', (e) => {
  const x = positionAt(e);
  showTip(x);
  if (dragging) goTo(x, false);
});

const endDrag = () => {
  dragging = false;
  progressEl.classList.remove('drag');
};

progressEl.addEventListener('pointerup', endDrag);

progressEl.addEventListener('pointercancel', endDrag);

progressEl.addEventListener('keydown', (e) => {
  const ci = Math.min(chapterCount, Math.floor(state.targetX / CHAPTER_WIDTH));
  let x = null;
  if (e.key === 'PageDown') x = Math.min(flightEnd, (ci + 1) * CHAPTER_WIDTH + 1);
  else if (e.key === 'PageUp')
    x = Math.max(0, (state.targetX - ci * CHAPTER_WIDTH > 3 ? ci : ci - 1) * CHAPTER_WIDTH + 1);
  else if (e.key === 'Home') x = 0;
  else if (e.key === 'End') x = flightEnd;
  if (x != null) {
    e.preventDefault();
    e.stopPropagation();
    setAuto(false);
    goTo(x, true);
  }
});
