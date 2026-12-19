import { smallScreen } from '../core/config.js';
import { $, clamp, lerp, padNumber, smoothstep } from '../core/util.js';
import { state } from '../core/state.js';
import { translate } from '../core/language.js';
import { flightItems } from '../core/flights.js';
import { camera } from '../world/stage.js';
import { pins } from '../world/parts.js';
import { cardEl, dimEl, focusEl, leadDot, leadEl, leadLine, projected } from './elements.js';
import { cardItem, openedAt, swapCard } from './card.js';
import { mapEl } from './map.js';
import { titleEdge } from './year-labels.js';

let labelWidth = null;

function nearestItem(within) {
  let distance = within;
  let item = null;
  for (const pin of pins) {
    const d = Math.abs(pin.userData.item.x - state.cameraX - 0.4);
    if (d < distance) {
      distance = d;
      item = pin.userData.item;
    }
  }
  return { item, distance };
}

// an open card changes to the next project when the reader keeps scrolling
export function updateOpenCard() {
  if (cardEl.hidden || !cardItem || !mapEl.hidden || state.introStart !== -2) return;
  if (!smallScreen.matches && Math.abs(state.cameraX - openedAt) > 0.8) state.cardFollows = true;
  if (!state.cardFollows) return;
  state.autoplayBeforeCard = false;
  const { item } = nearestItem(4.5);
  if (item && item !== cardItem) swapCard(item);
}

export function updateFocusTarget(dt, rushing) {
  let target = 0;
  if (!rushing && state.introStart === -2 && cardEl.hidden && !state.landingOpen) {
    const { item, distance } = nearestItem(9);
    if (item) target = 1 - clamp((distance - 1.4) / 3.6, 0, 1);
    if (target > 0) state.focusItem = item;
  }
  const rate = target > state.focusAmount ? 3 : 5;
  state.focusAmount = lerp(state.focusAmount, target, 1 - Math.exp(-dt * rate));
}

function writeLabel(item) {
  state.focusShown = item;
  labelWidth = null;
  const isProject = item.kind === 'project';
  const details = isProject
    ? item.tags.slice(0, smallScreen.matches ? 2 : 9).join(' · ')
    : 'Photo · ' + item.year;
  $('#fk').textContent =
    `${padNumber(flightItems.indexOf(item) + 1)} / ${padNumber(flightItems.length)} · ${details}`;
  $('#ft').textContent = item.title;
  $('#fb').textContent = translate(isProject ? 'View project →' : 'Open photo →');
}

// beside its picture, or above it on phones; false if it would cover the chapter title
function placeLabel(x, y) {
  const phone = state.width < 700;
  const landscapePhone = !phone && state.height <= 480;
  const gap = landscapePhone ? 34 : 110;
  if ((phone || landscapePhone) && labelWidth == null) labelWidth = focusEl.offsetWidth;

  const roomNeeded = landscapePhone ? gap + labelWidth + 14 : 360;
  const onLeft = !phone && x > state.width - roomNeeded;
  let labelX = onLeft ? x - 110 : x + gap;
  let labelY = Math.max(160, y - 88);
  if (phone) {
    labelX = clamp(x, labelWidth / 2 + 14, state.width - labelWidth / 2 - 14);
    labelY = Math.max(248, y - 60);
  }

  leadLine.setAttribute('x1', x);
  leadLine.setAttribute('y1', y);
  leadLine.setAttribute('x2', labelX);
  leadLine.setAttribute('y2', labelY);
  leadDot.setAttribute('cx', x);
  leadDot.setAttribute('cy', y);
  const anchor = phone ? '-50%' : onLeft ? '-100%' : '0';
  focusEl.style.transform = `translate(${labelX.toFixed(1)}px,${labelY.toFixed(1)}px) translate(${anchor},-100%)`;
  dimEl.style.setProperty('--x', (x + (onLeft ? 70 : -70)).toFixed(0) + 'px');
  dimEl.style.setProperty('--y', (y - 30).toFixed(0) + 'px');

  const leftEdge = onLeft ? labelX - labelWidth : labelX;
  return !(landscapePhone && leftEdge < titleEdge.right + 36);
}

export function updateFocusLabel() {
  const item = state.focusItem;
  let visible = false;
  if (item && state.focusAmount > 0.02) {
    projected.set(item.x + 0.95, item.y + 0.3, -0.8).project(camera);
    const x = ((projected.x + 1) / 2) * state.width;
    const y = ((1 - projected.y) / 2) * state.height;
    if (projected.z < 1 && x > 0 && x < state.width && y > 60 && y < state.height) {
      if (state.focusShown !== item) writeLabel(item);
      visible = placeLabel(x, y);
    }
  }
  const opacity = visible ? smoothstep(clamp((state.focusAmount - 0.15) / 0.6, 0, 1)) : 0;
  leadEl.style.opacity = opacity.toFixed(3);
  dimEl.style.opacity = (opacity * 0.85).toFixed(3);
  focusEl.classList.toggle('on', opacity > 0.5);
}
