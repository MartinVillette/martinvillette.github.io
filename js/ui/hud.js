import { flights } from '../data/flights.js';
import { $, escapeHTML, padNumber } from '../core/util.js';
import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { chapterCount, chapters, currentFlight, flightEnd, voidStart } from '../core/flights.js';
import { chapterEl, chapterIndex, endEl, typedText } from './elements.js';
import { progressEl } from './progress.js';
import { boardFlight } from './board.js';

export function resetHUD() {
  chapterIndex.innerHTML = chapters
    .map(
      (c) =>
        `<button class="chip" data-c="${c.i}" data-y="${c.years[0]}"><b>${padNumber(c.i + 1)}</b><i></i><span>${escapeHTML(c.title)}<small>${c.years[0]}</small></span></button>`,
    )
    .join('');
  state.chapterButtons = [...chapterIndex.children];
  progressEl.querySelectorAll('b').forEach((b) => b.remove());
  progressEl.insertAdjacentHTML(
    'beforeend',
    chapters
      .slice(1)
      .map((c) => `<b style="left:${((c.x0 / flightEnd) * 100).toFixed(2)}%"></b>`)
      .join('') + `<b style="left:${((voidStart / flightEnd) * 100).toFixed(2)}%"></b>`,
  );
  $('#endk').textContent =
    `${translate('Chapter')} ${padNumber(chapterCount + 1)} · ${translate('what’s next')}`;
  $('#fln').textContent = `${currentFlight.code} · ${currentFlight.title}`;

  const nf = flights[(flights.indexOf(currentFlight) + 1) % flights.length];
  const a = $('#nextf');
  a.innerHTML = `${escapeHTML(nf.code)} · ${escapeHTML(nf.title)}<span>${translate('Board now →')}</span>`;
  a.onclick = (e) => {
    e.preventDefault();
    boardFlight(nf);
  };

  state.mapBuilt = false;
  state.currentChapter = -2;
  state.chapterShown = -1;
  state.focusItem = null;
  state.focusShown = null;
  state.focusAmount = 0;
  state.hovered = null;
  state.lastPercent = -1;
  state.lastTimecode = '';
  state.subtitle = null;
  state.endShown = false;
  endEl.classList.remove('on', 'done');
  typedText.textContent = '';
  chapterEl.classList.add('swap');
}
