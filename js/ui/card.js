import { projectLinks } from '../data/projects.js';
import { $, escapeHTML, padNumber } from '../core/util.js';
import { state } from '../core/state.js';
import { flightItems } from '../core/flights.js';
import { applyTheme } from './colours.js';
import { cardEl, focusEl } from './elements.js';
import { setAuto } from './autoplay.js';
import { projectLinksHTML } from './templates.js';
import { leave, settle, unpin } from './page-motion.js';

export let cardItem = null;
export let openedAt = 0;

export function openCard(it) {
  state.autoplayBeforeCard = state.autoplay;
  setAuto(false);
  fillCard(it);
  openedAt = state.cameraX;
  state.cardFollows = false;
  cardEl.hidden = false;
  document.documentElement.classList.add('cardopen');
  unpin(it);
  $('#mx').focus();
}

export function swapCard(it) {
  settle();
  const sh = cardEl.querySelector('.sheet');
  fillCard(it);
  sh.classList.remove('swap');
  void sh.offsetWidth;
  sh.classList.add('swap');
}

export function fillCard(it) {
  cardItem = it;
  applyTheme(cardEl.querySelector('.sheet'), it.kind === 'project' ? it : null);
  const mi = $('#mi');
  mi.src = it.img;
  mi.alt = it.title;
  $('#mc').textContent =
    `${padNumber(flightItems.indexOf(it) + 1)} / ${padNumber(flightItems.length)} · ${it.c.title} · ${it.year}`;
  $('#mt').textContent = it.title;
  $('#ms').textContent = it.summary;
  const P = it.kind === 'project';
  $('#mdw').hidden = $('#mgw').hidden = $('#mp').hidden = !P;
  if (P) {
    $('#md').innerHTML = it.did.map((d) => `<li>${escapeHTML(d)}</li>`).join('');
    $('#mg').innerHTML = it.tags.map((x) => `<span>${escapeHTML(x)}</span>`).join('');
    $('#mp').href = '#' + it.id;
  }

  const ml = $('#ml');
  ml.innerHTML = projectLinksHTML(it);
  ml.hidden = !projectLinks[it.id];
}

export function closeCard(resume = true) {
  if (cardEl.hidden) return;
  settle();
  leave(cardEl, '.sheet', resume ? [{ transform: 'none' }, { transform: 'translateX(103%)' }] : null, 320);
  cardEl.hidden = true;
  document.documentElement.classList.remove('cardopen');
  if (resume && state.autoplayBeforeCard) setAuto(true);
}

$('#mx').onclick = $('#mb').onclick = () => closeCard();

focusEl.onclick = () => {
  if (state.focusItem) openCard(state.focusItem);
};

cardEl.onclick = (e) => {
  if (e.target === cardEl) closeCard();
};
