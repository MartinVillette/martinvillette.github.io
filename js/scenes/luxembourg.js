import { CHAPTER_WIDTH } from '../core/config.js';
import { random } from '../core/util.js';
import {
  addBall,
  addBox,
  addCone,
  addCylinder,
  addMesh,
  addPolygon,
  addPrism,
  reserveGround,
} from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds, cloud, tree } from '../world/scenery.js';
import { addPanel, addSign, fitText, flatRect, forest } from '../world/signs.js';
import { lux16, luxFlag, office, tram } from '../world/props.js';
import { createBatcher } from '../world/batches.js';
import {
  castleBridge,
  charlotte,
  darkArch,
  plateau,
  pontAdolphe,
  rampart,
  riverBed,
} from '../world/luxembourg.js';
import { AMAZON_FLOORS, amazonSign, lux12, lux18, lux20 } from '../world/amazon.js';

export function luxembourgScene(stop, along) {
  // the Amazon offices come first, then the old town
  const kirchberg = (f) => along(f - 0.585);
  const town = (f) => along(f + 0.4);
  const townPart = (x) => (x - stop.x0) / CHAPTER_WIDTH - 0.4;
  const Q = 4.3;
  const kit = createBatcher();
  stop.noClouds = 1;
  [
    [0.1, 9.5, 1.1],
    [0.33, 12.2, 1],
    [0.56, 10.2, 1.3],
    [0.8, 12.5, 1.2],
  ].forEach(([f, y, k]) => cloud(along(f), y, -21.5, k, stop.cloud));
  addHills(stop, ['#b9cfe0', '#93b98a', '#7fae7a', '#8cbf7a', '#5f9a5a'], {
    near: (x) => -0.62 + 0.14 * Math.sin(x * 0.5),
    mid1: (x) => 0.3 + 0.5 * Math.sin(x * 0.21),
    mid2: (x) => 1.5 - 4.2 * Math.exp(-(((x - kirchberg(0.665)) / 2.4) ** 2)) + 0.2 * Math.sin(x * 0.5),
  });
  const SL = ['#4c5563', '#57606e', '#434b58'];
  const W = ['#f3e6c8', '#efd9ab', '#f6f0e1', '#ead09f', '#e9ddc7', '#f2e3cf'];
  const hillColours = ['#6fae62', '#5f9e5a', '#7bb66a', '#8fae5a'];

  // the valley side, the upper town and the Bock, each a rock with its walls
  rampart(town(0) + 1, town(0.052), -1, Q, -13.8, 5, { s: 3, top: '#8cbf7a' });
  rampart(town(0.198), town(0.505), -1, Q, -13.6, 5.4, {
    s: 8,
    line: (x) =>
      1.3 * Math.exp(-(((townPart(x) - 0.31) / 0.022) ** 2)) +
      1.1 * Math.exp(-(((townPart(x) - 0.44) / 0.02) ** 2)),
  });
  rampart(town(0.552), town(0.608), -1, Q - 0.45, -13.2, 4.4, {
    s: 21,
    split: 0.62,
    r: 1.5,
    top: '#9dbb78',
  });

  // Pont Adolphe with its tram
  pontAdolphe(town(0.045), town(0.205), Q, -15.2);
  tram(town(0.02), town(0.212), Q, -15.2, 22);
  [0.07, 0.1, 0.15, 0.18].forEach((f) => {
    addCylinder(0.03, 0.04, 1, 5, '#4a5360', town(f), Q + 0.5, -14.4);
    addBall(0.1, '#ffe9b0', town(f), Q + 1.05, -14.4, { basic: 1 });
  });

  // Gelle Fra: the golden lady on her obelisk
  {
    const x = town(0.218);
    const z = -14.6;
    const g = '#e8b23a';
    kit.box(1.1, 0.5, 1.1, '#d9cdb4', x, Q, z);
    kit.box(0.7, 0.5, 0.7, '#e3d8c0', x, Q + 0.5, z);
    const o = addCylinder(0.14, 0.3, 3.2, 4, '#e3d8c0', x, Q + 2.6, z);
    o.rotation.y = Math.PI / 4;
    addCone(0.2, 0.75, 7, g, x, Q + 4.55, z);
    addBall(0.1, g, x, Q + 5, z);
    [-1, 1].forEach((k) => {
      const a = addCylinder(0.035, 0.035, 0.5, 5, g, x + k * 0.16, Q + 5.08, z);
      a.rotation.z = -k * 0.35;
    });
    const w = addMesh(new THREE.TorusGeometry(0.17, 0.04, 6, 14), g, x, Q + 5.38, z);
    w.rotation.x = 0.3;
  }

  // Notre-Dame: twin slate spires and the copper one over the crossing
  {
    const x = town(0.262);
    const z = -16;
    const s = '#39414d';
    const st = '#dccba6';
    kit.box(4.4, 1.9, 1.7, st, x + 0.6, Q, z);
    kit.add('gab', s, x + 0.6, Q + 1.9, z, 4.6, 1.5, 2);
    kit.box(1.5, 2.1, 2.1, st, x + 0.9, Q, z + 0.2);
    addPrism(1.7, 1.2, 2.3, s, x + 0.9, Q + 2.1, z + 0.2);

    for (let i = 0; i < 6; i++)
      if (i !== 3) {
        darkArch(x - 1.2 + i * 0.72, Q + 0.45, z + 0.87, 0.3, 1.1, '#5b6f86');
        kit.box(0.12, 1.7, 0.3, '#cbb98f', x - 1.56 + i * 0.72, Q, z + 0.95);
      }
    darkArch(x + 0.9, Q + 0.5, z + 1.27, 0.7, 1.5, '#5b6f86');
    [-1.75, -1.02].forEach((dx, i) => {
      kit.box(0.62, 3, 0.62, st, x + dx, Q, z - 0.1 + i * 0.1);
      darkArch(x + dx, Q + 1.9, z + 0.23 + i * 0.1, 0.24, 0.8);
      [-1, 1].forEach((a) =>
        [-1, 1].forEach((b) =>
          kit.spire(0.07, 0.5, s, x + dx + a * 0.26, Q + 3, z - 0.1 + i * 0.1 + b * 0.26),
        ),
      );
      kit.spire(0.4, 4.1, s, x + dx, Q + 3, z - 0.1 + i * 0.1);
      addCylinder(0.015, 0.015, 0.5, 4, '#e8b23a', x + dx, Q + 7.2, z - 0.1 + i * 0.1);
    });
    kit.cyl(0.24, 0.7, '#6faa8e', x + 0.9, Q + 3.1, z);
    kit.spire(0.3, 2.5, '#7dbb9d', x + 0.9, Q + 3.8, z);
  }

  // upper town houses
  [
    [0.308, 2.3, 2.5, 0, 3],
    [0.332, 1.5, 1.9, 2, 2],
  ].forEach(([f, w, h, k, d]) =>
    kit.house(town(f), Q, -15.3, w, h, 1.6, W[k], { kind: 'man', rh: 1.05, dorm: d, roof: SL[k % 3] }),
  );

  // Grand Ducal Palace: golden stone, corner turrets, flag
  {
    const x = town(0.373);
    const z = -15.6;
    const st = '#e6c68c';
    const r = '#454d5a';
    kit.box(4, 2.5, 1.9, st, x, Q, z);
    kit.add('hip', r, x, Q + 2.5, z, 4.2, 1.5, 2.1);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 7; i++)
        kit.win(
          0.24,
          j === 1 ? 0.5 : 0.38,
          0.05,
          '#4a5866',
          x - 1.65 + i * 0.55,
          Q + 0.48 + j * 0.8,
          z + 0.97,
        );
    kit.box(4.1, 0.1, 2, '#f0d9a8', x, Q + 0.86, z);
    kit.box(4.1, 0.1, 2, '#f0d9a8', x, Q + 1.66, z);
    kit.box(2.2, 0.22, 0.35, '#f0d9a8', x, Q + 0.9, z + 1.1);
    [-2, 2].forEach((dx) => {
      kit.cyl(0.36, 2.5, st, x + dx, Q + 0.75, z + 0.85);
      kit.add('spire', st, x + dx, Q + 0.55, z + 0.85, 0.36, 0.5, 0.36, 0);
      kit.win(0.2, 0.36, 0.05, '#4a5866', x + dx, Q + 1.5, z + 1.21);
      kit.win(0.2, 0.36, 0.05, '#4a5866', x + dx, Q + 2.4, z + 1.21);
      kit.spire(0.45, 2, r, x + dx, Q + 3.25, z + 0.85);
      addBall(0.06, '#e8b23a', x + dx, Q + 5.3, z + 0.85);
    });
    [-0.95, 0, 0.95].forEach((dx) => {
      kit.box(0.36, 0.46, 0.4, st, x + dx, Q + 2.6, z + 0.72);
      kit.win(0.2, 0.28, 0.04, '#4a5866', x + dx, Q + 2.84, z + 0.93);
      kit.spire(0.3, 0.75, r, x + dx, Q + 3.06, z + 0.72);
    });
    kit.box(0.2, 0.9, 0.24, '#c98f5f', x - 1.2, Q + 3.1, z - 0.2);
    kit.box(0.2, 0.9, 0.24, '#c98f5f', x + 1.2, Q + 3.1, z - 0.2);
    luxFlag(x, Q + 3.9, z, 1.15);
  }
  [
    [0.411, 1.5, 2.2, 5, 2],
    [0.4305, 1.3, 1.7, 1, 2],
  ].forEach(([f, w, h, k, d]) =>
    kit.house(town(f), Q, -15, w, h, 1.5, W[k], { kind: 'man', rh: 0.95, dorm: d, roof: SL[k % 3] }),
  );

  // St Michael: white tower with its dark bulb, long nave
  {
    const x = town(0.45);
    const z = -15.4;
    const s = '#3f4753';
    const w = '#f7f3e8';
    kit.box(0.95, 3.3, 0.95, w, x, Q, z);
    kit.box(1.1, 0.14, 1.1, '#e0d2b4', x, Q + 3.3, z);
    darkArch(x, Q + 2.3, z + 0.49, 0.3, 0.75);
    darkArch(x, Q + 0.9, z + 0.49, 0.22, 0.6);
    kit.cyl(0.4, 0.45, w, x, Q + 3.44, z);
    kit.add('ball', s, x, Q + 4.15, z, 0.55, 0.42, 0.55);
    kit.cyl(0.2, 0.4, w, x, Q + 4.45, z);
    kit.add('ball', s, x, Q + 4.95, z, 0.28, 0.24, 0.28);
    kit.spire(0.13, 0.9, s, x, Q + 5.05, z);
    kit.box(2.9, 1.35, 1.5, '#eadbb8', x + 1.9, Q, z);
    kit.add('gab', SL[0], x + 1.9, Q + 1.35, z, 3, 1, 1.8);
    for (let i = 0; i < 5; i++) darkArch(x + 0.85 + i * 0.52, Q + 0.35, z + 0.77, 0.22, 0.75, '#5b6f86');
    kit.cyl(0.12, 0.5, s, x + 2.9, Q + 2.2, z);
    kit.spire(0.16, 1.1, s, x + 2.9, Q + 2.7, z);
  }
  [[0.028, 1.7, 1.8, 2]].forEach(([f, w, h, k]) =>
    kit.house(town(f), Q, -15.6, w, h, 1.5, W[k], { kind: 'man', rh: 0.9, dorm: 2 }),
  );

  // castle bridge, Bock and its casemates
  castleBridge(town(0.495), town(0.562), Q - 0.35, -14.4, 3);
  {
    const x = town(0.578);
    const z = -14.4;
    const y = Q - 0.45;
    kit.cyl(0.75, 1.5, '#c4b08a', x, y, z);
    kit.cyl(0.5, 1, '#b7a37e', x + 0.1, y + 1.1, z - 0.1);
    [
      [-0.5, 0.2],
      [0.2, 0.6],
      [0.6, -0.1],
    ].forEach(([a, b], i) => kit.box(0.3, 0.3 + i * 0.12, 0.3, '#c4b08a', x + a, y + 1.45, z + b));
  }
  [
    [0.566, 1.7],
    [0.578, 1.55],
    [0.59, 1.75],
    [0.572, 0.45],
    [0.584, 0.35],
  ].forEach(([f, y]) => darkArch(town(f), y, -12.42, 0.42, 0.62, '#3f352d'));
  [0.245, 0.262, 0.279, 0.345, 0.362, 0.379, 0.396].forEach((f) =>
    darkArch(town(f), 2.3, -13.22, 0.5, 0.75, '#51463b'),
  );

  // the Grund: slate roofs in rows between the rock and the Alzette
  const slope = addPolygon(
    [
      [0, -1.2],
      [4.6, -1.2],
      [4.6, -1],
      [0, 0.35],
    ],
    0,
    '#86b570',
    town(0.5) - town(0.2),
  );
  slope.rotation.y = -Math.PI / 2;
  slope.position.set(town(0.5), 0, -13.5);
  slope.position.x = town(0.5);

  [
    [-12.5, -0.05, 0.215, 0.5, 1.15],
    [-10.9, -0.5, 0.206, 0.505, 1.3],
    [-9.3, -1, 0.21, 0.49, 1.35],
  ].forEach(([z, y, a, b, h0], r) => {
    let x = town(a) + r * 0.5;
    let i = r;
    const end = town(b);
    while (x < end) {
      const w = 1.15 + random() * 0.75;
      const h = h0 + random() * 0.55;
      const gap = random() < 0.2;
      if (gap) kit.tree(x + 0.4, y, z + 0.2, 0.75 + random() * 0.25, hillColours[i % 4]);
      else
        kit.house(
          x + w / 2,
          y,
          z + (random() - 0.5) * 0.35,
          w,
          h,
          1.25,
          i % 9 === 4 ? '#d08d78' : W[(i * 5 + r) % 6],
          {
            rh: 0.75 + random() * 0.35,
            roof: SL[(i + r) % 3],
            kind: i % 4 === 1 ? 'man' : 'gab',
            dorm: random() < 0.45 ? 2 : 0,
            chim: random() < 0.5 ? -0.28 : 0.3,
          },
        );
      x += gap ? 0.95 : w + 0.03;
      i++;
    }
  });

  // Neumuenster abbey and St John's spire by the water
  {
    const x = town(0.548);
    const z = -9.8;
    kit.house(x, -1, z, 4.6, 1.9, 1.5, '#ecd5a2', { rh: 1.1, kind: 'hip', dorm: 5, fl: 3, n: 9 });
    kit.house(x + 2.9, -1, z - 0.6, 1.3, 1.5, 2.4, '#f3e6c8', { rh: 0.9 });
    kit.box(0.8, 3, 0.8, '#f3ead4', x - 2.7, -1, z - 0.5);
    darkArch(x - 2.7, 0.9, z - 0.09, 0.26, 0.7);
    kit.add('ball', '#434b58', x - 2.7, 2.25, z - 0.5, 0.46, 0.4, 0.46);
    kit.spire(0.3, 1.6, '#434b58', x - 2.7, 2.4, z - 0.5);
  }

  // the Alzette: in from the Petrusse valley, past the Grund, away behind the Bock
  riverBed(
    [
      [town(0.104), -18.4, -19],
      [town(0.117), -14.6, -15.4],
      [town(0.138), -11, -12.2],
      [town(0.158), -8.8, -10.3],
      [town(0.185), -6.9, -8.5],
      [town(0.23), -5.5, -7.6],
      [town(0.33), -5.1, -7.4],
      [town(0.45), -5.3, -7.7],
      [town(0.56), -5.8, -8.2],
      [town(0.6), -7.2, -10],
      [town(0.625), -10, -13],
      [town(0.63), -15, -16],
    ],
    -0.82,
  );
  {
    const x = town(0.405);
    const z = -6.5;
    [-1, 0, 1].forEach((k) => addBox(0.9, 0.6, 0.35, '#c9b891', x, -0.7, z + k * 1.1));
    addBox(1.1, 0.22, 3.4, '#d8c9a4', x, -0.35, z);
    [-1, 1].forEach((k) => addBox(0.1, 0.22, 3.4, '#e4d8b8', x + k * 0.5, -0.14, z));
  }

  // green everywhere: valley, foot of the rock, ivy, squares
  for (let i = 0; i < 30; i++) {
    const f = 0.012 + random() * 0.185;
    const z = -8.6 - random() * 8;
    if (f > 0.09 && (f < 0.145 || z > -13.6)) continue;
    kit.tree(town(f), -1, z, 0.85 + random() * 0.6, hillColours[(random() * 4) | 0]);
  }
  [
    [0.055, -11.2, 1.2],
    [0.072, -12.6, 1.3],
    [0.088, -10.4, 1],
    [0.135, -17.6, 1.5],
    [0.152, -16.8, 1.3],
    [0.168, -13.4, 1.25],
    [0.182, -12, 1.1],
    [0.194, -10.8, 1.2],
  ].forEach(([f, z, k], i) => kit.tree(town(f), -1, z, k, hillColours[i % 4]));
  [
    [0.222, -13],
    [0.27, -12.9],
    [0.33, -12.8],
    [0.41, -12.8],
    [0.475, -12.7],
    [0.5, -12.4],
    [0.515, -12.5],
    [0.54, -12.2],
    [0.612, -11.8],
    [0.62, -13.5],
  ].forEach(([f, z], i) =>
    kit.tree(town(f), -0.1 - (f > 0.5 ? 0.9 : 0), z, 1.25 + (i % 3) * 0.2, hillColours[i % 4]),
  );
  [
    [0.205, -13.6],
    [0.236, -14.4],
    [0.297, -14],
    [0.345, -14.2],
    [0.42, -13.9],
    [0.486, -14],
    [0.497, -15],
    [0.04, -14.4],
    [0.016, -14.6],
  ].forEach(([f, z], i) => kit.tree(town(f), Q, z, 0.62 + (i % 3) * 0.13, hillColours[i % 4]));
  for (let i = 0; i < 16; i++) {
    const f = 0.21 + i * 0.0185;
    const y = 0.9 + random() * 2.2;
    kit.add(
      'ball',
      hillColours[i % 4],
      town(f),
      y,
      -13.15,
      0.5 + random() * 0.5,
      0.35 + random() * 0.4,
      0.28,
    );
  }
  for (let i = 0; i < 9; i++)
    kit.tree(
      town(0.2 + i * 0.045 + random() * 0.02),
      -1,
      -4.5 - random() * 0.2,
      0.5 + random() * 0.2,
      hillColours[i % 4],
    );

  // across the red bridge: Kirchberg
  const bz = -19.9;
  const bt = 5.35;
  const bx0 = kirchberg(0.618);
  const bx1 = kirchberg(0.762);
  const nr = (x, z, h) => h > 2.6 && Math.abs(z - bz) < 1.15;
  plateau(kit, kirchberg(0.59), bx0 + 0.9, -17.4, -23, bt - 0.02, 2.2, 1.5, hillColours, 3, nr);
  plateau(
    kit,
    bx1 - 0.9,
    kirchberg(0.87),
    -17.4,
    -23,
    bt - 0.02,
    1.5,
    3.4,
    hillColours,
    8,
    (x, z, h) => nr(x, z, h) || (h > 2.6 && z < -20.4 && x > kirchberg(0.775) && x < kirchberg(0.83)),
  );
  charlotte(kit, bx0, bx1, bt, bz);
  [
    [0.632, 1.5, 1.2, 0],
    [0.644, 1.3, 1.5, 2],
    [0.655, 1.6, 1.3, 4],
  ].forEach(([f, w, h, k], i) =>
    kit.house(kirchberg(f), -1, -17.2 - (i % 2) * 0.5, w, h, 1.2, W[k], {
      rh: 0.8,
      roof: SL[i % 3],
      chim: 0.3,
    }),
  );
  [
    [kirchberg(0.789), 5.2],
    [kirchberg(0.815), 5.7],
  ].forEach(([x, h]) =>
    office(x, bt - 0.05, -21.6, 1.7, h, 1.7, '#b8935a', '#4a3a2a', { fl: 0.5, inset: 0.2 }),
  );
  const plate = (x, z, t) => {
    addBox(1.8, 0.6, 0.3, '#30353c', x, -0.7, z);
    addPanel(
      x,
      -0.68,
      z + 0.16,
      1.6,
      0.38,
      (g, W, H) => {
        g.fillStyle = '#30353c';
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#f3f2ec';
        fitText(g, t, W, H, 600);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(t, W / 2, H / 2 + 3);
      },
      { res: 512, glow: 1 },
    );
  };
  const bx = (w, h, d, col, x, y, z, o) =>
    kit.add(o && o.cast === false ? 'win' : 'box', col, x, y, z, w, h, d);
  {
    const x = kirchberg(0.682);
    const z = -13;
    const h = AMAZON_FLOORS.EU * 0.6 + 0.6;
    office(x, -1, z, 5, h, 3, '#e6e5e0', '#3a4e58', { fins: 10, fl: 0.6, roof: false, box: bx });
    bx(3.5, 0.25, 1.5, '#b9bcc0', x, -1 + h + 0.12, z - 0.3);
    plate(x - 1.3, z + 2.6, 'Amazon EU');
    const at = addPrism(3, 1, 2, '#9cc6e2', x, -1 + h, z - 0.2);
    at.material = new THREE.MeshStandardMaterial({
      color: '#9cc6e2',
      roughness: 0.2,
      metalness: 0.2,
      flatShading: true,
      transparent: true,
      opacity: 0.85,
    });
  }
  lux18(kirchberg(0.745), -9.4, bx, AMAZON_FLOORS.LUX18);
  amazonSign(kirchberg(0.745), 2.9, -9.1, 6);
  plate(kirchberg(0.745) - 1.9, -6.85, 'LUX18');
  reserveGround(kirchberg(0.745) - 3, kirchberg(0.745) + 3, -11, -7.6);
  lux12(kirchberg(0.82), -12.6, bx, AMAZON_FLOORS.LUX12);
  plate(kirchberg(0.82) - 1.3, -10, 'LUX12');
  reserveGround(kirchberg(0.82) - 2.7, kirchberg(0.82) + 2.7, -14.2, -11);
  lux20(kirchberg(0.965), -12.6, bx, AMAZON_FLOORS.LUX20);
  plate(kirchberg(0.965) - 1.2, -10.1, 'LUX20');
  reserveGround(kirchberg(0.965) - 2.6, kirchberg(0.965) + 2.6, -14.1, -11.1);
  lux16(kirchberg(0.9), -8.2, bx);
  addSign(kirchberg(0.965), -5.6, 'Rue Edward Steichen', '#ffffff', '#2a5a9a', 1.9, 2.4);
  {
    const a = kirchberg(0.6);
    const b = kirchberg(1.03);
    flatRect((a + b) / 2, -5.3, b - a, 1.4, '#7fae6a');
    [-0.16, 0.16].forEach((k) =>
      addBox(b - a, 0.03, 0.05, '#7b8794', (a + b) / 2, -0.96, -5.3 + k, { cast: false }),
    );
    tram(a, b - 1, -0.98, -5.3, 20, 8);
  }
  for (const f of [0.647, 0.699, 0.752, 0.784, 0.842, 0.956])
    tree(
      kirchberg(f),
      -1,
      -6.45,
      0.55 + random() * 0.15,
      'round',
      ['#6fae62', '#7bb66a'][(random() * 2) | 0],
    );
  forest(stop, kirchberg, 9, -14, -16.5, ['#5f9e5a', '#4f8f52', '#7bb66a'], 'round', 0.8, 0.5, 0.64, 1);
  kit.done();
  birds(stop, 5, '#3b3b48', 10, -10, 1.8);
  addGrass(stop, ['#6fae62', '#7bb66a', '#5f9e5a'], 520, [
    [-2.7, 4.8],
    [-4.6, -3.8],
  ]);
  addFlowers(stop, ['#ffffff', '#ffd84a'], 110);
  addMotes(stop, '#ffffff', 90, { size: 36, op: 0.55 });
}
