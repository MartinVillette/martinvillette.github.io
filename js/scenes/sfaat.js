import { random } from '../core/util.js';
import { flatMaterial, paperMaterial } from '../world/materials.js';
import { chapter } from '../world/chapter.js';
import { addMesh, isGroundFree, reserveGround } from '../world/parts.js';
import { addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds } from '../world/scenery.js';
import { addPanel } from '../world/signs.js';
import { createKit } from '../world/kit.js';
import { addAvenue, jet, truck } from '../world/vehicles.js';
import { addLabel } from '../world/street.js';
import { beam } from '../world/landmarks.js';

export function sfaatScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const hillColours = ['#6f9a4f', '#7fae5a', '#5f8a45'];
  addHills(stop, ['#b2c7b4', '#a2ba86', '#d6ba5e', '#93b45f', '#6f9445']);
  addAvenue(kit, x0 - 14, x0 + 35, -5.5, { n: 4, cross: [x0 + 9] });

  // a farmhouse at the edge of town
  kit.tls(x0 - 10, ground, -10, 4.4, 1.3, 2.1, { wall: '#e8b79c', sh: '#8fb3c9', n: 5, fl: 1, rh: 0.75 });
  kit.tls(x0 - 6.6, ground, -10.2, 2.4, 1.7, 1.9, { wall: '#f1dcc0', sh: '#8fb3c9', n: 2, fl: 2 });
  [-13.2, -12.4, -5].forEach((k, i) => {
    kit.cypress(x0 + k, ground, -9.6 - i * 0.3, 0.85);
    reserveGround(x0 + k - 0.4, x0 + k + 0.4, -10.6, -9);
  });
  kit.hedge(x0 - 12.4, x0 - 8.4, -8);
  kit.hedge(x0 - 7.6, x0 - 5.4, -8);

  // the factory
  {
    const x = x0 + 6.4;
    const z = -11;
    const W = 12;
    const n = 5;
    const w = W / n;
    const s = new THREE.Shape();
    s.moveTo(-W / 2, 0);
    s.lineTo(W / 2, 0);
    s.lineTo(W / 2, 2.1);
    for (let i = n - 1; i >= 0; i--) {
      const a = -W / 2 + i * w;
      s.lineTo(a + w, 3);
      s.lineTo(a, 2.1);
      if (i) s.lineTo(a, 3);
    }
    s.closePath();
    const sh = new THREE.Shape();
    sh.moveTo(-W / 2, 0);
    sh.lineTo(W / 2, 0);
    for (let i = n - 1; i >= 0; i--) {
      const a = -W / 2 + i * w;
      sh.lineTo(a + w, 3);
      sh.lineTo(a, 2.1);
    }
    sh.closePath();
    addMesh(
      new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }),
      '#e3e0d8',
      x,
      ground,
      z - 1.8,
    );
    reserveGround(x - W / 2, x + W / 2, z - 1.9, z + 1.9);
    for (let i = 0; i < n; i++) {
      const a = x - W / 2 + i * w;
      kit.win(0.06, 0.6, 3.2, '#7fb0cc', a + w + 0.01, ground + 2.58, z);
      beam(kit, [a, ground + 2.13, z + 1.82], [a + w, ground + 3.03, z + 1.82], 0.1, '#2d5d8a');
    }
    kit.box(W + 0.06, 0.3, 3.66, '#2d5d8a', x, ground, z);
    kit.win(W - 0.1, 0.1, 0.06, '#2d5d8a', x, ground + 2.02, z + 1.82);
    [-4.2, -1.9].forEach((k) => {
      kit.win(1.5, 1.3, 0.06, '#b9c2ca', x + k, ground + 0.65, z + 1.83);
      for (let i = 0; i < 6; i++)
        kit.win(1.5, 0.025, 0.08, '#98a3ad', x + k, ground + 0.15 + i * 0.2, z + 1.83);
      kit.win(1.64, 0.1, 0.1, '#f2b134', x + k, ground + 1.36, z + 1.84);
    });
    for (let i = 0; i < 4; i++)
      kit.win(0.72, 0.5, 0.06, '#5a7a90', x + 0.5 + i * 0.95, ground + 1.15, z + 1.83);
    kit.win(0.42, 0.85, 0.07, '#2d5d8a', x + 4.8, ground + 0.43, z + 1.83);
    addLabel(x + 2, ground + 1.72, z + 1.86, 2.2, 0.44, 'SFAAT', '#2d5d8a', '#ffffff', {
      wt: 800,
      k: 0.74,
      res: 512,
    });
    truck(kit, x - 3.9, -7.7, '#e5482f', 1);
    kit.man(x - 1.5, ground, -8.2, '#2d5d8a', 0.7, Math.PI);
    kit.man(x + 3.9, ground, -8.3, '#2d5d8a', 0.7, 0.4);
    [
      [0, 0],
      [0.62, 0],
      [0.3, 0.36],
    ].forEach(([a, b]) => kit.box(0.56, 0.34, 0.56, '#b98a5e', x + 0.9 + a, ground + b, -8.5));
    kit.flat(12.6, 2.6, '#c9c3b6', x, -7.9);
  }

  // the open workshop: the battery cooling table
  {
    const x = x0 + 23.6;
    const z = -9.4;
    const L = 9;
    kit.flat(L + 1.4, 5, '#b9b3a8', x, z + 0.1);
    kit.box(L, 3, 0.2, '#dfe2e4', x, ground, z - 2);
    [-1, 1].forEach((k) => kit.box(0.2, 3, 4, '#d3d7da', x + (k * L) / 2, ground, z));
    for (let i = 0; i <= 6; i++) {
      const a = x - L / 2 + 0.1 + (i * (L - 0.2)) / 6;
      kit.box(0.12, 3, 0.12, '#8a95a0', a, ground, z - 1.86);
    }
    [-1, 1].forEach((k) => {
      kit.box(0.2, 3, 0.2, '#2d5d8a', x + k * (L / 2 - 0.05), ground, z + 1.95);
    });
    kit.add('vault', '#c3c8cd', x, 2, z, L + 0.5, 1.05, 2.2);
    kit.box(L + 0.2, 0.22, 0.2, '#2d5d8a', x, 1.9, z + 2);
    kit.win(L - 0.6, 0.6, 0.05, '#a9d2e6', x, 1.2, z - 1.88);
    for (let i = 0; i < 9; i++)
      kit.win(0.05, 0.6, 0.07, '#8a95a0', x - L / 2 + 0.6 + (i * (L - 1.2)) / 8, 1.2, z - 1.87);
    [-2.4, 0, 2.4].forEach((k) => {
      kit.lit(1.1, 0.06, 0.2, '#fff6d8', x + k, 1.72, z + 0.2);
      kit.pole(x + k, 1.75, z + 0.2, 0.02, 0.5, '#8a95a0');
    });
    kit.box(4, 0.12, 1.6, '#9aa5b1', x, -0.16, z + 0.3);
    [
      [-1.8, -0.4],
      [1.8, -0.4],
      [-1.8, 1],
      [1.8, 1],
    ].forEach(([a, b]) => kit.box(0.12, 0.85, 0.12, '#6b7079', x + a, ground, z + b));
    kit.box(3.7, 0.06, 1.3, '#7d8894', x, -0.75, z + 0.3);
    for (let i = 0; i < 4; i++) {
      kit.box(0.7, 0.42, 0.95, '#2d5d8a', x - 1.35 + i * 0.9, -0.04, z + 0.3);
      kit.box(0.5, 0.04, 0.7, '#3f78ad', x - 1.35 + i * 0.9, 0.38, z + 0.3);
      kit.box(0.1, 0.1, 0.1, '#e5482f', x - 1.5 + i * 0.9, 0.4, z + 0.1);
      kit.box(0.1, 0.1, 0.1, '#2a2733', x - 1.2 + i * 0.9, 0.4, z + 0.1);
    }
    const lp = [
      [-1.9, 1.2],
      [1.9, 1.2],
      [1.9, -0.6],
      [-1.9, -0.6],
    ];
    const yy = 0.02;
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ].forEach(([a, b]) =>
      beam(kit, [x + lp[a][0], yy, z + lp[a][1]], [x + lp[b][0], yy, z + lp[b][1]], 0.09, '#3fb8e8'),
    );
    const n = 26;
    const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.075, 0), flatMaterial('#d6f8ff'), n);
    const d = new THREE.Object3D();
    chapter.group.add(im);
    const per = 2 * (3.8 + 1.8);
    chapter.animations.push((t) => {
      for (let i = 0; i < n; i++) {
        let s = ((t * 0.08 + i / n) % 1) * per;
        let px;
        let pz;
        if (s < 3.8) {
          px = -1.9 + s;
          pz = 1.2;
        } else if ((s -= 3.8) < 1.8) {
          px = 1.9;
          pz = 1.2 - s;
        } else if ((s -= 1.8) < 3.8) {
          px = 1.9 - s;
          pz = -0.6;
        } else {
          s -= 3.8;
          px = -1.9;
          pz = -0.6 + s;
        }
        d.position.set(x + px, yy + 0.03, z + pz);
        d.updateMatrix();
        im.setMatrixAt(i, d.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
    });
    beam(kit, [x + 1.9, yy, z + 0.3], [x + 2.8, -0.5, z + 0.3], 0.08, '#3fb8e8');
    kit.cyl(0.3, 0.6, '#e5482f', x + 2.9, ground, z + 0.3);
    kit.cyl(0.18, 0.2, '#3a3e48', x + 2.9, -0.4, z + 0.3);
    kit.box(0.8, 1.25, 0.5, '#d9dcdf', x - 3, ground, z + 0.6);
    addPanel(
      x - 3,
      -0.15,
      z + 0.86,
      0.6,
      0.42,
      (g, W, H) => {
        g.fillStyle = '#0d2a1e';
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#7dffb0';
        g.font = '600 44px Geist Mono,Consolas,monospace';
        g.fillText('24.8 °C', 22, 76);
        g.fillText('1.2 bar', 22, 140);
      },
      { glow: 1, res: 256 },
    );
    kit.box(1.8, 0.06, 0.5, '#b98a5e', x + 2.6, -0.2, z - 1.5);
    [-0.8, 0.8].forEach((k) => kit.box(0.07, 0.8, 0.4, '#6b7079', x + 2.6 + k, ground, z - 1.5));
    kit.win(1.8, 0.7, 0.05, '#6a7480', x + 2.6, 0.55, z - 1.88);
    ['#e5482f', '#f2b134', '#3fa7a0', '#e5482f', '#5b6fd6'].forEach((col, i) =>
      kit.win(0.06, 0.36, 0.06, col, x + 1.95 + i * 0.32, 0.55, z - 1.84),
    );
    kit.man(x + 1, ground, z + 1.6, '#2d5d8a', 0.78, Math.PI / 2);
    kit.man(x - 1.5, ground, z + 1.7, '#e5684f', 0.78, Math.PI / 2, { fw: 1 });
    kit.man(x - 3.3, ground, z + 1.5, '#2d5d8a', 0.78, Math.PI / 2);
  }

  // Toulouse builds planes: the apron next door
  {
    const x = x0 + 44.6;
    const z = -9.6;
    kit.flat(16.5, 7.4, '#b4b6ba', x, z);
    kit.add('win', '#f2c83a', x - 0.5, -0.97, z, 14, 0.012, 0.08);
    [-6, 6.4].forEach((k) => kit.add('win', '#f2c83a', x + k, -0.97, z, 0.08, 0.012, 5.4));
    jet(kit, x + 0.4, z, 1.25);
    kit.box(1.7, 0.1, 0.6, '#e8eaec', x + 3.2, ground, z + 1.9);
    for (let i = 0; i < 5; i++)
      kit.box(0.34, 0.2 + i * 0.2, 0.6, '#cfd4da', x + 4.1 - i * 0.3, ground, z + 1);
    kit.box(1, 0.4, 0.56, '#f2b134', x - 4.4, ground + 0.12, z + 2.4);
    kit.box(0.4, 0.3, 0.5, '#2f4252', x - 4.2, ground + 0.5, z + 2.4);
    [-0.3, 0.3].forEach((a) =>
      [-0.26, 0.26].forEach((b) =>
        kit.add('disc', '#24242a', x - 4.4 + a, -0.88, z + 2.4 + b, 0.13, 0.13, 0.08),
      ),
    );
    [
      [-3, 2.6],
      [3, 2.8],
      [-4.8, -2.2],
      [4.6, -0.4],
    ].forEach(([a, b]) => kit.add('spire', '#ff7a3a', x + a, -0.86, z + b, 0.11, 0.28, 0.11));
    kit.man(x + 3.8, ground, z + 2.5, '#ff8a3a', 0.7, Math.PI * 0.8, { up: 1 });
    kit.man(x - 3.6, ground, z + 2.9, '#ff8a3a', 0.7, 0);
    {
      const a = x + 7;
      const b = -14.6;
      kit.box(1, 4.6, 1, '#ece8df', a, ground, b);
      for (let i = 0; i < 4; i++) kit.win(0.3, 0.5, 0.05, '#5a7a90', a, -0.2 + i * 1, b + 0.51);
      kit.add('oct', '#ece8df', a, 3.75, b, 1.05, 0.3, 1.05);
      kit.add('oct', '#4f7f9a', a, 4.25, b, 1.1, 0.75, 1.1);
      kit.add('oct', '#ece8df', a, 4.72, b, 1.2, 0.2, 1.2);
      kit.pole(a, 4.8, b, 0.03, 1.1, '#e5482f');
      reserveGround(a - 0.8, a + 0.8, b - 0.8, b + 0.8);
    }
    {
      const a = x - 2.4;
      const b = -15;
      kit.box(9, 2.5, 2.4, '#dfe3e6', a, ground, b);
      kit.add('vault', '#b9c2ca', a, 1.5, b, 9.2, 0.9, 1.3);
      for (let i = 0; i < 5; i++)
        kit.win(1.5, 2, 0.06, i % 2 ? '#a9b6c2' : '#98a7b5', a - 3.2 + i * 1.6, 0, b + 1.22);
      kit.win(8.4, 0.12, 0.07, '#2d6fb0', a, 1.2, b + 1.22);
    }
  }

  // sunflowers
  {
    const P = [];
    [[55, 70, -4.5, -10.6]].forEach(([a, b, z0, z1], k) => {
      for (let z = z0; z > z1; z -= 0.62)
        for (let x = a + (Math.round(z * 10) % 2 ? 0.25 : 0); x < b; x += 0.56)
          if (isGroundFree(x0 + x, z, 0.25)) P.push([x0 + x + (random() - 0.5) * 0.12, z]);
    });
    reserveGround(x0 + 55, x0 + 70, -10.6, -4.4);
    const M = (g, col) => new THREE.InstancedMesh(g, paperMaterial(col), P.length);
    const st = M(new THREE.CylinderGeometry(0.03, 0.03, 1, 5), '#5f8a3a');
    const hd = M(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 10), '#f6c52e');
    const ct = M(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 8), '#5a3a1e');
    const lf = M(new THREE.BoxGeometry(0.3, 0.03, 0.13), '#6f9a45');
    const d = new THREE.Object3D();
    P.forEach(([x, z], i) => {
      const h = 0.72 + random() * 0.24;
      d.scale.set(1, h, 1);
      d.rotation.set(0, 0, 0);
      d.position.set(x, -1 + h / 2, z);
      d.updateMatrix();
      st.setMatrixAt(i, d.matrix);
      d.scale.set(1, 1, 1);
      d.position.set(x, -1 + h * 0.5, z);
      d.rotation.set(0, i, 0.3);
      d.updateMatrix();
      lf.setMatrixAt(i, d.matrix);
      d.position.set(x, -1 + h + 0.05, z + 0.05);
      d.rotation.set(Math.PI / 2 - 0.25, 0, 0);
      d.updateMatrix();
      hd.setMatrixAt(i, d.matrix);
      d.position.z += 0.03;
      d.updateMatrix();
      ct.setMatrixAt(i, d.matrix);
    });
    [st, lf, hd, ct].forEach((m) => {
      m.castShadow = m !== ct;
      m.receiveShadow = true;
      m.frustumCulled = false;
      chapter.group.add(m);
    });
  }
  kit.tls(x0 + 62.6, ground, -13.2, 4.2, 1.35, 2, { wall: '#dd9f82', sh: '#f3e7d2', n: 5, fl: 1 });
  kit.tls(x0 + 66, ground, -13.4, 2.3, 1.9, 1.9, { wall: '#f1dcc0', sh: '#86a88f', n: 2, fl: 2 });
  [59.4, 60, 68].forEach((k) => {
    kit.cypress(x0 + k, ground, -12.6, 0.95);
    reserveGround(x0 + k - 0.4, x0 + k + 0.4, -13, -12.2);
  });
  kit.woods(34, x0 - 21, x0 + 70, -14.8, -17.3, hillColours, { s: 0.95, v: 0.5 });
  kit.woods(7, x0 - 21, x0 - 14.8, -7.4, -13.5, hillColours, { s: 1 });
  kit.woods(4, x0 + 29.4, x0 + 35.6, -7.6, -13.5, hillColours, { s: 0.95 });
  kit.woods(4, x0 + 53.4, x0 + 54.8, -5, -14, hillColours, { s: 0.7, v: 0.2, kind: 'plat' });
  kit.done();
  birds(stop, 4, '#3b3b48', 10.8, -20, 1.5);
  addGrass(stop, ['#8fb35a', '#9fbf6a', '#7a9a4a'], 560);
  addMotes(stop, '#fff2c0', 110, { size: 36, op: 0.6 });
}
