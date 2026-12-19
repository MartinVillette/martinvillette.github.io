import { flights, voidLines } from '../data/flights.js';
import { allItems } from '../data/projects.js';
import { howItWorks } from '../data/how-it-works.js';
import { frenchFlights, frenchVoid } from '../data/french/flights.js';
import { frenchHow, frenchItems, frenchTags } from '../data/french/projects.js';
import { frenchUI } from '../data/french/interface.js';
import { storage } from './util.js';
import { state } from './state.js';

state.language = storage.get('ppp-lang', null);

if (state.language !== 'fr' && state.language !== 'en')
  state.language = /^fr/i.test(navigator.language || '') ? 'fr' : 'en';

export const frenchSpaces = (s) => s.replace(/ ([!?:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const missingTexts = new Set();

export const translate = (s) => {
  if (state.language !== 'fr') return s;
  const f = frenchUI[s];
  if (f == null) {
    missingTexts.add(s);
    return s;
  }
  return frenchSpaces(f);
};

// every translated text and where it goes: [object, key, English, French]
const translatedTexts = [];

const registerText = (object, key, french) => {
  if (french) translatedTexts.push([object, key, object[key], frenchSpaces(french)]);
};

flights.forEach((flight) => {
  const french = frenchFlights[flight.id];
  registerText(flight, 'title', french.title);
  registerText(flight, 'route', french.route);
  registerText(flight, 'label', french.label);
  flight.chapters.forEach((chapter, i) => {
    registerText(chapter, 'title', french.chapters[i].title);
    registerText(chapter, 'era', french.chapters[i].era);
    chapter.lines.forEach((line, j) => registerText(line, 1, french.chapters[i].lines[j]));
  });
});

voidLines.forEach((line, i) => registerText(line, 1, frenchVoid[i]));

allItems.forEach((item) => {
  const french = frenchItems[item.id];
  registerText(item, 'title', french.title);
  registerText(item, 'summary', french.summary);
  if (item.kind !== 'project') return;
  registerText(item, 'role', french.role);
  item.did.forEach((_, i) => registerText(item.did, i, french.did[i]));
  item.tags.forEach((tag, i) => registerText(item.tags, i, frenchTags[tag]));
  item.body.forEach((section, i) => {
    registerText(section, 0, french.body[i][0]);
    registerText(section, 1, french.body[i][1]);
  });
});

for (const id in howItWorks) {
  registerText(howItWorks[id], 'intro', frenchHow[id].intro);
  howItWorks[id].points.forEach((_, i) => registerText(howItWorks[id].points, i, frenchHow[id].points[i]));
}

// text written straight in index.html
const translatedParts = '#top,#view,#hint,#end,#modal,#map,#land,#board,#focus';

document.querySelectorAll(translatedParts).forEach((part) => {
  const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const text = node.data.trim();
    const french = frenchUI[text.replace(/\s+/g, ' ')];
    if (text && french != null)
      translatedTexts.push([node, 'data', node.data, node.data.replace(text, frenchSpaces(french))]);
  }
});

document.querySelectorAll('[aria-label]').forEach((el) => {
  const label = el.getAttribute('aria-label');
  if (frenchUI[label] != null) translatedTexts.push([el, 'ariaLabel', label, frenchSpaces(frenchUI[label])]);
});

export const applyLanguage = () => {
  const french = state.language === 'fr';
  for (const [object, key, en, fr] of translatedTexts) object[key] = french ? fr : en;
  document.documentElement.lang = state.language;
};

applyLanguage();
