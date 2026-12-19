export const seed = { value: 7 };
export const $ = (s) => document.querySelector(s);
export const padNumber = (n) => String(n).padStart(2, '0');
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (t) => t * t * (3 - 2 * t);

export const random = () => {
  seed.value |= 0;
  seed.value = (seed.value + 0x6d2b79f5) | 0;
  let t = Math.imul(seed.value ^ (seed.value >>> 15), 1 | seed.value);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const wave = (x, s, f) =>
  0.55 * Math.sin(x * f + s) + 0.3 * Math.sin(x * f * 2.3 + s * 1.7) + 0.15 * Math.sin(x * f * 5.1 + s * 0.3);

export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const storage = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v == null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
};

export const nextFrame = () => new Promise((done) => requestAnimationFrame(() => done()));

export const escapeHTML = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
