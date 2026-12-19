import { clamp, hash, smoothstep } from '../core/util.js';
import { flatMaterial, paperMaterial } from '../world/materials.js';
import { chapter } from '../world/chapter.js';
import { reserveGround } from '../world/parts.js';
import { addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds } from '../world/scenery.js';
import { addPanel } from '../world/signs.js';
import { createKit } from '../world/kit.js';
import { addBillboard, addLabel } from '../world/street.js';
import { beam, courier, dpad, robot } from '../world/landmarks.js';

export function simScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const hillColours = ['#6f8a4a', '#7f9a5a', '#5f7f45'];
  addHills(stop, ['#b0abd0', '#a7ad8c', '#92a568', '#b3ab68', '#938a52']);

  // wildfire: a cellular automaton on a forest, running live
  {
    const n = 26;
    const m = 8;
    const s = 0.84;
    const ax = x0 + 2.6;
    const az = -11.2;
    const N = n * m;
    const tree = [];
    const col = new THREE.Color();
    const dry = new THREE.Color('#cfc08a');
    const A = new THREE.Color('#e5672f');
    const Bk = new THREE.Color('#4a433e');
    const D = new THREE.Object3D();
    kit.flat(n * s + 0.5, m * s + 0.5, '#8f8a6a', ax + ((n - 1) * s) / 2, az + ((m - 1) * s) / 2, -0.988);
    const tile = new THREE.InstancedMesh(
      new THREE.BoxGeometry(s * 0.93, 0.05, s * 0.93),
      new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.95, flatShading: true }),
      N,
    );
    const tk = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.04, 0.07, 0.9, 5),
      paperMaterial('#4a3628'),
      N,
    );
    const lf = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.34, 0.95, 6),
      new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.95, flatShading: true }),
      N,
    );
    const fl = new THREE.InstancedMesh(new THREE.ConeGeometry(0.2, 0.8, 6), flatMaterial('#ff9a3a'), N);
    const f2 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.11, 0.5, 6), flatMaterial('#ffe27a'), N);
    [tile, tk, lf, fl, f2].forEach((q) => {
      q.frustumCulled = false;
      q.receiveShadow = true;
      chapter.group.add(q);
    });
    tk.castShadow = lf.castShadow = true;
    const gc = [0, 1, 2].map((i) => new THREE.Color(['#4f7a3f', '#5f8a45', '#6f9a4a'][i]));
    for (let k = 0; k < N; k++) {
      const i = k % n;
      const j = (k / n) | 0;
      const has = hash(k * 1.7) > 0.16;
      tree.push({
        has,
        x: ax + i * s + (hash(k) - 0.5) * 0.18,
        z: az + j * s + (hash(k + 50) - 0.5) * 0.18,
        h: 0.8 + hash(k + 9) * 0.45,
        g: gc[k % 3],
      });
      D.position.set(ax + i * s, -0.96, az + j * s);
      D.scale.set(1, 1, 1);
      D.updateMatrix();
      tile.setMatrixAt(k, D.matrix);
      D.position.set(tree[k].x, -0.6, tree[k].z);
      D.scale.setScalar(has ? 1 : 0);
      D.updateMatrix();
      tk.setMatrixAt(k, D.matrix);
    }

    const T0 = new Float32Array(N).fill(1e9);
    const Q = [[0, 3 * n + 1]];
    T0[3 * n + 1] = 0;
    while (Q.length) {
      Q.sort((a, b) => a[0] - b[0]);
      const [t, k] = Q.shift();
      if (t > T0[k]) continue;
      const i = k % n;
      const j = (k / n) | 0;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          if (!a && !b) continue;
          const p = i + a;
          const q = j + b;
          if (p < 0 || q < 0 || p >= n - 4 || q >= m) continue;
          const e = q * n + p;
          if (!tree[e].has) continue;
          const dt = (0.75 - 0.32 * a) * Math.hypot(a, b) * (0.7 + hash(e + k) * 1.1);
          if (t + dt < T0[e]) {
            T0[e] = t + dt;
            Q.push([t + dt, e]);
          }
        }
    }
    const TM = 30;
    chapter.animations.push((t) => {
      const u = t % TM;
      const re = smoothstep(clamp((u - 25.5) / 4, 0, 1));
      for (let k = 0; k < N; k++) {
        const q = tree[k];
        const a = u - 1.2 - T0[k] * 0.95;
        const burn = a > 0 && a < 3.4 ? Math.sin(clamp(a / 3.4, 0, 1) * Math.PI) : 0;
        const dead = smoothstep(clamp((a - 0.6) / 2, 0, 1)) * (1 - re);
        col
          .copy(dry)
          .lerp(A, burn * 0.8)
          .lerp(Bk, dead * 0.9);
        tile.setColorAt(k, col);
        if (!q.has) {
          if (u < 0.1) {
            D.scale.setScalar(0);
            D.updateMatrix();
            [lf, fl, f2].forEach((z) => z.setMatrixAt(k, D.matrix));
          }
          D.scale.setScalar(0);
          D.position.set(0, -9, 0);
          D.updateMatrix();
          lf.setMatrixAt(k, D.matrix);
          fl.setMatrixAt(k, D.matrix);
          f2.setMatrixAt(k, D.matrix);
          continue;
        }
        const g = q.h * (1 - dead * 0.92);
        D.position.set(q.x, -0.62 + 0.47 * g, q.z);
        D.rotation.set(0, k, 0);
        D.scale.set(g, g, g);
        D.updateMatrix();
        lf.setMatrixAt(k, D.matrix);
        col
          .copy(q.g)
          .lerp(A, burn * 0.6)
          .lerp(Bk, dead);
        lf.setColorAt(k, col);
        const f = burn * (1 + 0.22 * Math.sin(t * 9 + k) + 0.12 * Math.sin(t * 14 + k * 2));
        D.position.set(q.x + 0.05, -0.95 + 0.4 * f, q.z + 0.1);
        D.scale.set(burn * 1.15, f * 1.1, burn * 1.15);
        D.updateMatrix();
        fl.setMatrixAt(k, D.matrix);
        D.position.set(q.x + 0.1, -0.95 + 0.25 * f, q.z + 0.22);
        D.updateMatrix();
        f2.setMatrixAt(k, D.matrix);
      }
      [lf, fl, f2].forEach((z) => (z.instanceMatrix.needsUpdate = true));
      tile.instanceColor.needsUpdate = true;
      lf.instanceColor.needsUpdate = true;
    });

    // a fire engine at the firebreak, and the map the model is checked against
    const tx = x0 + 26.6;
    const tz = -8.4;
    kit.flat(5, 6.6, '#c9b98f', tx, -8.2);
    kit.box(2.5, 0.72, 0.86, '#d9382c', tx, -0.78, tz);
    kit.win(2.52, 0.1, 0.88, '#f4f1ea', tx, -0.48, tz);
    kit.box(0.7, 0.34, 0.82, '#d9382c', tx - 0.86, -0.08, tz);
    kit.win(0.04, 0.26, 0.7, '#2f4252', tx - 1.24, 0.06, tz);
    kit.win(0.5, 0.24, 0.84, '#2f4252', tx - 0.9, 0.08, tz);
    kit.lit(0.3, 0.1, 0.6, '#4f9aff', tx - 0.86, 0.26, tz);
    beam(kit, [tx - 0.3, 0.06, tz], [tx + 1.5, 0.34, tz], 0.12, '#cfd4dc');
    for (let i = 0; i < 7; i++) kit.box(0.04, 0.05, 0.3, '#8a919c', tx - 0.2 + i * 0.25, 0.12 + i * 0.04, tz);
    [-0.85, 0.8].forEach((a) =>
      [-0.38, 0.38].forEach((b) => kit.add('disc', '#24242a', tx + a, -0.8, tz + b, 0.2, 0.2, 0.12)),
    );
    kit.man(tx - 1.9, ground, tz + 1.1, '#e8b23a', 0.74, Math.PI, { fw: 1, hair: '#d9382c' });
    kit.man(tx - 1.7, ground, tz - 1.2, '#e8b23a', 0.74, Math.PI, { hair: '#d9382c' });
    addBillboard(
      kit,
      x0 + 27.2,
      -5.2,
      2.2,
      1.5,
      (g, W, H) => {
        g.fillStyle = '#20262c';
        g.fillRect(0, 0, W, H);
        for (let j = 0; j < 9; j++)
          for (let i = 0; i < 15; i++) {
            const d = Math.hypot((i - 6) / 5, (j - 4) / 3);
            g.fillStyle =
              d < 0.6 + hash(i + j * 7) * 0.3
                ? '#3a3430'
                : d < 1.05
                  ? '#e5672f'
                  : hash(i * 3 + j) > 0.3
                    ? '#4f7a3f'
                    : '#8a8a5a';
            g.fillRect(W * (0.04 + i * 0.062), H * (0.06 + j * 0.082), W * 0.056, H * 0.074);
          }
        g.fillStyle = '#fff';
        g.font = `600 ${H * 0.1}px Geist,Arial,sans-serif`;
        g.fillText('72 % vs NASA FIRMS', W * 0.05, H * 0.93);
      },
      { lift: 0.5, frame: '#3a3e48', leg: '#6b7079' },
    );
  }

  // drones: from the depot to the pads, over the rooftops
  {
    const x = x0 + 38.4;
    kit.flat(16, 1, '#cfc3a6', x, -6.2);
    kit.box(3, 1.5, 2.2, '#dfe3e6', x - 5.8, ground, -9.6);
    kit.box(3.1, 0.14, 2.3, '#3f6f9a', x - 5.8, 0.5, -9.6);
    kit.win(1.3, 1.05, 0.05, '#a9b4be', x - 6.2, -0.45, -8.47);
    for (let i = 0; i < 4; i++) kit.win(1.3, 0.02, 0.07, '#8a96a2', x - 6.2, -0.8 + i * 0.24, -8.46);
    addLabel(x - 4.95, -0.1, -8.46, 0.8, 0.28, 'DEPOT', '#3f6f9a', '#ffffff');
    [-0.8, 0.8].forEach((k) => dpad(kit, x - 5.8 + k, 0.64, -9.6));
    [0, 0.5].forEach((k, i) => kit.box(0.4, 0.32, 0.4, '#c99a6c', x - 4 + k * 0.9, ground, -8.2 - i * 0.1));
    const hs = [
      [-1.6, -9.4, 2.6, 1.05, '#f1dcc0'],
      [2.2, -9.6, 2.8, 1.9, '#e8b79c'],
      [6, -9.4, 2.6, 1.05, '#efe3c8'],
      [0.4, -13, 2.8, 1.9, '#dd9f82'],
      [4.6, -13.2, 2.7, 1.9, '#f4e4cc'],
    ];
    hs.forEach(([a, z, w, h, wl], i) => {
      kit.tls(x + a, ground, z, w, h, 1.9, { wall: wl, sh: ['#8fb3c9', '#86a88f', '#b3604e'][i % 3] });
    });
    const pads = [
      [-1.6, -7.3],
      [2.2, -7.3],
      [6, -7.3],
    ];
    pads.forEach(([a, z], i) => {
      dpad(kit, x + a, ground, z);
      kit.man(x + a + 0.85, ground, z + 0.1, ['#e5684f', '#5b6fd6', '#6f9e5a'][i], 0.68, Math.PI, {
        up: i === 1,
      });
    });
    courier([x - 6.6, 0.7, -9.6], [x - 1.6, -0.94, -7.3], 2.2, 17, 0, '#ff5a4a');
    courier([x - 5, 0.7, -9.6], [x + 2.2, -0.94, -7.3], 3.1, 20, 7, '#58d68d');
    courier([x - 5.8, 0.7, -9.2], [x + 6, -0.94, -7.3], 3.9, 24, 13, '#4f9aff');
    [
      [-3.6, -11.6],
      [4.1, -9],
      [8, -11],
      [-3.2, -7.6],
    ].forEach(([a, z], i) => {
      kit.tree(x + a, ground, z, 0.85, hillColours[i % 3]);
      reserveGround(x + a - 0.7, x + a + 0.7, z - 0.7, z + 0.7);
    });
  }

  // markets: the exchange, its agents and its candles
  {
    const x = x0 + 54.4;
    const z = -12.4;
    const c1 = '#efe6d2';
    const c2 = '#dccfb2';
    kit.box(8.4, 0.2, 3.8, c2, x, ground, z + 0.4);
    kit.box(8, 0.2, 3.4, c2, x, -0.8, z + 0.3);
    kit.box(7.4, 2.3, 2.2, c1, x, -0.6, z - 0.4);
    for (let i = 0; i < 8; i++) {
      const a = x - 3.4 + (i * 6.8) / 7;
      kit.cyl(0.17, 2, c1, a, -0.5, z + 1.35);
      kit.box(0.44, 0.12, 0.44, c2, a, -0.6, z + 1.35);
      kit.box(0.44, 0.12, 0.44, c2, a, 1.5, z + 1.35);
    }
    kit.box(7.6, 0.42, 3.2, c1, x, 1.62, z + 0.1);
    kit.box(7.8, 0.1, 3.4, c2, x, 2.02, z + 0.1);
    kit.tri(7.6, 1.15, 3.2, c1, x, 2.1, z + 0.1);
    kit.disc(0.3, 0.05, '#d2a548', x, 2.5, z + 1.72);
    addLabel(x, 1.83, z + 1.72, 2.2, 0.3, 'BOURSE', '#efe6d2', '#6a5a42', { wt: 800, k: 0.8, res: 512 });
    for (let i = 0; i < 7; i++)
      kit.win(0.5, 1.4, 0.05, i === 3 ? '#7a4a34' : '#5f7286', x - 2.92 + i * 0.972, 0.25, z + 0.72);
    const tk = addPanel(x, -0.2 - 0.02, z + 2.32, 7.4, 0.3, () => {}, { glow: 1, res: 1024 });
    const tx = tk.userData.tex;
    const { g, cv } = tx.userData;
    let ac = 1;
    const dr = (t) => {
      const W = cv.width;
      const H = cv.height;
      g.fillStyle = '#14181f';
      g.fillRect(0, 0, W, H);
      g.font = `600 ${H * 0.62}px "Geist Mono",Consolas,monospace`;
      g.textBaseline = 'middle';
      const S = 'BUY ▲   HOLD   SELL ▼   AGENT 1 ▲   AGENT 2 ▼   AGENT 3 ▲   ';
      const w = g.measureText(S).width;
      for (let k = -1; k * w < W + w; k++) {
        let a = k * w - ((t * 40) % w);
        for (const p of S.split(/(?<=[▲▼])/)) {
          g.fillStyle = /▲/.test(p) ? '#58d68d' : /▼/.test(p) ? '#ff7a6a' : '#e9e2d0';
          g.fillText(p, a, H * 0.54);
          a += g.measureText(p).width;
        }
      }
      tx.needsUpdate = true;
    };
    dr(0);
    chapter.animations.push((t, dt) => {
      ac += dt;
      if (ac > 0.06) {
        ac = 0;
        dr(t);
      }
    });
    kit.box(7.6, 0.4, 0.12, '#2a2f3a', x, -0.42, z + 2.24);
    kit.box(7.6, 0.6, 0.1, c2, x, ground, z + 2.22);
    kit.flat(9.4, 2.6, '#d9cdb0', x, -8);
    [-2.7, -0.9, 0.9, 2.7].forEach((k, i) => {
      kit.box(1.1, 0.06, 0.5, '#c99a6c', x + k, -0.52, -7.6);
      [-0.48, 0.48].forEach((q) => kit.box(0.06, 0.46, 0.42, '#8a6a4a', x + k + q, ground, -7.6));
      robot(kit, x + k - 0.15, -8.3, ['#5b6fd6', '#e5684f', '#2f8a5a', '#f2b134'][i], -Math.PI / 2);
      kit.box(0.62, 0.4, 0.05, '#22262e', x + k + 0.1, -0.44, -7.62);
      addPanel(
        x + k + 0.1,
        -0.24,
        -7.585,
        0.54,
        0.32,
        (g2, W, H) => {
          g2.fillStyle = '#12202a';
          g2.fillRect(0, 0, W, H);
          g2.strokeStyle = i % 2 ? '#ff7a6a' : '#58d68d';
          g2.lineWidth = 8;
          g2.beginPath();
          for (let q = 0; q <= 8; q++) {
            const v = H * (0.5 + (i % 2 ? 1 : -1) * (q - 4) * 0.07 + (hash(i * 9 + q) - 0.5) * 0.2);
            if (q) g2.lineTo((q * W) / 8, v);
            else g2.moveTo(0, v);
          }
          g2.stroke();
        },
        { glow: 1, res: 128 },
      );
    });

    // candles that move like a live chart
    const n = 14;
    const cx = x0 + 60.6;
    const cz = -7.4;
    const s = 0.62;
    const D = new THREE.Object3D();
    const up = new THREE.Color('#3fb57a');
    const dn = new THREE.Color('#e5604f');
    const cc = new THREE.Color();
    kit.box(n * s + 0.8, 0.3, 1.3, '#3a4250', cx + (n * s) / 2 - s / 2, ground, cz);
    kit.box(n * s + 0.8, 0.05, 1.34, '#e9e2d0', cx + (n * s) / 2 - s / 2, -0.7, cz);
    kit.box(n * s + 0.7, 4.2, 0.14, '#232a38', cx + (n * s) / 2 - s / 2, -0.7, cz - 0.42);
    for (let i = 0; i < 5; i++)
      kit.win(n * s + 0.5, 0.03, 0.04, '#3f4a5f', cx + (n * s) / 2 - s / 2, -0.2 + i * 0.75, cz - 0.33);
    [-1, 1].forEach((k) =>
      kit.box(
        0.16,
        4.5,
        0.2,
        '#3a4250',
        cx + (n * s) / 2 - s / 2 + k * ((n * s) / 2 + 0.3),
        ground,
        cz - 0.5,
      ),
    );
    const bd = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.4, 1, 0.4),
      new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.9, flatShading: true }),
      n,
    );
    const wk = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 1, 0.06), paperMaterial('#f4efe2'), n);
    bd.castShadow = wk.castShadow = true;
    bd.frustumCulled = wk.frustumCulled = false;
    chapter.group.add(bd, wk);
    const P = (i, t) =>
      1.5 +
      i * 0.09 +
      0.55 * Math.sin(i * 0.75 + t * 0.22) +
      0.32 * Math.sin(i * 1.9 - t * 0.37) +
      0.16 * Math.sin(i * 3.7 + t * 0.6);
    chapter.animations.push((t) => {
      for (let i = 0; i < n; i++) {
        const o = P(i, t) - 0.65;
        const e = P(i + 1, t) - 0.65;
        const lo = Math.min(o, e);
        const h = Math.max(0.08, Math.abs(e - o));
        const px = cx + i * s;
        D.position.set(px, lo + h / 2 - 0.2, cz);
        D.scale.set(1, h, 1);
        D.updateMatrix();
        bd.setMatrixAt(i, D.matrix);
        cc.copy(dn).lerp(up, smoothstep(clamp((e - o) / 0.12 + 0.5, 0, 1)));
        bd.setColorAt(i, cc);
        const a = 0.22 + 0.12 * Math.sin(i * 2.3 + t * 0.5);
        D.position.set(px, lo + h / 2 - 0.2 + 0.05, cz);
        D.scale.set(1, h + a * 2, 1);
        D.updateMatrix();
        wk.setMatrixAt(i, D.matrix);
      }
      bd.instanceMatrix.needsUpdate = wk.instanceMatrix.needsUpdate = bd.instanceColor.needsUpdate = true;
    });
    kit.man(cx + 1.2, ground, -5.9, '#3f4f66', 0.7, Math.PI / 2);
    kit.man(cx + 1.9, ground, -5.8, '#e9a0b0', 0.7, Math.PI / 2);
  }
  kit.woods(20, x0, x0 + 70, -14.6, -17.3, hillColours, { s: 0.95, v: 0.5 });
  kit.woods(5, x0 + 45.6, x0 + 49.6, -6.4, -13, hillColours, { s: 0.85 });
  kit.woods(6, x0 + 63, x0 + 70, -9.6, -14, hillColours, { s: 0.95 });
  kit.woods(3, x0 + 24.4, x0 + 30, -11.8, -13.6, hillColours, { s: 0.8 });
  kit.done();
  birds(stop, 3, '#3b3b48', 10.8, -20, 1.4);
  addGrass(stop, ['#a8a45e', '#9a9c54', '#8f9a50'], 460);
  addMotes(stop, '#ffe8c8', 110, { size: 40, op: 0.6 });
}
