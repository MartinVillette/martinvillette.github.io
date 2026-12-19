import { CHAPTER_WIDTH, TAU } from '../core/config.js';
import { clamp, hash, lerp, smoothstep, wave } from '../core/util.js';
import { chapterCount, chapters } from '../core/flights.js';
import { swayingMaterial } from './materials.js';
import { chapter } from './chapter.js';
import { addBox, addCylinder, addGroup, addMesh, reserveGround } from './parts.js';
import { backdropSettings, tornEnd, tornWall } from './backdrop.js';
import { interactive, onGround } from './things.js';

function energy(g, x, y, r, k) {
  const c = ['#e8552d', '#3a8fd9', '#4fa83d', '#f2c21b', '#d9d6cc'][k];
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = r * 0.12;
  g.stroke();
  g.fillStyle = k === 4 ? '#55524a' : '#ffffff';
  g.beginPath();
  if (k === 0) {
    g.moveTo(x, y - r * 0.7);
    g.quadraticCurveTo(x + r * 0.7, y - r * 0.05, x + r * 0.42, y + r * 0.42);
    g.quadraticCurveTo(x, y + r * 0.85, x - r * 0.42, y + r * 0.42);
    g.quadraticCurveTo(x - r * 0.6, y, x - r * 0.2, y - r * 0.15);
    g.closePath();
  } else if (k === 1) {
    g.moveTo(x, y - r * 0.72);
    g.quadraticCurveTo(x + r * 0.75, y + r * 0.25, x, y + r * 0.62);
    g.quadraticCurveTo(x - r * 0.75, y + r * 0.25, x, y - r * 0.72);
  } else if (k === 2) {
    g.moveTo(x - r * 0.5, y + r * 0.5);
    g.quadraticCurveTo(x - r * 0.55, y - r * 0.5, x + r * 0.58, y - r * 0.52);
    g.quadraticCurveTo(x + r * 0.5, y + r * 0.5, x - r * 0.5, y + r * 0.5);
  } else if (k === 3) {
    g.moveTo(x + r * 0.2, y - r * 0.75);
    g.lineTo(x - r * 0.45, y + r * 0.12);
    g.lineTo(x - r * 0.02, y + r * 0.12);
    g.lineTo(x - r * 0.2, y + r * 0.75);
    g.lineTo(x + r * 0.45, y - r * 0.14);
    g.lineTo(x + r * 0.02, y - r * 0.14);
    g.closePath();
  } else {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU - Math.PI / 2;
      g.lineTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6);
      g.lineTo(x + Math.cos(a + TAU / 12) * r * 0.28, y + Math.sin(a + TAU / 12) * r * 0.28);
    }
    g.closePath();
  }
  g.fill();
}

export function cardFace(g, W, H, o) {
  const R = (x, y, w, h, r) => {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
    g.fill();
  };
  const F = (s, w = 700) => {
    g.font = `${w} ${s * W}px Geist,Arial,sans-serif`;
  };
  g.fillStyle = '#f7cf2f';
  g.fillRect(0, 0, W, H);
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, o.bg[0]);
  bg.addColorStop(0.5, o.bg[1]);
  bg.addColorStop(1, o.bg[0]);
  g.fillStyle = bg;
  R(W * 0.05, W * 0.05, W * 0.9, H - W * 0.1, W * 0.025);
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.fillStyle = '#2a2320';
  F(0.03, 600);
  g.fillText('BASIC', W * 0.085, W * 0.088);
  F(0.078, 800);
  g.fillText(o.n, W * 0.085, W * 0.142);
  g.textAlign = 'right';
  g.fillStyle = '#c8321f';
  F(0.062, 800);
  g.fillText(o.hp + ' HP', W * 0.83, W * 0.14);
  energy(g, W * 0.882, W * 0.138, W * 0.038, o.k);
  g.fillStyle = '#b98d1e';
  g.fillRect(W * 0.08, W * 0.19, W * 0.84, W * 0.56);
  g.fillStyle = '#fbe79a';
  g.fillRect(W * 0.09, W * 0.2, W * 0.82, W * 0.54);
  const ax = W * 0.1;
  const ay = W * 0.21;
  const aw = W * 0.8;
  const ah = W * 0.52;
  g.save();
  g.beginPath();
  g.rect(ax, ay, aw, ah);
  g.clip();
  const sk = g.createLinearGradient(0, ay, 0, ay + ah);
  sk.addColorStop(0, o.sk[0]);
  sk.addColorStop(1, o.sk[1]);
  g.fillStyle = sk;
  g.fillRect(ax, ay, aw, ah);
  g.fillStyle = 'rgba(255,255,255,.28)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    g.beginPath();
    g.moveTo(W * 0.5, W * 0.48);
    g.lineTo(W * 0.5 + Math.cos(a) * W, W * 0.48 + Math.sin(a) * W);
    g.lineTo(W * 0.5 + Math.cos(a + 0.2) * W, W * 0.48 + Math.sin(a + 0.2) * W);
    g.fill();
  }
  g.fillStyle = o.gr;
  g.beginPath();
  g.ellipse(W * 0.5, W * 0.8, W * 0.6, W * 0.18, 0, 0, TAU);
  g.fill();
  o.art(g, W * 0.5, W * 0.5, W * 0.17);
  g.restore();
  g.fillStyle = '#f3dc86';
  g.fillRect(W * 0.13, W * 0.762, W * 0.74, W * 0.04);
  g.fillStyle = '#4a4030';
  g.textAlign = 'center';
  F(0.026, 600);
  g.fillText(o.info, W * 0.5, W * 0.784);
  o.atk.forEach(([c, n, d], i) => {
    const y = W * (0.885 + i * 0.145);
    c.forEach((k, j) => energy(g, W * (0.12 + j * 0.075), y, W * 0.033, k));
    g.textAlign = 'left';
    g.fillStyle = '#2a2320';
    F(0.058, 800);
    g.fillText(n, W * 0.29, y);
    g.textAlign = 'right';
    F(0.07, 800);
    g.fillText(d, W * 0.91, y);
    if (!i) {
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.fillRect(W * 0.09, y + W * 0.068, W * 0.82, W * 0.006);
    }
  });
  const y = W * 1.155;
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.fillRect(W * 0.09, y, W * 0.82, W * 0.006);
  g.fillStyle = '#2a2320';
  F(0.027, 600);
  ['weakness', 'resistance', 'retreat'].forEach((t, i) => {
    g.textAlign = 'center';
    g.fillText(t, W * (0.22 + i * 0.28), y + W * 0.032);
  });
  energy(g, W * 0.2, y + W * 0.078, W * 0.024, o.wk);
  F(0.032, 700);
  g.fillText('×2', W * 0.255, y + W * 0.08);
  g.fillText('-30', W * 0.5, y + W * 0.08);
  energy(g, W * 0.78, y + W * 0.078, W * 0.024, 4);
}

// the red and white ball, as a disc to stand on or as a statue
export function ballDisc(x, z, r) {
  const Yb = -0.99;
  const h = 0.16;
  [
    [Math.PI / 2, '#e23b2e'],
    [-Math.PI / 2, '#f7f5ef'],
  ].forEach(([a, c]) =>
    addMesh(new THREE.CylinderGeometry(r, r, h, 30, 1, false, a, Math.PI), c, x, Yb + h / 2, z, {
      cast: false,
    }),
  );
  addCylinder(r * 1.06, r * 1.06, h * 0.6, 32, '#2a2733', x, Yb + h * 0.3, z, { cast: false });
  addBox(r * 2.02, 0.02, r * 0.17, '#2a2733', x, Yb + h + 0.006, z, { cast: false });
  addCylinder(r * 0.3, r * 0.3, 0.03, 20, '#2a2733', x, Yb + h + 0.014, z, { cast: false });
  addCylinder(r * 0.2, r * 0.2, 0.03, 20, '#f7f5ef', x, Yb + h + 0.026, z, { cast: false });
  reserveGround(x - r, x + r, z - r, z + r);
}

export const ballStatue = interactive(
  'ball',
  function (kit, x, z, r, ry = 0) {
    kit.cyl(r * 0.8, 0.3, '#b9b4ac', x, -1, z);
    const g = addGroup(x, -0.7 + r * 0.96, z);
    g.rotation.y = ry;
    [
      ['#e23b2e', 0],
      ['#f7f5ef', Math.PI / 2],
    ].forEach(([c, a]) =>
      addMesh(new THREE.SphereGeometry(r, 18, 8, 0, TAU, a, Math.PI / 2), c, 0, 0, 0, { p: g }),
    );
    addCylinder(r * 1.015, r * 1.015, r * 0.16, 24, '#2a2733', 0, 0, 0, { p: g });
    const k = (q, d, c) => {
      const m = addCylinder(q, q, 0.06, 18, c, 0, 0, r * d, { p: g });
      m.rotation.x = Math.PI / 2;
    };
    k(r * 0.3, 0.98, '#2a2733');
    k(r * 0.2, 1.02, '#f7f5ef');
    reserveGround(x - r, x + r, z - r, z + r);
  },
  undefined,
  onGround,
);

// the meadow closest to the viewer rolls away down towards the camera, with its own grass, so wide or high cameras never meet a bare wall
export function frontSlope(c, cols, o, a, b) {
  const last = c.i === chapterCount - 1;
  const nd = chapters[c.i + 1] && chapters[c.i + 1].scene === 'desk';
  const torn = last || nd;
  const F = backdropSettings[c.scene] || {};
  const P = c.L[4].m.userData.P;
  const z0 = 5.35 + c.i * 0.02;
  const col = cols[4];
  const top = (x) => {
    let l = 0;
    let h = P.length - 1;
    if (x <= P[0][0]) return P[0][1];
    if (x >= P[h][0]) return P[h][1];
    while (h - l > 1) {
      const m = (l + h) >> 1;
      if (P[m][0] <= x) l = m;
      else h = m;
    }
    return lerp(P[l][1], P[h][1], (x - P[l][0]) / (P[h][0] - P[l][0]));
  };
  const Y = (x, z) => {
    const d = Math.max(0, z - 5.35);
    const e = smoothstep(clamp(d / 7, 0, 1));
    return (
      lerp(top(x), -0.7, e) -
      0.02 -
      d * 0.17 -
      d * d * 0.006 +
      e *
        (0.75 * wave(x + z * 0.55, 71, 0.21) + 0.4 * wave(x - z * 0.8, 83, 0.43)) *
        (torn ? 1 - 0.75 * smoothstep(clamp((x - b + 10) / 10, 0, 1)) : 1)
    );
  };
  const ZR = [0, 0.9, 2, 3.3, 4.8, 6.5, 8.4, 10.6, 13, 15.8, 19, 22.6, 27];
  const ed = (z) =>
    b -
    (last ? 0.2 : 0.4) +
    (last ? 1.5 : 0.9) * (0.5 + 0.5 * wave(z, 3, 0.35)) +
    0.75 * hash(Math.round(z * 9) + 7);
  const i0 = Math.floor(Math.max(a, c.x0 - 84) / 1.4 + 0.01);
  const i1 = Math.round(c.x1 / 1.4);
  const pos = [];
  const uv = [];
  const V = (i, r) => {
    let x = i * 1.4;
    let z = r ? 5.35 + ZR[r] : z0;
    const j = r && i !== i1 && i !== i0;
    const h = (k) => hash(i * 13.7 + r * 71.3 + k) - 0.5;
    if (j) {
      x += h(1) * 0.7;
      z += h(2) * 0.16 * (ZR[r] - ZR[r - 1] + 0.6);
    }
    if (last && i === i1 + 2) x = b - 0.8;
    else if (nd && i === i1) x = b - 0.6;
    return [x, Y(x, z) + (j && r > 1 ? h(3) * 0.16 : 0), z];
  };
  const n1 = i1 + (last ? 2 : 0);
  for (let i = i0; i < n1; i++)
    for (let r = 0; r < ZR.length - 1; r++) {
      const A = V(i, r);
      const B = V(i + 1, r);
      const C = V(i + 1, r + 1);
      const D = V(i, r + 1);
      [A, C, B, A, D, C].forEach((v) => {
        pos.push(...v);
        uv.push(v[0], v[2]);
      });
    }
  const mk = (p, u, cl) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    g.computeVertexNormals();
    return addMesh(g, cl, 0, 0, 0, { cast: false });
  };
  const m = mk(pos, uv, col);
  c.L.push({ key: 'sl', m, col });
  if (torn)
    [
      [0, 0.012, col],
      [0.26, -0.03, '#fbf8f0'],
    ].forEach(([dx, dy, cl], k) => {
      const p = [];
      const u = [];
      const q = (z) => ed(z) + dx + (k ? hash(Math.round(z * 9) + 31) * 0.4 : 0);
      for (let z = z0; z < 32; z += 0.55) {
        const w = z + 0.55;
        const x0 = b - 1.6;
        const A = [x0, Y(x0, z) + dy, z];
        const B = [q(z), Y(b, z) + dy, z];
        const C = [q(w), Y(b, w) + dy, w];
        const D = [x0, Y(x0, w) + dy, w];
        [A, C, B, A, D, C].forEach((v) => {
          p.push(...v);
          u.push(v[0], v[2]);
        });
      }
      mk(p, u, cl);
    });
  let sd = 9100 + c.i * 3719;
  const rn = () => {
    sd |= 0;
    sd = (sd + 0x6d2b79f5) | 0;
    let t = Math.imul(sd ^ (sd >>> 15), 1 | sd);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [-0.06, 0, 0, 0.06, 0, 0, 0, 0.42, 0, -0.04, 0, 0, 0.04, 0, 0.05, 0.02, 0.34, 0.02],
      3,
    ),
  );
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1], 2));
  g.computeVertexNormals();
  const N = 520;
  const im = new THREE.InstancedMesh(g, swayingMaterial('#ffffff', 0.55, 0, true), N);
  const d = new THREE.Object3D();
  const cc = new THREE.Color();
  const spot = () => {
    const x = c.x0 + 0.5 + rn() * (CHAPTER_WIDTH - (torn ? 1.5 : 1));
    const z = 5.5 + 20 * Math.pow(rn(), 1.25);
    return [x, Y(x, z), z];
  };
  for (let i = 0; i < N; i++) {
    const [x, y, z] = spot();
    d.position.set(x, y - 0.04, z);
    d.rotation.set(0, rn() * TAU, 0);
    d.scale.set(1.1, 0.6 + rn() * 1.2, 1.1);
    d.updateMatrix();
    im.setMatrixAt(i, d.matrix);
    im.setColorAt(i, cc.set(col).offsetHSL((rn() - 0.5) * 0.03, 0.04, (rn() - 0.42) * 0.16));
  }
  chapter.group.add(im);
  if (!F.nt) {
    const M = 110;
    const fl = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.075, 0),
      new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.8, flatShading: true }),
      M,
    );
    const pal = ['#ffffff', '#ffd84a', '#ffffff', '#ff9ab3'];
    for (let i = 0; i < M; i++) {
      const [x, y, z] = spot();
      d.position.set(x, y + 0.14, z);
      d.rotation.set(0, 0, 0);
      d.scale.setScalar(0.9 + rn() * 0.4);
      d.updateMatrix();
      fl.setMatrixAt(i, d.matrix);
      fl.setColorAt(i, cc.set(pal[(rn() * 4) | 0]));
    }
    chapter.group.add(fl);
  }
}

// the desk: a straight wooden front with drawers instead of rolling ground
export function deskFront(c, cols, b) {
  c.L[4].m.visible = false;
  const x0 = c.x0 - 0.2;
  const w = b - x0;
  const top = cols[3];
  const zF = 11.6;
  const B = (ww, h, d, cl, x, y, z) => addMesh(new THREE.BoxGeometry(ww, h, d), cl, x, y, z, { cast: false });
  B(w - 1, 0.36, zF - 5.2, top, x0 + (w - 1) / 2, -1.2, (zF + 5.2) / 2);
  B(w - 1, 0.12, 0.14, '#b98558', x0 + (w - 1) / 2, -1.07, zF + 0.05);
  tornEnd(b, zF, 5.2, top);
  tornWall(x0 + 0.3, b - 0.6, -26, -1.4, zF - 0.5, 0.4, '#4f3428');
  for (let x = x0 + 4; x < b - 9; x += 8.4)
    [-2.9, -5.3, -7.7].forEach((y, i) => {
      B(7.6, 2.1, 0.16, i % 2 ? '#6a4733' : '#744f39', x + 3.8, y, zF - 0.2);
      B(1.5, 0.16, 0.2, '#e0b45c', x + 3.8, y + 0.25, zF - 0.02);
    });
}

export const desky = (c, x) => {
  const n = chapters[c.i + 1];

  return n && n.scene === 'desk' && x > c.x1 - 0.9;
};
