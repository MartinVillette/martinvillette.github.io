import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { celebrate, showToast } from './secrets.js';

const CODE = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' ');
let typed = 0;

addEventListener('keydown', (e) => {
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === CODE[typed]) typed++;
  else typed = key === CODE[0] ? 1 : 0;
  if (typed < CODE.length) return;
  typed = 0;
  if (!state.started || state.landingOpen) return;
  showToast(translate('Cheat code accepted'), translate('Golden plane'));
  celebrate();
});
