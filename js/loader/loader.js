// Loading screen. It runs before the modules: it folds the plane, then leaves it where the 3D scene takes over.
{
  const saved = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  };
  const within = (value, min, max) => Math.max(min, Math.min(max, +value || 0));

  const root = document.documentElement;
  const loaderEl = document.getElementById('loader');
  const labelEl = document.getElementById('lt');
  const FOCAL = 1 / Math.tan((20 * Math.PI) / 180);
  const SAFETY_DELAY = 9000;

  let language = saved('ppp-lang');
  if (language !== 'fr' && language !== 'en') language = /^fr/i.test(navigator.language || '') ? 'fr' : 'en';
  const french = language === 'fr';
  root.lang = language;
  root.classList.add('insky');
  if (french) labelEl.querySelector('span').textContent = 'Pliage de l’avion';

  const camera = { yaw: 20, tilt: 8, ...saved('ppp-view3') };
  const view = { yaw: within(camera.yaw, -30, 30), tilt: within(camera.tilt, 0, 25) };

  // One spot for the plane, shared by the fold and the 3D scene: w is its width in pixels, y its height
  // on the screen (0 to 1) and c its place in front of the camera.
  window.planeSpot = () => {
    const W = innerWidth;
    const H = innerHeight;
    const phone = W < 700 && H >= 520;
    const w = Math.min(Math.max(420, 0.33 * W), 0.84 * W, phone ? 0.39 * H : 0.8 * H);
    let y = H < 520 ? 0.68 : 0.6;
    if (phone) y = 0.68 + 0.0004 * Math.min(130, Math.max(0, 760 - H));
    const distance = (2.3 * FOCAL * (H / 2)) / (0.76 * w);
    return { w, y, c: [-0.207, ((1 - 2 * y) * distance) / FOCAL, -distance] };
  };

  const filmOptions = () => {
    const spot = planeSpot();
    loaderEl.style.setProperty('--py', spot.y * 100 + '%');
    loaderEl.style.setProperty('--pw', spot.w + 'px');
    const label = french ? 'PLIAGE DE L’AVION' : 'FOLDING THE PLANE';
    return { label, H: innerHeight, dpr: devicePixelRatio, spot, view };
  };

  let whenLoaded = null;
  let filmEnded = false;
  let worldReady = false;
  let safetyTimer = 0;
  let sendToFilm = () => {};

  const finishIfReady = () => {
    if (!filmEnded || !whenLoaded) return;
    const next = whenLoaded;
    whenLoaded = null;
    labelEl.style.opacity = 0;
    next();
  };
  const endFilm = () => {
    filmEnded = true;
    finishIfReady();
  };

  // called by main.js: the share of the world that is built, what to do after the film, and goodbye
  window.setLoad = (share) => {
    if (share < 1 || worldReady) return;
    worldReady = true;
    window.loadingWorked?.();
    sendToFilm({ go: 1 });
    safetyTimer = setTimeout(endFilm, SAFETY_DELAY);
  };
  window.onLoadDone = (next) => {
    whenLoaded = next;
    finishIfReady();
  };
  window.hideLoader = () => {
    clearTimeout(safetyTimer);
    if (!loaderEl.isConnected || loaderEl.classList.contains('go')) return;
    root.classList.remove('insky');
    loaderEl.classList.add('go');
    setTimeout(() => loaderEl.remove(), 1600);
  };

  const playHere = (paper, label) => {
    sendToFilm = foldFilm(paper, label, filmOptions(), endFilm);
    if (worldReady) sendToFilm({ go: 1 });
  };

  const playInWorker = (paper, label) => {
    const script = `const film = ${foldFilm};
      let send;
      onmessage = ({ data }) => {
        if (data.paper) send = film(data.paper, data.label, data.options, () => postMessage('done'));
        else send(data);
      };`;
    const worker = new Worker(URL.createObjectURL(new Blob([script], { type: 'text/javascript' })));
    const canvases = [paper, label].map((canvas) => canvas.transferControlToOffscreen());
    worker.onmessage = () => {
      endFilm();
      setTimeout(() => worker.terminate(), 2500);
    };
    worker.onerror = (e) => {
      e.preventDefault();
      worker.terminate();
      const copies = [paper, label].map((canvas) => canvas.cloneNode());
      paper.replaceWith(copies[0]);
      label.replaceWith(copies[1]);
      playHere(...copies);
    };
    worker.postMessage({ paper: canvases[0], label: canvases[1], options: filmOptions() }, canvases);
    sendToFilm = (message) => worker.postMessage(message);
  };

  const paper = document.getElementById('fold');
  const label = document.getElementById('ltc');
  try {
    if (!paper.transferControlToOffscreen || !window.Worker) throw new Error('no worker');
    playInWorker(paper, label);
  } catch {
    playHere(paper, label);
  }
  addEventListener('resize', () => {
    if (loaderEl.isConnected) sendToFilm(filmOptions());
  });
}
