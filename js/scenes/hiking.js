import { clamp, hash, lerp, random, smoothstep, wave } from '../core/util.js';
import { flatMaterial, waterMaterial } from '../world/materials.js';
import { chapter } from '../world/chapter.js';
import { addMesh, isGroundFree, reserveGround } from '../world/parts.js';
import { addFlowers, addGrass, addHills, addMotes } from '../world/terrain.js';
import { birds, sheep } from '../world/scenery.js';
import { luxFlag, ribbon } from '../world/props.js';
import { archPath, rampart } from '../world/luxembourg.js';
import { createKit } from '../world/kit.js';
import { addBillboard, addPaperLand, addStroller } from '../world/street.js';
import { crag, hiker, trail } from '../world/landmarks.js';

export function hikingScene(stop, along) {
  const kit = createKit();
  const ground = -1;
  const x0 = stop.x0;
  const hillColours = ['#4f8f52', '#5f9e5a', '#6fae62'];
  const grassColours = ['#3f7d4a', '#2f6a3e', '#4a8050'];
  addHills(stop, ['#b8c4d4', '#9ab09a', '#7f9a7a', '#7a9a5a', '#4f7a3f'], {
    far: (x) => 3 + 4.5 * (0.5 + 0.5 * wave(x, stop.i * 3, 0.05)),
  });

  // Mullerthal: the three falls under the stone bridge
  {
    const a = x0 + 11;
    const b = x0 + 17.4;
    const m = (a + b) / 2;
    const z = -9.6;
    rampart(x0 + 2.4, a + 0.4, -1, 1.5, -8.4, 6, { s: 3, r: 1.6, split: 2, top: '#7aa65a' });
    rampart(b - 0.4, x0 + 25, -1, 1.9, -8.2, 6, { s: 11, r: 1.6, split: 2, top: '#7aa65a' });
    reserveGround(x0 + 2, x0 + 25.4, -15, -7.6);

    // ledge the water falls from
    kit.box(b - a + 0.4, 1, 3.2, '#8f8064', m, ground, z - 0.6);
    const L = ['#a08f70', '#8f7f62', '#b09f80'];
    [
      [a + 0.45, 0.9],
      [a + 2.15, 0.62],
      [b - 2.15, 0.62],
      [b - 0.45, 0.9],
    ].forEach(([x, w], i) => crag(kit, x, ground, z + 1.05, w + 0.2, 1.15, 0.8, L, i));
    const W = addMesh(new THREE.BoxGeometry(b - a + 0.2, 0.05, 3.4), '#5f9ac4', m, 0.03, z - 0.7, {
      cast: false,
    });
    W.material = waterMaterial('#5f9ac4');
    const pl = addMesh(new THREE.CylinderGeometry(3, 3.2, 0.06, 18), '#5f9ac4', m, -0.975, z + 2.5, {
      cast: false,
    });
    pl.scale.z = 0.56;
    pl.material = waterMaterial('#5f9ac4');
    const st = [
      [m, -7.2],
      [m + 0.6, -5.6],
      [m - 0.2, -4.3],
      [m + 0.4, -3.3],
    ].map(([x, q]) => new THREE.Vector3(x, -1, q));
    ribbon(new THREE.CatmullRomCurve3(st), 40, 1.8, '#5f9ac4', -0.97);
    reserveGround(m - 3.2, m + 3.2, -8.8, -5.2);
    reserveGround(m - 1.3, m + 1.6, -5.8, -3);
    const fm = new THREE.MeshBasicMaterial({ color: '#e4f2f8', transparent: true, opacity: 0.92 });
    [a + 1.35, m, b - 1.35].forEach((x, i) => {
      for (let k = 0; k < 5; k++) {
        const s = addMesh(
          new THREE.BoxGeometry(0.17, 1.02, 0.05),
          '#fff',
          x - 0.36 + k * 0.18,
          -0.46,
          z + 1.06 + (k % 2) * 0.05,
          { cast: false, m: k % 2 ? fm : flatMaterial('#b9dcec') },
        );
        chapter.animations.push((t) => {
          s.position.z = z + 1.06 + (k % 2) * 0.05 + 0.02 * Math.sin(t * 9 + k * 2 + i);
          s.scale.x = 1 + 0.14 * Math.sin(t * 7 + k * 1.7 + i);
        });
      }
      const f = addMesh(new THREE.CylinderGeometry(0.62, 0.72, 0.06, 12), '#ffffff', x, -0.93, z + 1.5, {
        cast: false,
        m: fm,
      });
      f.scale.z = 0.5;
      chapter.animations.push((t) => {
        f.scale.x = 1 + 0.06 * Math.sin(t * 4 + i * 2);
        f.scale.z = 0.5 + 0.04 * Math.sin(t * 5 + i);
      });
    });
    const dp = [...Array(15)].map((_, i) => ({
      x: [a + 1.35, m, b - 1.35][i % 3] + (hash(i) - 0.5) * 0.8,
      p: hash(i * 3),
    }));
    const di = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.045, 0), flatMaterial('#ffffff'), 15);
    const dd = new THREE.Object3D();
    chapter.group.add(di);
    di.frustumCulled = false;
    chapter.animations.push((t) => {
      dp.forEach((q, i) => {
        const k = (t * 1.1 + q.p) % 1;
        dd.position.set(q.x, -0.9 + 0.42 * 4 * k * (1 - k), z + 1.6 + k * 0.3);
        dd.scale.setScalar(Math.sin(k * Math.PI));
        dd.updateMatrix();
        di.setMatrixAt(i, dd.matrix);
      });
      di.instanceMatrix.needsUpdate = true;
    });

    // the bridge: rough stone, one low arch over each fall
    {
      const s = new THREE.Shape();
      const t = 1.72;
      // low stone parapets
      s.moveTo(a - 0.5, -0.2);
      s.lineTo(b + 0.5, -0.2);
      s.lineTo(b + 0.5, t - 0.12);
      s.quadraticCurveTo(m, t + 0.5, a - 0.5, t - 0.12);
      s.closePath();
      [a + 1.35, m, b - 1.35].forEach((x, i) =>
        s.holes.push(archPath(new THREE.Path(), x, 1.35, -0.05, i === 1 ? 1.25 : 1.05)),
      );
      addMesh(
        new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false, curveSegments: 12 }),
        '#b8a888',
        0,
        0,
        z - 0.7,
      );
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const x = lerp(a - 0.3, b + 0.3, u);
        const yy = t - 0.16 + 0.32 * (1 - Math.pow(2 * u - 1, 2));
        [-0.66, 0.44].forEach((k) =>
          kit.add(
            'box',
            ['#c9ba9a', '#b4a587', '#bdae8e'][i % 3],
            x,
            yy + 0.1,
            z + k,
            0.53,
            0.34 + 0.04 * (i % 2),
            0.2,
            0,
            0,
            0.3 * (1 - 2 * u) * 0.3,
          ),
        );
      }
    }
    kit.man(m + 0.5, 1.82, z - 0.1, '#e5684f', 0.66, -Math.PI / 2);
    kit.man(m - 0.1, 1.84, z - 0.1, '#3f7fb0', 0.66, -Math.PI / 2, { up: 1 });
    [
      [4.6, 1.5, -11.2],
      [7.4, 1.5, -12],
      [9.2, 1.5, -11],
      [20, 1.9, -11.2],
      [22.6, 1.9, -11.8],
    ].forEach(([p, y, q], i) =>
      (i % 2 ? kit.fir : kit.tree)(
        x0 + p,
        y,
        q,
        0.85 + 0.1 * (i % 3),
        (i % 2 ? grassColours : hillColours)[i % 3],
      ),
    );
    addBillboard(
      kit,
      x0 + 20.4,
      -5.6,
      1.9,
      0.95,
      (g, W2, H) => {
        g.fillStyle = '#5a4632';
        g.fillRect(0, 0, W2, H);
        g.fillStyle = '#f4e8cc';
        g.textBaseline = 'middle';
        g.font = `700 ${H * 0.2}px Geist,Arial,sans-serif`;
        g.fillText('Mullerthal Trail', W2 * 0.07, H * 0.26);
        g.font = `500 ${H * 0.15}px Geist,Arial,sans-serif`;
        g.fillText('Schiessentümpel   →  0.1 km', W2 * 0.07, H * 0.55);
        g.fillText('Vianden   →  a day or two', W2 * 0.07, H * 0.78);
      },
      { lift: 0.45 },
    );
  }

  // the green hill
  const px = x0 + 39;
  const H = (x, z) => {
    const u = (x - px) / 12;
    const v = (z + 13.4) / 8.6;
    const d = Math.hypot(u, v);
    const e = smoothstep(clamp((1 - d) * 1.05, 0, 1));
    return (
      -1.05 +
      6.3 * e +
      (0.22 * Math.sin(x * 0.8) * Math.cos(z * 0.9) + 0.12 * Math.sin(x * 1.9 + z)) *
        clamp(e * 2.4, 0, 1) *
        clamp(1.4 - e, 0, 1)
    );
  };
  addPaperLand(
    x0 + 26.4,
    x0 + 51.6,
    -4.7,
    -17.7,
    H,
    (h, s) => (s > 1.05 ? '#8f9a6a' : h > 3.6 ? '#8fb566' : h > 1 ? '#7cab5c' : '#74a257'),
    0.62,
  );
  {
    const P = [
      [29, -5],
      [33, -6.2],
      [38, -6.4],
      [43, -7.2],
      [45.2, -8.5],
      [42.4, -9.2],
      [37, -8.9],
      [33.8, -9.8],
      [35.4, -10.9],
      [40, -10.6],
      [42, -11.4],
      [40.6, -12.3],
      [39.2, -12.8],
    ].map(([a, b]) => [x0 + a, b]);
    const tc = trail(P, 0.46, H, '#d9c49a', 0.07);
    for (let i = 0; i <= 130; i++) {
      const q = tc.getPointAt(i / 130);
      reserveGround(q.x - 0.55, q.x + 0.55, q.z - 0.5, q.z + 0.5);
    }
    hiker(tc, H, '#e5482f', 96, 0);
    hiker(tc, H, '#3f7fd6', 96, -2.2);
    hiker(tc, H, '#f2b134', 110, 40);
    const tx = x0 + 38.4;
    const tz = -13.5;
    const ty = H(tx, tz);
    for (let i = 0; i < 5; i++)
      kit.add(
        'cab',
        ['#b3ab9a', '#9c9484'][i % 2],
        tx,
        ty + 0.06 + i * 0.17,
        tz,
        0.72 - i * 0.12,
        0.18,
        0.62 - i * 0.1,
        i * 0.5,
      );
    kit.pole(tx + 1.5, H(tx + 1.5, tz) - 0.05, tz, 0.04, 1.25, '#7a5a42');
    [
      ['#e8dcc0', 0.95, 0.35],
      ['#e8dcc0', 0.66, -0.35],
    ].forEach(([col, y, k]) =>
      kit.box(0.8, 0.2, 0.05, col, tx + 1.5 + k * 0.8, H(tx + 1.5, tz) + y, tz + 0.05),
    );
    const bx = x0 + 37;
    const by = H(bx, -12.8);
    kit.box(0.9, 0.06, 0.3, '#a8764a', bx, by + 0.26, -12.8);
    [-0.34, 0.34].forEach((k) => kit.box(0.07, 0.4, 0.24, '#7a5a42', bx + k, by - 0.1, -12.8));
    reserveGround(tx - 2.4, tx + 2.4, -14.4, -12);
  }
  {
    let n = 0;
    const T = [];
    for (let i = 0; i < 900 && n < 58; i++) {
      const x = x0 + 27 + random() * 24;
      const z = -5.8 - random() * 11.4;
      const h = H(x, z);
      if (
        h < -0.8 ||
        h > 2.7 ||
        !isGroundFree(x, z, 0.5) ||
        T.some((q) => Math.hypot(q[0] - x, q[1] - z) < 1.05)
      )
        continue;
      T.push([x, z]);
      n++;
      if (h > 0.9 || n % 3 === 0) {
        kit.fir(x, h - 0.06, z, 0.5 + random() * 0.3, grassColours[n % 3]);
      } else {
        kit.tree(x, h - 0.06, z, 0.55 + random() * 0.3, hillColours[n % 3]);
      }
    }
    for (let i = 0, k = 0; i < 160 && k < 12; i++) {
      const x = x0 + 29 + random() * 20;
      const z = -6.5 - random() * 7;
      const h = H(x, z);
      if (h < 0.5 || !isGroundFree(x, z, 0.4) || T.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.9))
        continue;
      k++;
      crag(kit, x, h - 0.12, z, 0.5 + random() * 0.4, 0.4, 0.45, ['#b3ab9a', '#9c9484'], i);
    }
    [
      [44.6, -11.4],
      [45.6, -10.9],
      [34, -11.8],
    ].forEach(([a, z]) => sheep(x0 + a, H(x0 + a, z) + 0.02, z));
  }
  reserveGround(x0 + 26.4, x0 + 51.6, -17.6, -5.6);

  // Vianden: the castle on its spur, the town and the river below
  {
    const cx = x0 + 61.4;
    const M = (x, z) => {
      const u = (x - cx) / 8.4;
      const v = (z + 13.2) / 5.2;
      const d = Math.hypot(u, v);
      const e = smoothstep(clamp((1 - d) / 0.52, 0, 1));
      return -1.05 + 3.5 * e + 0.16 * Math.sin(x * 1.1) * Math.cos(z) * clamp(e * 3, 0, 1) * (1 - e);
    };
    addPaperLand(
      x0 + 52.4,
      x0 + 70.4,
      -7.7,
      -17.7,
      M,
      (h, s) => (s > 1.15 ? '#9a8f74' : h > 2.2 ? '#86b062' : '#6f9e55'),
      0.6,
    );
    const y = 2.3;
    const S = '#e2cfaa';
    const S2 = '#d6c098';
    const R = '#4d5568';
    const R2 = '#59627a';
    let n = 0;
    const T = [];
    for (let i = 0; i < 700 && n < 46; i++) {
      const x = x0 + 53 + random() * 16.6;
      const z = -9 - random() * 7.8;
      const h = M(x, z);
      if (
        h < -0.7 ||
        h > 1.75 ||
        (Math.abs(x - cx) < 4.6 && z < -12.2) ||
        T.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.95)
      )
        continue;
      T.push([x, z]);
      n++;
      if (n % 3) kit.tree(x, h - 0.06, z, 0.5 + random() * 0.24, hillColours[n % 3]);
      else kit.fir(x, h - 0.06, z, 0.5 + random() * 0.2, grassColours[n % 3]);
    }
    const zc = -13.4;
    kit.box(8.6, 0.9, 3.4, '#cbb78f', cx, y - 0.75, zc);
    for (let i = 0; i < 17; i++)
      if (i % 2 === 0) kit.box(0.3, 0.2, 0.2, '#cbb78f', cx - 4.15 + i * 0.52, y + 0.15, zc + 1.6);
    const hall = (dx, w, h, d, rh, c2, n2, dz = 0) => {
      kit.box(w, h, d, c2, cx + dx, y, zc + dz);
      kit.add('gab', R, cx + dx, y + h, zc + dz, w + 0.24, rh, d + 0.3);
      for (let j = 0; j < Math.floor((h - 0.25) / 0.75); j++)
        for (let i = 0; i < n2; i++)
          kit.arch(
            cx + dx - w / 2 + ((i + 0.5) * w) / n2,
            y + 0.3 + j * 0.75,
            zc + dz + d / 2 + 0.02,
            0.16,
            0.4,
            '#5a6274',
          );
    };
    hall(-0.9, 3.2, 1.9, 1.7, 1.5, S, 5);
    hall(2.1, 2.6, 1.3, 1.5, 1.1, S2, 4, 0.2);
    hall(-3.2, 1.5, 1.3, 1.4, 1, S2, 2, 0.2);

    // stepped gables on the palace
    [-2.5, 0.7].forEach((k) => {
      for (let i = 0; i < 4; i++) kit.box(0.18, 0.4, 1.7 - i * 0.42, S, cx + k, y + 1.9 + i * 0.36, zc);
    });
    const tw = (dx, dz, r, h, rh, c2 = S) => {
      kit.cyl(r, h, c2, cx + dx, y - 0.5, zc + dz);
      kit.cyl(r + 0.06, 0.12, S2, cx + dx, y - 0.5 + h, zc + dz);
      kit.spire(r + 0.12, rh, R2, cx + dx, y - 0.4 + h, zc + dz);
      kit.win(0.1, 0.26, 0.04, '#5a6274', cx + dx, y - 0.5 + h * 0.75, zc + dz + r);
      kit.pole(cx + dx, y - 0.4 + h + rh - 0.05, zc + dz, 0.015, 0.3, '#d2a548');
    };
    tw(-4.1, 0.9, 0.5, 2.2, 1.3);
    tw(0.95, 0.9, 0.46, 3.2, 1.6);
    tw(3.9, 0.7, 0.52, 2, 1.2);
    tw(-2.15, -0.9, 0.42, 4, 1.5);
    {
      const bx = cx - 0.35;
      const bz = zc - 0.5;
      kit.box(1.15, 3.6, 1.15, S, bx, y, bz);
      kit.add('pyr', R2, bx, y + 3.6, bz, 1.35, 1.5, 1.35);
      kit.box(1.22, 0.1, 1.22, S2, bx, y + 3.5, bz);
      [-0.28, 0.28].forEach((k) => kit.arch(bx + k, y + 2.7, bz + 0.59, 0.18, 0.5, '#5a6274'));
    }
    luxFlag(cx + 0.1 - 0.45, y + 4.9, zc - 0.5, 0.6);

    // the town
    [
      [-7.2, 1.5, 1.5, '#f1dfc2'],
      [-5.6, 1.4, 1.9, '#e8b79c'],
      [-4.1, 1.5, 1.5, '#f4ead2'],
      [-2.5, 1.4, 2, '#d9c9e0'],
      [-0.9, 1.6, 1.6, '#f0d9a0'],
      [2.6, 1.5, 1.9, '#e9cfae'],
      [4.2, 1.4, 1.5, '#cfdccf'],
      [5.8, 1.6, 1.9, '#f1dfc2'],
      [7.4, 1.4, 1.5, '#e8b79c'],
    ].forEach(([a, w, h, col], i) => {
      const x = cx + a;
      const z = -8.2;
      kit.box(w, h, 1.4, col, x, ground, z);
      kit.add('gab', i % 2 ? R : R2, x, ground + h, z, w + 0.16, 0.8, 1.7);
      kit.wins(x, ground, z, w, h, 1.4, {
        fl: h > 1.7 ? 2 : 1,
        n: 3,
        fr: '#fbf5e8',
        ww: 0.2,
        hh: 0.34,
        sh: i % 3 ? 0 : '#7a8a9a',
        skip: (p, q) => q === 0 && p === 1,
      });
      kit.win(0.28, 0.6, 0.05, ['#7a4a3a', '#4a6a5a', '#5a5a7a'][i % 3], x, ground + 0.3, z + 0.72);
    });
    {
      const x = cx + 0.85;
      const z = -8.3;
      kit.box(0.9, 2.6, 1, '#e9dcc0', x, ground, z);
      kit.add('pyr', R2, x, ground + 2.6, z, 1.1, 1.7, 1.1);
      kit.arch(x, ground, z + 0.51, 0.4, 0.8, '#6a4a3a');
      kit.arch(x, ground + 1.6, z + 0.51, 0.24, 0.5, '#5a6274');
    }
    kit.flat(17.2, 1, '#d3c5a8', cx, -6.9);
    const rv = addMesh(new THREE.BoxGeometry(17.4, 0.04, 1.3), '#5f9ac4', cx + 0.2, -0.965, -5.6, {
      cast: false,
    });
    rv.material = waterMaterial('#5f9ac4');
    kit.box(17.4, 0.2, 0.2, '#b9ab8c', cx + 0.2, ground, -6.3);
    kit.box(17.4, 0.14, 0.2, '#b9ab8c', cx + 0.2, ground, -4.9);
    [-8.6, 9].forEach((k) => kit.box(0.24, 0.2, 1.6, '#b9ab8c', cx + k, ground, -5.6));
    reserveGround(cx - 8.8, cx + 9, -9.2, -4.6);
    {
      const x = cx + 1.4;
      kit.box(1.1, 0.3, 1.9, '#cbbd9c', x, -0.94, -5.6);
      [-0.5, 0.5].forEach((k) => kit.box(0.12, 0.3, 1.9, '#b9ab8c', x + k, -0.66, -5.6));
      kit.man(x, -0.64, -5.4, '#e9a0b0', 0.62, -Math.PI / 2);
    }
    addStroller(cx - 7, cx - 0.5, -6.8, '#5b6fd6', 0.4, 0.62);
  }
  kit.woods(5, x0 + 0.2, x0 + 2, -6, -15, hillColours, { s: 0.8, v: 0.3 });
  kit.woods(14, x0 + 1, x0 + 26, -15.4, -17.3, grassColours, { kind: 'fir', s: 1.05, v: 0.5 });
  kit.woods(3, x0 + 25.2, x0 + 27.4, -5, -7, hillColours, { s: 0.6, v: 0.2 });
  kit.woods(4, x0 + 51, x0 + 53, -6, -8, hillColours, { s: 0.6, v: 0.2 });
  kit.done();
  birds(stop, 4, '#3b3b48', 11, -20, 1.4);
  addGrass(stop, ['#5a8a45', '#6f9a52', '#4f7a3f'], 560);
  addFlowers(stop, ['#ffffff', '#ffd84a', '#c9a6ff'], 180);
  addMotes(stop, '#fff6c8', 100, { size: 36, op: 0.55 });
}
