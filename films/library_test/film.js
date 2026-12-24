import * as THREE from 'three';
import { loadHDRI, loadTexture, loadModel } from '../library.js';

const canvas = document.getElementById('gl');
const out = document.getElementById('out');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070d);
const camera = new THREE.PerspectiveCamera(38, 1080 / 1920, 0.1, 100);
camera.position.set(0, 0.4, 4.2);

const [hdri, tex, model] = await Promise.all([
  loadHDRI('hdri-studio_small_08'),
  loadTexture('tex-metal_plate', { repeat: [2, 2] }),
  loadModel('model-Camera_01'),
]);
scene.environment = hdri;

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.6 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.1;
scene.add(floor);

model.userData.fit(1.6);
model.position.y = -0.2;
scene.add(model);

const key = new THREE.DirectionalLight(0xfff1d0, 2.2);
key.position.set(2, 3, 2);
scene.add(key);

const ctx = out.getContext('2d');
window.duration = 4;
window.renderFrame = (t) => {
  model.rotation.y = t * 0.6;
  camera.position.z = 4.2 - Math.sin(t * 0.5) * 0.3;
  camera.lookAt(0, -0.1, 0);
  renderer.render(scene, camera);
  ctx.drawImage(canvas, 0, 0);
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true;
