import * as THREE from 'three';
import * as tex from './textures';

const mat = (color, roughness = 0.6, metalness = 0, extra) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

export const M = {
  brass: mat('#c9963f', 0.28, 1),
  iron: mat('#34423e', 0.5, 0.75),
  dark: mat('#16211e', 0.7, 0.3),
  paper: mat('#e4e3c8', 0.9),
  oxblood: mat('#7a1a26', 0.65),
  thread: mat('#c42333', 0.75),
};

export function add(parent, geo, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n);

export function lamp() {
  const g = new THREE.Group();
  add(g, cyl(0.5, 0.62, 0.14, 48), M.brass, [0, 0.07, 0]);
  add(g, cyl(0.05, 0.07, 2, 16), M.brass, [0, 1.1, 0]);
  add(g, new THREE.SphereGeometry(0.12, 24, 16), M.brass, [0, 0.24, 0]);
  const glass = new THREE.MeshStandardMaterial({
    color: '#0a4a33', emissive: '#12a06c', emissiveIntensity: 0.28, roughness: 0.18, side: THREE.DoubleSide,
  });
  const shade = add(g, new THREE.CylinderGeometry(0.46, 0.46, 1.75, 40, 1, true, Math.PI / 2, Math.PI), glass, [0, 2.02, 0.12], [0, 0, Math.PI / 2]);
  shade.castShadow = false;
  for (const x of [-0.875, 0.875]) {
    const cap = add(g, new THREE.CircleGeometry(0.46, 32, 0, Math.PI), glass, [x, 2.02, 0.12], [0, Math.PI / 2, 0]);
    cap.castShadow = false;
  }
  const bulb = add(g, new THREE.CapsuleGeometry(0.09, 1, 8, 16), new THREE.MeshBasicMaterial({ color: '#fff0c4' }), [0, 2.1, 0.12], [0, 0, Math.PI / 2]);
  bulb.castShadow = false;
  add(g, cyl(0.012, 0.012, 0.62, 6), M.brass, [0.55, 1.78, 0.3]);
  add(g, new THREE.SphereGeometry(0.055, 16, 12), M.brass, [0.55, 1.45, 0.3]);
  // Невидимая широкая зона нажатия
  const hit = add(g, box(2, 2.7, 1.2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), [0, 1.3, 0.1]);
  hit.castShadow = hit.receiveShadow = false;
  return { group: g, glass, bulb };
}

export function book() {
  const g = new THREE.Group();
  add(g, box(1.42, 0.3, 2.04), M.paper, [0.02, 0.2, 0]);
  add(g, box(1.55, 0.05, 2.2), M.oxblood, [0, 0.025, 0]);
  add(g, box(0.06, 0.38, 2.2), M.oxblood, [-0.76, 0.2, 0]);
  const face = mat('#ffffff', 0.55, 0.1, { map: tex.cover() });
  add(g, box(1.55, 0.05, 2.2), [M.oxblood, M.oxblood, face, M.oxblood, M.oxblood, M.oxblood], [0, 0.375, 0]);
  add(g, box(0.1, 0.01, 0.5), M.thread, [0.3, 0.2, 1.22]);
  return g;
}

export function magnifier() {
  const g = new THREE.Group();
  add(g, new THREE.TorusGeometry(0.5, 0.05, 16, 64), M.brass, [0, 0.07, 0], [Math.PI / 2, 0, 0]);
  const glass = add(g, cyl(0.48, 0.48, 0.03, 48), new THREE.MeshStandardMaterial({
    color: '#cfeee4', roughness: 0.03, metalness: 0.2, transparent: true, opacity: 0.22,
  }), [0, 0.07, 0]);
  glass.castShadow = false;
  add(g, cyl(0.075, 0.09, 1.05, 20), M.dark, [0, 0.09, 1.07], [Math.PI / 2, 0, 0]);
  add(g, cyl(0.085, 0.085, 0.1, 20), M.brass, [0, 0.09, 0.57], [Math.PI / 2, 0, 0]);
  return g;
}

function reel(radius) {
  const s = new THREE.Shape().absarc(0, 0, radius, 0, Math.PI * 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    s.holes.push(new THREE.Path().absarc(Math.cos(a) * radius * 0.58, Math.sin(a) * radius * 0.58, radius * 0.24, 0, Math.PI * 2, true));
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false, curveSegments: 32 });
  const g = new THREE.Group();
  add(g, geo, M.brass, [0, 0, 0.1]);
  add(g, geo, M.brass, [0, 0, -0.14]);
  add(g, cyl(radius * 0.86, radius * 0.86, 0.18, 48), M.dark, [0, 0, 0], [Math.PI / 2, 0, 0]);
  add(g, cyl(0.07, 0.07, 0.4, 16), M.iron, [0, 0, 0], [Math.PI / 2, 0, 0]);
  return g;
}

export function projector() {
  const g = new THREE.Group();
  const shell = mat('#1f5a48', 0.38, 0.45);
  add(g, box(1.7, 0.14, 1), M.iron, [0, 0.07, 0]);
  add(g, box(1.45, 1.15, 0.72), shell, [0, 0.72, 0]);
  for (let i = 0; i < 5; i++) add(g, box(0.05, 0.5, 0.02), M.dark, [0.2 + i * 0.1, 0.75, 0.365]);
  add(g, cyl(0.05, 0.05, 0.05, 20), M.brass, [-0.35, 0.95, 0.38], [Math.PI / 2, 0, 0]);
  add(g, cyl(0.25, 0.25, 0.3, 32), M.brass, [-0.86, 0.8, 0], [0, 0, Math.PI / 2]);
  add(g, cyl(0.19, 0.19, 0.35, 32), M.dark, [-1.1, 0.8, 0], [0, 0, Math.PI / 2]);
  const lens = add(g, cyl(0.155, 0.155, 0.02, 32), new THREE.MeshBasicMaterial({ color: '#fff3cf' }), [-1.285, 0.8, 0], [0, 0, Math.PI / 2]);
  add(g, box(0.1, 0.8, 0.08), M.iron, [-0.52, 1.6, 0], [0, 0, 0.35]);
  add(g, box(0.1, 0.8, 0.08), M.iron, [0.52, 1.6, 0], [0, 0, -0.35]);
  const reels = [reel(0.62), reel(0.62)];
  reels[0].position.set(-0.68, 2, 0.12);
  reels[1].position.set(0.68, 2, 0.12);
  g.add(...reels);
  const cone = add(g, new THREE.ConeGeometry(1.3, 4.6, 48, 1, true), new THREE.MeshBasicMaterial({
    color: '#ffe9b0', alphaMap: tex.beam(), transparent: true, opacity: 0.2, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }), [-3.55, 0.8, 0], [0, 0, -Math.PI / 2]);
  cone.castShadow = cone.receiveShadow = false;
  cone.raycast = () => {};
  return { group: g, reels, cone, lens };
}

export function frame() {
  const g = new THREE.Group();
  const w = 2.5;
  const h = 1.9;
  const wood = mat('#8a5a2b', 0.45, 0.15);
  const b = 0.2;
  add(g, box(w + b * 2, b, 0.16), wood, [0, h / 2 + b / 2, 0]);
  add(g, box(w + b * 2, b, 0.16), wood, [0, -h / 2 - b / 2, 0]);
  add(g, box(b, h, 0.16), wood, [-w / 2 - b / 2, 0, 0]);
  add(g, box(b, h, 0.16), wood, [w / 2 + b / 2, 0, 0]);
  for (const [x, y, bw, bh] of [[0, h / 2, w, 0.04], [0, -h / 2, w, 0.04], [-w / 2, 0, 0.04, h], [w / 2, 0, 0.04, h]]) {
    add(g, box(bw, bh, 0.18), M.brass, [x, y, 0]);
  }
  add(g, box(w + 0.1, h + 0.1, 0.06), M.dark, [0, 0, -0.06]);
  const picture = add(g, new THREE.PlaneGeometry(w, h), mat('#ffffff', 0.8, 0, { map: tex.unknown() }), [0, 0, 0]);
  picture.castShadow = false;
  add(g, box(0.18, 2.1, 0.06), wood, [0, -0.15, -0.5], [0.42, 0, 0]);
  return { group: g, picture, ratio: w / h };
}

export function polaroid(seed) {
  const g = new THREE.Group();
  add(g, box(0.86, 0.02, 1.02), M.paper);
  add(g, new THREE.PlaneGeometry(0.72, 0.72), mat('#fff', 0.5, 0, { map: tex.snapshot(seed) }), [0, 0.012, -0.08], [-Math.PI / 2, 0, 0]).castShadow = false;
  return g;
}

export function strongbox() {
  const g = new THREE.Group();
  add(g, box(2.4, 1.15, 1.5), M.iron, [0, 0.62, 0]);
  add(g, box(2.52, 0.3, 1.62), M.iron, [0, 1.36, 0]);
  for (const x of [-0.85, 0.85]) {
    add(g, box(0.16, 1.2, 1.58), M.brass, [x, 0.62, 0]);
    add(g, box(0.16, 0.36, 1.7), M.brass, [x, 1.36, 0]);
  }
  for (const x of [-1.05, 1.05]) for (const z of [-0.6, 0.6]) add(g, new THREE.SphereGeometry(0.1, 16, 12), M.brass, [x, 0.06, z]);
  add(g, cyl(0.3, 0.3, 0.07, 40), M.brass, [0, 0.78, 0.77], [Math.PI / 2, 0, 0]);
  const hole = new THREE.Shape().absarc(0, 0.05, 0.075, -Math.PI * 0.3, Math.PI * 1.3);
  hole.lineTo(-0.075, -0.16);
  hole.lineTo(0.075, -0.16);
  add(g, new THREE.ShapeGeometry(hole, 24), new THREE.MeshBasicMaterial({ color: '#020504' }), [0, 0.8, 0.81]).castShadow = false;
  return g;
}

export function key() {
  const g = new THREE.Group();
  add(g, new THREE.TorusGeometry(0.17, 0.045, 12, 32), M.brass, [0, 0.05, 0], [Math.PI / 2, 0, 0]);
  add(g, cyl(0.04, 0.04, 0.62, 12), M.brass, [0.47, 0.05, 0], [0, 0, Math.PI / 2]);
  add(g, box(0.07, 0.05, 0.18), M.brass, [0.72, 0.05, 0.1]);
  add(g, box(0.07, 0.05, 0.13), M.brass, [0.6, 0.05, 0.08]);
  const hit = add(g, box(1.3, 0.5, 0.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), [0.3, 0.2, 0]);
  hit.castShadow = hit.receiveShadow = false;
  return g;
}

// Полки библиотеки за столом: одна InstancedMesh на все книги
export function shelves(z) {
  const g = new THREE.Group();
  const r = tex.seeded(1886);
  const colors = ['#3d1c1c', '#1d4537', '#5a4524', '#233733', '#6b2a24', '#7b6a42', '#1a2b33'].map((c) => new THREE.Color(c));
  const items = [];
  for (let row = 0; row < 4; row++) {
    for (let x = -21; x < 21;) {
      const w = 0.16 + r() * 0.24;
      const h = 1.25 + r() * 0.55;
      if (r() > 0.05) items.push([x + w / 2, row * 2.25 - 0.4 + h / 2, w, h, r() > 0.94 ? 0.12 : 0]);
      else x += 0.4;
      x += w + 0.015;
    }
    add(g, box(44, 0.14, 1.3), mat('#3b2015', 0.7), [0, row * 2.25 - 0.47, z]).castShadow = false;
  }
  const mesh = new THREE.InstancedMesh(box(1, 1, 1), mat('#ffffff', 0.75), items.length);
  const o = new THREE.Object3D();
  items.forEach(([x, y, w, h, tilt], i) => {
    o.position.set(x, y, z);
    o.scale.set(w, h, 0.9);
    o.rotation.z = tilt;
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, colors[Math.floor(r() * colors.length)]);
  });
  g.add(mesh);
  add(g, new THREE.PlaneGeometry(44, 14), mat('#120d09', 1), [0, 3, z - 0.6]);
  return g;
}
