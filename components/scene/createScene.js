import * as THREE from 'three';
import gsap from 'gsap';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { text } from '@/content';
import { emit, on } from '@/lib/bus';
import * as P from './props';
import * as tex from './textures';

// Четыре улики на одном столе, их соединяет красная нить. Камера летит вдоль неё.
const STOPS = [
  { at: [-10.5, 0, 0], eye: [0.5, 5.3, 6.4], look: [0, 0.55, -0.35], room: 0.55, torch: 70 },
  { at: [-3.5, 0, 0], eye: [-0.9, 3.0, 7.2], look: [-0.15, 1.25, 0], room: 0.4, torch: 110 },
  { at: [3.5, 0, 0], eye: [0.7, 3.2, 6.8], look: [0, 1.0, 0], room: 0.5, torch: 120 },
  { at: [10.5, 0, 0], eye: [-0.8, 3.5, 6.9], look: [0, 0.75, 0], room: 0.16, torch: 150 },
];

// Ключ лежит справа за сундуком, бородкой вправо
const KEY_X = 3.1;
// Ширина надписи с размерами на столе у проектора
const SIZE_W = 3.1;

export async function createScene(canvas, first) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  await Promise.race([
    document.fonts.load('850 60px "Noto Serif Armenian Variable"', 'Ա3?'),
    new Promise((r) => setTimeout(r, 2500)),
  ]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#071c17');
  scene.fog = new THREE.Fog('#071c17', 9, 22);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  const group = (obj, stop, [x, y, z], ry = 0) => {
    obj.position.set(STOPS[stop].at[0] + x, y, z);
    obj.rotation.y = ry;
    scene.add(obj);
    return obj;
  };

  // Стол и комната
  const woodMap = tex.wood();
  woodMap.wrapS = woodMap.wrapT = THREE.RepeatWrapping;
  woodMap.repeat.set(5, 1.5);
  P.add(scene, new THREE.BoxGeometry(34, 0.5, 9), new THREE.MeshStandardMaterial({ map: woodMap, roughness: 0.42 }), [0, -0.25, 0]);
  scene.add(P.shelves(-7));

  // 1. Книга, карта, лампа
  const blotter = new THREE.Group();
  P.add(blotter, new THREE.BoxGeometry(5.3, 0.04, 3.7), new THREE.MeshStandardMaterial({ color: '#12463a', roughness: 0.8 }), [0, 0.02, 0]);
  for (const x of [-2.65, 2.65]) P.add(blotter, new THREE.BoxGeometry(0.1, 0.06, 3.8), P.M.brass, [x, 0.03, 0]);
  group(blotter, 0, [0, 0, 0.5]);
  const sheet = P.add(new THREE.Group(), new THREE.BoxGeometry(2.7, 0.015, 2.02), new THREE.MeshStandardMaterial({ map: tex.map(text.scene.map), roughness: 0.9 }), [0, 0.055, 0]).parent;
  group(sheet, 0, [1.15, 0, 0.55], -0.2);
  group(P.book(), 0, [-0.95, 0.045, 0.55], 0.24);
  group(P.magnifier(), 0, [1.75, 0.05, 0.6], 0.6);
  const lamp = P.lamp();
  group(lamp.group, 0, [-0.1, 0, -1.75], 0.08);
  const ink = P.add(new THREE.Group(), new THREE.PlaneGeometry(4.6, 2.3), new THREE.MeshBasicMaterial({
    map: tex.invisibleInk(text.scene.uv), transparent: true, opacity: 0, depthTest: false, blending: THREE.AdditiveBlending, fog: false,
  }), [0, 0.5, 0.65], [-Math.PI / 2, 0, 0]);
  ink.castShadow = false;
  ink.raycast = () => {};
  group(ink.parent, 0, [0, 0, 0]);

  // 2. Проектор
  const projector = P.projector();
  group(projector.group, 1, [0.55, 0, -0.1], -0.22);

  // Размеры мелом на столе, место выбирает placeSize
  const size = P.add(new THREE.Group(), new THREE.PlaneGeometry(SIZE_W, SIZE_W / 2), new THREE.MeshBasicMaterial({
    map: tex.chalk(text.scene.size), transparent: true, opacity: 0, depthWrite: false,
  }), [0, 0.012, 0], [-Math.PI / 2, 0, 0]);
  size.castShadow = size.receiveShadow = false;
  group(size.parent, 1, [0, 0, 0], -0.12);

  // 3. Рама и снимки
  const frame = P.frame();
  const holder = group(new THREE.Group(), 2, [0, 1.2, -0.5], 0.1);
  frame.group.rotation.x = -0.16;
  holder.add(frame.group);
  group(P.polaroid(5), 2, [-1.35, 0.02, 1.35], 0.35);
  group(P.polaroid(12), 2, [-0.5, 0.045, 1.6], -0.16);
  group(P.polaroid(29), 2, [1.25, 0.02, 1.45], -0.5);

  // 4. Сундук и спрятанный ключ
  group(P.strongbox(), 3, [0, 0, -0.5], -0.2);
  const key = group(P.key(), 3, [KEY_X, 0, -2.4]);

  // Нить с булавками
  const pins = [[-11.9, 1.95], [-8.95, 1.0], [-5.3, 1.6], [-1.6, 1.5], [1.35, 0.7], [5.55, 1.25], [8.3, 1.5], [10.35, 1.25]];
  const path = [];
  pins.forEach(([x, z], i) => {
    path.push(new THREE.Vector3(x, 0.13, z));
    const n = pins[i + 1];
    if (n) path.push(new THREE.Vector3((x + n[0]) / 2, 0.05, (z + n[1]) / 2 + 0.28));
    P.add(scene, new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), P.M.brass, [x, 0.15, z]);
    P.add(scene, new THREE.SphereGeometry(0.075, 16, 12), P.M.thread, [x, 0.32, z]);
  });
  P.add(scene, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 320, 0.021, 6), P.M.thread);

  // Пыль в воздухе
  const r = tex.seeded(99);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(
    Array.from({ length: 420 }, () => [(r() - 0.5) * 32, r() * 5, (r() - 0.4) * 7]).flat(), 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#ffe5ae', size: 0.022, transparent: true, opacity: 0.45, depthWrite: false }));
  scene.add(dust);

  // Свет
  const lampLight = new THREE.PointLight('#ffd58c', 26, 9, 1.8);
  lampLight.position.set(STOPS[0].at[0] - 0.1, 1.95, -1.35);
  const torch = new THREE.SpotLight('#ffe6b8', 100, 16, 0.4, 0.75, 1.6);
  torch.castShadow = true;
  torch.shadow.mapSize.set(1024, 1024);
  torch.shadow.bias = -0.0006;
  torch.shadow.normalBias = 0.02;
  const fill = new THREE.HemisphereLight('#7fc4aa', '#24110a', 0.5);
  scene.add(lampLight, torch, torch.target, fill);

  const cam = { x: 0, y: 0, z: 0, lx: 0, ly: 0, lz: 0, room: 0.5, torch: 100 };
  const aim = new THREE.Vector3();
  const pointer = new THREE.Vector2(0, 0);
  const drift = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  const spots = [lamp.group, projector.group, null, key];
  let stage = first;
  let lampOn = true;
  let far = 1;
  let dirty = true;
  let tl;

  // Где на столе (при данном z) кончается видимая часть: край карточки или экрана
  function edgeX(stop, w, z, card) {
    const { at, eye, look } = STOPS[stop];
    const probe = camera.clone();
    probe.position.set(at[0] + eye[0], look[1] + (eye[1] - look[1]) * far, eye[2] * far);
    probe.lookAt(at[0], look[1], look[2]);
    probe.updateMatrixWorld();
    const right = w <= 820 ? w - 12 : w - THREE.MathUtils.clamp(w * 0.06, 24, 96) - card - 20;
    const x = (right / w) * 2 - 1;
    const edge = new THREE.Plane().setFromCoplanarPoints(
      probe.position, new THREE.Vector3(x, 1, 0.5).unproject(probe), new THREE.Vector3(x, -1, 0.5).unproject(probe));
    return new THREE.Ray(new THREE.Vector3(at[0], 0.05, z), new THREE.Vector3(1, 0, 0)).intersectPlane(edge, new THREE.Vector3())?.x;
  }

  // Надпись лежит сразу справа от проектора. Если её закрыла бы карточка, она переезжает на стол перед ним.
  function placeSize(w) {
    const x = -0.53;
    const z = -2.95;
    const front = w <= 820 || (edgeX(1, w, z, 576) ?? x) < x + 0.65;
    // Вытянута в глубину: иначе перспектива сплющит цифры
    size.parent.scale.set(front ? 0.28 : 0.4, 1, front ? 0.39 : 0.92);
    size.parent.position.set(front ? -3.2 : x, 0, front ? 0.95 : z);
  }

  // На узких экранах сдвигает ключ левее, чтобы он не ушёл под карточку или за край.
  // На телефоне справа от сундука нет места, поэтому ключ лежит перед ним.
  function placeKey(w) {
    const phone = w <= 820;
    const wish = STOPS[3].at[0] + (phone ? 0.9 : KEY_X);
    key.position.z = phone ? 1.35 : -2.4;
    const tip = edgeX(3, w, key.position.z, 464);
    key.position.x = tip === undefined ? wish : Math.min(wish, tip - 0.8);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // На телефоне улики сверху, карточка под ними; на десктопе карточка справа
    if (w <= 820) { far = 1.85; camera.setViewOffset(w, h, 0, h * 0.26, w, h); }
    else { far = Math.max(1, 1.45 / camera.aspect); camera.setViewOffset(w, h, w * 0.2, 0, w, h); }
    scene.fog.near = 9 * far;
    scene.fog.far = 22 * far;
    camera.updateProjectionMatrix();
    placeKey(w);
    placeSize(w);
    dirty = true;
  }

  function goTo(i) {
    const s = STOPS[i];
    const same = i === stage && cam.y !== 0;
    stage = i;
    if (same) return;
    const to = {
      x: s.at[0], lx: s.at[0], room: s.room, torch: i === 0 && !lampOn ? 5 : s.torch,
      ly: s.look[1], lz: s.look[2],
    };
    const [ex, ey, ez] = s.eye;
    const end = { ...to, ex, ey, ez };
    tl?.kill();
    // Надпись видна только у проектора, с соседних страниц её не подсмотреть
    const jump = calm || cam.y === 0;
    const here = i === 1;
    gsap.to(size.material, { opacity: here ? 0.85 : 0, duration: jump ? 0 : 0.6, delay: here && !jump ? 1.8 : 0, overwrite: true, onComplete() { dirty = true; } });
    if (jump) { Object.assign(cam, end, { y: 1 }); dirty = true; return; }
    tl = gsap.timeline({ defaults: { duration: 2.8, ease: 'power2.inOut' } })
      .to(cam, { ...to, ex, ez }, 0)
      .to(cam, { ey: ey + 1.4, duration: 1.4, ease: 'sine.out' }, 0)
      .to(cam, { ey, duration: 1.4, ease: 'sine.inOut' }, 1.4);
  }

  // Пасхалки
  const secrets = {
    0() {
      lampOn = !lampOn;
      const d = calm ? 0 : 0.35;
      const change = () => { dirty = true; };
      gsap.to(lampLight, { intensity: lampOn ? 26 : 0, duration: d, onUpdate: change });
      gsap.to(cam, { torch: lampOn ? STOPS[0].torch : 5, room: lampOn ? STOPS[0].room : 0.12, duration: d, onUpdate: change });
      gsap.to(lamp.glass, { emissiveIntensity: lampOn ? 0.28 : 0, duration: d });
      gsap.to(lamp.bulb.material.color, { r: lampOn ? 1 : 0.05, g: lampOn ? 0.87 : 0.05, b: lampOn ? 0.55 : 0.04, duration: d });
      gsap.to(ink.material, { opacity: lampOn ? 0 : 1, duration: calm ? 0 : 1.4, delay: lampOn || calm ? 0 : 0.4, onUpdate: change, onComplete: change });
      if (!lampOn) emit('secret', { id: 'lamp' });
    },
    1() {
      if (!calm) {
        projector.reels.forEach((o) => gsap.to(o.rotation, { z: '-=22', duration: 3.2, ease: 'power3.out' }));
        gsap.fromTo(projector.cone.material, { opacity: 0.75 }, { opacity: 0.2, duration: 2.4, ease: 'steps(14)' });
      }
      emit('secret', { id: 'film' });
    },
    3() {
      if (!calm) gsap.timeline().to(key.position, { y: 0.9, duration: 0.5, ease: 'power2.out' }).to(key.position, { y: 0, duration: 0.7, ease: 'bounce.out' }).to(key.rotation, { y: '+=6.283', duration: 1.2 }, 0);
      emit('secret', { id: 'key' });
    },
  };

  const locate = (e) => {
    const b = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    dirty = true;
  };
  const hit = () => {
    if (!spots[stage]) return false;
    ray.setFromCamera(pointer, camera);
    return ray.intersectObject(spots[stage], true).length > 0;
  };
  const onMove = (e) => {
    locate(e);
    canvas.style.cursor = e.target === canvas && hit() ? 'pointer' : '';
  };
  const onClick = (e) => { locate(e); if (hit()) secrets[stage](); };

  // Картина, которую она выбрала, появляется в раме
  const offImage = on('image', (url) => {
    if (!url) return;
    new THREE.TextureLoader().load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      const k = t.image.width / t.image.height / frame.ratio;
      if (k > 1) { t.repeat.x = 1 / k; t.offset.x = (1 - 1 / k) / 2; } else { t.repeat.y = k; t.offset.y = (1 - k) / 2; }
      const m = frame.picture.material;
      const swap = () => { m.map.dispose(); m.map = t; dirty = true; };
      if (calm) return swap();
      gsap.timeline().to(holder.rotation, { y: 0.1 + Math.PI, duration: 0.6, ease: 'power2.in', onComplete: swap })
        .to(holder.rotation, { y: 0.1 + Math.PI * 2, duration: 0.8, ease: 'power2.out' }).set(holder.rotation, { y: 0.1 });
    });
  });

  const target = new THREE.Vector3();
  const desk = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.6);
  function tick(time, delta) {
    if (document.hidden || (calm && !dirty)) return;
    dirty = false;
    const k = calm ? 1 : 1 - Math.exp(-delta * 0.005);
    drift.lerp(pointer, k);
    camera.position.set(cam.x + cam.ex * far + (calm ? 0 : drift.x * 0.35), cam.ly + (cam.ey - cam.ly) * far + (calm ? 0 : drift.y * 0.2), cam.ez * far);
    camera.lookAt(cam.lx, cam.ly, cam.lz);
    camera.updateMatrixWorld();

    // Фонарик идёт за указателем, но не уходит далеко от улики
    ray.setFromCamera(drift, camera);
    if (!ray.ray.intersectPlane(desk, target)) target.set(cam.lx, 0.6, 0);
    target.x = THREE.MathUtils.clamp(target.x, cam.lx - 2.4, cam.lx + (stage === 3 ? 3.8 : 2.4));
    target.z = THREE.MathUtils.clamp(target.z, stage === 3 ? -2.6 : -1, 1.6);
    if (stage !== 3) target.lerp(aim.set(cam.lx, 0.6, 0.2), 0.6);
    torch.target.position.lerp(target, calm ? 1 : k * 1.5);
    torch.position.set(cam.lx - 1.6, 6.2, 5.2);
    torch.intensity = cam.torch;
    fill.intensity = cam.room;
    scene.environmentIntensity = cam.room * 0.5;

    if (!calm) {
      projector.reels.forEach((o) => { o.rotation.z -= delta * 0.0011; });
      dust.position.y = Math.sin(time * 0.15) * 0.4;
      dust.position.x = Math.sin(time * 0.07) * 0.8;
    }
    renderer.render(scene, camera);
  }

  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('pointerdown', locate, { passive: true });
  canvas.addEventListener('click', onClick);
  resize();
  goTo(first);
  gsap.ticker.add(tick);

  return {
    goTo,
    dispose() {
      gsap.ticker.remove(tick);
      tl?.kill();
      offImage();
      watcher.disconnect();
      removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', locate);
      canvas.removeEventListener('click', onClick);
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [o.material].flat()) { m?.map?.dispose(); m?.alphaMap?.dispose(); m?.dispose(); }
      });
      env.dispose();
      renderer.dispose();
    },
  };
}
