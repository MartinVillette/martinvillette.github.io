import { flights } from './data/flights.js';
import { allItems } from './data/projects.js';
import { pictures } from './data/pictures.js';
import { nextFrame, storage } from './core/util.js';
import { state } from './core/state.js';
import { currentFlight } from './core/flights.js';
import { drawCard } from './art/cards.js';
import { pageEl } from './ui/elements.js';
import { goTo } from './ui/chapters.js';
import { route } from './ui/page-motion.js';
import { loadFlight } from './ui/flight-loader.js';
import { launch, openLanding } from './ui/landing.js';
import { resize } from './ui/layout.js';
import { redrawCard } from './ui/language-switch.js';
import { loop } from './ui/loop.js';
import './ui/keyboard.js';
import './ui/picking.js';
import './ui/menu.js';
import './ui/cheat-code.js';

history.scrollRestoration = 'manual';

const showLoaded = (share) => window.setLoad?.(share);

async function loadFonts() {
  const fonts = ['600 36px Fredoka', '700 23px Nunito'].map((font) => document.fonts.load(font));
  const timeout = new Promise((done) => setTimeout(done, 1500));
  await Promise.race([Promise.all(fonts), timeout]).catch(() => {});
}

// without its picture, an item keeps its drawn card
async function loadPicture(item) {
  const image = new Image();
  image.src = pictures[item.id];
  await image.decode().then(
    () => (item.pic = image),
    () => {},
  );
}

async function drawCards() {
  for (const item of allItems) {
    item.cv = drawCard(item);
    item.img = item.pic ? pictures[item.id] : item.cv.toDataURL('image/jpeg', 0.88);
    redrawCard(item);
    await nextFrame();
  }
}

// a direct link to a page shows it at once, while the flight gets ready behind it
function showLinkedPage() {
  const root = document.documentElement;
  root.classList.add('early');
  route();
  if (pageEl.hidden) root.classList.remove('early');
}

async function boot(saved) {
  await loadFonts();
  await Promise.all(allItems.filter((item) => pictures[item.id]).map(loadPicture));
  await drawCards();
  showLinkedPage();
  showLoaded(0.35);
  resize();

  const flightId = saved?.f || storage.get('ppp-flight', 'story');
  const flight = flights.find((f) => f.id === flightId) || flights[0];
  await loadFlight(flight, (share) => showLoaded(0.35 + 0.55 * share));
  const resuming = !!saved?.s;
  if (resuming && saved.x) {
    goTo(saved.x, false);
    state.cameraX = state.targetX = saved.x;
  }
  window.claude?.hot?.snapshot?.(() => ({ x: state.targetX, f: currentFlight.id, s: state.started }));

  requestAnimationFrame(loop);
  for (let i = 0; i < 4; i++) await nextFrame();
  showLoaded(1);
  const begin = () => {
    document.documentElement.classList.remove('early');
    if (resuming) launch();
    else openLanding();
  };
  if (window.onLoadDone) window.onLoadDone(begin);
  else begin();
}

// keeps the position when the page is updated inside a Claude artifact
const hot = window.claude?.hot;
if (hot?.ready) hot.ready(boot);
else boot(hot?.data);
