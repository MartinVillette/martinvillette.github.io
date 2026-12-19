import { projectLinks } from '../data/projects.js';
import { howItWorks } from '../data/how-it-works.js';
import { education, featuredIds, projects, skills, workHistory } from '../data/profile.js';
import { $, escapeHTML, padNumber } from '../core/util.js';
import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { itemById } from '../core/flights.js';

const EMAIL = 'martin.jm.villette@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/martinvillette/';
const GITHUB = 'https://github.com/MartinVillette';

// a template without the line breaks and the indentation it has in the code
const compact = (strings, ...values) =>
  strings.map((text, i) => text.replace(/\n\s*/g, '') + (values[i] ?? '')).join('');

const list = (items, template) => items.map(template).join('');
const menuIcon = (page) => $(`#tools a[href="#${page}"] svg`).outerHTML;
const externalLink = (url, label) =>
  `<a class="lk" href="${url}" target="_blank" rel="noopener">${label}</a>`;

export const cardSelector = (id) => `:is(.prow,.fcard)[href="#${id}"]`;

export function projectLinksHTML(item) {
  const { site, gh } = projectLinks[item.id] || {};
  return (
    (site ? externalLink(site, translate('Visit the live site ↗')) : '') +
    (gh ? externalLink(`${GITHUB}/${gh}`, translate('Code on GitHub ↗')) : '')
  );
}

function languageButtonHTML() {
  const french = state.language === 'fr';
  return compact`
    <button class="lk" id="plang" aria-label="${french ? 'Switch to English' : 'Passer en français'}">
      ${french ? 'EN' : 'FR'}
    </button>`;
}

function pageBarHTML(middle, nextPage, backToItem = '') {
  const label = nextPage === 'projects' ? translate('All projects') : 'Contact';
  return compact`
    <nav class="pbar">
      <a class="lk" href="#"${backToItem && ` data-fly="${backToItem}"`}>${translate('← Back to the flight')}</a>
      ${middle}
      <span class="pend">
        <a class="lk" href="#${nextPage}">${menuIcon(nextPage)}${label}</a>
        ${languageButtonHTML()}
      </span>
    </nav>`;
}

function featureCardHTML(id, detailed) {
  const item = itemById(id);
  const tags = item.tags.slice(0, detailed ? 2 : 1).map(escapeHTML);
  return compact`
    <a class="fcard" href="#${id}">
      <img src="${item.img}" alt="">
      <b>${escapeHTML(item.title)}</b>
      ${detailed ? `<span class="fs">${escapeHTML(item.summary)}</span>` : ''}
      <span class="k">${[item.year, ...tags].join(' · ')}</span>
    </a>`;
}

export function summaryHTML() {
  const row = ([dates, place, what]) => compact`
    <div class="qrow">
      <span class="k">${translate(dates)}</span>
      <span><b>${place}</b><span>${translate(what)}</span></span>
    </div>`;
  const skillRow = ([kind, names]) => compact`
    <div class="qrow">
      <span class="k">${translate(kind)}</span>
      <span><span>${translate(names)}</span></span>
    </div>`;
  const introduction =
    'I’m a software engineer at Amazon in Luxembourg. I love turning the ideas in my head into real things: apps, games and simulations.';
  return compact`
    ${pageBarHTML(`<span class="k">${translate('In 30 seconds')}</span>`, 'projects')}
    <div class="wrap quick">
      <header class="qhead">
        <div><p class="k">Martin Villette</p><h1>${translate(introduction)}</h1></div>
        <p class="qlinks">
          <a class="lk" href="mailto:${EMAIL}">${EMAIL}</a>
          ${externalLink(LINKEDIN, 'LinkedIn ↗')}
          ${externalLink(GITHUB, 'GitHub ↗')}
        </p>
      </header>
      <div class="qgrid">
        <section class="qs qw"><h2 class="k">${translate('Work')}</h2>${list(workHistory, row)}</section>
        <section class="qs qp">
          <h2 class="k">${translate('Selected work')}</h2>
          <div class="feat">${list(featuredIds, (id) => featureCardHTML(id, false))}</div>
        </section>
        <section class="qs qe"><h2 class="k">${translate('Studies')}</h2>${list(education, row)}</section>
        <section class="qs qt"><h2 class="k">${translate('Tools')}</h2>${list(skills, skillRow)}</section>
      </div>
      <p class="qend"><a class="lk" href="#" data-board>${translate('The long version: choose a flight →')}</a></p>
    </div>`;
}

function neighbourLink(item, name, text) {
  if (!item) return `<span class="lk off">${text}</span>`;
  const title = escapeHTML(item.title);
  return `<a class="lk" href="#${item.id}" title="${title}" aria-label="${translate(name)}: ${title}">${text}</a>`;
}

function projectHeaderHTML(item) {
  const { flight, title, i, era, years } = item.home;
  const [from, to] = years;
  const stop = [escapeHTML(flight.code), escapeHTML(title), `${translate('Stop')} ${padNumber(i + 1)}`];
  return compact`
    <header class="case">
      <div>
        <p class="k">${stop.join(' · ')}</p>
        <p class="yr">${item.year}</p>
        <h1>${escapeHTML(item.title)}</h1>
        <p class="lede">${escapeHTML(item.summary)}</p>
        <a class="lk" href="#" data-fly="${item.id}">${translate('See it in the journey →')}</a>
        ${projectLinks[item.id] ? `<p class="plinks">${projectLinksHTML(item)}</p>` : ''}
      </div>
      <dl class="spec">
        <div><dt class="k">${translate('Role')}</dt><dd>${escapeHTML(item.role)}</dd></div>
        <div>
          <dt class="k">${translate('What I did')}</dt>
          <dd><ul class="dash">${list(item.did, (text) => `<li>${escapeHTML(text)}</li>`)}</ul></dd>
        </div>
        <div>
          <dt class="k">${translate('Tools')}</dt>
          <dd class="tags">${list(item.tags, (tag) => `<span>${escapeHTML(tag)}</span>`)}</dd>
        </div>
        <div>
          <dt class="k">${translate('Period')}</dt>
          <dd>${escapeHTML(era)}, ${from === to ? from : `${from}-${to}`}</dd>
        </div>
      </dl>
    </header>`;
}

function projectBodyHTML(item) {
  const heading = (number, text) => `<h2 class="k">${padNumber(number)} · ${text}</h2>`;
  const sections = list(
    item.body,
    ([title, text], i) => `<section>${heading(i + 1, escapeHTML(title))}<p>${escapeHTML(text)}</p></section>`,
  );
  const how = howItWorks[item.id];
  if (!how) return sections;
  return compact`
    ${sections}
    <section class="how">
      ${heading(item.body.length + 1, translate('Under the hood'))}
      <div>
        <p>${escapeHTML(how.intro)}</p>
        <ul class="dash">${list(how.points, (point) => `<li>${escapeHTML(point)}</li>`)}</ul>
      </div>
    </section>`;
}

function projectFooterHTML(previous, next) {
  const back = previous
    ? `<a href="#${previous.id}"><span class="k">← ${translate('Previous')}</span><b>${escapeHTML(previous.title)}</b></a>`
    : '<span></span>';
  const forward = next
    ? `<a class="nx" href="#${next.id}"><span class="k">${translate('Next')} →</span><b>${escapeHTML(next.title)}</b></a>`
    : `<a class="nx" href="#projects"><span class="k">${translate('Back to')}</span><b>${translate('All projects')}</b></a>`;
  return `<nav class="pn">${back}${forward}</nav>`;
}

export function projectHTML(item) {
  const index = projects.indexOf(item);
  const previous = projects[index - 1];
  const next = projects[index + 1];
  const position = `${padNumber(index + 1)} / ${padNumber(projects.length)}`;
  const navigation = compact`
    <span class="pnav">
      ${neighbourLink(previous, 'Previous project', `← <i>${translate('Previous')}</i>`)}
      <span class="k">${translate('Case file')} ${position}</span>
      ${neighbourLink(next, 'Next project', `<i>${translate('Next')}</i> →`)}
    </span>`;
  return compact`
    ${pageBarHTML(navigation, 'projects', item.id)}
    <div class="wrap">${projectHeaderHTML(item)}</div>
    <figure class="shot"><img src="${item.img}" alt="${escapeHTML(item.title)}"></figure>
    <article class="body">${projectBodyHTML(item)}</article>
    ${projectFooterHTML(previous, next)}`;
}

function projectRowHTML(item) {
  return compact`
    <a class="prow" href="#${item.id}">
      <span class="k">${padNumber(projects.indexOf(item) + 1)}</span>
      <img src="${item.img}" alt="">
      <b>${escapeHTML(item.title)}</b>
      <span class="k hm">${escapeHTML(item.home.title)}</span>
      <span class="k hm">${item.year}</span>
      <span class="k hm">${item.tags.map(escapeHTML).join(' · ')}</span>
      <span aria-hidden="true">→</span>
    </a>`;
}

export function indexHTML() {
  const count = `${padNumber(projects.length)} ${translate('projects')} · 2020-2026`;
  return compact`
    ${pageBarHTML('<span class="k">Index</span>', 'contact')}
    <div class="wrap">
      <header class="ihead">
        <h1>${translate('Projects')}</h1>
        <p class="k">${count}<br>${translate('Every project from every flight, without flying')}</p>
      </header>
      <section class="first">
        <h2 class="k">${translate('Start with these')}</h2>
        <div class="feat">${list(featuredIds, (id) => featureCardHTML(id, true))}</div>
      </section>
      <h2 class="k rest">${translate('Everything else, newest first')}</h2>
      <div class="rows">${list(projects.slice(featuredIds.length), projectRowHTML)}</div>
    </div>`;
}

export function contactHTML() {
  const row = ([name, text, url]) => {
    const value = url ? `<a href="${url}" target="_blank" rel="noopener">${text}</a>` : text;
    return `<div><dt class="k">${name}</dt><dd>${value}</dd></div>`;
  };
  const rows = [
    [translate('Email'), EMAIL, `mailto:${EMAIL}`],
    ['LinkedIn', 'linkedin.com/in/martinvillette', LINKEDIN],
    ['GitHub', 'github.com/MartinVillette', GITHUB],
    [translate('Based in'), 'Luxembourg'],
  ];
  return compact`
    ${pageBarHTML('<span class="k">Contact</span>', 'projects')}
    <div class="wrap">
      <header class="ihead">
        <h1>${translate('Let’s talk')}</h1>
        <p class="k">${translate('About a project, an idea, or just to say hello')}</p>
      </header>
      <dl class="spec cont">${list(rows, row)}</dl>
    </div>`;
}
