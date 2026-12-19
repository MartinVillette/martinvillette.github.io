import { CHAPTER_WIDTH, reducedMotion } from '../core/config.js';
import { clamp, padNumber } from '../core/util.js';
import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { chapterCount, flightEnd, subtitles, voidStart } from '../core/flights.js';
import {
  chapterEl,
  endEl,
  hintEl,
  progressBar,
  progressPlane,
  subtitleEl,
  subtitleText,
  typedText,
  vignette,
} from './elements.js';
import { showChapter } from './chapters.js';
import { labelAt, progressEl, timecodeEl } from './progress.js';
import { mapEl, placePlane } from './map.js';

const TYPING_DELAY = 600;
const LETTER_TIME = 110;
let lastProgress = -1;
let facingBack = null;

state.progressWidth = innerWidth;

export function updateProgress() {
  const progress = state.cameraX / flightEnd;
  const step = Math.round(progress * state.progressWidth * 4);
  if (step !== lastProgress) {
    lastProgress = step;
    const planeX = clamp(progress * state.progressWidth, 20, state.progressWidth - 18);
    progressBar.style.transform = `scaleX(${progress.toFixed(5)})`;
    progressPlane.style.translate = planeX.toFixed(2) + 'px 0';
  }
  const back = state.heading > 1.5;
  if (back !== facingBack) {
    facingBack = back;
    progressPlane.classList.toggle('back', back);
  }
  if (!mapEl.hidden) placePlane();

  const percent = Math.round(progress * 100);
  if (percent !== state.lastPercent) {
    state.lastPercent = percent;
    progressEl.setAttribute('aria-valuenow', percent);
    progressEl.setAttribute('aria-valuetext', labelAt(state.cameraX));
  }
  updateTimecode();
}

function updateTimecode() {
  const time = state.cameraX * 0.85;
  const seconds = Math.floor(time);
  const sceneNumber = Math.min(chapterCount, Math.floor(state.cameraX / CHAPTER_WIDTH)) + 1;
  const parts = [Math.floor(seconds / 60), seconds % 60, Math.floor(time * 24) % 24].map(padNumber);
  const timecode = `SC ${padNumber(sceneNumber)} · 00:${parts.join(':')}`;
  if (timecode === state.lastTimecode) return;
  state.lastTimecode = timecode;
  timecodeEl.textContent = timecode;
}

// a new chapter starts with its title and a barrel roll
export function updateChapterTitle(now, rushing) {
  const current = state.cameraX < voidStart ? Math.floor(state.cameraX / CHAPTER_WIDTH) : chapterCount;
  const ready = state.introStart === -2 || state.introDuration < 2400;
  if (!ready || current === state.currentChapter) return;
  if (state.currentChapter > -2 && !reducedMotion && !state.flip && !state.turn && !rushing)
    state.flip = { k: 'roll', t0: now, d: 1300 };
  state.currentChapter = current;
  state.chapterButtons.forEach((button, i) => button.setAttribute('aria-current', i === current));
  showChapter(current);
}

export function updateSubtitle() {
  const flying = state.introStart === -2;
  hintEl.classList.toggle('on', flying && state.cameraX < 2.4 && !state.autoplay);
  const line = flying && subtitles.find((s) => state.cameraX >= s.x0 && state.cameraX < s.x1);
  const text = line ? line.t : '';
  if (text === state.subtitle) return;
  state.subtitle = text;
  subtitleEl.classList.add('off');
  clearTimeout(state.subtitleTimer);
  state.subtitleTimer = setTimeout(() => {
    subtitleText.textContent = text;
    subtitleEl.classList.toggle('off', !text);
  }, 240);
}

// the last screen types its title letter by letter
export function updateEnding(now, voidLevel) {
  const ending = state.cameraX > flightEnd - 14;
  chapterEl.classList.toggle('gone', ending || !state.started);
  if (ending !== state.endShown) {
    state.endShown = ending;
    state.typingStart = now;
    endEl.classList.toggle('on', ending);
    if (!ending) typedText.textContent = '';
  }
  const title = translate('What’s next');
  const elapsed = now - state.typingStart;
  const typed = clamp(Math.floor((elapsed - TYPING_DELAY) / LETTER_TIME), 0, title.length);
  if (ending) typedText.textContent = title.slice(0, reducedMotion ? title.length : typed);
  const done = reducedMotion || elapsed > TYPING_DELAY + title.length * LETTER_TIME + 700;
  endEl.classList.toggle('done', ending && done);
  vignette.style.opacity = (voidLevel * 0.9).toFixed(3);
}
