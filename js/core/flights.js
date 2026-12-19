import { sceneSettings } from '../data/scenes.js';
import { flights, voidLines } from '../data/flights.js';
import { allItems, homeFlights } from '../data/projects.js';
import { CHAPTER_WIDTH, VOID_WIDTH } from './config.js';
import { toEnvironment } from '../world/environment.js';

export let chapters = [];
export let flightItems = [];
export let chapterCount = 0;
export let voidStart = 0;
export let flightEnd = VOID_WIDTH;
export let currentFlight = null;

// every item has a home stop (the first flight it appears in): the project pages use it
export const itemById = (id) => {
  const it = allItems.find((i) => i.id === id);
  if (!it) throw new Error('Unknown item ' + id);
  return it;
};

flights.forEach((f) =>
  f.chapters.forEach((c, i) =>
    c.items.forEach(([id]) => {
      const it = itemById(id);
      if (!it.home && (!homeFlights[id] || homeFlights[id] === f.id))
        it.home = {
          flight: f,
          i,
          get title() {
            return c.title;
          },
          get era() {
            return c.era;
          },
          years: c.years,
          band: sceneSettings[c.scene].band,
        };
    }),
  ),
);

export const subtitles = [];
export const lightKeys = [];

export function setFlight(f) {
  currentFlight = f;
  chapters = f.chapters;
  chapters.forEach((c, i) => {
    Object.assign(c, sceneSettings[c.scene]);
    c.i = i;
    c.x0 = i * CHAPTER_WIDTH;
    c.x1 = c.x0 + CHAPTER_WIDTH;
  });
  chapterCount = chapters.length;
  voidStart = CHAPTER_WIDTH * chapterCount;
  flightEnd = voidStart + VOID_WIDTH;
  flightItems = [];
  chapters.forEach((c) =>
    c.items.forEach(([id, at]) => {
      const it = itemById(id);
      it.c = c;
      it.y = it.kind === 'project' ? 4.5 : 4.4;
      it.x = c.x0 + at * CHAPTER_WIDTH;
      flightItems.push(it);
    }),
  );
  subtitles.length = 0;
  [...chapters, { x0: voidStart, x1: flightEnd - 12, lines: voidLines }].forEach((c) => {
    const w = c.x1 - c.x0;
    c.lines.forEach((l, j) =>
      subtitles.push({
        l,
        x0: c.x0 + l[0] * w,
        x1: j + 1 < c.lines.length ? c.x0 + c.lines[j + 1][0] * w - 1.5 : c.x1 - 3,
        t: l[1],
      }),
    );
  });
  lightKeys.length = 0;
  chapters.forEach((c) => {
    const e = toEnvironment(c.env);
    lightKeys.push([c.x0 + 10, e], [c.x1 - 10, e]);
  });
  lightKeys.push(
    [
      voidStart + 16,
      toEnvironment({
        top: '#3a3a48',
        bot: '#6b6b78',
        hemi: '#b8b8c8',
        hi: 0.5,
        dir: '#d8d8e0',
        di: 0.5,
        fn: 16,
        ff: 70,
      }),
    ],
    [
      flightEnd - 6,
      toEnvironment({
        top: '#111115',
        bot: '#24242c',
        hemi: '#8a8a99',
        hi: 0.35,
        dir: '#a0a0b0',
        di: 0.3,
        fn: 6,
        ff: 42,
      }),
    ],
  );
}
