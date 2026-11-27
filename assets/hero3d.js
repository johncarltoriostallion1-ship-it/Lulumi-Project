import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const hero = document.querySelector('.hero');
const box = document.getElementById('hero3d');
if (!hero || !box) throw new Error('no hero');
const fail = () => { hero.classList.add('no3d'); };

// WebGL check
const test = document.createElement('canvas');
if (!(test.getContext('webgl2') || test.getContext('webgl'))) { fail(); throw new Error('no webgl'); }

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
let PR = Math.min(Math.max(devicePixelRatio || 1, 1.5), 1.75); // crisp but light
renderer.setPixelRatio(PR);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = false; // baked soft shadows below instead of a live shadow map
box.prepend(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
scene.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
const target = new THREE.Vector3(0, 3.55, 0);

// lights
scene.add(new THREE.HemisphereLight(0xffffff, 0x5f9be0, 0.5));
const key = new THREE.DirectionalLight(0xffffff, 1.5);
key.position.set(5, 14, 9);
scene.add(key);
const rim = new THREE.DirectionalLight(0x7cc6ff, 1.5);
rim.position.set(-8, 6, -6);
scene.add(rim);
const rim2 = new THREE.DirectionalLight(0x4aa8ff, 1.1);
rim2.position.set(8, 5, -7);
scene.add(rim2);

// soft blue glow aura behind the bottles
const gc = document.createElement('canvas'); gc.width = gc.height = 256;
const gx = gc.getContext('2d'); const gg = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
gg.addColorStop(0, 'rgba(90,185,255,0.75)'); gg.addColorStop(0.45, 'rgba(40,140,240,0.32)'); gg.addColorStop(1, 'rgba(40,140,240,0)');
gx.fillStyle = gg; gx.fillRect(0, 0, 256, 256);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85 }));
glow.scale.set(13, 13, 1); glow.position.set(0, 4.6, -3.5);
scene.add(glow);

// ---------- bottle ----------
const R = 1, BODY_Y0 = 1.55, BODY_H = Math.PI * 2 * R; // square label wraps exactly once
const BODY_Y1 = BODY_Y0 + BODY_H;

const tubeMat = new THREE.MeshPhysicalMaterial({
  color: 0x0b5fd0, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.25,
  emissive: 0x0a4fb0, emissiveIntensity: 0.22, sheen: 0.6, sheenRoughness: 0.35, sheenColor: new THREE.Color(0x7fd0ff)
});
const capMat = new THREE.MeshPhysicalMaterial({ color: 0x2c74cc, roughness: 0.28, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.15, envMapIntensity: 1.1 });

// tube (body + dome + shoulder) as one smooth lathe
const tubePts = [];
tubePts.push(new THREE.Vector2(0.001, 1.2));
tubePts.push(new THREE.Vector2(0.80, 1.2));
tubePts.push(new THREE.Vector2(0.80, 1.36));
for (let i = 0; i <= 8; i++) { // rounded bottom shoulder
  const a = (i / 8) * Math.PI / 2;
  tubePts.push(new THREE.Vector2(0.80 + 0.20 * Math.sin(a), 1.36 + 0.19 * (1 - Math.cos(a))));
}
tubePts.push(new THREE.Vector2(R, BODY_Y1));
for (let i = 1; i <= 24; i++) { // dome (slightly tall ellipse)
  const a = (i / 24) * Math.PI / 2;
  tubePts.push(new THREE.Vector2(Math.max(R * Math.cos(a), 0.001), BODY_Y1 + 1.12 * Math.sin(a)));
}
const tubeGeo = new THREE.LatheGeometry(tubePts, 96);

// cap with ribs + flared foot
const capPts = [new THREE.Vector2(0.001, 0), new THREE.Vector2(0.93, 0), new THREE.Vector2(0.96, 0.05),
  new THREE.Vector2(0.96, 0.16), new THREE.Vector2(0.88, 0.24), new THREE.Vector2(0.85, 0.3)];
for (let y = 0.3, k = 0; y < 1.14; y += 0.07, k++) capPts.push(new THREE.Vector2(k % 2 ? 0.865 : 0.85, y));
capPts.push(new THREE.Vector2(0.85, 1.2), new THREE.Vector2(0.001, 1.2));
const capGeo = new THREE.LatheGeometry(capPts, 72);

const labelGeo = new THREE.CylinderGeometry(R * 1.006, R * 1.006, BODY_H - 0.02, 128, 1, true);
labelGeo.translate(0, BODY_Y0 + BODY_H / 2, 0);

// baked contact shadow under each bottle (cheap, soft)
const bc = document.createElement('canvas'); bc.width = bc.height = 128;
const bg = bc.getContext('2d'); const bgr = bg.createRadialGradient(64, 64, 0, 64, 64, 64);
bgr.addColorStop(0, 'rgba(4,30,70,0.75)'); bgr.addColorStop(0.6, 'rgba(4,30,70,0.4)'); bgr.addColorStop(1, 'rgba(4,30,70,0)');
bg.fillStyle = bgr; bg.fillRect(0, 0, 128, 128);
const blobGeo = new THREE.PlaneGeometry(3.6, 3.6);
const blobMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc), transparent: true, depthWrite: false });

function makeBottle(labelMat) {
  const g = new THREE.Group();
  const tube = new THREE.Mesh(tubeGeo, tubeMat);
  const cap = new THREE.Mesh(capGeo, capMat);
  const label = new THREE.Mesh(labelGeo, labelMat);
  g.add(tube, cap, label);
  const blob = new THREE.Mesh(blobGeo, blobMat); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; g.add(blob);
  return g;
}

// ---------- pedestal ----------
const pedTop = new THREE.MeshStandardMaterial({ color: 0x7fb6ec, roughness: 0.32, envMapIntensity: 0.5 });
const pedSide = new THREE.MeshStandardMaterial({ color: 0x3a84d6, roughness: 0.25 });
const ped = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 0.6, 96), [pedSide, pedTop, pedSide]);
ped.position.y = -0.3;
scene.add(ped);
const rimRing = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.025, 8, 160),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
rimRing.rotation.x = Math.PI / 2; rimRing.position.y = 0.0;
scene.add(rimRing);

// soft floor shadow under pedestal
const sc = document.createElement('canvas'); sc.width = sc.height = 256;
const sg = sc.getContext('2d'); const grd = sg.createRadialGradient(128, 128, 0, 128, 128, 128);
grd.addColorStop(0, 'rgba(6,43,94,0.55)'); grd.addColorStop(0.6, 'rgba(6,43,94,0.18)'); grd.addColorStop(1, 'rgba(6,43,94,0)');
sg.fillStyle = grd; sg.fillRect(0, 0, 256, 256);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 10.5),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -0.95; floor.scale.set(1, 0.42, 1);
scene.add(floor);

// ---------- load label then build ----------
const group = new THREE.Group();
const bottles = [];
scene.add(group);

new THREE.TextureLoader().load('assets/label-wrap.webp', (tex) => {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.offset.x = 0.5;                // centre of artwork faces the front
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const labelMat = new THREE.MeshPhysicalMaterial({
    map: tex, color: 0xe8f1ff, transparent: true, alphaTest: 0.35, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.12, envMapIntensity: 0.22
  });

  const center = makeBottle(labelMat);
  const left = makeBottle(labelMat);
  const right = makeBottle(labelMat);
  left.scale.setScalar(0.86); right.scale.setScalar(0.86);
  left.position.set(-2.75, 0, -0.7); left.rotation.y = 0.95;
  right.position.set(2.75, 0, -0.7); right.rotation.y = Math.PI + 0.35;
  center.position.set(0, 0, 0.35);
  group.add(left, right, center);
  bottles.push(center, left, right);

  resize();
  renderer.render(scene, camera);
  hero.classList.add('is3d');
  window.__lulumiSnap = () => { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); };
  renderer.setAnimationLoop(loop);
}, undefined, () => { fail(); });

// ---------- self-spin (each bottle on its own axis) + drag to spin ----------
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BASE = (reduce || location.search.includes('snap=1')) ? 0 : 0.55;        // idle spin, radians/sec
let vel = BASE, dragging = false, lastX = 0, lastT = 0;
const el = renderer.domElement;
el.style.touchAction = 'pan-y';       // phones can still scroll vertically
el.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastT = performance.now(); box.classList.add('grabbing'); el.setPointerCapture(e.pointerId); });
el.addEventListener('pointermove', e => {
  if (!dragging) return;
  const now = performance.now(), dx = e.clientX - lastX, dt = Math.max(now - lastT, 8) / 1000;
  const da = dx * 0.012;
  bottles.forEach(b => b.rotation.y += da);
  vel = THREE.MathUtils.clamp(da / dt, -9, 9);
  lastX = e.clientX; lastT = now;
});
const release = () => { dragging = false; box.classList.remove('grabbing'); };
el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release);

function resize() {
  const w = box.clientWidth, h = box.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const vfov = THREE.MathUtils.degToRad(camera.fov);
  const needH = 12.6, needW = 10.8;              // scene size to keep in frame
  const distH = needH / (2 * Math.tan(vfov / 2));
  const distW = needW / (2 * Math.tan(vfov / 2) * camera.aspect);
  const d = Math.max(distH, distW);
  camera.position.set(0, target.y + d * 0.16, d);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(box);

let visible = true, scrolling = false, scrollT;
// pause 3D while the page is scrolling so scrolling stays buttery
addEventListener('scroll', () => { scrolling = true; clearTimeout(scrollT); scrollT = setTimeout(() => { scrolling = false; clock.getDelta(); }, 140); }, { passive: true });
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
const clock = new THREE.Clock();
let acc = 0, frames = 0, slow = 0;
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (!visible || document.hidden || scrolling) return;
  // adaptive quality: if frames run slow, lower resolution a step
  acc += dt; frames++;
  if (acc > 1.5) {
    const fps = frames / acc; acc = 0; frames = 0;
    if (fps < 40 && PR > 1.25 && ++slow > 1) { PR = 1.25; renderer.setPixelRatio(PR); resize(); slow = 0; }
    else if (fps < 30 && PR > 1 && ++slow > 1) { PR = 1; renderer.setPixelRatio(PR); resize(); }
  }
  if (!dragging) {
    vel += (BASE * Math.sign(vel || 1) - vel) * Math.min(dt * 1.6, 1); // ease back to idle speed (keeps flick direction)
    bottles.forEach((b, i) => b.rotation.y += vel * dt * (i === 0 ? 1 : 1.12));
  }
  renderer.render(scene, camera);
}
