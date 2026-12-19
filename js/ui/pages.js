import { projects } from '../data/profile.js';
import { PIXELS_PER_UNIT, reducedMotion } from '../core/config.js';
import { $, clamp } from '../core/util.js';
import { state } from '../core/state.js';
import { flightEnd } from '../core/flights.js';
import { plane } from '../world/plane.js';
import { applyTheme } from './colours.js';
import { cardEl, pageEl } from './elements.js';
import { setAuto } from './autoplay.js';
import { cardItem, closeCard } from './card.js';
import { closeMap } from './map.js';
import { openBoard } from './board.js';
import { cardSelector } from './templates.js';
import { LIST_PAGES, arrive, listScroll, peel, settle, visibleBox } from './page-motion.js';

function returnToFlight(x, again) {
  x = clamp(x, 0, flightEnd);
  const put = () => scrollTo({ top: x * PIXELS_PER_UNIT, behavior: 'instant' });
  put();
  requestAnimationFrame(put);
  state.targetX = state.cameraX = state.previousX = x;
  state.velocity = 0;
  state.heading = state.targetHeading = 0;
  state.turn = state.flip = state.warp = null;
  setAuto(false);
  state.fromSky = false;
  plane.visible = true;
  state.currentChapter = -2;
  state.chapterShown = -1;
  if (reducedMotion) {
    state.introStart = -2;
    state.introDuration = 2400;
    if (again) setAuto(true);
  } else {
    state.introDuration = 1900;
    state.introStart = performance.now();
    state.autoplayLater = !!again;
  }
}

const currentHash = () => decodeURIComponent(location.hash.slice(1));
let autoplayBeforePage = false;

// where a page stands in the reading order, to slide in from the right side
function pageOrder(id) {
  if (id === 'contact') return 99;
  if (id === 'quick') return -2;
  return projects.findIndex((item) => item.id === id);
}

function slideDistance(from, to) {
  const a = pageOrder(from);
  const b = pageOrder(to);
  const bothProjects = a >= 0 && b >= 0;
  const summaryAndIndex = a + b === -3;
  if (!from || !(bothProjects || a === 99 || b === 99 || summaryAndIndex)) return 0;
  return b > a ? 46 : -46;
}

// takes the old page away and remembers where its picture was, so it can fly to its new place
function leavePage(from, to, item, slide) {
  const origin = {};
  if (!from) {
    if (!cardEl.hidden && cardItem === item) {
      origin.card = $('#mi').getBoundingClientRect();
      origin.sheet = cardEl.querySelector('.sheet').offsetWidth;
    }
    return origin;
  }
  if (LIST_PAGES.includes(from)) {
    listScroll[from] = pageEl.scrollTop;
    if (item) origin.row = visibleBox(cardSelector(to) + ' img');
  } else origin.shot = visibleBox('.shot img');

  const ghost = peel(false, slide);
  if (ghost && origin.row) ghost.querySelector(cardSelector(to) + ' img').style.visibility = 'hidden';
  if (ghost && origin.shot && !item) ghost.querySelector('.shot img').style.visibility = 'hidden';
  return origin;
}

export function showPage(html, item) {
  const to = currentHash();
  const from = pageEl.hidden ? '' : state.currentPage;
  const samePage = from === to;
  settle();
  const slide = samePage ? 0 : slideDistance(from, to);
  const origin = samePage ? {} : leavePage(from, to, item, slide);
  if (pageEl.hidden) {
    const cardPaused = !cardEl.hidden && state.autoplayBeforeCard;
    state.pageReturnX = state.targetX;
    autoplayBeforePage = state.autoplay || state.autoplayLater || cardPaused;
  }
  applyTheme(pageEl, item);
  closeCard(false);
  closeMap();
  setAuto(false);
  pageEl.innerHTML = html;
  pageEl.hidden = false;
  pageEl.scrollTop = 0;
  document.documentElement.classList.add('paged');
  state.paused = true;
  state.currentPage = to;
  pageEl.querySelector('.lk').focus({ preventScroll: true });
  if (!samePage) arrive(from, to, item, origin, slide);
}

// back to the world at once, without moving the plane
export function removePage() {
  settle();
  peel(true);
  pageEl.hidden = true;
  pageEl.innerHTML = '';
  document.documentElement.classList.remove('paged');
  state.paused = false;
  state.lastFrame = performance.now();
}

export function hidePage() {
  if (pageEl.hidden) return;
  removePage();
  if (state.started && !state.landingOpen) returnToFlight(state.pageReturnX, autoplayBeforePage);
  else if (state.landingOpen) scrollTo({ top: 0, behavior: 'instant' });
}

pageEl.addEventListener('click', (e) => {
  if (!e.target.closest('[data-board]')) return;
  e.preventDefault();
  location.hash = '';
  hidePage();
  openBoard();
});

// the arrow keys turn the pages from one project to the next
addEventListener('keydown', (e) => {
  if (pageEl.hidden || e.target.closest('input,textarea') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const index = projects.findIndex((item) => item.id === currentHash());
  const next = index >= 0 && projects[index + (e.key === 'ArrowRight' ? 1 : -1)];
  if (!next) return;
  e.preventDefault();
  location.hash = next.id;
});
