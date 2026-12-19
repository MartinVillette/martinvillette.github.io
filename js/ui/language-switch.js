import { $, storage } from '../core/util.js';
import { state } from '../core/state.js';
import { applyLanguage, translate } from '../core/language.js';
import { subtitles } from '../core/flights.js';
import { drawPolaroid } from '../art/cards.js';
import { pins } from '../world/parts.js';
import { blackboards } from '../world/signs.js';
import { endSpeech, speechLines } from './speech.js';
import { updateSecretLine } from './secrets.js';
import { autoplayButton, cardEl, pageEl } from './elements.js';
import { viewButton } from './camera-panel.js';
import { cardItem, fillCard } from './card.js';
import { buildMap, mapEl } from './map.js';
import { route } from './page-motion.js';
import { boardEl, renderBoard } from './board.js';
import { resetHUD } from './hud.js';
import { updateHint } from './layout.js';

const languageButton = $('#lang');

function updateLanguageUI() {
  blackboards.forEach(([t, d]) => {
    d(t.userData.g, t.userData.cv.width, t.userData.cv.height);
    t.needsUpdate = true;
  });
  viewButton.title = translate('Camera');
  languageButton.setAttribute(
    'aria-label',
    state.language === 'fr' ? 'Switch to English' : 'Passer en français',
  );
  languageButton
    .querySelectorAll('span')
    .forEach((e) => e.classList.toggle('on', e.dataset.l === state.language));
}

function setLanguage(l) {
  if (l === state.language) return;
  state.language = l;
  storage.set('ppp-lang', l);
  applyLanguage();
  updateLanguageUI();
  subtitles.forEach((u) => (u.t = u.l[1]));
  autoplayButton.querySelector('span').textContent = translate(state.autoplay ? 'Pause' : 'Autoplay');
  updateHint();
  updateSecretLine();
  $('#bx').textContent = translate(state.landingOpen ? 'Back to the intro ✕' : 'Back to my flight ✕');
  const en = state.endShown;
  resetHUD();
  if (en) state.endShown = false;
  for (const p of pins) {
    const it = p.userData.item;
    redrawCard(it);
    p.traverse((o) => {
      if (Array.isArray(o.material)) {
        const m = o.material[4].map;
        m.image = it.pol;
        m.needsUpdate = true;
      }
    });
  }
  if (!cardEl.hidden) fillCard(cardItem);
  if (!mapEl.hidden) buildMap();
  if (!boardEl.hidden) renderBoard();
  speechLines.slice().forEach(endSpeech);
  if (!pageEl.hidden) {
    const y = pageEl.scrollTop;
    const f = document.activeElement && document.activeElement.id === 'plang';
    route();
    pageEl.scrollTop = y;
    if (f) $('#plang').focus({ preventScroll: true });
  }
}

// cards carry their title, so they are drawn again in the other language when needed
export function redrawCard(it) {
  if (it.polL === state.language) return;
  it.pol = drawPolaroid(it);
  it.polL = state.language;
}

languageButton.onclick = () => setLanguage(state.language === 'fr' ? 'en' : 'fr');

pageEl.addEventListener('click', (e) => {
  if (e.target.closest('#plang')) setLanguage(state.language === 'fr' ? 'en' : 'fr');
});

updateLanguageUI();
