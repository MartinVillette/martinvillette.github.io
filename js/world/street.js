import { TAU } from '../core/config.js';
import { hash, lerp, random } from '../core/util.js';
import { chapter } from './chapter.js';
import { addCylinder, addGroup, addMesh, reserveGround } from './parts.js';
import { vertexPaperMaterial } from './terrain.js';
import { addPanel, fitText } from './signs.js';
import { person } from './props.js';

// shaped land: height from H(x,z), colour from its height and slope
export function addPaperLand(x0, x1, z0, z1, H, col, st = 0.8) {
  const nx = Math.ceil((x1 - x0) / st);
  const nz = Math.ceil((z0 - z1) / st);
  const geo = new THREE.PlaneGeometry(x1 - x0, z0 - z1, nx, nz).toNonIndexed();
  geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position;
  const C = [];
  const cc = new THREE.Color();
  const mx = (x0 + x1) / 2;
  const mz = (z0 + z1) / 2;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) + mx;
    const z = P.getZ(i) + mz;
    P.setY(i, H(x, z));
  }
  for (let i = 0; i < P.count; i += 3) {
    const h = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3;
    const s =
      Math.max(P.getY(i), P.getY(i + 1), P.getY(i + 2)) - Math.min(P.getY(i), P.getY(i + 1), P.getY(i + 2));
    cc.set(col(h, s, P.getX(i) + mx, P.getZ(i) + mz)).offsetHSL(0, 0, (hash(i * 0.37) - 0.5) * 0.035);
    for (let k = 0; k < 3; k++) C.push(cc.r, cc.g, cc.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  geo.computeVertexNormals();
  return addMesh(geo, '#fff', mx, 0, mz, { m: vertexPaperMaterial() });
}

export function addFlag(x, y, z, cols, s = 1) {
  addCylinder(0.03, 0.04, 1.5 * s, 5, '#e9e6dc', x, y + 0.75 * s, z);
  const g = addGroup(x + 0.04, y + 1.25 * s, z);
  cols.forEach((c, i) => {
    const b = new THREE.BoxGeometry(0.24 * s, 0.46 * s, 0.03);
    b.translate((0.12 + i * 0.24) * s, 0, 0);
    addMesh(b, c, 0, 0, 0, { p: g });
  });
  chapter.animations.push((t) => {
    g.rotation.y = Math.sin(t * 1.9 + x) * 0.28;
  });
}

export const FRENCH_FLAG = ['#2f4f9a', '#ffffff', '#e0413a'];

export function addLabel(x, y, z, w, h, t, bg, fg, o = {}) {
  return addPanel(
    x,
    y,
    z,
    w,
    h,
    (g, W, H) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      g.fillStyle = fg;
      fitText(g, t, W, H, o.wt || 700, o.k || 0.6);
      if (o.font) g.font = g.font.replace('Geist,Arial,sans-serif', o.font);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, W / 2, H / 2 + H * 0.04);
    },
    { res: o.res || 256, glow: o.glow, ry: o.ry },
  );
}

export const JAPANESE_FONT = '"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif';

export function addVerticalSign(x, y, z, w, h, t, bg, fg) {
  return addPanel(
    x,
    y,
    z,
    w,
    h,
    (g, W, H) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      g.fillStyle = fg;
      const n = [...t].length;
      const s = Math.min(W * 0.78, (H / n) * 0.86);
      g.font = `700 ${s}px ${JAPANESE_FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      [...t].forEach((k, i) => g.fillText(k, W / 2, ((i + 0.5) * H) / n + s * 0.04));
    },
    { res: 128, glow: 1 },
  );
}

// someone walking up and down between two points, turning at each end
export function addStroller(x0, x1, z, col, sp = 0.45, s = 0.68) {
  const p = person(0, -1, z, col, s);
  const L = Math.abs(x1 - x0);
  const ph = random() * L * 2;
  chapter.animations.push((t) => {
    const d = (t * sp + ph) % (L * 2);
    const f = d < L;
    const k = f ? d : L * 2 - d;
    p.g.position.set(x0 + k, -1 + Math.abs(Math.sin(t * 5)) * 0.015, z);
    Math.min(d % L, L - (d % L));
    const r = f ? 0 : Math.PI;
    p.g.rotation.y =
      d % L < 0.25 && d > L
        ? lerp(0, Math.PI, (d % L) / 0.25)
        : d % L < 0.25 && d < L
          ? lerp(Math.PI, TAU, (d % L) / 0.25)
          : r;
    p.legs[0].rotation.z = Math.sin(t * 5) * 0.5;
    p.legs[1].rotation.z = -Math.sin(t * 5) * 0.5;
  });
  return p;
}

// a lesson model on a plinth
export function onStand(kit, g, x, y, z, s, w = 1.6) {
  g.scale.setScalar(s);
  g.position.set(x, y, z);
  kit.box(w, 0.16, 0.9, '#e9e4d8', x, -1, z);
  kit.pole(x, -1, z, 0.07, y + 1 - 0.05, '#8a919c');
  return g;
}

export function addBillboard(kit, x, z, w, h, draw, o = {}) {
  const y = -1 + (o.lift ?? 0.55) + h / 2;
  addPanel(x, y, z, w, h, draw, { frame: o.frame || '#7a5a3c', res: 1024 });
  [-1, 1].forEach((k) =>
    kit.box(0.12, (o.lift ?? 0.55) + h + 0.1, 0.12, o.leg || '#6b4a32', x + k * w * 0.42, -1, z - 0.16),
  );
  kit.box(w * 0.96, 0.06, 0.16, '#d9cbb2', x, -1 + (o.lift ?? 0.55) - 0.1, z + 0.04);
  reserveGround(x - w / 2, x + w / 2, z - 0.4, z + 0.4);
}
