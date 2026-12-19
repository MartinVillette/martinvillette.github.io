import { PIXELS_PER_UNIT, reducedMotion } from '../core/config.js';
import { $, clamp, escapeHTML, padNumber } from '../core/util.js';
import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { chapterCount, chapters, currentFlight, flightEnd } from '../core/flights.js';
import { chapterEl, chapterIndex } from './elements.js';
import { setAuto } from './autoplay.js';
import { openLanding } from './landing.js';

export const goTo = (x, smooth) => {
  x = clamp(x, 0, flightEnd);
  if (smooth && !reducedMotion && state.started && Math.abs(x - state.targetX) > 8) {
    if (!state.warp) state.warp = { x, t0: performance.now() };
    else state.warp.x = x;
    return;
  }
  if (!smooth || reducedMotion) state.warp = null;
  scrollTo({ top: x * PIXELS_PER_UNIT, behavior: smooth && !reducedMotion ? 'smooth' : 'auto' });
};

chapterIndex.onclick = (e) => {
  const b = e.target.closest('[data-c]');
  if (!b) return;
  setAuto(false);
  goTo(chapters[b.dataset.c].x0 + 1, true);
};

$('.brand').onclick = (e) => {
  e.preventDefault();
  openLanding();
};

$('#again').onclick = () => {
  goTo(0, false);
  state.cameraX = 0;
  setAuto(false);
};

export function showChapter(ci) {
  if (ci === state.chapterShown) return;
  const first = state.chapterShown < 0;
  state.chapterShown = ci;
  chapterEl.classList.add('swap');
  clearTimeout(state.chapterTimer);
  state.chapterTimer = setTimeout(
    () => {
      const v = ci >= chapterCount;
      const c = chapters[Math.min(ci, chapterCount - 1)];
      $('#cn').textContent = v
        ? `${translate('Chapter')} ${padNumber(chapterCount + 1)} · ${translate('what’s next')}`
        : currentFlight.themed
          ? `${currentFlight.label || translate('Part')} ${padNumber(ci + 1)} / ${padNumber(chapterCount)}${currentFlight.id === 'projects' ? ' · ' + translate('sorted by type, not by date') : ''}`
          : `${translate('Chapter')} ${padNumber(ci + 1)} / ${padNumber(chapterCount)}`;
      $('#cd').textContent = v
        ? `${c.years[1]} → ?`
        : currentFlight.themed
          ? c.title
          : c.years[0] === c.years[1]
            ? String(c.years[0])
            : `${c.years[0]} - ${c.years[1]}`;
      $('#ct').innerHTML = v
        ? translate('What’s next')
        : currentFlight.themed
          ? `${c.years[0] === c.years[1] ? c.years[0] : c.years[0] + '-' + c.years[1]} <span>${escapeHTML(c.era)}</span>`
          : `${escapeHTML(c.title)} <span>${escapeHTML(c.era)}</span>`;
      chapterEl.classList.remove('swap');
      chapterEl.classList.add('fresh');
      clearTimeout(state.freshTimer);
      state.freshTimer = setTimeout(() => chapterEl.classList.remove('fresh'), 3800);
    },
    first ? 400 : 450,
  );
}
