import { random } from '../core/util.js';
import { renderer } from './stage.js';
import { paperMaterial } from './materials.js';
import { addGroup, addMesh, pins } from './parts.js';
import { redrawCard } from '../ui/language-switch.js';

export function addPin(it) {
  redrawCard(it);
  const pv = addGroup(it.x, it.y + 6, -0.8);
  const inner = new THREE.Group();
  inner.position.y = -6;
  pv.add(inner);
  const tex = new THREE.CanvasTexture(it.pol);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const side = paperMaterial('#fbf9f4');
  const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.406, 0.04), [side, side, side, side, front, side]);
  m.castShadow = true;
  inner.add(m);

  const hit = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.9),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hit.position.set(0, 0.06, 0.05);
  inner.add(hit);

  addMesh(new THREE.SphereGeometry(0.06, 8, 6), '#e5482f', 0, 0.64, 0.04, { p: inner });
  inner.scale.setScalar(1.55);
  const ln = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 9, 0),
      new THREE.Vector3(0, -6 + 0.64 * 1.55, 0),
    ]),
    new THREE.LineBasicMaterial({ color: '#5b5560' }),
  );
  ln.raycast = () => {};
  pv.add(ln);
  pv.userData = { item: it, ph: random() * 6, inner };
  pins.push(pv);
}
