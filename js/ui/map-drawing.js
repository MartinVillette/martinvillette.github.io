import { VOID_WIDTH } from '../core/config.js';
import { clamp, escapeHTML, padNumber, wave } from '../core/util.js';
import { translate } from '../core/language.js';
import { chapterCount, chapters, flightEnd, flightItems, voidStart } from '../core/flights.js';
import { yearMarks } from '../world/parts.js';

const HEIGHT = 250;
const INK = (opacity) => `rgba(18,18,18,${opacity})`;

// from a place in the flight to a point on the map, which is 1000 wide
export const mapX = (x) => (x / flightEnd) * 1000;
export const mapY = (x) => 118 - Math.sin(x * 0.09) * 12;
const fixed = (n) => n.toFixed(1);
const line = (x1, y1, x2, y2, style) =>
  `<line x1="${fixed(x1)}" y1="${y1}" x2="${fixed(x2)}" y2="${y2}" ${style}/>`;
const titles = (x, title, subtitle) =>
  `<text class="ct" x="${fixed(x + 8)}" y="18">${title}</text><text x="${fixed(x + 8)}" y="31">${subtitle}</text>`;

function chapterSVG(c) {
  const left = mapX(c.x0);
  const right = mapX(c.x1);
  let hills = `M${fixed(left)},${HEIGHT}`;
  for (let x = c.x0; x <= c.x1 + 0.01; x += 1)
    hills += `L${fixed(mapX(x))},${fixed(196 - 34 * (0.5 + 0.5 * wave(x, c.i * 5 + 1, 0.1)))}`;
  return [
    `<rect x="${fixed(left)}" y="0" width="${fixed(right - left)}" height="${HEIGHT}" fill="${c.band}" opacity=".16"/>`,
    `<path d="${hills}L${fixed(right)},${HEIGHT}Z" fill="${c.band}" opacity=".55"/>`,
    line(left, 0, left, HEIGHT, `stroke="${INK(0.22)}"`),
    titles(left, `${padNumber(c.i + 1)} ${escapeHTML(c.title)}`, `${c.years[0]}-${c.years[1]}`),
  ].join('');
}

function voidSVG() {
  const left = mapX(voidStart);
  return [
    `<rect x="${fixed(left)}" y="0" width="${fixed(1000 - left)}" height="${HEIGHT}" fill="url(#hatch)"/>`,
    line(left, 0, left, HEIGHT, `stroke="${INK(0.4)}" stroke-dasharray="3 3"`),
    titles(left, `${padNumber(chapterCount + 1)} ${translate('Uncharted')}`, translate('What’s next?')),
  ].join('');
}

function routeSVG() {
  let route = '';
  for (let x = 0; x <= flightEnd - 4; x += 0.5) {
    const turbulence = clamp((x - voidStart) / VOID_WIDTH, 0, 1);
    const y = mapY(x) + Math.sin(x * 2.3) * turbulence * 14;
    route += `${x ? 'L' : 'M'}${fixed(mapX(x))},${fixed(y)}`;
  }
  const end = `x="${fixed(mapX(flightEnd) - 14)}" y="${fixed(mapY(flightEnd) + 4)}"`;
  return `<path d="${route}" fill="none" stroke="${INK(0.55)}" stroke-width="1" stroke-dasharray="4 4"/><text ${end} class="ct" font-size="14">?</text>`;
}

function yearsSVG() {
  let lastLabel = -99;
  return yearMarks
    .map((mark) => {
      const x = mapX(mark.x);
      const labelled = x - lastLabel > 34;
      if (labelled) lastLabel = x;
      const label = labelled ? `<text x="${fixed(x + 3)}" y="246">${mark.el.textContent}</text>` : '';
      return line(x, labelled ? 234 : 240, x, HEIGHT, `stroke="${INK(0.4)}"`) + label;
    })
    .join('');
}

function pinSVG(item, i) {
  const x = mapX(item.x);
  const y = 58 + (i % 2) * 16;
  const number = padNumber(i + 1);
  const shape =
    item.kind === 'project'
      ? `<circle cx="${fixed(x)}" cy="${y}" r="9"/>`
      : `<rect x="${fixed(x - 8)}" y="${y - 8}" width="16" height="16"/>`;
  return [
    line(x, y, x, fixed(mapY(item.x)), `stroke="${INK(0.4)}" stroke-dasharray="1 2"`),
    `<a class="pin" href="#" data-go="${item.id}" aria-label="${number} ${escapeHTML(item.title)}">`,
    `${shape}<text x="${fixed(x)}" y="${y + 2.7}" text-anchor="middle">${number}</text></a>`,
  ].join('');
}

export function mapSVG() {
  return [
    '<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">',
    `<line x1="0" y1="0" x2="0" y2="6" stroke="${INK(0.16)}"/></pattern></defs>`,
    ...chapters.map(chapterSVG),
    voidSVG(),
    routeSVG(),
    yearsSVG(),
    ...flightItems.map(pinSVG),
    '<g id="mplane"><path d="M9,0 L-7,-5 L-3,0 L-7,5Z" fill="var(--acc)"/>',
    `<text class="here" x="-4" y="-10">${translate('You are here')}</text></g>`,
  ].join('');
}

export function legendHTML() {
  return flightItems
    .map((item, i) => {
      const place = item.kind === 'photo' ? 'Photo' : escapeHTML(item.c.title);
      return `<li><button data-go="${item.id}"><span class="k">${padNumber(i + 1)}</span><b>${escapeHTML(item.title)}</b><span class="k">${place} · ${item.year}</span></button></li>`;
    })
    .join('');
}
