import { CHAPTER_WIDTH, TAU } from '../core/config.js';
import { clamp, lerp, random, smoothstep, wave } from '../core/util.js';
import { chapterCount, chapters, voidStart } from '../core/flights.js';
import { paperMap, paperMaterial, swayingMaterial, uniforms, waterMaterial } from './materials.js';
import { chapter } from './chapter.js';
import { addMesh, addPolygon, isGroundFree } from './parts.js';
import { addBackdrop, tornEnd } from './backdrop.js';
import { deskFront, desky, frontSlope } from './trading-cards.js';

// gentle rolling ground in front of the plane: flat where the scenery stands, rolling towards the camera
const groundHeight = (x, z) => {
  const t =
    smoothstep(clamp((z + 3.4) / 3.6, 0, 1)) *
    (voidStart ? 1 - smoothstep(clamp((x - voidStart + 12) / 12, 0, 1)) : 1);
  return (
    t *
    Math.max(
      0,
      0.2 +
        0.2 * Math.sin(x * 0.19 + z * 0.45) +
        0.13 * Math.sin(x * 0.47 - z * 0.8 + 1.3) +
        0.06 * Math.sin(x * 1.13 + z * 1.6),
    )
  );
};

function rolledGround(a, b, zf, zb) {
  const w = b - a;
  const d = zf - zb;
  const g = new THREE.BoxGeometry(
    w,
    0.4,
    d,
    Math.max(1, Math.ceil(w / 1.1)),
    1,
    Math.max(1, Math.ceil(d / 1.1)),
  );
  const P = g.attributes.position;
  const cx = (a + b) / 2;
  const cz = (zf + zb) / 2;
  for (let i = 0; i < P.count; i++)
    if (P.getY(i) > 0) P.setY(i, 0.2 + groundHeight(P.getX(i) + cx, P.getZ(i) + cz));
  g.computeVertexNormals();
  return g;
}

function hillLayer(x0, x1, z, base, fn, col, step, tp, ed = 0, end = 0, thin = 0) {
  const P = [];
  const at = (x) => {
    const e = tp ? clamp(Math.min(x - x0, x1 - x) / 17, 0, 1) : 1;
    let y = base + lerp(ed, fn(x), smoothstep(e));
    if (end) y = lerp(y, thin ? -1.02 : -1.34, smoothstep(clamp((x - x1 + end) / end, 0, 1)));
    return y;
  };
  const bt = (x) => (!end ? -24 : x > x1 - 80 ? -1.7 : -24);
  for (let x = x0; x < x1 - 1e-6; x += step) P.push([x, at(x)]);
  P.push([x1, at(x1)]);
  const pos = [];
  const uv = [];
  const D = 0.35;
  const Q = (a, b, c, d) =>
    [a, b, c, a, c, d].forEach((v) => {
      pos.push(...v);
      uv.push(v[0], v[1] + v[2]);
    });
  for (let i = 0; i < P.length - 1; i++) {
    const [a, h] = P[i];
    const [b, k] = P[i + 1];
    const u = bt(a);
    const w = bt(b);
    Q([a, u, D], [b, w, D], [b, k, D], [a, h, D]);
    Q([a, h, D], [b, k, D], [b, k, 0], [a, h, 0]);
    Q([b, w, 0], [a, u, 0], [a, h, 0], [b, k, 0]);
  }
  {
    const [a, h] = P[P.length - 1];
    const u = bt(a);
    Q([a, u, D], [a, u, 0], [a, h, 0], [a, h, D]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const m = addMesh(geo, col, 0, 0, z);
  m.userData.P = P;
  return m;
}

export function addHills(c, cols, o = {}) {
  const a = c.x0 - (c.i ? 0.05 : 100);
  const b = c.x1 + (c.i === chapterCount - 1 ? 4 : 0.05);
  const k = c.i % 2 ? 0.06 : 0;
  const tp = o.taper !== false;
  c.L = [];
  const L = [
    [-31, o.farB ?? 5, 6, 0.07, 'far'],
    [-24, 2.5, 3.5, 0.1, 'mid2'],
    [-17.8, 0.3, 1.9, 0.14, 'mid1'],
    [-3.2, -0.1, 0.9, 0.22, 'near'],
    [5, -0.7, 0.8, 0.3, 'fg'],
  ];
  (o.ground || [[5.4, -45, -1, cols[3]]]).forEach(([zf, zb, y, col, water], gi) => {
    const roll = !o.flat && !water && zf >= 5 && y === -1;
    const m = water
      ? addPolygon(
          [
            [a, -1.25],
            [a + 5, y],
            [b - 5, y],
            [b, -1.25],
          ],
          zb,
          col,
          zf - zb,
        )
      : addMesh(
          roll
            ? rolledGround(a, b, zf, zb)
            : new THREE.BoxGeometry(b - a, 0.4, zf - zb, Math.max(1, Math.ceil((b - a) / 2))),
          col,
          (a + b) / 2,
          y - 0.2 + k * 0.3,
          (zf + zb) / 2,
        );
    if (water) m.material = waterMaterial(col);
    c.L.push({ key: 'g' + gi, m, col });
  });
  return L.map(([z, base, amp, f, n], i) => {
    const m = hillLayer(
      a,
      b,
      z + c.i * 0.02,
      base,
      o[n] ||
        (i === 3
          ? (x) => -0.58 + 0.3 * (0.5 + 0.5 * wave(x, c.i * 5 + i, f))
          : (x) => amp * (0.5 + 0.5 * wave(x, c.i * 5 + i, f))),
      cols[i],
      o.step?.[n] || 0.5,
      tp,
      i === 3 ? -0.5 : 0,
      c.i === chapterCount - 1 ? [42, 38, 34, 20, 20][i] : 0,
      i === 4,
    );
    if (i < 3) m.castShadow = m.receiveShadow = false;
    c.L.push({ key: i, m, col: cols[i] });
    return m;
  }).concat(endHills(c, cols, o, b));
}

function endHills(c, cols, o, b) {
  if (chapters[c.i + 1] && chapters[c.i + 1].scene === 'desk')
    (o.ground || [[5.4, -45, -1, cols[3]]]).forEach(([zf, zb, y, col, water]) => {
      if (!water) tornEnd(b, zf, Math.max(zb, -12), col, 0.05);
    });
  if (c.i === chapterCount - 1)
    (o.ground || [[5.4, -45, -1, cols[3]]]).forEach(([zf, zb, y, col, water]) => {
      if (!water) tornEnd(b, zf, zb, col);
    });
  if (o.flat) deskFront(c, cols, b);
  else frontSlope(c, cols, o, c.i ? c.x0 : c.x0 - 84, b);
  addBackdrop(c);
  return [];
}

// joins: each hill layer and ground fades its colour halfway into the neighbouring world's, over the last 12 units
let vertexPaper = null;
export let vertexPaperDoubleSided = null;

export const vertexPaperMaterial = () =>
  vertexPaper ||
  (vertexPaper = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    vertexColors: true,
    roughness: 0.95,
    metalness: 0,
    flatShading: true,
    map: paperMap,
  }));

export function blendSeams() {
  const Z = 12;
  const own = new THREE.Color();
  const cc = new THREE.Color();
  chapters.forEach((c) =>
    (c.L || []).forEach((L) => {
      L.ok = L.m.material === paperMaterial(L.col);
      L.real = new THREE.Color(L.ok ? L.col : L.m.material.color);
    }),
  );
  chapters.forEach((c) =>
    (c.L || []).forEach((L) => {
      if (!L.ok) return;
      const nb = (d) => {
        const o =
          chapters[c.i + d] &&
          (chapters[c.i + d].scene === 'desk') === (c.scene === 'desk') &&
          (chapters[c.i + d].L || []).find((o) => o.key === L.key);
        return o && { col: o.real, w: o.ok ? 0.5 : 1 };
      };
      const pv = nb(-1);
      const nx = nb(1);
      if (!pv && !nx) return;
      const g = L.m.geometry;
      const pos = g.attributes.position;
      const ox = L.m.position.x;
      const arr = new Float32Array(pos.count * 3);
      own.copy(L.real);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i) + ox;
        cc.copy(own);
        if (nx) cc.lerp(nx.col, smoothstep(clamp((x - (c.x1 - Z)) / Z, 0, 1)) * nx.w);
        if (pv) cc.lerp(pv.col, smoothstep(clamp((c.x0 + Z - x) / Z, 0, 1)) * pv.w);
        arr[i * 3] = cc.r;
        arr[i * 3 + 1] = cc.g;
        arr[i * 3 + 2] = cc.b;
      }
      g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
      L.m.material = L.m.receiveShadow
        ? vertexPaperMaterial()
        : vertexPaperDoubleSided || (vertexPaperDoubleSided = vertexPaperMaterial().clone());
    }),
  );
}

// life
export function addGrass(
  c,
  cols,
  n,
  zones = [
    [-2.7, 4.8],
    [-9.4, -3.8],
  ],
  h = 0.42,
) {
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [-0.06, 0, 0, 0.06, 0, 0, 0, h, 0, -0.04, 0, 0, 0.04, 0, 0.05, 0.02, h * 0.8, 0.02],
      3,
    ),
  );
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1], 2));
  g.computeVertexNormals();
  const im = new THREE.InstancedMesh(g, swayingMaterial('#ffffff', 0.55, 0, true), n);
  im.receiveShadow = true;
  const d = new THREE.Object3D();
  const cc = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const zr = zones[random() < 0.6 ? 0 : zones.length - 1];
    let gx;
    let gz;
    let k = 0;
    do {
      gx = c.x0 - 3 + random() * (CHAPTER_WIDTH + 6);
      gz = lerp(zr[0], zr[1], random());
    } while (!isGroundFree(gx, gz, 0.12) && ++k < 8);
    d.position.set(gx, -1 + groundHeight(gx, gz), gz);
    d.rotation.set(0, random() * TAU, 0);
    d.scale.set(1, 0.55 + random() * 1.1, 1);
    if (k === 8 || desky(c, gx)) d.scale.setScalar(0);
    d.updateMatrix();
    im.setMatrixAt(i, d.matrix);
    cc.set(cols[i % cols.length]).offsetHSL(0, 0, (random() - 0.5) * 0.1);
    im.setColorAt(i, cc);
  }
  chapter.group.add(im);
}

export function addFlowers(c, cols, n) {
  const im = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.075, 0),
    new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.8, flatShading: true }),
    n,
  );
  const d = new THREE.Object3D();
  const cc = new THREE.Color();
  for (let i = 0; i < n; i++) {
    let fx;
    let fz;
    let k = 0;
    do {
      fx = c.x0 - 2 + random() * (CHAPTER_WIDTH + 4);
      fz = random() < 0.6 ? -2.6 + random() * 7 : -9 + random() * 5;
    } while (!isGroundFree(fx, fz, 0.15) && ++k < 8);
    d.position.set(fx, -0.86 + random() * 0.12 + groundHeight(fx, fz), fz);
    d.scale.setScalar(k === 8 || desky(c, fx) ? 0 : 1);
    d.updateMatrix();
    im.setMatrixAt(i, d.matrix);
    im.setColorAt(i, cc.set(cols[i % cols.length]));
  }
  chapter.group.add(im);
}

export function addMotes(c, col, n, o = {}) {
  const pos = new Float32Array(n * 3);
  const ph = new Float32Array(n);
  const x0 = o.x0 ?? c.x0 - 4;
  const w = o.w ?? CHAPTER_WIDTH + 8;
  for (let i = 0; i < n; i++) {
    pos.set([x0 + random() * w, -0.6 + random() * (o.h || 9), -13 + random() * 17], i * 3);
    ph[i] = random() * TAU;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: {
      uTime: uniforms.uTime,
      uWind: uniforms.uWind,
      uCol: { value: new THREE.Color(col) },
      uSize: { value: o.size || 40 },
      uPx: uniforms.uPx,
      uFlick: { value: o.flick ? 1 : 0 },
      uOp: { value: o.op ?? 0.8 },
    },
    vertexShader: `attribute float aPh;uniform float uTime;uniform float uWind;uniform float uSize;uniform float uPx;uniform float uFlick;varying float vA;
  void main(){vec3 p=position;p.x+=sin(uTime*.3+aPh)*1.2+mod(uTime*.25*uWind+aPh,6.)-3.;p.y+=sin(uTime*.5+aPh*1.3)*.6;p.z+=cos(uTime*.4+aPh)*.8;
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uSize*uPx/-mv.z;vA=mix(1.,.15+.85*pow(.5+.5*sin(uTime*2.3+aPh*7.),3.),uFlick);}`,
    fragmentShader: `uniform vec3 uCol;uniform float uOp;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(uCol,uOp*vA*smoothstep(.5,.05,d));}`,
    transparent: true,
    depthWrite: false,
    blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  chapter.group.add(p);
}
