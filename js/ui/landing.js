import { reducedMotion } from '../core/config.js';
import { $ } from '../core/util.js';
import { state } from '../core/state.js';
import { plane } from '../world/plane.js';
import { pageEl } from './elements.js';
import { setAuto } from './autoplay.js';
import { closeCard } from './card.js';
import { closeMap } from './map.js';
import { boardEl, hideBoard, openBoard } from './board.js';

const landingEl = $('#land');
const landingName = $('#lname');

{
  let n = 0;
  landingName.innerHTML = ['Martin', 'Villette']
    .map(
      (w) =>
        `<span class="ln" aria-hidden="true">${[...w].map((c) => `<i style="--i:${n++}">${c}</i>`).join('')}</span>`,
    )
    .join('');
}

// only the words come and go here: the plane hovers where it was folded until a flight is chosen
export function showLanding(d) {
  landingEl.classList.remove('out', 'set', 'go');
  state.landingTimer = performance.now();
  state.landingPhase = 'in';
  setTimeout(
    () => {
      if (state.landingOpen && state.landingPhase !== 'out') landingEl.classList.add('set');
    },
    reducedMotion ? 0 : d,
  );
}

export function openLanding() {
  if (state.boarding || state.landingOpen || state.warp) return;
  setAuto(false);
  closeCard(false);
  closeMap();
  hideBoard();
  const fly = state.started;
  if (state.introStart > 0) {
    state.introStart = state.started ? -2 : -1;
    state.introDuration = 2400;
    state.fromSky = false;
  }
  state.landingOpen = true;
  landingEl.hidden = false;
  plane.visible = true;
  state.skyMove = state.skyLevel < 1 ? { a: state.skyLevel, b: 1, t0: performance.now(), d: 2400 } : null;
  document.documentElement.classList.add('landing');

  if (window.hideLoader) window.hideLoader();

  showLanding(fly ? 1300 : 500);
}

export function leaveLanding() {
  if (
    !state.landingOpen ||
    state.landingPhase === 'out' ||
    performance.now() - state.landingTimer < 700 ||
    !pageEl.hidden ||
    !boardEl.hidden
  )
    return;
  state.landingPhase = 'out';
  state.landingTimer = performance.now();
  landingEl.classList.remove('set');
  landingEl.classList.add('out');
  setTimeout(
    () => {
      if (state.landingOpen) openBoard();
    },
    reducedMotion ? 0 : 420,
  );
}

function hideLanding() {
  if (!state.landingOpen) return;
  state.landingOpen = false;
  document.documentElement.classList.remove('landing');
  landingEl.classList.add('go', 'out');
  setTimeout(() => {
    if (!state.landingOpen) landingEl.hidden = true;
  }, 700);
}

$('#lgo').onclick = leaveLanding;

addEventListener(
  'wheel',
  (e) => {
    if (state.landingOpen && e.deltaY > 6) leaveLanding();
  },
  { passive: true },
);

{
  let y0 = null;
  landingEl.addEventListener(
    'touchstart',
    (e) => {
      y0 = e.touches[0].clientY;
    },
    { passive: true },
  );
  landingEl.addEventListener(
    'touchmove',
    (e) => {
      if (y0 !== null && y0 - e.touches[0].clientY > 44) {
        y0 = null;
        leaveLanding();
      }
    },
    { passive: true },
  );
}

export function launch() {
  state.fromSky = state.skyLevel > 0;
  if (state.fromSky) {
    state.introDuration = 1900;
    state.skyMove = { a: state.skyLevel, b: 0, t0: performance.now(), d: 1900 };
  }

  if (window.hideLoader) window.hideLoader();

  hideLanding();
  plane.visible = true;
  state.started = true;
  state.heading = state.targetHeading = 0;
  state.turn = state.flip = null;
  state.velocity = 0;
  state.introStart = performance.now();
  state.currentChapter = -2;
  state.chapterShown = -1;
}
