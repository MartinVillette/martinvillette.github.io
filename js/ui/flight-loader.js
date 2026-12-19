import { flights } from '../data/flights.js';
import { $, nextFrame, seed } from '../core/util.js';
import { state } from '../core/state.js';
import { chapterCount, chapters, setFlight } from '../core/flights.js';
import { camera, renderer, scene } from '../world/stage.js';
import { flatMaterials, movingMaterials, paperMap, paperMaterials } from '../world/materials.js';
import { chapter } from '../world/chapter.js';
import { chapterGroups, pins, yearMarks } from '../world/parts.js';
import { blendSeams, vertexPaperDoubleSided, vertexPaperMaterial } from '../world/terrain.js';
import { addMountainRange, backdropGlowMaterial, backdropMaterial } from '../world/backdrop.js';
import { prepareEffects, prepareParts } from '../world/performance.js';
import { mergeStillParts, sharedMaterials, trimShadows } from '../world/merge.js';
import { buildChapter, buildVoid } from '../world/build.js';
import { resetHUD } from './hud.js';
import { resize } from './layout.js';

export async function loadFlight(f, onP) {
  const keep = new Set([
    ...Object.values(paperMaterials),
    ...Object.values(flatMaterials),
    ...Object.values(movingMaterials),
    vertexPaperMaterial(),
    vertexPaperDoubleSided,
    backdropMaterial(),
    backdropGlowMaterial(),
    ...sharedMaterials,
  ]);
  for (const g of chapterGroups) {
    scene.remove(g);
    g.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      ms.forEach((m) => {
        if (keep.has(m)) return;
        if (m.map && m.map !== paperMap) m.map.dispose();
        m.dispose();
      });
    });
  }
  chapterGroups.length = pins.length = yearMarks.length = 0;
  $('#years').innerHTML = '';
  setFlight(f);
  seed.value = 7 + flights.indexOf(f) * 97;
  for (const c of chapters) {
    buildChapter(c);

    if (onP) onP((c.i + 1) / chapterCount);

    await nextFrame();
  }
  blendSeams();
  await nextFrame();
  addMountainRange();
  await nextFrame();
  buildVoid();
  await nextFrame();
  renderer.compile(scene, camera);
  resize();
  resetHUD();
  await warmUp();
}

// draw every chapter once, off screen, so nothing has to be prepared in the middle of the flight
async function warmUp() {
  const rt = new THREE.WebGLRenderTarget(8, 8);
  const ms = [];
  const fx = prepareEffects();
  for (const g of chapterGroups) {
    if (g !== chapter.frontRange) {
      if (g.userData.an) mergeStillParts(g);
      trimShadows(g);
      prepareParts(g);
    }
    (g.userData.cull || []).forEach((c) => (c.o.visible = true));
    renderer.shadowMap.needsUpdate = true;
    const show = chapterGroups.map((h) => h.visible);
    chapterGroups.forEach((h) => (h.visible = h === g));
    ms.length = 0;
    g.traverse((o) => {
      if (o.frustumCulled) {
        o.frustumCulled = false;
        ms.push(o);
      }
    });
    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    ms.forEach((o) => (o.frustumCulled = true));
    chapterGroups.forEach((h, i) => (h.visible = show[i]));
    await nextFrame();
  }
  fx();
  state.lightKey = '';
  rt.dispose();
}
