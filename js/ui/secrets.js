import { frenchSecrets } from '../data/french/interface.js';
import { SECRETS } from '../data/secrets.js';
import { $, escapeHTML, storage } from '../core/util.js';
import { state } from '../core/state.js';
import { frenchSpaces, translate } from '../core/language.js';
import { throwScraps } from '../world/confetti.js';
import { plane } from '../world/plane.js';

export let foundSecrets = new Set(
  storage.get('ppp-secrets', []).filter((k) => SECRETS.some((s) => s[0] === k)),
);

let toastTimer = 0;

export function showToast(a, b) {
  const e = $('#toast');
  e.innerHTML = `<span class="k">${escapeHTML(a)}</span>${b ? `<b>${escapeHTML(b)}</b>` : ''}`;
  e.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => e.classList.remove('on'), 3400);
}

const secretText = (s) => (state.language === 'fr' ? frenchSecrets[s[0]].map(frenchSpaces) : s.slice(1));

export function updateSecretLine() {
  const n = SECRETS.find((s) => !foundSecrets.has(s[0]));
  if (!n) document.documentElement.classList.add('gold');
  $('#secrets').textContent = n
    ? `${translate('Secrets found')}${state.language === 'fr' ? '\u00a0' : ''}: ${foundSecrets.size} ${translate('of')} ${SECRETS.length}. ${secretText(n)[1]}`
    : translate('All 12 secrets found. The plane is yours in gold.');
}

export function unlockSecret(id) {
  if (foundSecrets.has(id)) return;
  foundSecrets.add(id);
  storage.set('ppp-secrets', [...foundSecrets]);
  const s = SECRETS.find((s) => s[0] === id);
  showToast(
    `${translate('Secret')} ${foundSecrets.size} ${translate('of')} ${SECRETS.length}`,
    secretText(s)[0],
  );
  updateSecretLine();
  if (foundSecrets.size === SECRETS.length)
    setTimeout(() => {
      showToast(translate('All 12 secrets found'), translate('The plane turns to gold'));
      celebrate();
    }, 3600);
}

export function celebrate() {
  goldenPlane = true;
  document.documentElement.classList.add('gold');
  const p = plane.position;
  throwScraps(90, p.x, p.y + 0.4, p.z, ['#e5482f', '#f2b134', '#3fa7a0', '#5b6fd6', '#fffdf8', '#ff9ab3'], {
    v: 3.4,
    up: 3.2,
    g: 1.2,
    life: 4.5,
    r: 0.6,
    w: 0.16,
    h: 0.1,
  });
}

export let goldenPlane = false;
