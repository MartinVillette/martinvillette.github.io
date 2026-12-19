// Draws a sheet of paper that folds itself into the plane. It runs in a worker when the browser
// allows it, so it stays smooth while the page is busy building the world: it may only use its arguments.
function foldFilm(canvas, labelCanvas, options, onDone) {
  const ctx = canvas.getContext('2d');
  const labelCtx = labelCanvas.getContext('2d');
  const FOLDED_AT = 0.82;
  const label = options.label;
  let pixelRatio = 1;
  let cameraPosition;
  let unit;
  let centreY;
  let halfHeight;
  let progress = 0;
  let ready = false;
  let framesLeft = 2;
  let lastFrame = 0;
  let lastPercent = -1;
  // a real fold: the sheet is cut along every crease as it folds, flaps rotate in 3D
  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sideOf = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  function cutAlong(P, a, b, g) {
    const o = [];
    for (let i = 0; i < P.length; i++) {
      const A = P[i];
      const B = P[(i + 1) % P.length];
      const sa = sideOf(a, b, A) * g;
      const sb = sideOf(a, b, B) * g;
      if (sa >= 0) o.push(A);
      if (sa * sb < 0) {
        const t = sa / (sa - sb);
        o.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
      }
    }
    return o;
  }
  const areaOf = (P) => {
    let s = 0;
    for (let i = 0; i < P.length; i++) {
      const A = P[i];
      const B = P[(i + 1) % P.length];
      s += A[0] * B[1] - B[0] * A[1];
    }
    return Math.abs(s) / 2;
  };
  function rotateAround(p, a, u, th) {
    const v = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
    const c = Math.cos(th);
    const s = Math.sin(th);
    const d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    return [0, 1, 2].map((k) => a[k] + v[k] * c + x[k] * s + u[k] * d * (1 - c));
  }
  const NOSE = [0, 85, 0];
  const WING_FOLD_Y = 85 - 80 / Math.tan((27 * Math.PI) / 180);
  const FOLDS = [
    { a: NOSE, b: [-80, 5, 0], t: [-80, 85], m: 'v' },
    { a: NOSE, b: [80, 5, 0], t: [80, 85], m: 'v' },
    { a: NOSE, b: [-80, WING_FOLD_Y, 0], t: [-80, -20], m: 'v' },
    { a: NOSE, b: [80, WING_FOLD_Y, 0], t: [80, -20], m: 'v' },
    { a: [0, -85, 0], b: [0, 85, 0], t: [-30, 0], m: 'm' },
    { a: NOSE, b: [25, -85, 0], t: [60, -50], m: 'w' },
  ];
  let paper = [
    {
      p: [
        [0, 85, 0],
        [-80, 85, 0],
        [-80, -85, 0],
        [0, -85, 0],
      ],
      s: 'L',
    },
    {
      p: [
        [80, 85, 0],
        [0, 85, 0],
        [0, -85, 0],
        [80, -85, 0],
      ],
      s: 'R',
    },
  ];
  let foldIndex = -1;
  function startFold(o) {
    const g = Math.sign(sideOf(o.a, o.b, o.t));
    o.stay = [];
    o.flap = [];
    for (const q of paper) {
      const f = cutAlong(q.p, o.a, o.b, g);
      const k = cutAlong(q.p, o.a, o.b, -g);
      if (f.length > 2 && areaOf(f) > 0.5) o.flap.push({ p: f, s: q.s });
      if (k.length > 2 && areaOf(k) > 0.5) o.stay.push({ p: k, s: q.s });
    }
    const L = Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]);
    o.u = [(o.b[0] - o.a[0]) / L, (o.b[1] - o.a[1]) / L, 0];
    const cz = Math.sign(o.u[0] * (o.t[1] - o.a[1]) - o.u[1] * (o.t[0] - o.a[0]));
    o.sg = o.m === 'm' ? -cz : cz;
  }
  const foldingPaper = (o, e) =>
    o.stay.concat(
      o.flap.map((f) => {
        const th = o.m === 'w' ? (f.s === 'R' ? 1 : -1) * o.sg * 1.34 * e : o.sg * Math.PI * e;
        return { p: f.p.map((v) => rotateAround(v, o.a, o.u, th)), s: f.s };
      }),
    );
  function finishFold(o) {
    const fl = o.flap.map((f) => ({ p: f.p.map((v) => rotateAround(v, o.a, o.u, o.sg * Math.PI)), s: f.s }));
    const zs = (a) => a.flatMap((q) => q.p.map((v) => v[2]));
    const sz = zs(o.stay);
    const fz = zs(fl);
    const sh =
      o.m === 'v' ? Math.max(0, ...sz) - Math.min(...fz) + 0.7 : Math.min(0, ...sz) - Math.max(...fz) - 0.7;
    fl.forEach((q) => q.p.forEach((v) => (v[2] += sh)));
    paper = o.stay.concat(fl);
  }
  // view: paper on a table, then the plane's pose in the scene (camera yaw 20°, tilt 8°, roll .28)
  const multiply = (A, B) =>
    A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const rotationX = (a) => [
    [1, 0, 0],
    [0, Math.cos(a), -Math.sin(a)],
    [0, Math.sin(a), Math.cos(a)],
  ];
  const rotationZ = (a) => [
    [Math.cos(a), -Math.sin(a), 0],
    [Math.sin(a), Math.cos(a), 0],
    [0, 0, 1],
  ];
  function toQuaternion(m) {
    const t = m[0][0] + m[1][1] + m[2][2];
    let s;
    if (t > 0) {
      s = Math.sqrt(t + 1) * 2;
      return [s / 4, (m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s];
    }
    if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) {
      s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2;
      return [(m[2][1] - m[1][2]) / s, s / 4, (m[0][1] + m[1][0]) / s, (m[0][2] + m[2][0]) / s];
    }
    if (m[1][1] > m[2][2]) {
      s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2;
      return [(m[0][2] - m[2][0]) / s, (m[0][1] + m[1][0]) / s, s / 4, (m[1][2] + m[2][1]) / s];
    }
    s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2;
    return [(m[1][0] - m[0][1]) / s, (m[0][2] + m[2][0]) / s, (m[1][2] + m[2][1]) / s, s / 4];
  }
  function slerp(a, b, t) {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
    if (d < 0) {
      b = b.map((v) => -v);
      d = -d;
    }
    if (d > 0.9995) {
      const r = a.map((v, i) => v + (b[i] - v) * t);
      const n = Math.hypot(...r);
      return r.map((v) => v / n);
    }
    const h = Math.acos(d);
    const S = Math.sin(h);
    return a.map((v, i) => (v * Math.sin((1 - t) * h) + b[i] * Math.sin(t * h)) / S);
  }
  const toMatrix = ([w, x, y, z]) => [
    [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
    [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
    [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
  ];
  const view = options.view;
  const yaw = (view.yaw * Math.PI) / 180;
  const tilt = (view.tilt * Math.PI) / 180;
  const forward = [Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)];
  const length = Math.hypot(forward[2], forward[0]);
  const right = [forward[2] / length, 0, -forward[0] / length];
  const up = [
    forward[1] * right[2] - forward[2] * right[1],
    forward[2] * right[0] - forward[0] * right[2],
    forward[0] * right[1] - forward[1] * right[0],
  ];
  const viewMatrix = [right, up, forward];
  const NOSE_ANGLE = Math.atan2(25, 170);
  const noseCos = Math.cos(NOSE_ANGLE);
  const noseSin = Math.sin(NOSE_ANGLE);
  const paperToPlane = multiply(
    [
      [0, 1, 0],
      [1, 0, 0],
      [0, 0, -1],
    ],
    [
      [noseCos, noseSin, 0],
      [-noseSin, noseCos, 0],
      [0, 0, 1],
    ],
  );
  const tablePose = toQuaternion(multiply(rotationX(-0.42), rotationZ(-0.08)));
  const flightPose = toQuaternion(multiply(multiply(viewMatrix, rotationX(0.28)), paperToPlane));
  const PAPER_SCALE = (2.2 / 170) * 1.1;
  const FOCAL = 1 / Math.tan((20 * Math.PI) / 180);
  function resize(p) {
    pixelRatio = Math.min(2, p.dpr || 1);
    const c = p.spot.c;
    cameraPosition = [0, 1, 2].map((i) => -(right[i] * c[0] + up[i] * c[1] + forward[i] * c[2]));
    unit = p.spot.w / 250;
    halfHeight = p.H / 2;
    centreY = (2 * p.spot.y - 1) * halfHeight;
    canvas.width = canvas.height = Math.round(p.spot.w * 1.52 * pixelRatio);
    labelCanvas.width = 280 * pixelRatio;
    labelCanvas.height = 20 * pixelRatio;
    lastPercent = -1;
  }
  resize(options);
  function paperToScene(p, e) {
    const x = p[0];
    const y = p[1] - 85;
    const z = p[2];
    return sceneToView(
      (-noseSin * x + noseCos * y) * PAPER_SCALE + 1.43,
      (noseCos * x + noseSin * y) * PAPER_SCALE,
      -z * PAPER_SCALE,
      e,
    );
  }
  function sceneToView(X, Y, Z, e) {
    const r = 0.28 + 0.3 * e;
    const cr = Math.cos(r);
    const sr = Math.sin(r);
    [Y, Z] = [Y * cr - Z * sr, Y * sr + Z * cr];
    const a = -1.1 * e * e;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    [X, Y] = [X * ca - Y * sa, X * sa + Y * ca];
    const w = [
      X + 2.2 * e - cameraPosition[0],
      Y - 9 * e * e - cameraPosition[1],
      Z + 3.5 * e * e - cameraPosition[2],
    ];
    const c = viewMatrix.map((r) => r[0] * w[0] + r[1] * w[1] + r[2] * w[2]);
    return [(FOCAL * c[0]) / -c[2], (-FOCAL * c[1]) / -c[2], c[2], c.map((v) => v / PAPER_SCALE)];
  }
  const viewToCanvas = (q) => [(q[0] * halfHeight) / unit, (q[1] * halfHeight - centreY) / unit, q[3]];
  const paperToCanvas = (p, e) => viewToCanvas(paperToScene(p, e));
  // the plane exactly as the site draws it (same five faces), shown once the fold is done
  const PLANE_Y = 1;
  const noseTip = [1.3, 0, 0];
  const tail = [-0.9, 0, 0];
  const leftFold = [-0.9, 0.05, 0.34];
  const leftWing = [-0.85, 0.16, 0.82];
  const rightFold = [-0.9, 0.05, -0.34];
  const rightWing = [-0.85, 0.16, -0.82];
  const keel = [-0.9, -0.34, 0];
  const PLANE_FACES = [
    [noseTip, tail, leftFold],
    [noseTip, leftFold, leftWing],
    [noseTip, rightFold, tail],
    [noseTip, rightWing, rightFold],
    [noseTip, keel, tail],
  ];
  const planeToCanvas = (m, e) => viewToCanvas(sceneToView(1.1 * m[0], PLANE_Y * 1.1 * m[1], 1.1 * m[2], e));
  const LIGHT = [-0.3, 0.8, 0.52];
  const LIGHT_LENGTH = Math.hypot(...LIGHT);
  function draw(P, now, dv) {
    while (foldIndex < FOLDS.length - 1 && P >= (foldIndex + 1) * 0.135) {
      if (foldIndex >= 0 && FOLDS[foldIndex].m !== 'w') finishFold(FOLDS[foldIndex]);
      foldIndex++;
      startFold(FOLDS[foldIndex]);
    }
    let st = paper;
    if (foldIndex >= 0) {
      const o = FOLDS[foldIndex];
      const e = smooth(clamp((P - foldIndex * 0.135) / 0.125, 0, 1));
      st = foldingPaper(o, e);
    }
    const ve = smooth(clamp((P - FOLDED_AT) / (1 - FOLDED_AT), 0, 1));
    const bw = dv > 0 ? 1 : smooth(clamp((P - FOLDED_AT - 0.02) / (0.98 - FOLDED_AT), 0, 1));
    const M = toMatrix(slerp(tablePose, flightPose, ve));
    const cx = 12 * ve;
    const sc = 1 + 0.12 * ve;
    const bob = Math.sin(now / 600) * 3 * smooth(clamp((P - 0.6) / 0.2, 0, 1)) * (1 - bw);
    const real = P >= 0.995;
    const src = real ? PLANE_FACES.map((t) => ({ p: t, m: 1 })) : st;
    const out = src
      .map((q) => {
        const v = q.m
          ? q.p.map((m) => {
              const B = planeToCanvas(m, dv);
              return [B[0], B[1], B[2]];
            })
          : q.p.map((p) => {
              const x = p[0] - cx;
              const y = p[1];
              const z = p[2];
              const X = M[0][0] * x + M[0][1] * y + M[0][2] * z;
              const Y = M[1][0] * x + M[1][1] * y + M[1][2] * z;
              const Z = M[2][0] * x + M[2][1] * y + M[2][2] * z;
              const k = 700 / (700 - Z);
              // screen position, and a y-up 3D position used only for depth and light
              let sx = X * k * sc;
              let sy = -Y * k * sc + bob;
              let w = [X, Y, Z];
              if (bw) {
                const B = paperToCanvas(p, dv);
                const c = B[2];
                sx += (B[0] - sx) * bw;
                sy += (B[1] - sy) * bw;
                w = w.map((a, i) => a + (c[i] - a) * bw);
              }
              return [sx, sy, w];
            });
        let nx = 0;
        let ny = 0;
        let nz = 0;
        for (let i = 0; i < v.length; i++) {
          const a = v[i][2];
          const b = v[(i + 1) % v.length][2];
          nx += (a[1] - b[1]) * (a[2] + b[2]);
          ny += (a[2] - b[2]) * (a[0] + b[0]);
          nz += (a[0] - b[0]) * (a[1] + b[1]);
        }
        const n = (Math.hypot(nx, ny, nz) || 1) * (nz < 0 ? -1 : 1);
        const dl = Math.abs((nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / n / LIGHT_LENGTH);
        const b = 0.86 + 0.14 * dl;
        const fc = [251, 248, 241].map((x) => Math.round(x * b));
        const ec = [199, 190, 169].map((x, i) => Math.round(x + (fc[i] - x) * bw));
        return {
          z: v.reduce((s, p) => s + p[2][2], 0) / v.length,
          pts: v,
          f: `rgb(${fc.join(',')})`,
          s: `rgb(${ec.join(',')})`,
        };
      })
      .sort((a, b) => a.z - b.z);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = unit * pixelRatio;
    ctx.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2);
    ctx.lineWidth = 0.9;
    ctx.lineJoin = 'round';
    for (const o of out) {
      ctx.beginPath();
      o.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
      ctx.fillStyle = o.f;
      ctx.strokeStyle = o.s;
      ctx.fill();
      ctx.stroke();
    }
  }
  function writePercent(n) {
    if (n === lastPercent) return;
    lastPercent = n;
    labelCtx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    labelCtx.clearRect(0, 0, 280, 20);
    labelCtx.fillStyle = '#1f4766';
    labelCtx.font = "500 11px 'Geist Mono',ui-monospace,Menlo,Consolas,monospace";
    labelCtx.textBaseline = 'middle';
    const s = label + ' · ' + n + '%';
    const w = labelCtx.measureText('M').width + 1.1;
    let x = 140 - (w * (label.length + 6)) / 2;
    for (const c of s) {
      labelCtx.fillText(c, x, 10);
      x += w;
    }
  }
  const next = (f) => {
    if (!self.requestAnimationFrame) return setTimeout(() => f(performance.now()), 16);
    let d = 0;
    const k = () => {
      if (!d) {
        d = 1;
        f(performance.now());
      }
    };
    requestAnimationFrame(k);
    setTimeout(k, 120);
  };
  // steady pace: the paper folds in 2.3 s, waits folded if the world is not ready, then turns into place
  function frame(now) {
    const dt = Math.min(34, Math.max(0, now - (lastFrame || now)));
    lastFrame = now;
    progress =
      progress < FOLDED_AT
        ? Math.min(FOLDED_AT, progress + (dt * FOLDED_AT) / 2300)
        : ready
          ? Math.min(1, progress + (dt * (1 - FOLDED_AT)) / 1050)
          : FOLDED_AT;
    draw(progress, now, 0);
    writePercent(
      Math.round(
        progress < FOLDED_AT
          ? (progress / FOLDED_AT) * 90
          : 90 + ((progress - FOLDED_AT) / (1 - FOLDED_AT)) * 10,
      ),
    );
    if (progress >= 1 && !--framesLeft) {
      onDone();
      return;
    }
    next(frame);
  }
  next(frame);
  return (m) => {
    if (m.go) ready = true;
    if (m.spot) {
      resize(m);
      draw(progress, lastFrame, 0);
      writePercent(
        Math.round(
          progress < FOLDED_AT
            ? (progress / FOLDED_AT) * 90
            : 90 + ((progress - FOLDED_AT) / (1 - FOLDED_AT)) * 10,
        ),
      );
    }
  };
}
