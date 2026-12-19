import { TAU } from '../core/config.js';
import { clamp, lerp, smoothstep } from '../core/util.js';
import { chapter } from './chapter.js';
import { addBox, addCylinder, addGroup, addMesh, reserveGround } from './parts.js';
import { coupe, puffs, ribbon } from './props.js';
import { getKitGeometries, kitGeometries } from './kit.js';
import { atOrigin, interactive, onGround } from './things.js';

// a street with a roundabout at each end: cars keep right, go round and come back, so none ever has to vanish
const carModel = interactive(
  'car',
  function (col) {
    const g = addGroup(0, -1, 0);
    addBox(1.3, 0.24, 0.6, col, 0, 0.25, 0, { p: g });

    const c = addMesh(getKitGeometries().cab, '#2f4252', -0.06, 0.47, 0, { p: g, cast: false });
    c.scale.set(0.86, 0.24, 0.54);
    addBox(0.5, 0.03, 0.44, col, -0.06, 0.6, 0, { p: g, cast: false });
    addBox(0.02, 0.07, 0.5, '#fff3cf', 0.655, 0.27, 0, { p: g, cast: false });
    addBox(0.02, 0.06, 0.5, '#e0453a', -0.655, 0.29, 0, { p: g, cast: false });
    [-0.4, 0.4].forEach((a) =>
      [-0.28, 0.28].forEach((k) => {
        const w = addMesh(kitGeometries.disc, '#24242a', a, 0.14, k, { p: g, cast: false });
        w.scale.set(0.14, 0.14, 0.1);
      }),
    );
    return g;
  },
  (a) => ({ c: a[0] }),
  atOrigin,
);

export function addAvenue(kit, a, b, z, o = {}) {
  const R1 = 1.12;
  const ks = 0.82;
  const l = 0.4;
  const rd = o.road || '#85838d';
  const sw = o.walk || '#d8cdb9';
  const al = Math.asin(l / (R1 * ks));
  const P = [];
  kit.flat(b - a, 1.72, rd, (a + b) / 2, z, -0.985);
  [-1, 1].forEach((k) => kit.add('win', sw, (a + b) / 2, -0.97, z + k * 1.02, b - a - 2.6, 0.05, 0.3));
  [a, b].forEach((cx, i) => {
    const d = addCylinder(R1 + 0.52, R1 + 0.52, 0.02, 26, rd, cx, -0.984, z, { cast: false });
    d.scale.z = ks;
    reserveGround(cx - R1 - 0.6, cx + R1 + 0.6, z - 1.5, z + 1.5);
    const g = addCylinder(0.52, 0.56, 0.14, 18, '#7fae62', cx, -0.93, z);
    g.scale.z = ks;
    if (o.tree !== 0) kit.bush(cx, -0.9, z, 0.62, '#5f9550');
    kit.ball(0.1, '#f2b134', cx + 0.3, -0.8, z + 0.12);
    kit.ball(0.1, '#e5684f', cx - 0.28, -0.8, z + 0.15);
  });
  for (let x = a + 2.2; x < b - 2; x += 1.1) kit.add('win', '#f3efe4', x, -0.972, z, 0.5, 0.012, 0.06);
  (o.cross || []).forEach((x) => {
    for (let k = -3; k <= 3; k++) kit.add('win', '#f3efe4', x, -0.97, z + k * 0.24, 0.6, 0.014, 0.13);
  });

  for (let i = 0; i <= 10; i++) P.push([lerp(a + R1 * Math.cos(al), b - R1 * Math.cos(al), i / 10), z + l]);
  for (let i = 1; i < 16; i++) {
    const f = lerp(Math.PI - al, -(Math.PI - al), i / 16);
    P.push([b + R1 * Math.cos(f), z + R1 * ks * Math.sin(f)]);
  }
  for (let i = 0; i <= 10; i++) P.push([lerp(b - R1 * Math.cos(al), a + R1 * Math.cos(al), i / 10), z - l]);
  for (let i = 1; i < 16; i++) {
    const f = lerp(-al, -(TAU - al), i / 16);
    P.push([a + R1 * Math.cos(f), z + R1 * ks * Math.sin(f)]);
  }
  const cv = new THREE.CatmullRomCurve3(
    P.map((p) => new THREE.Vector3(p[0], -1, p[1])),
    true,
    'centripetal',
  );
  cv.arcLengthDivisions = 600;
  const len = cv.getLength();
  const n = o.n ?? 5;
  const C = ['#e85d4a', '#f2b134', '#f4f1ea', '#3fa7a0', '#5b6fd6', '#e9a0b0'];
  for (let i = 0; i < n; i++) {
    const g = carModel(C[i % 6]);
    let u = i / n + 0.03 * (i % 2);
    chapter.animations.push((t, dt) => {
      u = (u + (dt * (o.sp || 1.7)) / len) % 1;
      const p = cv.getPointAt(u);
      const q = cv.getTangentAt(u);
      g.position.set(p.x, -1, p.z);
      g.rotation.y = Math.atan2(-q.z, q.x);
    });
  }
  return cv;
}

// a closed mountain road with guard rails and a drifting coupe
export function addPassingCar(kit, pts, o = {}) {
  const cv = new THREE.CatmullRomCurve3(
    pts.map((p) => new THREE.Vector3(p[0], -1, p[1])),
    true,
    'centripetal',
  );
  cv.arcLengthDivisions = 800;
  const len = cv.getLength();
  ribbon(cv, 300, 1.75, '#4a4c57', -0.984);
  ribbon(cv, 300, 1.5, '#565864', -0.98);
  const nd = Math.round(len / 1.1);
  for (let i = 0; i < nd; i++) {
    const p = cv.getPointAt(i / nd);
    const q = cv.getTangentAt(i / nd);
    kit.add('win', '#f2e6b8', p.x, -0.972, p.z, 0.5, 0.012, 0.06, Math.atan2(-q.z, q.x));
  }
  const np = Math.round(len / 0.95);
  for (let i = 0; i < np; i++) {
    const p = cv.getPointAt(i / np);
    const q = cv.getTangentAt(i / np);
    const nx = -q.z;
    const nz = q.x;
    const x = p.x + nx * 1.08 * (o.side || 1);
    const z = p.z + nz * 1.08 * (o.side || 1);
    const a = Math.atan2(-q.z, q.x);
    kit.box(0.06, 0.34, 0.06, '#9aa2ad', x, -1, z);
    kit.add('win', '#e6e9ee', x, -0.74, z, 1.02, 0.12, 0.04, a);
    if (i % 6 === 0) kit.add('lit', '#ff7a4a', x, -0.6, z, 0.07, 0.07, 0.07);
  }
  for (let i = 0; i <= 90; i++) {
    const p = cv.getPointAt(i / 90);
    reserveGround(p.x - 1.15, p.x + 1.15, p.z - 1.15, p.z + 1.15);
  }
  const car = coupe();
  const pf = puffs(26, '#ffffff', 0.22, 0.5);
  let u = o.u || 0;
  let em = 0;
  let ya = 0;
  chapter.animations.push((t, dt) => {
    u = (u + (dt * (o.sp || 3.1)) / len) % 1;
    const p = cv.getPointAt(u);
    const q = cv.getTangentAt(u);
    const r = cv.getTangentAt((u + 1.1 / len) % 1);
    const k = q.x * r.z - q.z * r.x;
    ya = lerp(ya, clamp(k * 0.9, -0.5, 0.5), 1 - Math.exp(-dt * 5));
    car.position.set(p.x, -1, p.z);
    car.rotation.y = Math.atan2(-q.z, q.x) - ya;
    em += dt;
    if (em > 0.07 && Math.abs(ya) > 0.2) {
      em = 0;
      pf.emit(p.x - q.x * 0.6, -0.85, p.z - q.z * 0.6);
    }
    pf.tick(dt);
  });
  return cv;
}

// the Shinkansen on its viaduct, running between two stations
export const bullet = interactive(
  'bullet',
  function (kit, a, b, z, T = 26) {
    const y = 0.95;
    const L = b - a;
    kit.box(L, 0.26, 1.15, '#cfc8c4', (a + b) / 2, y - 0.26, z);
    [-0.55, 0.55].forEach((k) => kit.box(L, 0.2, 0.06, '#e2dcd6', (a + b) / 2, y, z + k));
    const n = Math.round(L / 2.6);
    for (let i = 0; i <= n; i++) {
      const x = a + 0.4 + (i * (L - 0.8)) / n;
      kit.box(0.36, y + 0.74, 0.8, '#bdb5b2', x, -1, z);
      kit.box(0.5, 0.16, 1, '#bdb5b2', x, y - 0.42, z);
      if (i % 2) kit.pole(x, y, z - 0.48, 0.03, 1.3, '#8a919c');
    }
    [a + 5.4, b - 5.4].forEach((x) => {
      kit.box(10.4, 0.14, 1.7, '#6f8a94', x, y + 1.18, z - 0.05);
      for (let i = 0; i < 5; i++) kit.pole(x - 4.6 + i * 2.3, y, z - 0.75, 0.05, 1.18, '#9aa2ad');
      kit.box(10.4, y + 1, 0.5, '#d8d0c8', x, -1, z + 0.85);
      kit.wins(x, -1, z + 0.85, 10, y + 1, 0.5, {
        fl: 1,
        n: 12,
        ww: 0.5,
        hh: 0.7,
        lit: 0.8,
        gl: '#5a7590',
        side: 0,
      });
      kit.box(10.5, 0.1, 0.6, '#b9b0aa', x, y, z + 0.85);
    });
    const g = addGroup(0, y + 0.36, z);
    for (let i = 0; i < 3; i++) {
      const X = -i * 3.05;
      addBox(2.95, 0.56, 0.56, '#fbfbf8', X, 0, 0, { p: g });
      addBox(2.95, 0.08, 0.58, '#2d5fa8', X, -0.1, 0, { p: g, cast: false });
      addBox(2.5, 0.15, 0.58, '#26334d', X, 0.1, 0, { p: g, cast: false });
      addBox(2.7, 0.1, 0.4, '#fbfbf8', X, 0.31, 0, { p: g, cast: false });
    }
    [
      [1.45, 1],
      [-7.55, -1],
    ].forEach(([X, k]) => {
      const s = new THREE.Shape();
      s.moveTo(0, -0.28);
      s.lineTo(1.5, -0.28);
      s.quadraticCurveTo(1.45, -0.06, 0.9, 0.06);
      s.quadraticCurveTo(0.5, 0.3, 0, 0.34);
      s.closePath();
      const m = addMesh(
        new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }),
        '#fbfbf8',
        X,
        0,
        k > 0 ? -0.25 : 0.25,
        { p: g },
      );
      if (k < 0) m.rotation.y = Math.PI;
      addBox(0.26, 0.12, 0.44, '#26334d', X + k * 0.62, 0.16, 0, { p: g, cast: false });
    });
    const p0 = a + 9.6;
    const p1 = b - 3.4;
    chapter.animations.push((t) => {
      const k = (t % T) / T;
      const e =
        k < 0.08
          ? 0
          : k < 0.46
            ? smoothstep((k - 0.08) / 0.38)
            : k < 0.58
              ? 1
              : k < 0.96
                ? 1 - smoothstep((k - 0.58) / 0.38)
                : 0;
      g.position.x = lerp(p0, p1, e);
    });
  },
  undefined,
  atOrigin,
);

// ---- an airliner parked at the gate ----
export const jet = interactive(
  'jet',
  function (kit, x, z, s) {
    const g = addGroup(x, -1, z);
    g.scale.setScalar(s);
    const W = '#fbfbf8';
    const r = 0.4;
    const y = 0.78;
    const f = addCylinder(r, r, 4.2, 16, W, 0, y, 0, { p: g });
    f.rotation.z = Math.PI / 2;
    const n = addMesh(new THREE.SphereGeometry(r, 14, 8, 0, TAU, 0, Math.PI / 2), W, 2.1, y, 0, { p: g });
    n.rotation.z = -Math.PI / 2;
    n.scale.y = 1.7;
    const t = addCylinder(r * 0.18, r, 1.7, 16, W, -2.95, y + 0.12, 0, { p: g });
    t.rotation.z = Math.PI / 2 + 0.09;
    addBox(0.2, 0.14, 0.5, '#2a3644', 2.32, y + 0.2, 0, { p: g, cast: false });
    for (let i = 0; i < 22; i++)
      addBox(0.07, 0.09, r * 2 + 0.015, '#3f5468', -2 + i * 0.175, y + 0.1, 0, { p: g, cast: false });
    addBox(4.3, 0.06, r * 2 * 0.96, '#2d6fb0', 0, y - 0.16, 0, { p: g, cast: false });
    const wing = (P, th, yy, k) => {
      const q = new THREE.Shape();
      P.forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b)));
      const e = new THREE.ExtrudeGeometry(q, { depth: th, bevelEnabled: false });
      e.rotateX(-Math.PI / 2);
      if (k > 0) e.scale(1, 1, -1);
      const m = addMesh(e, '#e4e8ec', 0, yy, 0, {
        p: g,
        m: new THREE.MeshStandardMaterial({
          color: '#e4e8ec',
          roughness: 0.9,
          flatShading: true,
          side: THREE.DoubleSide,
        }),
      });
      return m;
    };
    [-1, 1].forEach((k) => {
      wing(
        [
          [0.85, 0.2],
          [-0.35, 2.75],
          [-0.75, 2.75],
          [-0.6, 0.2],
        ],
        0.07,
        y - 0.2,
        k,
      );
      wing(
        [
          [-2.95, 0.1],
          [-3.5, 1.05],
          [-3.75, 1.05],
          [-3.6, 0.1],
        ],
        0.05,
        y + 0.2,
        k,
      );
      const e = addCylinder(0.17, 0.15, 0.62, 12, W, 0.42, y - 0.36, k * 1.02, { p: g });
      e.rotation.z = Math.PI / 2;
      const i = addCylinder(0.135, 0.135, 0.02, 12, '#3a4450', 0.74, y - 0.36, k * 1.02, {
        p: g,
        cast: false,
      });
      i.rotation.z = Math.PI / 2;
      addBox(0.06, 0.4, 0.05, '#8a919c', -0.2, 0.4, k * 0.34, { p: g });
      [-0.07, 0.07].forEach((b) => {
        const w = addCylinder(0.12, 0.12, 0.07, 10, '#24242a', -0.2, 0.12, k * 0.34 + b, { p: g });
        w.rotation.x = Math.PI / 2;
      });
    });
    {
      const q = new THREE.Shape();
      q.moveTo(-2.7, y + 0.3);
      q.lineTo(-3.35, y + 1.42);
      q.lineTo(-3.75, y + 1.42);
      q.lineTo(-3.6, y + 0.28);
      q.closePath();
      addMesh(new THREE.ExtrudeGeometry(q, { depth: 0.06, bevelEnabled: false }), '#2d6fb0', 0, 0, -0.03, {
        p: g,
      });
    }
    addBox(0.05, 0.45, 0.05, '#8a919c', 1.75, 0.36, 0, { p: g });
    [-0.06, 0.06].forEach((b) => {
      const w = addCylinder(0.1, 0.1, 0.05, 10, '#24242a', 1.75, 0.1, b, { p: g });
      w.rotation.x = Math.PI / 2;
    });
    reserveGround(x - 4 * s, x + 3 * s, z - 2.8 * s, z + 2.8 * s);
    return g;
  },
  undefined,
  onGround,
);

export const truck = interactive(
  'car',
  function (kit, x, z, c, k = 1) {
    kit.box(2.1, 0.95, 0.78, '#f4f1ea', x - k * 0.3, -0.72, z);
    kit.win(2.1, 0.14, 0.8, c, x - k * 0.3, -0.35, z);
    kit.box(0.62, 0.74, 0.74, c, x + k * 1.12, -0.8, z);
    kit.win(0.04, 0.26, 0.6, '#2f4252', x + k * 1.44, -0.3, z);
    kit.win(0.3, 0.26, 0.76, '#2f4252', x + k * 1.22, -0.3, z);
    kit.box(3, 0.08, 0.6, '#3a3e48', x, -0.82, z);
    [-1.1, -0.8, 1.05].forEach((a) =>
      [-0.34, 0.34].forEach((b) => kit.add('disc', '#24242a', x + k * a, -0.84, z + b, 0.16, 0.16, 0.1)),
    );
    reserveGround(x - 1.6, x + 1.6, z - 0.5, z + 0.5);
  },
  undefined,
  onGround,
);

export const raceCar = interactive(
  'race',
  function (col, c2 = '#f4f3ee') {
    const g = addGroup(0, -0.96, 0);
    addBox(1.25, 0.17, 0.56, col, 0, 0.2, 0, { p: g });
    addBox(0.34, 0.1, 0.6, c2, 0.5, 0.15, 0, { p: g, cast: false });
    const c = addMesh(getKitGeometries().cab, '#26323f', -0.1, 0.38, 0, { p: g, cast: false });
    c.scale.set(0.64, 0.2, 0.46);
    addBox(0.34, 0.03, 0.38, col, -0.1, 0.49, 0, { p: g, cast: false });
    addBox(0.9, 0.012, 0.12, c2, 0.1, 0.293, 0, { p: g, cast: false });
    addBox(0.16, 0.03, 0.62, '#1f2026', -0.6, 0.46, 0, { p: g });
    [-0.2, 0.2].forEach((k) => addBox(0.05, 0.16, 0.04, '#1f2026', -0.58, 0.37, k, { p: g, cast: false }));
    [-0.4, 0.4].forEach((a) =>
      [-0.27, 0.27].forEach((k) => {
        const w = addMesh(kitGeometries.disc, '#1d1d22', a, 0.13, k, { p: g, cast: false });
        w.scale.set(0.13, 0.13, 0.12);
      }),
    );
    return g;
  },
  (a) => ({ c: a[0] }),
  atOrigin,
);

// points on a closed line, with even spacing
export function loopOf(P) {
  const cv = new THREE.CatmullRomCurve3(
    P.map((p) => new THREE.Vector3(p[0], -1, p[1])),
    true,
    'centripetal',
  );
  cv.arcLengthDivisions = 900;
  return cv;
}

export function clearLoop(cv, r, n = 120) {
  for (let i = 0; i <= n; i++) {
    const p = cv.getPointAt(i / n);
    reserveGround(p.x - r, p.x + r, p.z - r, p.z + r);
  }
}

export const tankModel = interactive(
  'tank',
  function (col, dk) {
    const g = addGroup(0, -1, 0);
    addBox(1.7, 0.3, 0.86, col, 0, 0.42, 0, { p: g });
    const n = addMesh(getKitGeometries().cab, col, 0.1, 0.62, 0, { p: g });
    n.scale.set(1.5, 0.14, 0.8);
    [-0.5, 0.5].forEach((k) => {
      addBox(1.75, 0.2, 0.24, '#34332f', 0, 0.24, k, { p: g });
      [-0.87, 0.87].forEach((a) => {
        const w = addMesh(kitGeometries.disc, '#34332f', a, 0.25, k, { p: g });
        w.scale.set(0.15, 0.15, 0.24);
      });
      for (let i = 0; i < 5; i++) {
        const w = addMesh(kitGeometries.disc, dk, -0.62 + i * 0.31, 0.17, k + Math.sign(k) * 0.02, {
          p: g,
          cast: false,
        });
        w.scale.set(0.13, 0.13, 0.24);
      }
      addBox(1.8, 0.05, 0.28, col, 0, 0.4, k, { p: g });
    });
    addBox(0.3, 0.08, 0.3, dk, -0.74, 0.6, 0.2, { p: g, cast: false });
    const tu = addGroup(-0.05, 0.69, 0, g);
    const c = addMesh(kitGeometries.cab, col, 0, 0.15, 0, { p: tu });
    c.scale.set(0.92, 0.3, 0.7);
    addCylinder(0.14, 0.14, 0.08, 10, dk, -0.14, 0.34, 0.12, { p: tu });
    const gun = addGroup(0.36, 0.15, 0, tu);
    const b = addCylinder(0.05, 0.06, 1.2, 8, dk, 0.6, 0, 0, { p: gun });
    b.rotation.z = Math.PI / 2;
    addBox(0.16, 0.12, 0.12, dk, 1.2, 0, 0, { p: gun });
    addCylinder(0.012, 0.012, 0.6, 4, dk, -0.36, 0.5, -0.2, { p: tu, cast: false });
    return { g, tu, gun };
  },
  undefined,
  atOrigin,
);
