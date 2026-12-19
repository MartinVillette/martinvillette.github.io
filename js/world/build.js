import { CHAPTER_WIDTH, VOID_WIDTH } from '../core/config.js';
import { clamp, lerp, random, seed, smoothstep, wave } from '../core/util.js';
import { state } from '../core/state.js';
import { chapterCount, currentFlight, flightEnd, flightItems, voidStart } from '../core/flights.js';
import { scene } from './stage.js';
import { flatMaterial } from './materials.js';
import { chapter } from './chapter.js';
import { addInstances, chapterGroups } from './parts.js';
import { addMotes } from './terrain.js';
import { addYearMark, cloud, cubeCloud } from './scenery.js';
import { addPin } from './pins.js';
import { landmarkZones } from './things.js';
import { sceneBuilders } from '../scenes/index.js';

export function buildChapter(c) {
  chapter.group = new THREE.Group();
  scene.add(chapter.group);
  chapterGroups.push(chapter.group);
  chapter.animations = [];
  chapter.windows = [];
  chapter.reserved = [];
  chapter.group.userData = {
    lo: c.x0 - (c.i ? 6 : 102),
    hi: c.x1 + 6,
    an: chapter.animations,
    c,
    pv: chapter.reserved,
  };
  chapter.zones = (landmarkZones[c.scene] || []).map(([k, a, b, z0, z1, y0 = -99, y1 = 99]) => ({
    k,
    a: c.x0 + a,
    b: c.x0 + b,
    c: z0,
    d: z1,
    e: y0,
    f: y1,
  }));
  const X = (f) => c.x0 + f * CHAPTER_WIDTH;
  sceneBuilders[c.scene](c, X);
  if (chapter.windows.length) {
    const WL = chapter.windows;
    const wi = addInstances(new THREE.PlaneGeometry(0.24, 0.32), flatMaterial('#ffd772'), WL);
    const on = WL.map(() => 1);
    const m4 = new THREE.Matrix4();
    chapter.animations.push((t, dt) => {
      if (Math.random() < dt * 4) {
        const i = (Math.random() * WL.length) | 0;
        on[i] ^= 1;
        if (on[i]) m4.makeTranslation(...WL[i]);
        else m4.makeScale(0, 0, 0);
        wi.setMatrixAt(i, m4);
        wi.instanceMatrix.needsUpdate = true;
      }
    });
  }

  const sv = seed.value;
  [
    c.i ? [0.03, 35.5, -13, 1.5] : [0.155, 42.6, -13, 1.5],
    [0.3, 33, -19, 2],
    [0.52, 36, -12, 1.3],
    [0.8, 33.5, -17, 1.8],
    [0.16, 20, -16, 1.4],
    [0.42, 24, -10, 1.1],
  ].forEach(([u, y, z, k]) => (c.blocky ? cubeCloud : cloud)(X(u), y, z, k, c.cloud));
  seed.value = sv;

  if (!c.noClouds)
    [
      [0.11, 10.4, 1.05],
      [0.36, 12.4, 0.95],
      [0.6, 10.9, 1.25],
      [0.85, 12.2, 1.05],
    ].forEach(([f, y, k]) =>
      (c.blocky ? cubeCloud : cloud)(
        X(f + (random() - 0.5) * 0.05),
        y + (random() - 0.5) * 0.5,
        -21.8,
        k,
        c.cloud,
      ),
    );
  const [y0, y1] = c.years;
  const last = c.i === chapterCount - 1;
  if (currentFlight.themed || y0 === y1) addYearMark(c.x0 + 2, y0 === y1 ? String(y0) : `${y0}-${y1}`);
  else
    for (let yr = y0; yr <= y1; yr++) {
      if (yr === y1 && !last) continue;
      addYearMark(c.x0 + 2 + ((yr - y0) / (y1 - y0)) * CHAPTER_WIDTH, String(yr));
    }
  chapter.zones = [];

  const L = chapter.group.userData.things || [];
  chapter.group.userData.bd = L.filter((t) => t.k === 'birds');
  chapter.group.userData.sh = L.filter((t) => t.k === 'eiffel');

  flightItems.filter((it) => it.c === c).forEach(addPin);
}

let voidScraps;
let scrapMatrix;

export function buildVoid() {
  chapter.group = new THREE.Group();
  scene.add(chapter.group);
  chapterGroups.push(chapter.group);
  chapter.animations = [];
  chapter.group.userData = { lo: voidStart - 8, hi: flightEnd + 80, an: chapter.animations };
  const dm = (c) => new THREE.LineDashedMaterial({ color: c, dashSize: 0.55, gapSize: 0.35 });
  [
    [-3.2, -0.1, 0.9, 0.22],
    [-10, 0.6, 2.2, 0.14],
    [-19, 2.5, 3.5, 0.1],
    [-30, 5, 6, 0.07],
  ].forEach(([z, b, a, f], i) => {
    const pts = [];
    const s = voidStart + [5.6, 5.2, -2, -8][i];
    for (let x = s; x <= flightEnd + 46; x += 0.4)
      pts.push(
        new THREE.Vector3(
          x,
          lerp(
            -0.98,
            b + a * (0.5 + 0.5 * wave(x, i * 3 + 20, f)),
            smoothstep(clamp((x - s) / [7, 12, 20, 28][i], 0, 1)),
          ),
          z,
        ),
      );
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), dm('#cfcfe0'));
    l.computeLineDistances();
    chapter.group.add(l);
  });
  const eg = (geo, x, y, z, ry = 0) => {
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), dm('#dcdce8'));
    l.position.set(x, y, z);
    l.rotation.y = ry;
    l.computeLineDistances();
    chapter.group.add(l);
  };
  eg(new THREE.BoxGeometry(2, 1.6, 1.6), voidStart + 12, -0.2, -6.5, 0.3);
  eg(new THREE.ConeGeometry(1.4, 1, 4), voidStart + 12, 1.1, -6.5, 0.3 + Math.PI / 4);
  eg(new THREE.ConeGeometry(0.8, 2.2, 6), voidStart + 16, 0.6, -5.5);
  eg(new THREE.BoxGeometry(1.4, 3.4, 1.4), voidStart + 22, 0.7, -8, 0.2);
  eg(new THREE.ConeGeometry(0.7, 1.8, 6), voidStart + 27, 0.4, -6);
  addYearMark(voidStart + 34, '20??');
  const SN = 150;
  scrapMatrix = [...Array(SN)].map(() => ({
    x: voidStart - 4 + random() * (VOID_WIDTH + 30),
    y: -1 + random() * 13,
    z: -14 + random() * 16,
    a: random() * 6,
    b: random() * 6,
    sp: 0.5 + random() * 2,
  }));
  voidScraps = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.24, 3),
    new THREE.MeshStandardMaterial({
      color: '#efece4',
      side: THREE.DoubleSide,
      roughness: 1,
      flatShading: true,
    }),
    SN,
  );
  chapter.group.add(voidScraps);
  const d = new THREE.Object3D();
  chapter.animations.push((t, dt) => {
    const T = clamp((state.cameraX - voidStart) / 40, 0, 1);
    scrapMatrix.forEach((s, i) => {
      d.position.set(
        s.x + Math.sin(t * 0.3 + s.a) * (0.8 + T * 2),
        s.y + Math.sin(t * s.sp * 0.5 + s.b) * (0.6 + T),
        s.z,
      );
      d.rotation.set(t * s.sp + s.a, t * s.sp * 0.7 + s.b, 0);
      d.scale.setScalar(clamp((s.x - voidStart) / 16, 0, 1));
      d.updateMatrix();
      voidScraps.setMatrixAt(i, d.matrix);
    });
    voidScraps.instanceMatrix.needsUpdate = true;
  });
  addMotes({ x0: voidStart }, '#a8a8b8', 260, {
    x0: voidStart - 4,
    w: VOID_WIDTH + 40,
    size: 34,
    op: 0.55,
    h: 12,
  });
}
