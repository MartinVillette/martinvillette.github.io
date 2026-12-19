import { TAU } from '../core/config.js';
import { random } from '../core/util.js';
import { state } from '../core/state.js';
import { renderer } from './stage.js';
import { chapter } from './chapter.js';
import { addBox, addCylinder, addGroup, reserveGround } from './parts.js';
import { tree } from './scenery.js';

export function withoutShadow(g) {
  g.traverse((o) => {
    o.castShadow = false;
  });
  return g;
}

export function canvasTexture(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.userData = { cv, g };
  return t;
}

// a flat picture in the world: chalkboard, screen, sign. o.glow = lit screen, o.frame = border colour, o.bob = floats
export function addPanel(x, y, z, w, h, draw, o = {}) {
  const g0 = addGroup(x, y, z);
  const px = o.res || 512;
  const tex = canvasTexture(px, Math.round((px * h) / w), draw);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    o.glow
      ? new THREE.MeshBasicMaterial({ map: tex })
      : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }),
  );
  m.receiveShadow = !o.glow;
  g0.add(m);
  if (o.frame) addBox(w + 0.22, h + 0.22, 0.1, o.frame, 0, 0, -0.06, { p: g0, cast: false });
  if (o.ry) g0.rotation.y = o.ry;
  if (o.bob) {
    const ph = random() * 6;
    const ry = o.ry || 0;
    chapter.animations.push((t) => {
      g0.position.y = y + Math.sin(t * 0.55 + ph) * 0.22;
      g0.rotation.y = ry + Math.sin(t * 0.35 + ph) * 0.06;
    });
  }
  g0.userData.tex = tex;
  return g0;
}

export const MATH_FONT = '"Cambria Math",Cambria,"Times New Roman",Georgia,serif';

// chalkboard writing: lines are text or [text,size,colour,indent]
export const blackboards = [];

export function drawChalk(lines, o = {}) {
  return (g, W, H) => {
    g.fillStyle = o.bg || '#233a30';
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.05;
    g.fillStyle = '#fff';
    for (let i = 0; i < 16; i++) {
      g.beginPath();
      g.ellipse(
        Math.random() * W,
        Math.random() * H,
        40 + Math.random() * 120,
        8 + Math.random() * 20,
        Math.random() * 0.4,
        0,
        TAU,
      );
      g.fill();
    }
    g.globalAlpha = 1;
    g.textBaseline = 'top';
    let y = o.top || o.pad || 24;
    lines.forEach((l) => {
      const [t0, sz, col, ind] = typeof l === 'string' ? [l] : l;
      const t = Array.isArray(t0) ? t0[state.language === 'fr' ? 1 : 0] : t0;
      g.font = `${o.italic === false ? '' : 'italic '}${sz || 28}px ${o.font || MATH_FONT}`;
      g.fillStyle = col || o.ink || '#f2f0e4';
      g.fillText(t, (o.pad || 24) + (ind || 0), y);
      y += (sz || 28) * 1.42;
    });
    if (o.extra) o.extra(g, W, H);
  };
}

export function drawCode(title, lines, o = {}) {
  return (g, W, H) => {
    g.fillStyle = o.bg || '#151a22';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#232a36';
    g.fillRect(0, 0, W, 34);
    ['#ff6159', '#ffbd2e', '#28c941'].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(20 + i * 20, 17, 6, 0, TAU);
      g.fill();
    });
    g.fillStyle = '#9aa4b8';
    g.font = '15px "Geist Mono",Consolas,monospace';
    g.fillText(title, 84, 22);
    g.font = '18px "Geist Mono",Consolas,monospace';
    lines.forEach((l, i) => {
      let x = 18;
      (Array.isArray(l) ? l : [[l, '#d6deeb']]).forEach(([t, c]) => {
        g.fillStyle = c;
        g.fillText(t, x, 64 + i * 27);
        x += g.measureText(t).width;
      });
    });
    if (o.extra) o.extra(g, W, H);
  };
}

export function forest(c, X, n, z0, z1, cols, kind, s0 = 0.8, s1 = 0.6, lo = 0, hi = 1, skip) {
  for (let i = 0; i < n; i++) {
    const f = lo + random() * (hi - lo);
    if (skip && skip(f)) continue;
    tree(
      X(f),
      -1,
      z0 - random() * (z0 - z1),
      s0 + random() * s1,
      typeof kind === 'function' ? kind() : kind,
      cols[(random() * cols.length) | 0],
    );
  }
}

export function flatRect(x, z, w, d, c, y = -0.985) {
  if (w * d > 1) reserveGround(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  return addBox(w, 0.02, d, c, x, y, z, { cast: false });
}

export function fitText(g, t, W, H, wt, k = 0.62) {
  let fs = H * k;
  g.font = `${wt} ${fs}px Geist,Arial,sans-serif`;
  const mw = g.measureText(t).width;
  if (mw > W * 0.86) {
    fs *= (W * 0.86) / mw;
    g.font = `${wt} ${fs}px Geist,Arial,sans-serif`;
  }
}

export function addSign(x, z, txt, bg, fg, h = 2.2, w = 1.4) {
  addCylinder(0.05, 0.05, h, 6, '#7b8794', x, -1 + h / 2, z);
  addPanel(
    x,
    -1 + h + 0.25,
    z + 0.03,
    w,
    0.55,
    (g, W, H) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      g.fillStyle = fg;
      fitText(g, txt, W, H, 700, 0.55);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(txt, W / 2, H / 2 + 2);
    },
    { res: 512 },
  );
}
