import { projects } from '../data/profile.js';
import { reducedMotion } from '../core/config.js';
import { $ } from '../core/util.js';
import { state } from '../core/state.js';
import { currentFlight, flightItems, itemById } from '../core/flights.js';
import { camera } from '../world/stage.js';
import { pins } from '../world/parts.js';
import { cardEl, pageEl } from './elements.js';
import { hidePage, removePage, showPage } from './pages.js';
import { cardSelector, contactHTML, indexHTML, projectHTML, summaryHTML } from './templates.js';
import { boardFlight } from './board.js';

const EASE_OUT = 'cubic-bezier(.2,.8,.2,1)';
let pageMoves = [];
export const listScroll = {};
export const LIST_PAGES = ['projects', 'quick'];

function animate(el, kf, o, end) {
  if (reducedMotion || !el || !el.animate) {
    if (end) end();

    return;
  }
  const a = el.animate(kf, Object.assign({ duration: 420, easing: EASE_OUT, fill: 'backwards' }, o));
  const m = { a, end };
  pageMoves.push(m);
  a.onfinish = () => {
    pageMoves = pageMoves.filter((x) => x !== m);

    if (end) end();
  };
}

export function settle() {
  const l = pageMoves;
  pageMoves = [];
  for (const m of l) {
    m.a.onfinish = null;
    m.a.cancel();

    if (m.end) m.end();
  }
}

const isOnScreen = (r) => !!r && r.width > 0 && r.bottom > 0 && r.top < innerHeight;

export const visibleBox = (s) => {
  const e = pageEl.querySelector(s);
  return e ? e.getBoundingClientRect() : null;
};

// from one box to another, as a sheet of paper that tips a little on its way
function glide(el, from, to, end, d = 620) {
  if (reducedMotion || !el.animate) {
    if (end) end();

    return;
  }
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  const s = from.width / to.width;
  el.classList.add('glide');
  animate(
    el,
    [{ transform: `translate(${x}px,${y}px) scale(${s})` }, { transform: 'none' }],
    { duration: d, easing: 'cubic-bezier(.45,.05,.15,1)' },
    () => {
      el.classList.remove('glide');

      if (end) end();
    },
  );
  animate(el, [{ rotate: '0deg' }, { rotate: x > 0 ? '3deg' : '-3deg', offset: 0.4 }, { rotate: '0deg' }], {
    duration: d,
    easing: 'ease-in-out',
  });
}

// the page being left keeps its words for a moment while it goes
export function peel(away, dx = 0) {
  if (reducedMotion) {
    pageEl.innerHTML = '';
    return;
  }
  const g = document.createElement('div');
  const y = pageEl.scrollTop;
  g.className = 'ghost' + (away ? ' away' : '');
  g.inert = true;
  g.setAttribute('aria-hidden', 'true');
  g.style.cssText = pageEl.style.cssText;
  while (pageEl.firstChild) g.append(pageEl.firstChild);
  document.body.append(g);
  g.scrollTop = y;
  const end = () => g.remove();
  if (away)
    animate(
      g,
      [{ transform: 'none' }, { transform: 'translateY(101%)' }],
      { duration: 440, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'both' },
      end,
    );
  else
    animate(
      g,
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: `translateX(${-dx}px)` },
      ],
      { duration: 140, easing: 'ease-out', fill: 'both' },
      end,
    );
  return g;
}

// sheets that are closed leave as a copy, so the flight is free at once
export function leave(box, sel, kf, d = 260) {
  if (reducedMotion || box.hidden) return;
  const g = box.cloneNode(true);
  g.inert = true;
  g.setAttribute('aria-hidden', 'true');
  g.style.pointerEvents = 'none';
  const sh = g.querySelector(sel);
  const o = box.querySelector(sel);
  sh.style.animation = 'none';
  document.body.append(g);
  sh.scrollTop = o.scrollTop;
  animate(
    g,
    [{}, { backgroundColor: 'rgba(6,8,16,0)' }],
    { duration: d, easing: 'linear', fill: 'both' },
    () => g.remove(),
  );
  if (kf) animate(sh, kf, { duration: d, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'both' });
  else sh.style.visibility = 'hidden';
}

export function arrive(was, key, it, r, dx) {
  const first = !was;
  const H = innerHeight;
  const img = it && pageEl.querySelector('.shot img');
  const from = r.card || r.row;
  const row =
    !it && was && projects.some((p) => p.id === was) ? pageEl.querySelector(cardSelector(was)) : null;
  if (row) {
    pageEl.scrollTop = listScroll[key] || 0;
    const b = row.getBoundingClientRect();
    if (b.top < 70 || b.bottom > H - 20) row.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  const list = [
    ...pageEl.querySelectorAll(
      '.case>div>*,.spec>div,.ihead>*,.prow,.fcard,.first>.k,.rest,.qhead>*,.qs>.k,.qrow,.qend',
    ),
  ].filter((e) => isOnScreen(e.getBoundingClientRect()));
  const d0 = first ? (r.card ? 170 : 150) : 110;
  if (img) {
    const to = img.getBoundingClientRect();
    if (isOnScreen(from) && !reducedMotion) {
      if (first && !r.card) flyCopy(it.img, from, to, img, 560);
      else glide(img, from, to);
    } else if (isOnScreen(to))
      animate(
        img,
        [
          { opacity: 0, transform: `translate(${dx}px,26px) rotate(${dx < 0 ? -2 : 2}deg)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 560, delay: d0 + 80 },
      );
    animate(pageEl.querySelector('.shot'), [{ backgroundColor: 'rgba(255,255,255,0)' }, {}], {
      duration: 520,
      delay: d0,
    });
  }
  if (row && isOnScreen(r.shot)) {
    const t = row.querySelector('img');
    glide(
      t,
      r.shot,
      t.getBoundingClientRect(),
      () => animate(row, [{ paddingLeft: '10px' }, { paddingLeft: '0px' }], { duration: 340 }),
      560,
    );
  }
  pageEl
    .querySelectorAll('.spec,.rows')
    .forEach((e) => animate(e, [{ borderTopColor: 'rgba(0,0,0,0)' }, {}], { duration: 360, delay: d0 }));
  if (row)
    [...row.children].forEach((e) => {
      if (e.tagName !== 'IMG')
        animate(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: d0 + 60 });
    });
  list.forEach((e, i) => {
    if (e === row) return;
    animate(
      e,
      [
        { opacity: 0, transform: dx ? `translateX(${dx}px)` : 'translateY(16px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 460, delay: d0 + Math.min(i, 14) * 24 },
    );
  });
  if (first && r.card)
    animate(
      pageEl,
      [{ clipPath: `inset(0 0 0 ${Math.max(0, innerWidth - r.sheet)}px)` }, { clipPath: 'inset(0 0 0 0)' }],
      { duration: 520 },
    );
  else if (first && !document.documentElement.classList.contains('early'))
    animate(pageEl, [{ transform: 'translateY(101%)' }, { transform: 'none' }], { duration: 520 });
  if (!reducedMotion && it) {
    const io = new IntersectionObserver(
      (l) => {
        for (const n of l)
          if (n.isIntersecting) {
            io.unobserve(n.target);
            animate(
              n.target,
              [
                { opacity: 0, transform: 'translateY(18px)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 520 },
            );
          }
      },
      { root: pageEl },
    );
    pageEl.querySelectorAll('.body section>*,.pn a>*').forEach((e) => io.observe(e));
  }
}

// a card in the flight: its picture leaves the thread and lands in the sheet
export function unpin(it) {
  const p = pins.find((x) => x.userData.item === it && x.parent.visible);
  if (reducedMotion || !p) return;
  settle();
  const m = p.userData.inner.children[0];
  const v = new THREE.Vector3();
  const X = [];
  const Y = [];
  m.updateWorldMatrix(true, false);
  for (const a of [-0.539, 0.539])
    for (const b of [0.642, -0.256]) {
      v.set(a, b, 0.02).applyMatrix4(m.matrixWorld).project(camera);
      X.push(((v.x + 1) / 2) * innerWidth);
      Y.push(((1 - v.y) / 2) * innerHeight);
    }
  const l = Math.min(...X);
  const w = Math.max(...X) - l;
  const y = Math.min(...Y);
  const from = { left: l, top: y, width: w, height: Math.max(...Y) - y, bottom: Math.max(...Y) };
  if (!isOnScreen(from) || l > innerWidth || l + w < 0 || v.z > 1) return;
  const sh = cardEl.querySelector('.sheet');
  const mi = $('#mi');
  const W = sh.clientWidth;
  const to = {
    left: cardEl.clientWidth - sh.offsetWidth,
    top: cardEl.querySelector('.shd').offsetHeight,
    width: W,
    height: W / 1.2,
  };
  flyCopy(it.img, from, to, mi, 520);
}

// a copy of the picture flies above everything, the real one waits for it
function flyCopy(src, from, to, el, d) {
  const f = new Image();
  f.src = src;
  f.alt = '';
  f.className = 'flyer';
  f.style.cssText = `left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px`;
  document.body.append(f);
  el.style.visibility = 'hidden';
  glide(
    f,
    from,
    to,
    () => {
      el.style.visibility = '';
      f.remove();
    },
    d,
  );
}

// the big picture leans towards the mouse
pageEl.addEventListener(
  'pointermove',
  (e) => {
    const i = e.target.closest('.shot img');
    pageEl.querySelectorAll('.shot img').forEach((o) => {
      if (o !== i) o.style.transform = '';
    });
    if (!i || reducedMotion || e.pointerType === 'touch') return;
    const b = i.parentNode.getBoundingClientRect();
    const x = (e.clientX - b.left - b.width / 2) / i.offsetWidth;
    const y = (e.clientY - b.top - b.height / 2) / i.offsetHeight;
    i.style.transform = `perspective(1100px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) scale(1.012)`;
  },
  { passive: true },
);

pageEl.addEventListener('pointerleave', () =>
  pageEl.querySelectorAll('.shot img').forEach((o) => (o.style.transform = '')),
);

export function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  const it = projects.find((i) => i.id === h);
  if (h === 'projects') showPage(indexHTML());
  else if (h === 'contact') showPage(contactHTML());
  else if (h === 'quick') showPage(summaryHTML());
  else if (it) showPage(projectHTML(it), it);
  else hidePage();
}

addEventListener('hashchange', route);

pageEl.addEventListener('click', (e) => {
  const a = e.target.closest('[data-fly]');
  if (!a) return;
  e.preventDefault();
  const it = itemById(a.dataset.fly);
  const here = flightItems.includes(it);
  const board = !a.closest('.pbar') && (state.landingOpen || !state.started || !here);
  if (state.started && !state.landingOpen && here) state.pageReturnX = Math.max(0, it.x - 3);
  location.hash = '';
  if (board) {
    removePage();
    boardFlight(here ? currentFlight : it.home.flight, it);
  } else hidePage();
});
