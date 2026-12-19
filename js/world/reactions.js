import { reducedMotion } from '../core/config.js';
import { smoothstep } from '../core/util.js';

const reactionSeconds = { shake: 0.95, rustle: 0.75, hop: 0.75, boing: 0.85, hum: 1.1, fall: 3.4 };
const activeReactions = new Set();
const matrixA = new THREE.Matrix4();
const matrixB = new THREE.Matrix4();
const matrixC = new THREE.Matrix4();

export function react(t, f, amp = 1) {
  if (reducedMotion && f !== 'fall') return;
  if (t.f && f === 'rustle') return;
  t.f = f;
  t.ft = 0;
  t.amp = amp;
  activeReactions.add(t);
}

// add d on top of whatever the scene itself does to this value
function applyOffset(t, i, o, p, a, d, mul) {
  const k = i + p + a;
  const v = t.r[k] || (t.r[k] = { b: o[p][a], l: NaN });
  const c = o[p][a];
  if (!(Math.abs(c - v.l) < 1e-9)) v.b = c;
  v.l = o[p][a] = mul ? v.b * d : v.b + d;
}

export function updateReactions(dt) {
  for (const t of activeReactions) {
    t.ft += dt;
    const D = reactionSeconds[t.f];
    const k = Math.min(1, t.ft / D);
    const u = t.ft;
    const q = (1 - k) * (1 - k);
    let rz = 0;
    let dy = 0;
    let sy = 1;
    let fl = 0;
    if (k < 1) {
      if (t.f === 'shake') rz = 0.15 * Math.sin(u * 25) * q * t.amp;
      else if (t.f === 'rustle') rz = 0.055 * Math.sin(u * 19) * q * t.amp;
      else if (t.f === 'hop') {
        dy = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k * 0.8) * 0.5 * t.amp;
        sy = 1 + 0.1 * Math.sin(k * Math.PI * 4) * (1 - k);
      } else if (t.f === 'hum') dy = 0.022 * Math.sin(u * 31) * q * t.amp;
      else if (t.f === 'boing') sy = 1 + 0.11 * Math.sin(u * 21) * q * t.amp;
      else fl = k < 0.13 ? smoothstep(k / 0.13) : k < 0.78 ? 1 : 1 - smoothstep((k - 0.78) / 0.22);
    }
    const sx = 1 - (sy - 1) * 0.55;
    if (t.p.length && t.f !== 'hum') {
      const m = matrixA
        .makeTranslation(t.x, t.y + dy, t.z)
        .multiply(matrixB.makeRotationZ(rz - fl * 1.45))
        .multiply(matrixC.makeScale(sx, sy, sx))
        .multiply(matrixB.makeTranslation(-t.x, -t.y, -t.z));
      const S = new Set();
      for (const [im, i, o] of t.p) {
        im.setMatrixAt(i, k < 1 ? matrixC.multiplyMatrices(m, o) : o);
        S.add(im);
      }
      S.forEach((im) => (im.instanceMatrix.needsUpdate = true));
    }
    t.o.forEach((o, i) => {
      const h = o.isGroup ? 0 : o.position.y - t.y;
      applyOffset(t, i, o, 'position', 'y', dy + h * (sy - 1));
      if (rz || fl || t.r[i + 'rotationz'])
        applyOffset(t, i, o, 'rotation', 'z', rz + (o.isGroup ? fl * 1.45 : 0));
      if (h && (rz || t.r[i + 'positionx'])) applyOffset(t, i, o, 'position', 'x', -rz * h);
      applyOffset(t, i, o, 'scale', 'y', sy, 1);
      applyOffset(t, i, o, 'scale', 'x', sx, 1);
    });
    if (k >= 1) {
      t.f = null;
      t.r = {};
      activeReactions.delete(t);
    }
  }
}
