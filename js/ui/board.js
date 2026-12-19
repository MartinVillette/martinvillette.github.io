import { flights } from '../data/flights.js';
import { PIXELS_PER_UNIT, reducedMotion } from '../core/config.js';
import { $, escapeHTML, nextFrame, padNumber, storage } from '../core/util.js';
import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { currentFlight } from '../core/flights.js';
import { plane } from '../world/plane.js';
import { goTo } from './chapters.js';
import { setAuto } from './autoplay.js';
import { closeCard } from './card.js';
import { closeMap } from './map.js';
import { leave, settle } from './page-motion.js';
import { loadFlight } from './flight-loader.js';
import { launch, leaveLanding, showLanding } from './landing.js';

export const boardEl = $('#board');
const flightButton = $('#flightbtn');
const veil = $('#veil');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function boardFlight(f, it) {
  if (state.boarding) return;
  state.boarding = true;
  hideBoard();
  setAuto(false);
  closeCard(false);
  closeMap();
  try {
    storage.set('ppp-flight', f.id);
    if (f === currentFlight && state.started && !state.landingOpen) {
      if (it) goTo(Math.max(0, it.x - 3), true);
      return;
    }
    if (f !== currentFlight) {
      $('#vk').textContent = `${translate('Now boarding')} · ${translate('Gate')} ${f.gate}`;
      $('#vt').textContent = `${f.code} · ${f.title}`;
      veil.classList.add('on');
      await wait(reducedMotion ? 60 : 520);
      state.started = false;
      state.skyMove = null;
      state.skyLevel = state.previousSky = 1;
      plane.visible = false;
      await loadFlight(f);
      await nextFrame();
    }
    const x = it ? Math.max(0, it.x - 3) : f === currentFlight && state.started ? state.targetX : 0;
    scrollTo(0, x * PIXELS_PER_UNIT);
    state.cameraX = state.targetX = state.previousX = x;
    state.velocity = 0;
    veil.classList.remove('on');
    launch();
  } finally {
    state.boarding = false;
  }
}

// split-flap text: every letter is a tile that shuffles before it settles
const flapText = (s, n, d) =>
  `<span class="flap" aria-hidden="true">${[...String(s).toUpperCase().padEnd(n, ' ').slice(0, n)].map((ch, i) => `<i style="--d:${d + i * 32}">${ch === ' ' ? ' ' : escapeHTML(ch)}</i>`).join('')}</span>`;

let flapRunId = 0;

function scramble(root) {
  if (reducedMotion) return;
  const id = ++flapRunId;
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const t0 = performance.now();
  const cells = [...root.querySelectorAll('.flap i')]
    .filter((el) => el.textContent !== ' ')
    .map((el) => ({
      el,
      ch: el.textContent,
      until: t0 + 220 + parseFloat(el.style.getPropertyValue('--d')),
    }));
  const step = () => {
    if (id !== flapRunId) return;
    const now = performance.now();
    let live = 0;
    for (const c of cells) {
      if (c.done) continue;
      if (now >= c.until) {
        c.el.textContent = c.ch;
        c.done = 1;
      } else {
        live++;
        c.el.textContent = A[(Math.random() * A.length) | 0];
      }
    }
    if (live) setTimeout(step, 55);
  };
  step();
}

export function renderBoard() {
  $('#blist').innerHTML = flights
    .map((f, k) => {
      const y0 = Math.min(...f.chapters.map((c) => c.years[0]));
      const y1 = Math.max(...f.chapters.map((c) => c.years[1]));
      const cur = f === currentFlight && state.started;
      const st = translate(cur ? 'In flight' : 'Boarding');
      const d = k * 110;
      return `<li><button class="brow${cur ? ' cur' : ''}" data-f="${f.id}" aria-label="${escapeHTML(`${f.code}, ${f.title}, ${y0} ${translate('to')} ${y1}, ${f.chapters.length} ${translate('stops')}, ${translate('gate')} ${f.gate}, ${st}`)}">${flapText(f.code, 6, d)}${flapText(f.title, 15, d + 120).replace('class="flap"', 'class="flap dest"')}<span class="rt hm">${escapeHTML(f.route)} · ${f.chapters.length} ${translate('stops')}</span><span class="hm">${flapText(`${y0}-${String(y1).slice(2)}`, 7, d + 300)}</span>${flapText(f.gate, 2, d + 420).replace('class="flap"', 'class="flap mob-h"')}<span class="st">${st}</span></button></li>`;
    })
    .join('');
  scramble($('#blist'));
}

export function openBoard() {
  if (state.boarding || !boardEl.hidden) return;
  setAuto(false);
  closeMap();
  closeCard(false);
  renderBoard();
  $('#bx').textContent = translate(state.landingOpen ? 'Back to the intro ✕' : 'Back to my flight ✕');
  const d = new Date();
  $('#bclock').textContent = `${padNumber(d.getHours())}:${padNumber(d.getMinutes())}`;
  boardEl.hidden = false;
  document.documentElement.classList.add('boardopen');
  flightButton.setAttribute('aria-expanded', true);
  (boardEl.querySelector(`[data-f="${currentFlight.id}"]`) || boardEl.querySelector('[data-f]')).focus({
    preventScroll: true,
  });
}

export function hideBoard() {
  if (boardEl.hidden) return;
  settle();
  leave(boardEl, '.bsheet', [{ transform: 'none' }, { transform: 'translateY(-105vh)' }], 380);
  boardEl.hidden = true;
  flapRunId++;
  document.documentElement.classList.remove('boardopen');
  flightButton.setAttribute('aria-expanded', false);
}

export function closeBoard() {
  if (boardEl.hidden) return;
  hideBoard();
  if (state.landingOpen) showLanding(150);
  else if (!state.started) boardFlight(currentFlight);
  else flightButton.focus({ preventScroll: true });
}

flightButton.onclick = () =>
  state.landingOpen && boardEl.hidden ? leaveLanding() : boardEl.hidden ? openBoard() : closeBoard();

$('#bx').onclick = closeBoard;

$('#other').onclick = openBoard;

$('#blist').onclick = (e) => {
  const b = e.target.closest('[data-f]');
  if (b) boardFlight(flights.find((f) => f.id === b.dataset.f));
};

boardEl.addEventListener('click', (e) => {
  if (e.target === boardEl) closeBoard();
});
