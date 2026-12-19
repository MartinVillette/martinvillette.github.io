import { defaultView, viewLimits } from '../core/camera-range.js';
import { $, clamp, storage } from '../core/util.js';

// interface style switcher
// camera view panel
export let view = { ...defaultView, ...storage.get('ppp-view3', {}) };

for (const k in defaultView) view[k] = clamp(+view[k] || 0, ...viewLimits[k]);

const viewPanel = $('#view');
export const viewButton = $('#viewbtn');

function showView() {
  for (const k in defaultView) {
    $('#v-' + k).value = view[k];
    $('#o-' + k).textContent = view[k] + (k === 'dist' ? '' : '°');
  }
}

viewPanel.addEventListener('input', (e) => {
  const k = e.target.id.slice(2);
  if (k in defaultView) {
    view[k] = +e.target.value;
    showView();
    storage.set('ppp-view3', view);
  }
});

$('#v-reset').onclick = () => {
  view = { ...defaultView };
  showView();
  storage.set('ppp-view3', view);
};

export const toggleView = () => {
  viewPanel.hidden = !viewPanel.hidden;
  viewButton.setAttribute('aria-expanded', !viewPanel.hidden);
};

viewButton.onclick = toggleView;

showView();
