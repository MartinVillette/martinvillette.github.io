import { crowdLines } from '../data/dialogue.js';
import { state } from '../core/state.js';
import { frenchSpaces } from '../core/language.js';

// a shuffled deck per list: no line comes back before the others were heard
const lineDecks = {};

export function nextLine(t, k, s) {
  const key = (t && t.say) || (crowdLines[k] ? k : crowdLines[s] ? s : 'man');
  const L = crowdLines[key];
  let d = lineDecks[key];
  if (!d || !d.length) {
    const last = d && d.last;
    d = lineDecks[key] = L.map((_, i) => i);
    for (let i = d.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [d[i], d[j]] = [d[j], d[i]];
    }
    if (d.length > 1 && d[d.length - 1] === last) d.unshift(d.pop());
  }
  const i = d.pop();
  d.last = i;
  return state.language === 'fr' ? frenchSpaces(L[i][1]) : L[i][0];
}

export const getLine = (k, i = 0) =>
  state.language === 'fr' ? frenchSpaces(crowdLines[k][i][1]) : crowdLines[k][i][0];
