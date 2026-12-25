import * as THREE from 'three';

// Ear examination — ultra-detailed procedural scene (no external assets).
// Head with pinna (helix, antihelix, concha, tragus, antitragus, lobule), S-shaped ear canal
// (cartilaginous outer third with cerumen and cilia, bony inner two-thirds), tympanic membrane
// with malleus handle and cone of light, middle-ear cavity with malleus / incus / stapes,
// tensor tympani, stapedius, round window, Eustachian tube and mastoid air cells, inner ear
// (cochlea spiral, vestibule, three semicircular canals with ampullae, vestibular nerve),
// temporal bone cutaway, otoscope (knurled handle, switch, battery cap, lens, insufflation
// port, speculum, fibre-optic cable, light beam) and a clinician's hand with nails and cuff.

const SKIN = 0xd9a37a;
const SKIN_DARK = 0xb9825c;
const CARTILAGE = 0xe0b08a;
const BONE = 0xe8dcc0;
const STEEL = 0x9aa6b5;
const PLASTIC = 0x1f2733;
const COAT = 0xdfe7f0;

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.0, ...opts });
}

function skinMat(color = SKIN, opts = {}) {
  return mat(color, { roughness: 0.56, transparent: true, opacity: 1, ...opts });
}

function noiseTexture(size = 256, base = 128, spread = 26, dots = 2600) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = 'rgb(' + base + ',' + base + ',' + base + ')';
  g.fillRect(0, 0, size, size);
  let s = 1234567;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let i = 0; i < dots; i++) {
    const v = Math.round(base + (rnd() - 0.5) * 2 * spread);
    g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
    const r = 0.6 + rnd() * 1.8;
    g.beginPath();
    g.arc(rnd() * size, rnd() * size, r, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function knurlTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = 'rgb(128,128,128)';
  g.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 4) {
    g.fillStyle = x % 8 === 0 ? 'rgb(190,190,190)' : 'rgb(70,70,70)';
    g.fillRect(x, 0, 2, 64);
  }
  for (let y = 0; y < 64; y += 8) {
    g.fillStyle = 'rgba(0,0,0,0.18)';
    g.fillRect(0, y, 256, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 1);
  return t;
}

function glowTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner);
  gr.addColorStop(0.35, inner.replace(/[\d.]+\)$/, '0.5)'));
  gr.addColorStop(1, outer);
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function backdropTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#0a101c'); bg.addColorStop(0.55, '#070b14'); bg.addColorStop(1, '#03050a');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  const rg = g.createRadialGradient(256, 250, 20, 256, 250, 300);
  rg.addColorStop(0, 'rgba(255,209,102,0.16)'); rg.addColorStop(0.4, 'rgba(127,214,255,0.07)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 1.5;
  for (let i = 1; i <= 6; i++) { g.beginPath(); g.arc(256, 250, 40 + i * 44, 0, Math.PI * 2); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.09)';
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * Math.PI * 2;
    g.beginPath(); g.moveTo(256 + Math.cos(a) * 292, 250 + Math.sin(a) * 292); g.lineTo(256 + Math.cos(a) * 304, 250 + Math.sin(a) * 304); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function labelSprite(text, color = '#ffd166') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(5,7,13,0.86)';
  g.beginPath(); g.roundRect(6, 22, 500, 84, 18); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 2; g.stroke();
  g.fillStyle = color; g.font = '600 44px -apple-system, Segoe UI, Roboto, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, opacity: 0 });
  const s = new THREE.Sprite(m);
  s.renderOrder = 10;
  return s;
}

function tube(points, radius, material, radial = 10, segs = 64) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius, radial, false), material);
}

function ball(r, material, x, y, z, sx = 1, sy = 1, sz = 1, ws = 20, hs = 14) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), material);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
}

function capsule(r, len, material, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return m;
}

export function createEarExam() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070d);
  scene.fog = new THREE.Fog(0x05070d, 5.5, 13);

  const camera = new THREE.PerspectiveCamera(34, 9 / 16, 0.05, 60);

  scene.add(new THREE.HemisphereLight(0x9fc4ff, 0x1a1208, 0.75));
  const key = new THREE.DirectionalLight(0xfff1d6, 2.5);
  key.position.set(2.2, 2.8, 2.6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fd6ff, 1.9);
  rim.position.set(-2.5, 1.0, -2.0);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffd9b0, 0.95);
  fill.position.set(-1.5, -0.5, 2.5);
  scene.add(fill);
  const under = new THREE.PointLight(0x7fd6ff, 0.5, 4);
  under.position.set(0.1, -0.5, 0.9);
  scene.add(under);

  // backdrop + dust
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ map: backdropTexture(), depthWrite: false, fog: false })
  );
  backdrop.position.set(0, 0, -3.2);
  scene.add(backdrop);

  const dustGeo = new THREE.BufferGeometry();
  const dustN = 220;
  const dustPos = new Float32Array(dustN * 3);
  let ds = 987654321;
  const drnd = () => { ds = (ds * 1103515245 + 12345) & 0x7fffffff; return ds / 0x7fffffff; };
  for (let i = 0; i < dustN; i++) {
    dustPos[i * 3] = (drnd() - 0.5) * 5.5;
    dustPos[i * 3 + 1] = (drnd() - 0.5) * 5.5;
    dustPos[i * 3 + 2] = (drnd() - 0.5) * 3.0 + 0.4;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: glowTexture('rgba(255,230,180,1)', 'rgba(255,230,180,0)'), size: 0.035, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  const skinBump = noiseTexture(256, 128, 30, 3200);
  skinBump.repeat.set(3, 3);
  const knurl = knurlTexture();

  // ---------------------------------------------------------------- head
  const head = new THREE.Group();
  scene.add(head);
  const glassMats = [];
  const gm = (m) => { glassMats.push(m); return m; };

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.5, 56, 40), gm(skinMat(SKIN, { roughness: 0.58, bumpMap: skinBump, bumpScale: 0.004 })));
  skull.scale.set(0.94, 1.12, 0.98);
  head.add(skull);

  const cheek = ball(0.17, gm(skinMat(SKIN, { bumpMap: skinBump, bumpScale: 0.003 })), -0.26, -0.14, 0.3, 1.0, 0.9, 0.85);
  head.add(cheek);
  const jaw = ball(0.34, gm(skinMat(SKIN, { roughness: 0.6, bumpMap: skinBump, bumpScale: 0.003 })), -0.1, -0.34, 0.02, 0.92, 0.84, 0.88);
  head.add(jaw);
  const chin = ball(0.1, gm(skinMat(SKIN)), -0.37, -0.43, 0.07, 1.0, 0.85, 0.9);
  head.add(chin);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.62, 28), gm(skinMat(SKIN_DARK, { roughness: 0.7 })));
  neck.position.set(-0.06, -0.74, 0);
  head.add(neck);
  const scm = tube([[-0.02, -0.52, 0.17], [-0.1, -0.72, 0.12], [-0.2, -0.98, 0.03]], 0.036, gm(skinMat(SKIN_DARK, { roughness: 0.7 })), 10, 24);
  head.add(scm);
  const shirtCollar = ball(0.3, gm(mat(0x2a3442, { roughness: 0.85, transparent: true, opacity: 1 })), -0.06, -1.06, 0.0, 1.0, 0.3, 0.62);
  head.add(shirtCollar);
  const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.16), gm(mat(0x35435a, { roughness: 0.85, transparent: true, opacity: 1 })));
  lapel.position.set(-0.16, -0.95, 0.13);
  lapel.rotation.z = 0.25;
  head.add(lapel);

  // hair cap + strands
  const hairMat = gm(mat(0x2a2118, { roughness: 0.92, transparent: true, opacity: 1 }));
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.52, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.44), hairMat);
  hair.scale.set(0.96, 1.12, 1.0);
  hair.position.set(0.04, 0.02, -0.03);
  hair.rotation.z = 0.18;
  head.add(hair);
  for (let i = 0; i < 70; i++) {
    const a = drnd() * Math.PI * 2;
    const ph = drnd() * Math.PI * 0.4;
    const r = 0.525;
    const x = 0.04 + Math.sin(ph) * Math.cos(a) * r * 0.96;
    const y = 0.02 + Math.cos(ph) * r * 1.12;
    const z = -0.03 + Math.sin(ph) * Math.sin(a) * r;
    if (y < -0.05) continue;
    const strand = capsule(0.0035, 0.05 + drnd() * 0.05, hairMat, x, y, z, Math.PI * 0.5 + (drnd() - 0.5) * 0.5, 0, a);
    head.add(strand);
  }
  const sideburn = capsule(0.03, 0.1, hairMat, 0.02, 0.02, 0.42, 0.2, 0, 0.1);
  head.add(sideburn);

  // face
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 18), gm(skinMat(SKIN)));
  nose.rotation.z = Math.PI / 2;
  nose.position.set(-0.49, -0.05, 0.0);
  head.add(nose);
  head.add(ball(0.022, gm(mat(0x3a2018, { roughness: 0.8, transparent: true, opacity: 1 })), -0.5, -0.1, 0.035));
  head.add(ball(0.022, gm(mat(0x3a2018, { roughness: 0.8, transparent: true, opacity: 1 })), -0.5, -0.1, -0.035));
  const lipMat = gm(mat(0xb06a5a, { roughness: 0.5, transparent: true, opacity: 1 }));
  head.add(capsule(0.022, 0.1, lipMat, -0.43, -0.245, 0.0, 0, 0, Math.PI / 2));
  head.add(capsule(0.02, 0.09, lipMat, -0.43, -0.275, 0.0, 0, 0, Math.PI / 2));
  const eyeWhite = ball(0.048, gm(mat(0xf2f0ea, { roughness: 0.25, transparent: true, opacity: 1 })), -0.4, 0.1, 0.2);
  head.add(eyeWhite);
  head.add(ball(0.024, gm(mat(0x3a5a7a, { roughness: 0.2, transparent: true, opacity: 1 })), -0.425, 0.1, 0.235));
  head.add(ball(0.012, gm(mat(0x08080a, { roughness: 0.2, transparent: true, opacity: 1 })), -0.432, 0.1, 0.25));
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.052, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), gm(skinMat(SKIN)));
  lid.position.set(-0.4, 0.1, 0.2);
  lid.rotation.z = 0.5;
  head.add(lid);
  const brow = capsule(0.012, 0.15, hairMat, -0.4, 0.175, 0.225, 0, 0, Math.PI / 2 - 0.12);
  head.add(brow);
  for (let i = 0; i < 9; i++) {
    head.add(capsule(0.003, 0.03, hairMat, -0.46 + i * 0.016, 0.19 + i * 0.002, 0.235, 0.2, 0, 0.5));
  }
  for (let i = 0; i < 7; i++) {
    head.add(capsule(0.0025, 0.022, hairMat, -0.44 + i * 0.012, 0.135, 0.245, 0.3, 0, 0.9));
  }

  // ---------------------------------------------------------------- ear (pinna)
  const ear = new THREE.Group();
  ear.position.set(0.06, -0.02, 0.46);
  head.add(ear);
  const earMat = gm(skinMat(CARTILAGE, { roughness: 0.5, bumpMap: skinBump, bumpScale: 0.003 }));
  const earDark = gm(skinMat(SKIN_DARK, { roughness: 0.62 }));
  const helix = tube([[-0.07, 0.02, 0.02], [-0.06, 0.1, 0.03], [-0.02, 0.155, 0.035], [0.04, 0.15, 0.032], [0.085, 0.1, 0.025], [0.095, 0.02, 0.018], [0.08, -0.06, 0.012], [0.055, -0.115, 0.008]], 0.021, earMat, 12, 48);
  ear.add(helix);
  const antihelix = tube([[0.0, 0.115, 0.02], [0.04, 0.085, 0.026], [0.058, 0.02, 0.022], [0.045, -0.045, 0.016], [0.02, -0.075, 0.012]], 0.015, earMat, 10, 36);
  ear.add(antihelix);
  ear.add(ball(0.075, earDark, 0.0, -0.01, 0.0, 0.85, 1.05, 0.5));
  ear.add(ball(0.032, earMat, -0.075, -0.02, 0.03, 1, 1.1, 0.9));
  ear.add(ball(0.022, earMat, 0.045, -0.075, 0.02));
  ear.add(ball(0.046, earMat, 0.05, -0.135, 0.006, 0.8, 1.0, 0.62));
  ear.add(ball(0.036, gm(mat(0x1a0f0a, { roughness: 0.9, transparent: true, opacity: 1 })), 0.0, -0.02, 0.012, 1, 1.1, 0.4));
  ear.add(tube([[-0.02, 0.13, 0.03], [0.02, 0.14, 0.03], [0.06, 0.11, 0.026]], 0.008, earMat, 8, 20));

  // ---------------------------------------------------------------- ear canal
  const canalGroup = new THREE.Group();
  head.add(canalGroup);
  const canalPts = [[0.06, -0.025, 0.46], [0.066, -0.018, 0.39], [0.056, -0.03, 0.3], [0.06, -0.024, 0.2], [0.06, -0.025, 0.1], [0.06, -0.025, 0.05]];
  const canalMat = (mat(0xc98f6a, { roughness: 0.8, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false }));
  const canal = tube(canalPts, 0.042, canalMat, 20, 72);
  canalGroup.add(canal);
  const canalOuter = tube([[0.06, -0.025, 0.46], [0.066, -0.018, 0.39], [0.058, -0.028, 0.33]], 0.046, (mat(0xd8a07a, { roughness: 0.75, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false })), 20, 30);
  canalGroup.add(canalOuter);
  const cerumenMat = (mat(0xc98a3a, { roughness: 0.45, transparent: true, opacity: 1 }));
  for (let i = 0; i < 16; i++) {
    const a = drnd() * Math.PI * 2;
    const z = 0.33 + drnd() * 0.11;
    const r = 0.036 + drnd() * 0.004;
    canalGroup.add(ball(0.005 + drnd() * 0.005, cerumenMat, 0.06 + Math.cos(a) * r, -0.025 + Math.sin(a) * r, z));
  }
  const ciliumMat = (mat(0x2a1f18, { roughness: 0.9, transparent: true, opacity: 1 }));
  for (let i = 0; i < 22; i++) {
    const a = drnd() * Math.PI * 2;
    const z = 0.37 + drnd() * 0.08;
    const r = 0.04;
    const h = capsule(0.0018, 0.028, ciliumMat, 0.06 + Math.cos(a) * r, -0.025 + Math.sin(a) * r, z, Math.PI / 2 + (drnd() - 0.5) * 0.6, 0, a);
    canalGroup.add(h);
  }
  const canalGlow = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(canalPts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), 48, 0.036, 16, false), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  canalGroup.add(canalGlow);

  // ---------------------------------------------------------------- eardrum
  const drumGroup = new THREE.Group();
  drumGroup.position.set(0.06, -0.025, 0.045);
  canalGroup.add(drumGroup);
  const drumMat = new THREE.MeshStandardMaterial({ color: 0xf6ead9, roughness: 0.28, metalness: 0.05, transparent: true, opacity: 0.94, side: THREE.DoubleSide, emissive: 0x6a4a1a, emissiveIntensity: 0.6, depthWrite: false });
  const drum = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.03, 36, 1, true), drumMat);
  drum.rotation.x = Math.PI / 2;
  drum.position.set(0, 0, 0.015);
  drumGroup.add(drum);
  const annulus = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.004, 10, 40), mat(0xe8d8c0, { roughness: 0.5, transparent: true, opacity: 1 }));
  drumGroup.add(annulus);
  const manubrium = capsule(0.004, 0.034, mat(0xf2ead8, { roughness: 0.4, emissive: 0x3a2c14, emissiveIntensity: 0.5, transparent: true, opacity: 1 }), 0.006, 0.012, 0.022, 0.5, 0, 0.35);
  drumGroup.add(manubrium);
  const umbo = ball(0.007, mat(0xf2ead8, { roughness: 0.4, emissive: 0x3a2c14, emissiveIntensity: 0.5, transparent: true, opacity: 1 }), 0, 0, 0.004);
  drumGroup.add(umbo);
  const lightReflex = new THREE.Mesh(new THREE.CircleGeometry(0.016, 3), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  lightReflex.position.set(-0.012, -0.014, 0.006);
  lightReflex.rotation.z = 0.6;
  drumGroup.add(lightReflex);

  // ---------------------------------------------------------------- middle ear
  const mid = new THREE.Group();
  mid.position.set(0.06, -0.025, 0.0);
  canalGroup.add(mid);
  const cavity = ball(0.08, new THREE.MeshStandardMaterial({ color: 0x4a2a22, roughness: 0.9, transparent: true, opacity: 0.16, side: THREE.BackSide, depthWrite: false }), 0.0, 0.0, -0.02, 0.95, 1.15, 0.95);
  mid.add(cavity);
  const boneMat = mat(0xf2ead8, { roughness: 0.38, metalness: 0.05, emissive: 0x3a2c14, emissiveIntensity: 0.45, transparent: true, opacity: 1 });
  const ossicles = new THREE.Group();
  mid.add(ossicles);
  ossicles.add(ball(0.013, boneMat, 0.0, 0.036, -0.03));
  ossicles.add(capsule(0.0045, 0.042, boneMat, 0.004, 0.012, -0.018, 0.5, 0, 0.35));
  ossicles.add(ball(0.006, boneMat, -0.006, 0.03, -0.022));
  ossicles.add(ball(0.012, boneMat, 0.024, 0.032, -0.046));
  ossicles.add(capsule(0.0038, 0.036, boneMat, 0.03, 0.012, -0.052, 0.35, 0, -0.25));
  ossicles.add(ball(0.005, boneMat, 0.034, -0.006, -0.058));
  ossicles.add(ball(0.006, boneMat, 0.036, 0.0, -0.066));
  ossicles.add(capsule(0.0022, 0.02, boneMat, 0.032, 0.004, -0.072, 0.9, 0, 0.25));
  ossicles.add(capsule(0.0022, 0.02, boneMat, 0.04, 0.004, -0.072, 0.9, 0, -0.25));
  const footplate = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.01, 0.003), boneMat);
  footplate.position.set(0.036, 0.0, -0.08);
  ossicles.add(footplate);
  const tensor = capsule(0.006, 0.03, mat(0xb85a4a, { roughness: 0.7, transparent: true, opacity: 1 }), -0.012, 0.03, -0.012, 0.6, 0, 0.9);
  mid.add(tensor);
  const stapedius = capsule(0.004, 0.022, mat(0xb85a4a, { roughness: 0.7, transparent: true, opacity: 1 }), 0.052, 0.012, -0.07, 0.3, 0, -0.8);
  mid.add(stapedius);
  const roundWindow = new THREE.Mesh(new THREE.CircleGeometry(0.012, 20), new THREE.MeshStandardMaterial({ color: 0x2a1812, roughness: 0.6, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
  roundWindow.position.set(0.046, -0.024, -0.074);
  mid.add(roundWindow);
  const eustachian = tube([[0.02, -0.055, -0.04], [0.0, -0.12, -0.02], [-0.02, -0.2, 0.0], [-0.045, -0.3, 0.02]], 0.012, mat(0xd8a890, { roughness: 0.7, transparent: true, opacity: 0.95 }), 12, 32);
  mid.add(eustachian);
  const mastoidMat = mat(BONE, { roughness: 0.6, transparent: true, opacity: 0.55 });
  for (let i = 0; i < 12; i++) {
    const a = drnd() * Math.PI * 2;
    const r = 0.02 + drnd() * 0.035;
    mid.add(ball(0.007 + drnd() * 0.008, mastoidMat, 0.07 + Math.cos(a) * r * 0.6, -0.04 + Math.sin(a) * r, -0.02 + (drnd() - 0.5) * 0.04));
  }

  // ---------------------------------------------------------------- inner ear
  const inner = new THREE.Group();
  inner.position.set(0.06, -0.025, -0.12);
  canalGroup.add(inner);
  const cochMat = mat(0x7fd6ff, { roughness: 0.35, metalness: 0.2, emissive: 0x2a7ea8, emissiveIntensity: 0.9, transparent: true, opacity: 1 });
  const spiralPts = [];
  for (let i = 0; i <= 140; i++) {
    const u = i / 140;
    const th = u * 2.5 * Math.PI * 2;
    const r = 0.006 + 0.03 * u;
    spiralPts.push([Math.cos(th) * r, Math.sin(th) * r, 0.034 * u]);
  }
  const cochlea = tube(spiralPts, 0.0085, cochMat, 12, 220);
  inner.add(cochlea);
  const vest = ball(0.02, cochMat, 0.034, 0.012, 0.0);
  inner.add(vest);
  const canalMat2 = mat(0x7fd6ff, { roughness: 0.35, metalness: 0.2, emissive: 0x2a7ea8, emissiveIntensity: 0.8, transparent: true, opacity: 1 });
  const scc = new THREE.Group();
  scc.position.set(0.034, 0.03, -0.012);
  inner.add(scc);
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 10, 40, Math.PI * 1.55), canalMat2);
  ringA.rotation.set(0, Math.PI / 2, 0.4);
  scc.add(ringA);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.005, 10, 40, Math.PI * 1.55), canalMat2);
  ringB.rotation.set(Math.PI / 2, 0.3, 0);
  scc.add(ringB);
  const ringC = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 10, 40, Math.PI * 1.5), canalMat2);
  ringC.rotation.set(0.6, 0.2, Math.PI / 2);
  scc.add(ringC);
  scc.add(ball(0.009, canalMat2, 0.028, 0.0, 0.0));
  scc.add(ball(0.009, canalMat2, 0.0, 0.028, 0.0));
  scc.add(ball(0.009, canalMat2, 0.0, 0.0, 0.026));
  const nerveMat = mat(0xf0e0a0, { roughness: 0.6, transparent: true, opacity: 0.95 });
  for (let i = 0; i < 5; i++) {
    const o = (i - 2) * 0.006;
    inner.add(tube([[0.02 + o, 0.02, -0.01], [-0.02 + o, 0.05, -0.04], [-0.07 + o, 0.08, -0.08], [-0.12 + o, 0.1, -0.12]], 0.0035, nerveMat, 8, 24));
  }
  const petrous = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.62), mat(BONE, { roughness: 0.7, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
  petrous.position.set(0.02, 0.0, -0.03);
  petrous.rotation.x = -0.5;
  inner.add(petrous);

  // ---------------------------------------------------------------- otoscope
  const otoscope = new THREE.Group();
  scene.add(otoscope);
  const handleMat = mat(PLASTIC, { roughness: 0.45, metalness: 0.35, bumpMap: knurl, bumpScale: 0.006 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.34, 32), handleMat);
  handle.position.set(0, -0.17, 0);
  otoscope.add(handle);
  for (let i = 0; i < 5; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.004, 8, 32), mat(0x2b3644, { roughness: 0.4, metalness: 0.5 }));
    r.rotation.x = Math.PI / 2;
    r.position.set(0, -0.05 - i * 0.06, 0);
    otoscope.add(r);
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.03, 32), mat(STEEL, { roughness: 0.3, metalness: 0.85 }));
  cap.position.set(0, -0.35, 0);
  otoscope.add(cap);
  const sw = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.014), mat(0x0e131b, { roughness: 0.5, metalness: 0.2 }));
  sw.position.set(0, -0.06, 0.044);
  otoscope.add(sw);
  const led = ball(0.006, new THREE.MeshBasicMaterial({ color: 0x3a7a4a }), 0, -0.035, 0.046);
  otoscope.add(led);
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.16, 0.008), mat(STEEL, { roughness: 0.3, metalness: 0.85 }));
  clip.position.set(0.046, -0.2, 0);
  otoscope.add(clip);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.05, 32), mat(STEEL, { roughness: 0.3, metalness: 0.85 }));
  collar.position.set(0, 0.02, 0);
  otoscope.add(collar);
  const headCone = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.03, 0.14, 32), mat(0x2b3644, { roughness: 0.4, metalness: 0.5 }));
  headCone.rotation.x = Math.PI / 2;
  headCone.position.set(0, 0.02, -0.09);
  otoscope.add(headCone);
  const lensRim = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 10, 32), mat(STEEL, { roughness: 0.25, metalness: 0.9 }));
  lensRim.position.set(0, 0.02, -0.018);
  otoscope.add(lensRim);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.028, 32), new THREE.MeshStandardMaterial({ color: 0xbfd8ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.35 }));
  lens.position.set(0, 0.02, -0.017);
  otoscope.add(lens);
  const port = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 12), mat(STEEL, { roughness: 0.3, metalness: 0.85 }));
  port.rotation.z = Math.PI / 2;
  port.position.set(0.035, 0.02, -0.05);
  otoscope.add(port);
  const cable = tube([[0.0, 0.0, 0.03], [0.02, -0.05, 0.05], [0.03, -0.12, 0.04], [0.02, -0.2, 0.03]], 0.004, mat(0x3a4656, { roughness: 0.6 }), 8, 24);
  otoscope.add(cable);
  const speculum = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.011, 0.14, 32, 1, true), mat(0xcfd8e3, { roughness: 0.25, metalness: 0.8, side: THREE.DoubleSide }));
  speculum.rotation.x = Math.PI / 2;
  speculum.position.set(0, 0.02, -0.22);
  otoscope.add(speculum);
  const specRim = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0025, 8, 24), mat(0xe6eef8, { roughness: 0.2, metalness: 0.9 }));
  specRim.position.set(0, 0.02, -0.29);
  otoscope.add(specRim);
  const tipLight = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  tipLight.position.set(0, 0.02, -0.288);
  otoscope.add(tipLight);
  const tipGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,240,190,1)', 'rgba(255,200,90,0)'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  tipGlow.position.set(0, 0.02, -0.29);
  tipGlow.scale.setScalar(0.22);
  otoscope.add(tipGlow);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(0, 0.02, -0.5);
  otoscope.add(beam);
  const spot = new THREE.SpotLight(0xffe6a8, 0, 2.4, 0.55, 0.6, 1.2);
  spot.position.set(0, 0.02, -0.29);
  spot.target.position.set(0, 0.02, -1.1);
  otoscope.add(spot, spot.target);

  // ---------------------------------------------------------------- hand
  const hand = new THREE.Group();
  scene.add(hand);
  const handMat = mat(SKIN, { roughness: 0.6, bumpMap: skinBump, bumpScale: 0.003 });
  const palm = ball(0.09, handMat, 0.02, -0.22, 0.05, 0.9, 1.25, 0.75);
  hand.add(palm);
  const nailMat = mat(0xe8c8b0, { roughness: 0.35 });
  for (let i = 0; i < 4; i++) {
    const x = -0.055 + i * 0.036;
    const y0 = -0.12 - i * 0.012;
    const f1 = capsule(0.021, 0.05, handMat, x, y0, 0.045, 0.2, 0, 0.35 - i * 0.06);
    const f2 = capsule(0.019, 0.045, handMat, x + 0.012, y0 - 0.055, 0.062, 0.5, 0, 0.1);
    const f3 = capsule(0.017, 0.035, handMat, x + 0.004, y0 - 0.1, 0.075, 1.0, 0, -0.2);
    hand.add(f1, f2, f3);
    hand.add(ball(0.022, handMat, x, y0 - 0.03, 0.055));
    hand.add(ball(0.02, handMat, x + 0.01, y0 - 0.08, 0.07));
    const nail = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.024, 0.004), nailMat);
    nail.position.set(x + 0.002, y0 - 0.115, 0.09);
    nail.rotation.x = 0.9;
    hand.add(nail);
  }
  const th1 = capsule(0.024, 0.05, handMat, 0.085, -0.14, 0.05, 0.3, 0, -0.7);
  const th2 = capsule(0.021, 0.04, handMat, 0.075, -0.075, 0.06, 0.6, 0, -0.3);
  hand.add(th1, th2);
  const thNail = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.004), nailMat);
  thNail.position.set(0.07, -0.05, 0.082);
  thNail.rotation.x = 0.5;
  hand.add(thNail);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.12, 24), handMat);
  wrist.position.set(0.02, -0.33, 0.06);
  hand.add(wrist);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.14, 28), mat(COAT, { roughness: 0.85 }));
  cuff.position.set(0.02, -0.42, 0.07);
  hand.add(cuff);
  const cuffRing = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.006, 8, 28), mat(0xc8d2de, { roughness: 0.8 }));
  cuffRing.rotation.x = Math.PI / 2;
  cuffRing.position.set(0.02, -0.352, 0.07);
  hand.add(cuffRing);
  hand.add(ball(0.012, mat(0x9aa6b5, { roughness: 0.4, metalness: 0.6 }), 0.02, -0.4, 0.155));

  // ---------------------------------------------------------------- labels
  const labels = [
    { text: 'Pinna', pos: new THREE.Vector3(-0.12, 0.26, 0.45), t0: 1.4, t1: 4.2 },
    { text: 'Ear canal', pos: new THREE.Vector3(-0.1, 0.08, 0.35), t0: 4.0, t1: 7.0 },
    { text: 'Eardrum', pos: new THREE.Vector3(-0.1, -0.14, 0.22), t0: 6.6, t1: 9.6 },
    { text: 'Ossicles', pos: new THREE.Vector3(-0.1, -0.32, 0.1), t0: 8.2, t1: 11.2 },
    { text: 'Cochlea', pos: new THREE.Vector3(-0.1, -0.5, 0.0), t0: 9.0, t1: 11.6 },
    { text: 'Semicircular canals', pos: new THREE.Vector3(-0.1, 0.34, 0.1), t0: 9.4, t1: 11.8 },
  ].map(l => { const s = labelSprite(l.text); s.position.copy(l.pos); scene.add(s); return { ...l, sprite: s }; });

  // sound rings + canal particles
  const waves = [];
  for (let i = 0; i < 4; i++) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.0035, 8, 44), new THREE.MeshBasicMaterial({ color: 0x7fd6ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    w.position.set(0.06, -0.025, 0.04);
    scene.add(w);
    waves.push(w);
  }
  const flow = [];
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(p);
    flow.push(p);
  }

  const DUR = 12;
  const camKeys = [
    { t: 0, p: [0.95, 0.42, 4.3], l: [0.0, -0.06, 0.2] },
    { t: 2.2, p: [0.85, 0.24, 3.1], l: [0.02, -0.04, 0.3] },
    { t: 4.2, p: [0.95, 0.12, 2.2], l: [0.04, -0.03, 0.35] },
    { t: 7.0, p: [1.35, 0.02, 1.45], l: [0.06, -0.03, 0.22] },
    { t: 9.6, p: [1.3, -0.02, 1.35], l: [0.06, -0.03, 0.14] },
    { t: 12, p: [0.9, 0.38, 4.0], l: [0.0, -0.06, 0.2] },
  ];
  const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  function camAt(t) {
    let i = 0;
    while (i < camKeys.length - 2 && t > camKeys[i + 1].t) i++;
    const a = camKeys[i], b = camKeys[i + 1];
    const k = smooth(a.t, b.t, t);
    const p = new THREE.Vector3().fromArray(a.p).lerp(new THREE.Vector3().fromArray(b.p), k);
    const l = new THREE.Vector3().fromArray(a.l).lerp(new THREE.Vector3().fromArray(b.l), k);
    return { p, l };
  }

  function update(t) {
    const tt = ((t % DUR) + DUR) % DUR;
    const { p, l } = camAt(tt);
    camera.position.copy(p);
    camera.lookAt(l);

    const approach = smooth(0, 2.4, tt);
    const enter = smooth(2.2, 3.4, tt);
    const cut = smooth(3.0, 4.4, tt);
    const back = smooth(10.4, 12, tt);

    otoscope.position.set(0.06 + 0.8 * (1 - approach) + 0.04 * enter * (1 - back), -0.025 + 0.1 * (1 - approach), 0.72 + 0.5 * (1 - approach) - 0.1 * enter * (1 - back) + 0.45 * back);
    otoscope.rotation.set(0, 0, -0.25 * (1 - approach));
    hand.position.copy(otoscope.position);
    hand.scale.setScalar(0.8);
    hand.rotation.copy(otoscope.rotation);

    const lightOn = smooth(2.0, 2.8, tt) * (1 - smooth(10.6, 11.6, tt));
    spot.intensity = 7 * lightOn;
    beam.material.opacity = 0.18 * lightOn;
    tipGlow.material.opacity = 0.85 * lightOn;
    tipLight.material.color.setHex(lightOn > 0.05 ? 0xfff3c4 : 0x6b6b6b);
    led.material.color.setHex(lightOn > 0.05 ? 0x4ade80 : 0x3a7a4a);
    canalGlow.material.opacity = 0.4 * cut * (1 - back);

    const glass = 0.14 + 0.86 * (1 - cut);
    for (const m of glassMats) { m.opacity = glass; m.depthWrite = glass > 0.5; }
    canalMat.opacity = 0.9 - 0.5 * cut;
    canalOuter.material.opacity = 0.92 - 0.55 * cut;
    drumMat.opacity = 0.94 - 0.3 * cut;

    const vib = tt > 8.4 && tt < 10.2 ? Math.sin((tt - 8.4) * 34) * 0.07 : 0;
    drum.scale.setScalar(1 + vib);
    manubrium.rotation.z = 0.35 + vib * 1.6;
    ossicles.rotation.z = vib * 0.9;
    ossicles.position.x = vib * 0.004;
    cochlea.rotation.z = tt * 0.5;
    const pulse = 0.75 + 0.45 * Math.sin(tt * 9.0);
    cochMat.emissiveIntensity = 0.7 + 0.5 * pulse * (tt > 8.4 ? 1 : 0.4);
    canalMat2.emissiveIntensity = 0.6 + 0.4 * pulse * (tt > 8.4 ? 1 : 0.4);
    lightReflex.material.opacity = 0.35 + 0.3 * lightOn;

    waves.forEach((w, i) => {
      const ph = ((tt - 8.4) / 1.8 + i / 4) % 1;
      const on = tt > 8.4 && tt < 10.4 ? 1 : 0;
      w.scale.setScalar(0.6 + ph * 3.4);
      w.material.opacity = on * (1 - ph) * 0.85;
    });
    flow.forEach((f, i) => {
      const ph = ((tt - 2.6) / 1.6 + i / 8) % 1;
      const on = tt > 2.6 && tt < 10.4 ? 1 : 0;
      const z = 0.44 - ph * 0.38;
      const a = i * 0.9 + tt * 2.0;
      f.position.set(0.06 + Math.cos(a) * 0.02, -0.025 + Math.sin(a) * 0.02, z);
      f.material.opacity = on * Math.sin(ph * Math.PI) * 0.9;
    });

    for (const lb of labels) {
      const o = smooth(lb.t0, lb.t0 + 0.5, tt) * (1 - smooth(lb.t1 - 0.5, lb.t1, tt));
      lb.sprite.material.opacity = o;
      lb.sprite.visible = o > 0.01;
      if (o > 0.01) {
        const d = camera.position.distanceTo(lb.sprite.position);
        const w = d * 0.344 * 0.44;
        lb.sprite.scale.set(w, w * 0.25, 1);
      }
    }
    dust.rotation.y = tt * 0.02;
    dust.position.y = Math.sin(tt * 0.4) * 0.03;
  }

  update(0);
  return { scene, camera, update, duration: DUR, labels };
}
