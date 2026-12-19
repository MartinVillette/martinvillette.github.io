import { TAU } from '../core/config.js';

function drawPaperMap() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = (238 + Math.random() * 17) | 0;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  g.globalAlpha = 0.07;
  g.strokeStyle = '#000';
  for (let i = 0; i < 140; i++) {
    g.beginPath();
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const a = Math.random() * TAU;
    const l = 4 + Math.random() * 16;
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.18, 0.18);
  return t;
}

export const paperMap = drawPaperMap();
export const paperMaterials = {};
export const flatMaterials = {};
export const movingMaterials = {};

export const paperMaterial = (c) =>
  paperMaterials[c] ||
  (paperMaterials[c] = new THREE.MeshStandardMaterial({
    color: c,
    roughness: 0.95,
    metalness: 0,
    flatShading: true,
    map: paperMap,
  }));

export const flatMaterial = (c) =>
  flatMaterials[c] || (flatMaterials[c] = new THREE.MeshBasicMaterial({ color: c }));

// shared shader time + wind
export const uniforms = {
  uTime: { value: 0 },
  uWind: { value: 1 },
  uM: { value: new THREE.Vector3(0, 0, 0) },
  uPx: { value: 1 },
};

// wind sway: vertices bend with height, phase from world position
export function swayingMaterial(c, amp, lift, double) {
  const k = [c, amp, lift, double].join();
  if (movingMaterials[k]) return movingMaterials[k];
  const m = new THREE.MeshStandardMaterial({
    color: c,
    roughness: 0.95,
    flatShading: true,
    map: double ? null : paperMap,
    side: double ? THREE.DoubleSide : THREE.FrontSide,
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = uniforms.uTime;
    s.uniforms.uWind = uniforms.uWind;
    s.uniforms.uAmp = { value: amp };
    s.uniforms.uLift = { value: lift };
    s.uniforms.uM = uniforms.uM;
    s.vertexShader =
      'uniform vec3 uM;uniform float uTime;uniform float uWind;uniform float uAmp;uniform float uLift;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
  vec4 wp0=modelMatrix*vec4(0.,0.,0.,1.);
  #ifdef USE_INSTANCING
  wp0=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  #endif
  float hh=max(position.y+uLift,0.);
  transformed.x+=sin(uTime*1.7+wp0.x*.45+wp0.z*.3)*hh*uAmp*uWind;
  transformed.z+=cos(uTime*1.3+wp0.x*.31)*hh*uAmp*.5*uWind;
  vec2 md=wp0.xz-uM.xy;float mr=length(md);float mk=uM.z*exp(-mr*mr*.26)*min(hh,1.)*.95;
  vec3 mw=vec3(md.x/(mr+.15),-.35,md.y/(mr+.15))*mk;
  #ifdef USE_INSTANCING
  mat3 mi=mat3(instanceMatrix);vec3 ms=vec3(dot(mi[0],mi[0]),dot(mi[1],mi[1]),dot(mi[2],mi[2]));mw=vec3(dot(mi[0],mw),dot(mi[1],mw),dot(mi[2],mw))/max(ms,vec3(1e-4))*sqrt(ms.y);
  #endif
  transformed+=mw*step(.001,hh);`,
      );
  };
  m.customProgramCacheKey = () => 'sway';
  return (movingMaterials[k] = m);
}

// moving glints on water
export function waterMaterial(c) {
  if (movingMaterials['w' + c]) return movingMaterials['w' + c];
  const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, flatShading: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = uniforms.uTime;
    s.vertexShader =
      'varying vec3 vWp;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;',
      );
    s.fragmentShader =
      'uniform float uTime;varying vec3 vWp;\n' +
      s.fragmentShader.replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
  float w=sin(vWp.x*3.1+uTime*1.4+sin(vWp.z*2.3+vWp.y*2.1+uTime*.9)*1.2)*sin(vWp.z*4.3+vWp.y*3.2-uTime*1.1+vWp.x*.7);
  float l=sin(vWp.x*.6-uTime*.5+vWp.z*1.9+vWp.y*1.9);
  gl_FragColor.rgb+=smoothstep(.9,1.,w)*.2+smoothstep(.97,1.,l)*.06;`,
      );
  };
  m.customProgramCacheKey = () => 'water';
  return (movingMaterials['w' + c] = m);
}
