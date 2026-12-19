import { CHAPTER_WIDTH, TAU } from '../core/config.js';
import { hash } from '../core/util.js';
import { paperMaterial } from '../world/materials.js';
import { chapter } from '../world/chapter.js';
import { addBall, addBox, addCone, addCylinder, addGroup, addInstances, addMesh } from '../world/parts.js';
import { addHills, addMotes } from '../world/terrain.js';
import { smoke } from '../world/scenery.js';
import { addPanel, canvasTexture, drawCode } from '../world/signs.js';
import { blob, printer } from '../world/props.js';
import { tornWall } from '../world/backdrop.js';

export function deskScene(stop, along) {
  addHills(stop, ['#2c2646', '#6b4a3a', '#7a553e', '#a8784e', '#8f6542'], {
    flat: 1,
    far: (x) => -3,
    mid2: (x) => -3,
    mid1: (x) => -2,
    near: (x) => -0.4,
    step: { far: 2, mid2: 2, mid1: 2, near: 2 },
  });
  const zW = -12.5;
  tornWall(stop.x0 - 5.5, stop.x1 + 3.5, -1.2, 16, zW, 0.4, '#3a3352');
  addBox(CHAPTER_WIDTH + 7, 0.5, 0.6, '#2c2742', stop.x0 + CHAPTER_WIDTH / 2 - 1, -0.75, zW + 0.4);
  {
    const x = along(0.52);
    const y = 5.6;
    addBox(10.6, 5.8, 0.3, '#efe8dc', x, y, zW + 0.3);
    addPanel(
      x,
      y,
      zW + 0.48,
      10,
      5.2,
      (g, W, H) => {
        const gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, '#1c2350');
        gr.addColorStop(0.6, '#6b4a7a');
        gr.addColorStop(1, '#f0a070');
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
        for (let i = 0; i < 40; i++) {
          const bx = (i * W) / 40;
          const bh = H * (0.12 + hash(i) * 0.3);
          g.fillStyle = '#241a38';
          g.fillRect(bx, H - bh, W / 40 + 1, bh);
          for (let j = 0; j < 6; j++)
            if (hash(i * 7 + j) > 0.55) {
              g.fillStyle = '#ffd27a';
              g.fillRect(bx + 4 + (j % 2) * 10, H - bh + 8 + j * 14, 5, 6);
            }
        }
        for (let i = 0; i < 50; i++) {
          g.fillStyle = 'rgba(255,255,255,.8)';
          g.fillRect(hash(i + 3) * W, hash(i + 9) * H * 0.45, 2, 2);
        }
      },
      { glow: 1, res: 1024 },
    );
    addBox(0.18, 5.2, 0.1, '#efe8dc', x, y, zW + 0.55);
    addBox(10, 0.18, 0.1, '#efe8dc', x, y, zW + 0.55);
  }
  {
    const x = along(0.88);
    const y = 4.4;
    const z = zW + 0.75;
    addBox(7, 0.16, 1.1, '#d9c4a0', x, y, z);
    [
      [-2.8, '#e5482f'],
      [-2.2, '#3fa7a0'],
      [-1.6, '#f2b134'],
    ].forEach(([dx, col]) => {
      const r = addCylinder(0.36, 0.36, 0.42, 16, col, x + dx, y + 0.45, z);
      r.rotation.x = Math.PI / 2;
      addCylinder(0.12, 0.12, 0.44, 10, '#2a2733', x + dx, y + 0.45, z).rotation.x = Math.PI / 2;
    });
    addCylinder(0.3, 0.24, 0.5, 10, '#e9e2d6', x + 0.4, y + 0.33, z);
    blob(x + 0.4, y + 0.85, z, 0.42, '#5f9e5a');
    blob(x + 0.6, y + 1.1, z + 0.1, 0.28, '#6fae62');
    addBox(0.5, 0.7, 0.4, '#5b6fd6', x + 1.8, y + 0.43, z);
    addBall(0.22, '#f1c7a5', x + 1.8, y + 0.95, z);
    addBox(1.2, 0.9, 0.12, '#2a2733', x + 2.8, y + 0.53, z - 0.3);
  }
  const strip = (x0, x1, y, z) => {
    const n = Math.floor((x1 - x0) / 0.22);
    const im = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.09, 0.05, 0.05),
      new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      n,
    );
    const d = new THREE.Object3D();
    const cc = new THREE.Color();
    chapter.group.add(im);
    addBox(x1 - x0, 0.06, 0.08, '#f4f1e8', (x0 + x1) / 2, y, z - 0.03, { cast: false });
    for (let i = 0; i < n; i++) {
      d.position.set(x0 + i * 0.22, y, z + 0.02);
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
      im.setColorAt(i, cc.setHSL(i / n, 1, 0.6));
    }
    const gt = canvasTexture(64, 256, (g, W, H) => {
      const gr = g.createLinearGradient(0, H, 0, 0);
      gr.addColorStop(0, 'rgba(255,255,255,.95)');
      gr.addColorStop(0.25, 'rgba(255,255,255,.45)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    });
    const wash = [];
    const N = Math.ceil((x1 - x0) / 2.2);
    for (let i = 0; i < N; i++) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(4.6, 6),
        new THREE.MeshBasicMaterial({
          map: gt,
          color: '#ff66cc',
          transparent: true,
          opacity: 0.4,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      m.position.set(x0 + 1.1 + i * 2.2, y + 2.95, zW + 0.22);
      chapter.group.add(m);
      wash.push(m);
    }
    chapter.animations.push((t) => {
      for (let i = 0; i < n; i++) im.setColorAt(i, cc.setHSL((((i / n) * 1.5 - t * 0.08) % 1) + 1, 1, 0.6));
      im.instanceColor.needsUpdate = true;
      wash.forEach((m, i) => m.material.color.setHSL((((i / N) * 1.5 - t * 0.08) % 1) + 1, 1, 0.55));
    });
  };
  strip(stop.x0 - 4, stop.x1 + 2, -0.45, zW + 0.72);
  {
    const x = along(0.28);
    const z = -9.4;
    addBox(1.9, 0.06, 1.1, '#26262c', x, -0.97, z + 0.2);
    addBox(0.3, 2.1, 0.22, '#2b2b33', x, 0.05, z - 0.1);
    addBox(0.6, 0.5, 0.3, '#2b2b33', x, 1.05, z - 0.12);
    addBox(7.6, 4.3, 0.28, '#17181d', x, 3.1, z);
    addBox(7.7, 0.18, 0.3, '#202128', x, 0.98, z + 0.02);
    addPanel(
      x,
      3.12,
      z + 0.15,
      7.3,
      4,
      drawCode('lights.ino', [
        [
          ['#include ', '#c792ea'],
          ['<FastLED.h>', '#7fdc8a'],
        ],
        [
          ['CRGB ', '#82aaff'],
          ['leds[', '#d6deeb'],
          ['120', '#f78c6c'],
          ['];', '#d6deeb'],
        ],
        '',
        [
          ['void ', '#c792ea'],
          ['loop', '#82aaff'],
          ['() {', '#d6deeb'],
        ],
        [
          ['  fill_rainbow', '#82aaff'],
          ['(leds, 120, hue++);', '#d6deeb'],
        ],
        [
          ['  FastLED.', '#d6deeb'],
          ['show', '#82aaff'],
          ['();', '#d6deeb'],
        ],
        [['}', '#d6deeb']],
      ]),
      { glow: 1, res: 1024 },
    );
    const gl = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 5.5),
      new THREE.MeshBasicMaterial({
        color: '#6a8cff',
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    gl.position.set(x, 3.1, z - 0.3);
    chapter.group.add(gl);
  }
  {
    const x = along(0.28);
    const z = -5.8;
    addBox(9, 0.03, 3.4, '#23232b', x, -0.985, z);
    addBox(4.6, 0.2, 1.6, '#2e2e36', x - 0.6, -0.88, z);
    const keys = [];
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 15; i++) keys.push([x - 2.65 + i * 0.29, -0.73, z - 0.56 + j * 0.28, 1]);
    addInstances(new THREE.BoxGeometry(0.24, 0.1, 0.23), paperMaterial('#e9e6df'), keys);
    addBox(0.6, 0.11, 0.23, '#e5482f', x + 1.4, -0.73, z + 0.56);
    const ms = addBall(0.28, '#e9e6df', x + 2.8, -0.86, z + 0.1);
    ms.scale.set(0.75, 0.42, 1.15);
  }
  {
    const x = along(0.53);
    const z = -8.6;
    const w = 2;
    const h = 4.2;
    const d = 3.8;
    const g = addGroup(x, -1, z);
    addBox(w, h, d, '#1c1d22', 0, h / 2 + 0.12, 0, { p: g });
    [
      [-0.8, -1.6],
      [0.8, -1.6],
      [-0.8, 1.6],
      [0.8, 1.6],
    ].forEach(([fx, fz]) => addBox(0.25, 0.12, 0.25, '#111', fx, 0.06, fz, { p: g }));
    addBox(w - 0.2, h - 0.3, 0.04, '#2b2c33', 0, h / 2 + 0.12, d / 2 + 0.02, { p: g, cast: false });
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(0.62, 0.07, 8, 28),
        new THREE.MeshBasicMaterial({ color: '#ff66cc' }),
      );
      r.position.set(0, h - 0.78 - i * 1.28 + 0.12, d / 2 + 0.06);
      g.add(r);
      const b = new THREE.Mesh(
        new THREE.CircleGeometry(0.55, 20),
        new THREE.MeshBasicMaterial({ color: '#2a1f3a' }),
      );
      b.position.set(0, r.position.y, d / 2 + 0.05);
      g.add(b);
      const bl = addGroup(0, r.position.y, d / 2 + 0.07, g);
      for (let k = 0; k < 5; k++) {
        const bb = addBox(0.12, 0.5, 0.02, '#3b3348', 0, 0.22, 0, { p: bl, cast: false });
        bb.geometry.translate(0, 0.0, 0);
        bb.rotation.z = (k / 5) * TAU;
        bb.position.set(
          Math.cos((k / 5) * TAU + Math.PI / 2) * 0.22,
          Math.sin((k / 5) * TAU + Math.PI / 2) * 0.22,
          0,
        );
      }
      rings.push([r, bl]);
    }
    const gs = new THREE.Mesh(
      new THREE.PlaneGeometry(d - 0.3, h - 0.4),
      new THREE.MeshStandardMaterial({
        color: '#9fb8d8',
        transparent: true,
        opacity: 0.22,
        roughness: 0.1,
        metalness: 0.3,
      }),
    );
    gs.rotation.y = -Math.PI / 2;
    gs.position.set(-w / 2 - 0.01, h / 2 + 0.12, 0);
    g.add(gs);
    addBox(0.06, h - 0.6, d - 0.6, '#24323a', w / 2 - 0.12, h / 2 + 0.1, 0, { p: g, cast: false });
    addBox(0.9, 0.5, 2.6, '#2f3038', -0.2, 1.6, -0.1, { p: g, cast: false });

    const gpuL = addBox(0.02, 0.06, 2.4, '#ff66cc', -0.66, 1.82, -0.1, { p: g, cast: false });
    gpuL.material = new THREE.MeshBasicMaterial({ color: '#ff66cc' });
    const cpu = new THREE.Mesh(
      new THREE.TorusGeometry(0.4, 0.05, 6, 20),
      new THREE.MeshBasicMaterial({ color: '#66ccff' }),
    );
    cpu.rotation.y = Math.PI / 2;
    cpu.position.set(-0.3, h - 1, -0.3);
    g.add(cpu);
    chapter.animations.push((t, dt) => {
      rings.forEach(([r, bl], i) => {
        r.material.color.setHSL((t * 0.08 + i * 0.12) % 1, 1, 0.6);
        bl.rotation.z -= dt * 9;
      });
      cpu.material.color.setHSL((t * 0.08 + 0.5) % 1, 1, 0.6);
      gpuL.material.color.setHSL((t * 0.08 + 0.3) % 1, 1, 0.6);
    });
  }
  {
    const x = along(0.42);
    const z = -6.6;
    addCylinder(0.42, 0.38, 0.95, 16, '#e5482f', x, -0.52, z);
    addMesh(new THREE.TorusGeometry(0.26, 0.07, 6, 12), '#e5482f', x + 0.46, -0.5, z);

    smoke(x, 0.0, z, 5);
  }
  {
    const x = along(0.07);
    const z = -8.6;
    addCylinder(0.55, 0.65, 0.18, 14, '#2a2733', x, -0.91, z);
    const a1 = addBox(0.13, 3, 0.13, '#2a2733', x + 0.45, 0.5, z);
    a1.rotation.z = -0.32;
    const a2 = addBox(0.13, 2.3, 0.13, '#2a2733', x + 1.5, 2.25, z);
    a2.rotation.z = 1.15;
    const sh = addCone(0.55, 0.8, 14, '#2a2733', x + 2.55, 1.75, z);
    sh.rotation.z = -0.6;
    addBall(0.2, '#fff3c4', x + 2.7, 1.5, z, { basic: 1 });
    const pool = new THREE.Mesh(
      new THREE.CircleGeometry(1.8, 24),
      new THREE.MeshBasicMaterial({
        color: '#fff0c8',
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x + 2.9, -0.97, z + 0.3);
    chapter.group.add(pool);
  }
  printer(along(0.72), -8.4);
  {
    const x = along(0.9);
    const z = -6.2;
    addBox(3.2, 0.12, 1.4, '#f4f1e8', x - 0.3, -0.93, z);
    const holes = canvasTexture(256, 112, (g, W, H) => {
      g.fillStyle = '#f4f1e8';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#c9c4b8';
      for (let i = 0; i < 30; i++)
        for (let j = 0; j < 12; j++) if (j !== 5 && j !== 6) g.fillRect(6 + i * 8.2, 6 + j * 8.6, 3, 3);
    });
    const tp = new THREE.Mesh(
      new THREE.PlaneGeometry(3.1, 1.3),
      new THREE.MeshStandardMaterial({ map: holes, roughness: 0.9 }),
    );
    tp.rotation.x = -Math.PI / 2;
    tp.position.set(x - 0.3, -0.865, z);
    chapter.group.add(tp);
    addBox(1.1, 0.12, 0.5, '#1b1d22', x - 0.9, -0.8, z);
    addBox(0.45, 0.08, 0.35, '#cfd4dc', x - 1.15, -0.72, z);
    addBox(0.12, 0.06, 0.12, '#2a2733', x - 0.4, -0.73, z);
    const leds = [];
    for (let i = 0; i < 5; i++) {
      const b = addBall(0.08, '#ff4a4a', x + 0.2 + i * 0.28, -0.78, z + 0.3, { basic: 1 });
      leds.push(b);
    }
    const lc = ['#ff4a4a', '#4aff7a', '#4a9aff', '#ffd24a', '#ff66cc'];
    chapter.animations.push((t) =>
      leds.forEach((b, i) => {
        const on = Math.sin(t * 3 - i * 0.9) > 0;
        b.material.color.set(on ? lc[i] : '#3a3238');
      }),
    );
    [
      ['#e5482f', 0.5, -0.2],
      ['#f2b134', 0.8, 0.05],
      ['#3fa7a0', 1.1, 0.25],
    ].forEach(([col, o, dz]) => {
      const P = [];
      for (let k = 0; k <= 14; k++) {
        const u = k / 14;
        P.push(new THREE.Vector3(x - 0.9 + u * o * 1.3, -0.8 + Math.sin(u * Math.PI) * 0.45, z + dz));
      }
      chapter.group.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(P),
          new THREE.LineBasicMaterial({ color: col }),
        ),
      );
    });
  }
  {
    const x = along(0.98);
    const z = -5.6;
    addBox(0.9, 0.4, 0.7, '#2b2b33', x, -0.8, z);
    addBox(0.3, 0.12, 0.06, '#ff7a4a', x - 0.2, -0.72, z + 0.36, { basic: 1 });
    const coil = [];
    for (let k = 0; k <= 40; k++) {
      const a = k * 0.6;
      coil.push(new THREE.Vector3(x + 0.6 + Math.cos(a) * 0.18, -0.55 + k * 0.02, z + Math.sin(a) * 0.18));
    }
    chapter.group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(coil),
        new THREE.LineBasicMaterial({ color: '#9aa0a8' }),
      ),
    );
    const ir = addCylinder(0.06, 0.09, 1.5, 8, '#f2b134', x + 0.6, 0.05, z);
    ir.rotation.z = 0.5;
    addCylinder(0.02, 0.04, 0.4, 6, '#cfd4dc', x + 0.95, 0.62, z).rotation.z = 0.5;
    smoke(x + 1.05, 0.8, z, 4);
  }
  addMotes(stop, '#ffe8c0', 60, { size: 26, op: 0.35 });
}
