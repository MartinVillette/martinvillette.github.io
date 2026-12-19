import { $ } from '../core/util.js';

export const canvas = $('#c');
export const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });

renderer.setPixelRatio(Math.min(devicePixelRatio, Math.min(innerWidth, innerHeight) < 700 ? 1.35 : 1.75));

renderer.shadowMap.enabled = true;

renderer.shadowMap.autoUpdate = false;

renderer.shadowMap.type = THREE.PCFSoftShadowMap;

export const scene = new THREE.Scene();

scene.fog = new THREE.Fog(0xffffff, 30, 95);

export const camera = new THREE.PerspectiveCamera(40, 1, 1, 400);
export const skyLight = new THREE.HemisphereLight(0xffffff, 0x8a7f70, 0.6);

scene.add(skyLight);

export const sunLight = new THREE.DirectionalLight(0xffffff, 1);

sunLight.castShadow = true;

const lowResolution = Math.min(innerWidth, innerHeight) < 700;

sunLight.shadow.mapSize.set(lowResolution ? 1024 : 2048, lowResolution ? 1024 : 2048);

Object.assign(sunLight.shadow.camera, { left: -38, right: 38, top: 24, bottom: -24, near: 1, far: 100 });

sunLight.shadow.bias = -0.0006;

sunLight.shadow.normalBias = 0.03;

scene.add(sunLight, sunLight.target);

export const SKY_HEIGHT = 44;

// sky gradient
export const skyGeometry = new THREE.PlaneGeometry(900, 300, 1, 1);

skyGeometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(12), 3));

export const skyDome = new THREE.Mesh(
  skyGeometry,
  new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, depthWrite: false }),
);

skyDome.renderOrder = -1;

scene.add(skyDome);
