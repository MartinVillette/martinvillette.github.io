const toRGB = (c) => `rgb(${c.map(Math.round).join(',')})`;
const mixColours = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const luminance = (c) => {
  const l = c.map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
};

const contrast = (a, b) => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const chroma = (c) => (Math.max(...c) - Math.min(...c)) / 255;

// edge: the colour the picture mostly has along its border. vivid: its strongest colour
function sampleColours(src) {
  const W = 60;
  const H = 50;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.drawImage(src, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  const at = (i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];
  const top = (L, wt) => {
    const B = new Map();
    for (const p of L) {
      const k = p.map((v) => v >> 5).join();
      let b = B.get(k);
      if (!b) B.set(k, (b = { n: 0, s: [0, 0, 0], w: 0 }));
      b.n++;
      p.forEach((v, i) => (b.s[i] += v));
      b.w += wt(p);
    }
    let m = null;
    for (const b of B.values()) if (!m || b.w > m.w) m = b;
    return m && m.s.map((v) => v / m.n);
  };
  const ring = [];
  const all = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const p = at(y * W + x);
      all.push(p);
      if (x < 2 || y < 2 || x > W - 3 || y > H - 3) ring.push(p);
    }
  let e = top(ring, (p) => 0.5 + 1.1 * chroma(p));
  const near = ring.filter((p) => Math.hypot(...p.map((v, i) => v - e[i])) < 42);
  e = [0, 1, 2].map((i) => near.reduce((s, p) => s + p[i], 0) / near.length);
  return {
    edge: e,
    even: near.length / ring.length,
    vivid:
      top(
        all.filter((p) => chroma(p) > 0.22),
        (p) => 0.2 + chroma(p),
      ) || e,
  };
}

function themeOf(it) {
  if (it.th) return it.th;
  let s;
  try {
    s = sampleColours(it.pic || it.cv);
  } catch (e) {
    return (it.th = {});
  }
  const P = [242, 240, 235];
  const L = luminance(s.edge);
  const wash = L > 0.8 && chroma(s.edge) < 0.05 && s.even < 0.9;
  const shot = wash ? mixColours([250, 249, 246], s.vivid, 0.16) : s.edge;
  const dark = L < 0.06;
  const paper = dark
    ? mixColours(s.edge, [0, 0, 0], 0.12)
    : mixColours(shot, P, L < 0.3 ? 0.82 : L < 0.55 ? 0.72 : 0.5);
  const ink = dark ? [245, 243, 238] : [18, 18, 18];
  const to = dark ? [255, 255, 255] : [0, 0, 0];
  let a = s.vivid;
  for (let i = 0; i < 24 && contrast(a, paper) < 4.6; i++) a = mixColours(a, to, 0.09);
  return (it.th = {
    dark,
    seam: !wash && s.even > 0.5,
    v: {
      '--paper': toRGB(paper),
      '--paper-ink': toRGB(ink),
      '--paper-mute': toRGB(mixColours(ink, paper, dark ? 0.34 : 0.36)),
      '--paper-line': dark ? 'rgba(255,255,255,.18)' : 'rgba(18,18,18,.16)',
      '--acc': toRGB(a),
      '--shot': toRGB(shot),
    },
  });
}

const THEME_VARIABLES = ['--shot'];

export function applyTheme(el, it) {
  const t = it && themeOf(it);
  THEME_VARIABLES.forEach((k) => {
    const v = t && t.v && t.v[k];
    if (v) el.style.setProperty(k, v);
    else el.style.removeProperty(k);
  });
  el.classList.toggle('seam', !!(t && t.seam));
}
