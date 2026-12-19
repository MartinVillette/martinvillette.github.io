import { $, padNumber } from '../core/util.js';
import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { chapterCount, currentFlight, flightItems } from '../core/flights.js';
import { goTo } from './chapters.js';
import { setAuto } from './autoplay.js';
import { legendHTML, mapSVG, mapX, mapY } from './map-drawing.js';
import { leave, settle } from './page-motion.js';

export const mapEl = $('#map');
const mapButton = $('#mapbtn');

export function buildMap() {
  state.mapBuilt = true;
  $('#mapsvg').innerHTML = mapSVG();
  $('#mapt').textContent =
    `${translate('Flight map')} · ${currentFlight.code} ${currentFlight.title} · ${padNumber(chapterCount)} ${translate('chapters')}`;
  $('#legend').innerHTML = legendHTML();
}

export function placePlane() {
  const x = mapX(state.cameraX).toFixed(1);
  const y = mapY(state.cameraX).toFixed(1);
  $('#mplane')?.setAttribute('transform', `translate(${x},${y})`);
}

function openMap() {
  if (!state.mapBuilt) buildMap();
  setAuto(false);
  mapEl.hidden = false;
  document.documentElement.classList.add('mapopen');
  mapButton.setAttribute('aria-expanded', true);
  placePlane();
  $('#mapx').focus();
}

export function closeMap() {
  if (mapEl.hidden) return;
  settle();
  leave(mapEl, '.mapsheet', [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 50% 0 50%)' }], 340);
  mapEl.hidden = true;
  document.documentElement.classList.remove('mapopen');
  mapButton.setAttribute('aria-expanded', false);
}

export const toggleMap = () => (mapEl.hidden ? openMap() : closeMap());

mapButton.onclick = toggleMap;
$('#mapx').onclick = closeMap;

mapEl.addEventListener('click', (e) => {
  if (e.target === mapEl) {
    closeMap();
    return;
  }
  const link = e.target.closest('[data-go]');
  if (!link) return;
  e.preventDefault();
  const item = flightItems.find((i) => i.id === link.dataset.go);
  closeMap();
  goTo(Math.max(0, item.x - 2.5), true);
});

mapEl.addEventListener('pointerover', (e) => {
  const entry = e.target.closest('.legend [data-go]');
  mapEl.querySelectorAll('.pin.hl').forEach((pin) => pin.classList.remove('hl'));
  if (entry) mapEl.querySelector(`.pin[data-go="${entry.dataset.go}"]`)?.classList.add('hl');
});
