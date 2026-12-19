import { smallScreen } from '../core/config.js';
import { $ } from '../core/util.js';
import { updateSecretLine } from './secrets.js';
import { autoplayButton, cardEl } from './elements.js';

// on phones the card keeps the scroll to itself, and the player sits above the timeline
{
  const sh = cardEl.querySelector('.sheet');
  cardEl.addEventListener(
    'touchmove',
    (e) => {
      if (!smallScreen.matches) return;
      if (!e.target.closest('.sheet') || sh.scrollHeight <= sh.clientHeight + 1) e.preventDefault();
    },
    { passive: false },
  );
  const place = () => {
    const pl = $('#player');
    const a = autoplayButton;
    const s = $('.speed');
    if (smallScreen.matches) pl.append(a, s);
    else $('#tools').prepend(a, s);
  };
  place();
  smallScreen.addEventListener('change', place);
}

updateSecretLine();

{
  const mb = $('#menubtn');
  const set = (o) => {
    document.documentElement.classList.toggle('menuopen', o);
    mb.setAttribute('aria-expanded', o);
  };
  mb.addEventListener('click', (e) => {
    e.stopPropagation();
    set(!document.documentElement.classList.contains('menuopen'));
  });
  $('#tools').addEventListener('click', (e) => {
    if (e.target.closest('button,a')) set(false);
  });
  addEventListener('click', (e) => {
    if (!e.target.closest('#tools,#menubtn')) set(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') set(false);
  });
  addEventListener('scroll', () => set(false), { passive: true });
}
