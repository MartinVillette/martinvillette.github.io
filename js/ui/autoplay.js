import { $, storage } from '../core/util.js';
import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { flightEnd } from '../core/flights.js';
import { autoplayButton } from './elements.js';
import { goTo } from './chapters.js';

// autoplay + speed
const speedSlider = $('#spd');

state.speed = +storage.get('ppp-speed', 1);

speedSlider.value = state.speed;

const showSpeed = () => {
  $('#spdo').textContent = (+state.speed).toString().replace(/^0\./, '.') + '×';
};

showSpeed();

speedSlider.addEventListener('input', () => {
  state.speed = +speedSlider.value;
  showSpeed();
  storage.set('ppp-speed', state.speed);
});

export function setAuto(on) {
  if (on && state.targetX >= flightEnd - 1) {
    goTo(0, false);
    state.targetX = 0;
    state.cameraX = 0;
  }
  state.autoplay = on;
  if (state.autoplay) {
    state.autoplayX = state.targetX;
    state.autoplaySpeed = 0;
  }
  autoplayButton.setAttribute('aria-pressed', state.autoplay);
  autoplayButton.querySelector('span').textContent = translate(state.autoplay ? 'Pause' : 'Autoplay');
}

autoplayButton.onclick = () => setAuto(!state.autoplay);

let touchX = 0;
let touchY = 0;

addEventListener(
  'wheel',
  (e) => {
    if (e.target.closest('#top,#view,#player')) return;
    state.autoplayLater = false;
    if (state.autoplay) setAuto(false);
  },
  { passive: true },
);

// a tap is not a scroll: only a finger that really moves takes over from autoplay
addEventListener(
  'touchstart',
  (e) => {
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  },
  { passive: true },
);

addEventListener(
  'touchmove',
  (e) => {
    if (
      (!state.autoplay && !state.autoplayLater) ||
      e.target.closest('#player,#prog,.sheet,#page,#board,#map,#top')
    )
      return;
    const p = e.touches[0];
    if (Math.hypot(p.clientX - touchX, p.clientY - touchY) > 12) {
      state.autoplayLater = false;
      if (state.autoplay) setAuto(false);
    }
  },
  { passive: true },
);
