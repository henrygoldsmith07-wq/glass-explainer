import * as THREE from 'three';

const SKIN = 0xd9a37a;
const SKIN_DARK = 0xb9825c;
const STEEL = 0x9aa6b5;

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.0, ...opts });
}

function labelSprite(text, color = '#ffd166') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(5,7,13,0.86)';
  g.beginPath(); g.roundRect(6, 22, 500, 84, 18); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 2; g.stroke();
  g.fillStyle = color; g.font = '600 46px -apple-system, Segoe UI, Roboto, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, opacity: 0 });
  const s = new THREE.Sprite(m);
  s.renderOrder = 10;
  return s;
}

export function createEarExam() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070d);
  scene.fog = new THREE.Fog(0x05070d, 5, 12);

  const camera = new THREE.PerspectiveCamera(34, 9 / 16, 0.05, 60);

  scene.add(new THREE.HemisphereLight(0x9fc4ff, 0x1a1208, 0.7));
  const key = new THREE.DirectionalLight(0xfff1d6, 2.4);
  key.position.set(2.2, 2.8, 2.6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fd6ff, 1.8);
  rim.position.set(-2.5, 1.0, -2.0);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffd9b0, 0.9);
  fill.position.set(-1.5, -0.5, 2.5);
  scene.add(fill);

  const head = new THREE.Group();
  scene.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 36), mat(SKIN, { roughness: 0.58, transparent: true }));
  skull.scale.set(0.94, 1.12, 0.98);
  head.add(skull);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 24), mat(SKIN, { roughness: 0.6, transparent: true }));
  jaw.position.set(-0.1, -0.34, 0.02);
  jaw.scale.set(0.92, 0.84, 0.88);
  head.add(jaw);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.6, 24), mat(SKIN_DARK, { roughness: 0.7, transparent: true }));
  neck.position.set(-0.06, -0.72, 0);
  head.add(neck);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.52, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x2a2118, { roughness: 0.9, transparent: true }));
  hair.scale.set(0.96, 1.12, 1.0);
  hair.position.set(0.04, 0.02, -0.03);
  hair.rotation.z = 0.18;
  head.add(hair);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 16), mat(SKIN));
  nose.rotation.z = Math.PI / 2;
  nose.position.set(-0.49, -0.05, 0.0);
  head.add(nose);

  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), mat(0x1b1b1f, { roughness: 0.3 }));
  eye.position.set(-0.4, 0.1, 0.21);
  head.add(eye);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.05), mat(0x2a2118, { roughness: 0.9 }));
  brow.position.set(-0.4, 0.18, 0.22);
  brow.rotation.z = -0.12;
  head.add(brow);

  const ear = new THREE.Group();
  ear.position.set(0.06, -0.02, 0.46);
  head.add(ear);

  const pinna = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 20, 40), mat(SKIN, { roughness: 0.55, transparent: true }));
  pinna.scale.set(0.82, 1.18, 0.7);
  ear.add(pinna);
  const concha = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 18), mat(SKIN_DARK, { roughness: 0.7, transparent: true }));
  concha.scale.set(0.8, 1.05, 0.5);
  concha.position.set(0, -0.01, -0.02);
  ear.add(concha);
  const tragus = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), mat(SKIN, { transparent: true }));
  tragus.position.set(-0.09, -0.025, 0.04);
  ear.add(tragus);

  const canalGroup = new THREE.Group();
  head.add(canalGroup);
  const canal = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.42, 24, 1, true), mat(0xc98f6a, { roughness: 0.8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
  canal.rotation.x = Math.PI / 2;
  canal.position.set(0.06, -0.025, 0.25);
  canalGroup.add(canal);
  const canalGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.4, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  canalGlow.rotation.x = Math.PI / 2;
  canalGlow.position.set(0.06, -0.025, 0.25);
  canalGroup.add(canalGlow);

  const drum = new THREE.Mesh(new THREE.CircleGeometry(0.042, 28), new THREE.MeshStandardMaterial({ color: 0xf6ead9, roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.95, side: THREE.DoubleSide, emissive: 0x6a4a1a, emissiveIntensity: 0.6 }));
  drum.position.set(0.06, -0.025, 0.04);
  canalGroup.add(drum);

  const ossicles = new THREE.Group();
  ossicles.position.set(0.06, -0.025, 0.01);
  canalGroup.add(ossicles);
  const malleus = new THREE.Mesh(new THREE.CapsuleGeometry(0.007, 0.045, 6, 10), mat(0xf0e8d8, { roughness: 0.4, emissive: 0x3a2c14, emissiveIntensity: 0.5 }));
  malleus.rotation.z = 0.5; malleus.position.set(0.0, 0.018, -0.02);
  const incus = new THREE.Mesh(new THREE.CapsuleGeometry(0.007, 0.036, 6, 10), mat(0xf0e8d8, { roughness: 0.4, emissive: 0x3a2c14, emissiveIntensity: 0.5 }));
  incus.rotation.z = -0.7; incus.position.set(0.018, 0.026, -0.045);
  const stapes = new THREE.Mesh(new THREE.CapsuleGeometry(0.005, 0.026, 6, 10), mat(0xf0e8d8, { roughness: 0.4, emissive: 0x3a2c14, emissiveIntensity: 0.5 }));
  stapes.rotation.z = 0.2; stapes.position.set(0.01, 0.01, -0.07);
  ossicles.add(malleus, incus, stapes);

  const cochlea = new THREE.Mesh(new THREE.TorusKnotGeometry(0.03, 0.009, 64, 8, 2, 3), mat(0x7fd6ff, { roughness: 0.35, metalness: 0.2, emissive: 0x2a7ea8, emissiveIntensity: 0.9 }));
  cochlea.position.set(0.06, -0.025, -0.12);
  canalGroup.add(cochlea);

  const otoscope = new THREE.Group();
  scene.add(otoscope);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.36, 24), mat(0x1f2733, { roughness: 0.45, metalness: 0.35 }));
  handle.position.set(0, -0.18, 0);
  otoscope.add(handle);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.05, 24), mat(STEEL, { roughness: 0.3, metalness: 0.85 }));
  collar.position.set(0, 0.02, 0);
  otoscope.add(collar);
  const headCone = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.03, 0.14, 24), mat(0x2b3644, { roughness: 0.4, metalness: 0.5 }));
  headCone.rotation.x = Math.PI / 2;
  headCone.position.set(0, 0.02, -0.09);
  otoscope.add(headCone);
  const speculum = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.011, 0.14, 24, 1, true), mat(0xcfd8e3, { roughness: 0.25, metalness: 0.8, side: THREE.DoubleSide }));
  speculum.rotation.x = Math.PI / 2;
  speculum.position.set(0, 0.02, -0.22);
  otoscope.add(speculum);
  const tipLight = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  tipLight.position.set(0, 0.02, -0.29);
  otoscope.add(tipLight);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(0, 0.02, -0.5);
  otoscope.add(beam);
  const spot = new THREE.SpotLight(0xffe6a8, 0, 2.4, 0.55, 0.6, 1.2);
  spot.position.set(0, 0.02, -0.29);
  spot.target.position.set(0, 0.02, -1.1);
  otoscope.add(spot, spot.target);

  const hand = new THREE.Group();
  scene.add(hand);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 16), mat(SKIN, { roughness: 0.6 }));
  palm.scale.set(0.9, 1.25, 0.75);
  palm.position.set(0.02, -0.22, 0.05);
  hand.add(palm);
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.085, 6, 12), mat(SKIN, { roughness: 0.6 }));
    f.position.set(-0.06 + i * 0.038, -0.17, 0.02);
    f.rotation.z = 0.35 - i * 0.08;
    hand.add(f);
  }
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.075, 6, 12), mat(SKIN, { roughness: 0.6 }));
  thumb.position.set(0.085, -0.17, 0.045);
  thumb.rotation.z = -0.6;
  hand.add(thumb);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.14, 20), mat(0xdfe7f0, { roughness: 0.85 }));
  cuff.position.set(0.02, -0.39, 0.07);
  hand.add(cuff);

  const labels = [
    { text: 'Pinna', pos: new THREE.Vector3(-0.3, 0.26, 0.45), t0: 1.4, t1: 4.2 },
    { text: 'Ear canal', pos: new THREE.Vector3(-0.3, 0.02, 0.35), t0: 4.0, t1: 7.0 },
    { text: 'Eardrum', pos: new THREE.Vector3(-0.3, -0.2, 0.22), t0: 6.6, t1: 9.6 },
    { text: 'Ossicles', pos: new THREE.Vector3(-0.3, -0.42, 0.1), t0: 8.2, t1: 11.2 },
  ].map(l => { const s = labelSprite(l.text); s.position.copy(l.pos); scene.add(s); return { ...l, sprite: s }; });

  const waves = [];
  for (let i = 0; i < 3; i++) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.0035, 8, 40), new THREE.MeshBasicMaterial({ color: 0x7fd6ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    w.position.set(0.06, -0.025, 0.04);
    scene.add(w);
    waves.push(w);
  }

  const DUR = 12;
  const camKeys = [
    { t: 0, p: [3.6, 0.55, 4.2], l: [0.05, -0.1, 0.2] },
    { t: 2.2, p: [2.6, 0.3, 3.0], l: [0.06, -0.05, 0.3] },
    { t: 4.2, p: [1.9, 0.12, 2.1], l: [0.06, -0.03, 0.35] },
    { t: 7.0, p: [1.25, 0.02, 1.35], l: [0.06, -0.03, 0.3] },
    { t: 9.6, p: [1.1, -0.02, 1.15], l: [0.06, -0.03, 0.25] },
    { t: 12, p: [3.2, 0.45, 3.7], l: [0.05, -0.1, 0.2] },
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
    tipLight.material.color.setHex(lightOn > 0.05 ? 0xfff3c4 : 0x6b6b6b);
    canalGlow.material.opacity = 0.4 * cut * (1 - back);

    const glass = 0.14 + 0.86 * (1 - cut);
    for (const m of [skull, jaw, hair, pinna, concha, tragus, neck]) {
      m.material.opacity = glass;
    }

    const vib = tt > 8.4 && tt < 10.2 ? Math.sin((tt - 8.4) * 34) * 0.07 : 0;
    drum.scale.setScalar(1 + vib);
    ossicles.rotation.z = vib * 0.9;
    cochlea.rotation.z = tt * 0.6;

    waves.forEach((w, i) => {
      const ph = ((tt - 8.4) / 1.8 + i / 3) % 1;
      const on = tt > 8.4 && tt < 10.4 ? 1 : 0;
      w.scale.setScalar(0.6 + ph * 3.4);
      w.material.opacity = on * (1 - ph) * 0.85;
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
  }

  update(0);
  return { scene, camera, update, duration: DUR, labels };
}
