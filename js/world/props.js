import { clamp, lerp, random, smoothstep } from '../core/util.js';
import { flatMaterial } from './materials.js';
import { chapter } from './chapter.js';
import { addBall, addBox, addCone, addCylinder, addGroup, addMesh, addSway, unitBox } from './parts.js';
import { MATH_FONT, addPanel, fitText, withoutShadow } from './signs.js';
import { interactive } from './things.js';

// little people
export const person = interactive(
  'man',
  function (x, y, z, col, s = 1) {
    const g = addGroup(x, y, z);
    g.scale.setScalar(s);
    const legs = [];
    [-0.07, 0.07].forEach((dz) => {
      const l = addGroup(0, 0.42, dz, g);
      const lg = new THREE.BoxGeometry(0.1, 0.42, 0.1);
      lg.translate(0, -0.21, 0);
      addMesh(lg, '#2a2f45', 0, 0, 0, { p: l });
      legs.push(l);
    });
    addBox(0.24, 0.36, 0.26, col, 0, 0.6, 0, { p: g });
    addBall(0.13, '#f1c7a5', 0, 0.9, 0, { p: g });
    return { g, legs };
  },
  (a) => ({ h: a[4] || 1, c: a[3] }),
);

// modern office block with ribbon windows; daylight, so no flickering lights
export function office(x, y, z, w, h, d, wall, glass, o = {}) {
  const box = o.box || unitBox;
  box(w, h, d, wall, x, y + h / 2, z);
  const fl = o.fl || 0.6;
  const n = Math.floor((h - 0.4) / fl);
  for (let k = 0; k < n; k++)
    box(w - (o.inset ?? 0.3), fl * 0.55, 0.06, glass, x, y + 0.45 + k * fl + fl * 0.3, z + d / 2 + 0.02, {
      cast: false,
    });
  if (o.fins)
    for (let i = 0; i <= o.fins; i++)
      box(
        0.05,
        h - 0.4,
        0.1,
        wall,
        x - w / 2 + 0.15 + (i * (w - 0.3)) / o.fins,
        y + h / 2,
        z + d / 2 + 0.05,
        { cast: false },
      );
  if (o.roof !== false) box(w * 0.4, 0.3, d * 0.4, '#b9bcc0', x + w * 0.15, y + h + 0.15, z);
}

export function blob(x, y, z, s, c) {
  addBall(s, c, x, y, z, addSway(c, s));
}

export function airfoilLesson(x, y, z) {
  const g = addGroup(x, y, z);
  const s = new THREE.Shape();
  const N = 30;
  const up = [];
  const lo = [];
  for (let i = 0; i <= N; i++) {
    const u = (1 - Math.cos((Math.PI * i) / N)) / 2;
    const yt =
      5 * 0.14 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1015 * u ** 4);
    const yc = 0.06 * Math.sin(Math.PI * u) * (1 - u * 0.3);
    up.push([u * 3 - 1.5, (yc + yt) * 3]);
    lo.push([u * 3 - 1.5, (yc - yt) * 3]);
  }
  s.moveTo(...up[N]);
  for (let i = N - 1; i >= 0; i--) s.lineTo(...up[i]);
  for (let i = 1; i <= N; i++) s.lineTo(...lo[i]);
  const w = addMesh(new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }), '#eef1f5', 0, 0, -0.5, {
    p: g,
  });
  const fg = addGroup(0, 0, 0, g);
  fg.rotation.z = -0.1;
  fg.add(w);
  w.position.z = -0.5;
  const sy = (xx, k) => {
    const b = Math.exp(-(((xx + 0.2) / 1.3) ** 2));
    return k * 0.3 + (k > 0 ? 0.2 : -0.18) + ((k > 0 ? 0.42 : -0.22) * b) / (1 + (Math.abs(k) - 1) * 0.55);
  };
  const K = [-3, -2, -1, 1, 2, 3];
  const lm = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.45 });
  K.forEach((k) => {
    const P = [];
    for (let xx = -3.4; xx <= 3.4; xx += 0.1) P.push(new THREE.Vector3(xx, sy(xx, k), 0.55));
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(P), lm));
  });
  const pts = [];
  K.forEach((k) => {
    for (let j = 0; j < 5; j++) pts.push({ k, u: j / 5 });
  });
  const im = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.06, 0),
    flatMaterial('#7fe8ff'),
    pts.length,
  );
  g.add(im);
  const d = new THREE.Object3D();
  chapter.animations.push((t, dt) => {
    pts.forEach((p, i) => {
      p.u = (p.u + dt * (p.k > 0 ? 0.32 : 0.22)) % 1;
      const xx = -3.4 + p.u * 6.8;
      d.position.set(xx, sy(xx, p.k), 0.56);
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  });
  return withoutShadow(g);
}

export function beamLesson(x, y, z) {
  const g = addGroup(x, y, z);
  const N = 14;
  const L = 5;
  const segs = [];
  const ca = new THREE.Color('#3f7fd6');
  const cb = new THREE.Color('#f2b134');
  const cr = new THREE.Color('#e5482f');
  const cc = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N;
    const m = 1 - Math.abs(2 * u - 1);
    cc.copy(ca).lerp(cb, clamp(m * 2, 0, 1));
    if (m > 0.5) cc.copy(cb).lerp(cr, (m - 0.5) * 2);
    segs.push([addBox((L / N) * 1.02, 0.3, 0.6, '#' + cc.getHexString(), -L / 2 + u * L, 0, 0, { p: g }), u]);
  }
  [-1, 1].forEach((k) => addCone(0.3, 0.45, 4, '#5a5f6b', ((k * L) / 2) * 0.96, -0.42, 0, { p: g }));
  const ar = addGroup(0, 0.9, 0, g);
  addCylinder(0.05, 0.05, 0.7, 6, '#2a2733', 0, 0.2, 0, { p: ar });
  const ah = addCone(0.16, 0.3, 8, '#2a2733', 0, -0.25, 0, { p: ar });
  ah.rotation.z = Math.PI;
  chapter.animations.push((t) => {
    const D = 0.32 * (0.6 + 0.4 * Math.sin(t * 1.3));
    segs.forEach(([m, u]) => {
      m.position.y = -D * Math.sin(Math.PI * u);
      m.rotation.z = ((-D * Math.PI) / L) * Math.cos(Math.PI * u);
    });
    ar.position.y = 0.9 - D;
  });
  return withoutShadow(g);
}

export function scopeLesson(x, y, z) {
  const g = addGroup(x, y, z);
  addBox(2.7, 1.9, 0.6, '#3a4048', 0, 0, -0.32, { p: g });
  [[-0.9], [-0.55], [-0.2]].forEach(([a]) => {
    const k = addCylinder(0.09, 0.09, 0.08, 10, '#cfd4dc', a + 1.65, -0.55, 0, { p: g });
    k.rotation.x = Math.PI / 2;
  });
  const p = addPanel(-0.25, 0.1, 0.01, 2, 1.4, (gg, W, H) => {}, { glow: 1, res: 256 });
  g.add(p);
  const tex = p.userData.tex;
  const { g: cg, cv } = tex.userData;
  let acc = 0;
  const draw = (t) => {
    const W = cv.width;
    const H = cv.height;
    cg.fillStyle = '#0d2a1e';
    cg.fillRect(0, 0, W, H);
    cg.strokeStyle = 'rgba(120,255,170,.18)';
    cg.lineWidth = 1;
    for (let i = 1; i < 10; i++) {
      cg.beginPath();
      cg.moveTo((i * W) / 10, 0);
      cg.lineTo((i * W) / 10, H);
      cg.stroke();
    }
    for (let i = 1; i < 8; i++) {
      cg.beginPath();
      cg.moveTo(0, (i * H) / 8);
      cg.lineTo(W, (i * H) / 8);
      cg.stroke();
    }
    cg.lineWidth = 3;
    cg.strokeStyle = '#f2e05a';
    cg.beginPath();
    for (let i = 0; i <= W; i += 3) {
      const v = H * 0.32 + Math.sign(Math.sin(i * 0.05 + t * 3)) * H * 0.12;
      if (i) cg.lineTo(i, v);
      else cg.moveTo(i, v);
    }
    cg.stroke();
    cg.strokeStyle = '#5ad1ff';
    cg.beginPath();
    for (let i = 0; i <= W; i += 3) {
      const v = H * 0.72 + Math.sin(i * 0.05 + t * 3 - 0.6) * H * 0.12;
      if (i) cg.lineTo(i, v);
      else cg.moveTo(i, v);
    }
    cg.stroke();
    tex.needsUpdate = true;
  };
  draw(0);
  chapter.animations.push((t, dt) => {
    acc += dt;
    if (acc > 0.08) {
      acc = 0;
      draw(t);
    }
  });
  addPanel(
    -3.1,
    0.1,
    -0.1,
    2.6,
    1.7,
    (gg, W, H) => {
      gg.fillStyle = '#fbf8f1';
      gg.fillRect(0, 0, W, H);
      gg.strokeStyle = '#2a2733';
      gg.lineWidth = 4;
      gg.beginPath();
      gg.moveTo(230, 90);
      gg.lineTo(230, 250);
      gg.lineTo(360, 170);
      gg.closePath();
      gg.stroke();
      gg.beginPath();
      gg.moveTo(60, 130);
      gg.lineTo(110, 130);
      for (let i = 0; i < 6; i++) gg.lineTo(118 + i * 12, i % 2 ? 118 : 142);
      gg.lineTo(190, 130);
      gg.lineTo(230, 130);
      gg.moveTo(190, 130);
      gg.lineTo(190, 50);
      gg.lineTo(240, 50);
      for (let i = 0; i < 6; i++) gg.lineTo(248 + i * 12, i % 2 ? 38 : 62);
      gg.lineTo(330, 50);
      gg.lineTo(420, 50);
      gg.lineTo(420, 170);
      gg.lineTo(360, 170);
      gg.moveTo(420, 170);
      gg.lineTo(470, 170);
      gg.moveTo(230, 210);
      gg.lineTo(200, 210);
      gg.lineTo(200, 240);
      gg.stroke();
      gg.fillStyle = '#2a2733';
      gg.font = 'italic 26px ' + MATH_FONT;
      gg.fillText('R₁', 130, 170);
      gg.fillText('R₂', 262, 92);
      gg.fillText('Vs = −(R₂/R₁)·Ve', 90, 305);
      gg.font = '22px ' + MATH_FONT;
      gg.fillText('−', 240, 140);
      gg.fillText('+', 240, 220);
    },
    { res: 512, p: g },
  );
  return withoutShadow(g);
}

export function latticeLesson(x, y, z) {
  const g = addGroup(x, y, z);
  const s = 0.9;
  const rods = [];
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (let k = -1; k <= 1; k++) {
        addBall(0.13, (i + j + k) % 2 ? '#5b6fd6' : '#e5482f', i * s, j * s, k * s, { p: g });
        if (i < 1) rods.push([i * s + s / 2, j * s, k * s, 'z']);
        if (j < 1) rods.push([i * s, j * s + s / 2, k * s, 'x']);
        if (k < 1) rods.push([i * s, j * s, k * s + s / 2, 'y']);
      }
  rods.forEach(([a, b, c, ax]) => {
    const r = addCylinder(0.025, 0.025, s, 5, '#cfd4dc', a, b, c, { p: g, cast: false });
    if (ax === 'z') r.rotation.z = Math.PI / 2;
    if (ax === 'y') r.rotation.x = Math.PI / 2;
  });
  chapter.animations.push((t, dt) => {
    g.rotation.y += dt * 0.25;
    g.rotation.x = 0.35 + Math.sin(t * 0.3) * 0.1;
  });
  return withoutShadow(g);
}

export function neuralNet(x, y, z) {
  const g = addGroup(x, y, z);
  const Ls = [4, 6, 6, 3];
  const P = [];
  Ls.forEach((n, l) => {
    const col = [];
    for (let i = 0; i < n; i++) {
      const p = new THREE.Vector3((l - 1.5) * 1.6, (i - (n - 1) / 2) * 0.62, 0);
      col.push(p);
      addBall(0.13, l === 0 ? '#3fa7a0' : l === 3 ? '#e5482f' : '#f2b134', p.x, p.y, p.z, { p: g });
    }
    P.push(col);
  });
  const seg = [];
  const E = [];
  for (let l = 0; l < 3; l++)
    P[l].forEach((a) =>
      P[l + 1].forEach((b) => {
        seg.push(a, b);
        E.push([a, b]);
      }),
    );
  const ls = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(seg),
    new THREE.LineBasicMaterial({ color: '#39406a', transparent: true, opacity: 0.5 }),
  );
  g.add(ls);
  const n = 18;
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 0), flatMaterial('#ff8a3a'), n);
  const st = [...Array(n)].map(() => ({ e: E[(random() * E.length) | 0], u: random() }));
  const d = new THREE.Object3D();
  g.add(im);
  chapter.animations.push((t, dt) => {
    st.forEach((s, i) => {
      s.u += dt * 0.7;
      if (s.u > 1) {
        s.u = 0;
        s.e = E[(random() * E.length) | 0];
      }
      d.position.lerpVectors(s.e[0], s.e[1], s.u);
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
    g.rotation.y = Math.sin(t * 0.3) * 0.25;
  });
  return withoutShadow(g);
}

export function lux16(x, z, box) {
  const W = 7.2;
  const D = 3.2;
  const fl = 0.6;
  const n = 6;
  const y = -1;
  const top = y + 0.55 + n * fl;
  box(W - 0.4, 0.55, D - 0.4, '#3a4650', x, y + 0.275, z);
  for (let i = 0; i <= 8; i++)
    addCylinder(
      0.07,
      0.07,
      0.55,
      6,
      '#f4f4f0',
      x - W / 2 + 0.25 + (i * (W - 0.5)) / 8,
      y + 0.275,
      z + D / 2 - 0.1,
    );
  for (let k = 0; k < n; k++) {
    const yy = y + 0.55 + k * fl;
    box(W, 0.14, D, '#f3f2ec', x, yy + 0.07, z);
    box(W - 0.12, fl - 0.14, D - 0.12, '#2e464c', x, yy + 0.14 + (fl - 0.14) / 2, z, { cast: false });
    for (let i = 0; i <= 16; i++)
      box(
        0.05,
        fl - 0.14,
        0.1,
        '#e6e5de',
        x - W / 2 + 0.08 + (i * (W - 0.16)) / 16,
        yy + 0.14 + (fl - 0.14) / 2,
        z + D / 2 - 0.02,
        { cast: false },
      );
    for (let i = 0; i <= 6; i++)
      box(
        0.1,
        fl - 0.14,
        0.05,
        '#e6e5de',
        x + W / 2 - 0.02,
        yy + 0.14 + (fl - 0.14) / 2,
        z - D / 2 + 0.08 + (i * (D - 0.16)) / 6,
        { cast: false },
      );
  }
  box(W, 0.16, D, '#f3f2ec', x, top + 0.08, z);
  box(W * 0.5, fl, D * 0.62, '#2e464c', x - W * 0.18, top + 0.16 + fl / 2, z - 0.35);
  box(W * 0.5 + 0.1, 0.12, D * 0.62 + 0.1, '#f3f2ec', x - W * 0.18, top + 0.16 + fl + 0.06, z - 0.35);
  [
    [1.8, 0.4],
    [2.6, -0.6],
  ].forEach(([a, b]) => box(0.7, 0.35, 0.5, '#b9bcc0', x + a, top + 0.34, z + b));
  box(1.8, 0.6, 0.3, '#30353c', x - W / 2 + 1.2, y + 0.3, z + D / 2 + 1.1);
  addPanel(
    x - W / 2 + 1.2,
    y + 0.32,
    z + D / 2 + 1.26,
    1.6,
    0.38,
    (g, Wd, H) => {
      g.fillStyle = '#30353c';
      g.fillRect(0, 0, Wd, H);
      g.fillStyle = '#f3f2ec';
      fitText(g, 'LUX16', Wd, H, 600);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('LUX16', Wd / 2, H / 2 + 3);
    },
    { res: 512, glow: 1 },
  );
}

export const tram = interactive(
  'tram',
  function (a, b, y, z, T, ph = 0) {
    const g = addGroup(0, y, z);
    for (let i = 0; i < 3; i++) {
      addBox(1.15, 0.5, 0.5, '#f6f6f2', -1.22 * i, 0.36, 0, { p: g });
      addBox(1.02, 0.2, 0.52, '#33424f', -1.22 * i, 0.42, 0, { p: g, cast: false });
      addBox(1.15, 0.07, 0.52, ['#e5482f', '#f2b134', '#3f9ad0'][i], -1.22 * i, 0.16, 0, {
        p: g,
        cast: false,
      });
    }
    addBox(0.12, 0.3, 0.46, '#33424f', 0.6, 0.36, 0, { p: g, cast: false });
    const lo = a + 3.2;
    const hi = b - 0.8;
    chapter.animations.push((t) => {
      const k = ((t + ph) % T) / T;
      const e =
        k < 0.1
          ? 0
          : k < 0.45
            ? smoothstep((k - 0.1) / 0.35)
            : k < 0.6
              ? 1
              : k < 0.95
                ? 1 - smoothstep((k - 0.6) / 0.35)
                : 0;
      g.position.x = lerp(lo, hi, e);
    });
  },
  undefined,
  (a) => [0, a[2], a[3]],
);

export function luxFlag(x, y, z, s = 1) {
  addCylinder(0.035, 0.045, 1.7 * s, 5, '#e9e6dc', x, y + 0.85 * s, z);
  const g = addGroup(x + 0.04, y + 1.45 * s, z);
  ['#e0413a', '#ffffff', '#39a5dc'].forEach((c, i) => {
    const b = new THREE.BoxGeometry(0.8 * s, 0.16 * s, 0.03);
    b.translate(0.4 * s, -i * 0.16 * s, 0);
    addMesh(b, c, 0, 0, 0, { p: g });
  });
  chapter.animations.push((t) => {
    g.rotation.y = Math.sin(t * 1.9) * 0.28;
  });
}

export function printer(x, z) {
  const g = addGroup(x, -1, z);
  addBox(3.2, 0.5, 2.6, '#26262c', 0, 0.25, 0, { p: g });
  [-1.45, 1.45].forEach((a) => addBox(0.22, 4, 0.3, '#1d1d22', a, 2.5, 0, { p: g }));
  addBox(3.2, 0.22, 0.3, '#1d1d22', 0, 4.5, 0, { p: g });
  const bed = addGroup(0, 0.62, 0, g);
  addBox(2.4, 0.1, 2.2, '#2f3a2f', 0, 0, 0, { p: bed });
  const part = addCylinder(0.45, 0.45, 1, 14, '#3fa7a0', 0, 0.06, 0, { p: bed });
  part.geometry.translate(0, 0.5, 0);
  const gan = addGroup(0, 1.6, 0, g);
  addBox(2.9, 0.16, 0.2, '#3a3a44', 0, 0, 0, { p: gan });
  const hd = addGroup(0, 0, 0.15, gan);
  addBox(0.5, 0.55, 0.4, '#e5482f', 0, -0.05, 0, { p: hd });
  addCone(0.08, 0.2, 6, '#cfd4dc', 0, -0.42, 0, { p: hd }).rotation.z = Math.PI;
  const sp = addGroup(2.2, 1.2, 0, g);
  addBox(0.9, 2.2, 1.6, '#d9d6cf', 0, 0, 0, { p: sp });
  ['#e5482f', '#f2b134', '#3fa7a0', '#fbf8f1'].forEach((c, i) => {
    const r = addCylinder(0.32, 0.32, 0.25, 14, c, 0.48, 0.75 - i * 0.5, 0, { p: sp });
    r.rotation.z = Math.PI / 2;
  });
  chapter.animations.push((t) => {
    const k = (t % 24) / 24;
    const h = 0.05 + k * 1.3;
    part.scale.y = h;
    gan.position.y = 0.68 + h + 0.55;
    hd.position.x = Math.sin(t * 4.2) * 0.45;
    bed.position.z = Math.sin(t * 3.1) * 0.45;
  });
  return g;
}

export function coupe() {
  const g = addGroup(0, -1, 0);
  const b = addGroup(0, 0, 0, g);
  addBox(1.25, 0.26, 0.58, '#f4f3ee', 0, 0.26, 0, { p: b });
  addBox(0.62, 0.2, 0.52, '#f4f3ee', -0.08, 0.48, 0, { p: b });
  addBox(0.58, 0.15, 0.53, '#2a3a4a', -0.08, 0.48, 0, { p: b, cast: false });
  addBox(0.04, 0.06, 0.46, '#fff6d0', 0.63, 0.28, 0, { p: b, basic: 1 });
  addBox(0.04, 0.06, 0.5, '#ff3a3a', -0.63, 0.3, 0, { p: b, basic: 1 });
  [
    [0.4, 0.3],
    [-0.4, 0.3],
    [0.4, -0.3],
    [-0.4, -0.3],
  ].forEach(([a, c]) => {
    const w = addCylinder(0.15, 0.15, 0.12, 10, '#1d1d22', a, 0.15, c, { p: b });
    w.rotation.x = Math.PI / 2;
    const r = addCylinder(0.09, 0.09, 0.13, 8, '#cfd4dc', a, 0.15, c, { p: b, cast: false });
    r.rotation.x = Math.PI / 2;
  });
  return g;
}

export function ribbon(curve, n, w, col, y = -0.975) {
  const pos = [];
  const idx = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p = curve.getPointAt(u % 1);
    const t = curve.getTangentAt(u % 1);
    const nx = -t.z;
    const nz = t.x;
    const l = Math.hypot(nx, nz) || 1;
    pos.push(
      p.x + ((nx / l) * w) / 2,
      y,
      p.z + ((nz / l) * w) / 2,
      p.x - ((nx / l) * w) / 2,
      y,
      p.z - ((nz / l) * w) / 2,
    );
    if (i < n) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.95,
      flatShading: true,
      side: THREE.DoubleSide,
    }),
  );
  m.receiveShadow = true;
  chapter.group.add(m);
  return m;
}

export function puffs(n, col, op, sz = 1) {
  const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false });
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.3, 0), m, n);
  const d = new THREE.Object3D();
  const P = [...Array(n)].map(() => ({ x: 0, y: -9, z: 0, a: 1 }));
  chapter.group.add(im);
  return {
    emit(x, y, z) {
      const p = P.find((p) => p.a >= 1);
      if (p) {
        p.x = x;
        p.y = y;
        p.z = z;
        p.a = 0;
      }
    },
    tick(dt) {
      P.forEach((p, i) => {
        p.a = Math.min(1, p.a + dt * 0.9);
        p.y += dt * 0.4;
        const s = p.a >= 1 ? 0 : sz * (p.a < 0.75 ? 0.4 + p.a * 2.2 : (2.05 * (1 - p.a)) / 0.25);
        d.position.set(p.x, p.y, p.z);
        d.scale.setScalar(s);
        d.updateMatrix();
        im.setMatrixAt(i, d.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
    },
  };
}
