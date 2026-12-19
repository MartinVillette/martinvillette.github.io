import { PIXELS_PER_UNIT, reducedMotion } from '../core/config.js';
import { state } from '../core/state.js';
import { cardEl, pageEl } from './elements.js';
import { toggleView } from './camera-panel.js';
import { setAuto } from './autoplay.js';
import { closeCard } from './card.js';
import { closeMap, mapEl, toggleMap } from './map.js';
import { boardEl, closeBoard, openBoard } from './board.js';
import { leaveLanding } from './landing.js';

addEventListener('keydown', (e) => {
  if (!pageEl.hidden) return;
  if (!boardEl.hidden) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeBoard();
    }
    return;
  }
  if (state.boarding) return;
  if (state.landingOpen) {
    if (!e.target.closest('a,button') && ['ArrowDown', 'PageDown', 'Enter', ' ', 'f', 'F'].includes(e.key)) {
      e.preventDefault();
      leaveLanding();
    }
    return;
  }
  if (e.key === 'Escape') {
    closeCard();
    closeMap();
    return;
  }
  if ((e.key === 'f' || e.key === 'F') && cardEl.hidden && mapEl.hidden && !e.target.closest('input')) {
    openBoard();
    return;
  }
  if ((e.key === 'm' || e.key === 'M') && cardEl.hidden && !e.target.closest('input')) {
    toggleMap();
    return;
  }
  if (!mapEl.hidden) return;
  if (!cardEl.hidden || e.target.closest('input')) return;
  if (e.key === 'c' || e.key === 'C') {
    toggleView();
    return;
  }
  if (e.key === ' ' && !e.target.closest('button,a')) {
    e.preventDefault();
    setAuto(!state.autoplay);
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    setAuto(false);
    scrollBy({
      top: (e.key === 'ArrowRight' ? 6 : -6) * PIXELS_PER_UNIT,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  } else if (/Arrow|Page|Home|End/.test(e.key) && state.autoplay) setAuto(false);
});
