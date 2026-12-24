import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const DEFAULT_URL = new URL('../library.json', import.meta.url).href;
export const LIB_URL = (typeof window !== 'undefined' && window.LIB_URL) || DEFAULT_URL;

let manifestPromise = null;
const cache = new Map();

export function loadManifest() {
  if (!manifestPromise) {
    manifestPromise = fetch(LIB_URL)
      .then(r => { if (!r.ok) throw new Error('library: manifest ' + LIB_URL + ' -> HTTP ' + r.status); return r.json(); })
      .then(j => j.assets || []);
  }
  return manifestPromise;
}

export async function asset(id) {
  const list = await loadManifest();
  const a = list.find(x => x.id === id);
  if (!a) throw new Error('library: unknown asset id "' + id + '" (see library.json)');
  return a;
}

export async function loadHDRI(id) {
  const key = 'hdri:' + id;
  if (cache.has(key)) return cache.get(key);
  const a = await asset(id);
  const p = new RGBELoader().loadAsync(a.download).then(tex => {
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.LinearSRGBColorSpace;
    return tex;
  });
  cache.set(key, p);
  return p;
}

export async function loadTexture(id, opts = {}) {
  const key = 'tex:' + id + ':' + JSON.stringify(opts);
  if (cache.has(key)) return cache.get(key);
  const a = await asset(id);
  const url = (opts.map && a.maps && a.maps[opts.map]) || a.download;
  const p = new THREE.TextureLoader().loadAsync(url).then(tex => {
    tex.colorSpace = opts.srgb === false ? THREE.LinearSRGBColorSpace : THREE.SRGBColorSpace;
    if (opts.repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(opts.repeat[0], opts.repeat[1]);
    }
    tex.anisotropy = opts.anisotropy || 4;
    return tex;
  });
  cache.set(key, p);
  return p;
}

export async function loadModel(id) {
  const key = 'model:' + id;
  if (cache.has(key)) return cache.get(key);
  const a = await asset(id);
  const inc = a.include || {};
  const mgr = new THREE.LoadingManager();
  mgr.setURLModifier(url => {
    const clean = url.split('?')[0];
    for (const [rel, abs] of Object.entries(inc)) {
      if (clean.endsWith(rel) || clean.endsWith(rel.split('/').pop())) return abs;
    }
    return url;
  });
  const p = new GLTFLoader(mgr).loadAsync(a.download).then(g => {
    const root = g.scene;
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    root.position.sub(centre);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const holder = new THREE.Group();
    holder.add(root);
    holder.userData.fit = (target = 1) => { holder.scale.setScalar(target / maxDim); return holder; };
    return holder;
  });
  cache.set(key, p);
  return p;
}

export async function preload(ids) {
  return Promise.all(ids.map(async id => {
    const a = await asset(id);
    if (a.category === 'hdri') return loadHDRI(id);
    if (a.category === 'texture') return loadTexture(id);
    if (a.category === 'model') return loadModel(id);
    throw new Error('library: asset "' + id + '" has unknown category "' + a.category + '"');
  }));
}
