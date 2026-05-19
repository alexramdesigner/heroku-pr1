import * as THREE from 'https://unpkg.com/three@0.165.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.165.0/examples/jsm/controls/OrbitControls.js';

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x040b14, 24, 48);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 9, 13);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.47;
controls.minDistance = 8;
controls.maxDistance = 24;

scene.add(new THREE.AmbientLight(0x6fd9ff, 0.45));
const key = new THREE.DirectionalLight(0xffffff, 1.1);
key.position.set(7, 12, 6);
scene.add(key);
const rim = new THREE.PointLight(0x00d9ff, 12, 50, 2);
rim.position.set(-8, 6, -6);
scene.add(rim);

const grid = new THREE.GridHelper(60, 40, 0x0aa8d6, 0x0b3550);
grid.position.y = -4.5;
grid.material.opacity = 0.15;
grid.material.transparent = true;
scene.add(grid);

function makeCard(w = 2.7, h = 2.7) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.28, h),
    new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.35, metalness: 0.08 })
  );
  const glowLayer = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.9, 0.12, h * 0.9),
    new THREE.MeshStandardMaterial({ color: 0x0cd7ff, emissive: 0x00b7df, emissiveIntensity: 0.35, roughness: 0.2 })
  );
  glowLayer.position.y = 0.2;
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.78, 0.2, h * 0.78),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.05 })
  );
  top.position.y = 0.34;

  g.add(base, glowLayer, top);
  return g;
}

const core = new THREE.Group();
const coreCard = makeCard(4.2, 4.2);
core.add(coreCard);

const corePlate = new THREE.Mesh(
  new THREE.BoxGeometry(3.1, 0.35, 3.1),
  new THREE.MeshStandardMaterial({ color: 0x14bfd8, emissive: 0x11b6d3, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.15 })
);
corePlate.position.y = 0.65;
core.add(corePlate);

const coreText = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: makeLabelTexture('ing', '#ffffff'),
    transparent: true
  })
);
coreText.position.y = 1.12;
coreText.scale.set(2.6, 1.3, 1);
core.add(coreText);
scene.add(core);

function makeLabelTexture(text, color) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.font = 'bold 170px Inter, Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, c.width / 2, c.height / 2 + 8);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const icons = ['⚙', '👥', '✉', '☁', '🛡', '🚚', '💬', '📊', '🛒', '🎓'];
const satellites = [];
const lines = [];

for (let i = 0; i < 10; i++) {
  const a = (i / 10) * Math.PI * 2;
  const r = 7;
  const node = makeCard(2.2, 2.2);
  node.position.set(Math.cos(a) * r, 0.1, Math.sin(a) * r);
  node.rotation.y = -a + Math.PI / 2;

  const icon = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeLabelTexture(icons[i], '#0ea9c4'), transparent: true })
  );
  icon.position.y = 0.78;
  icon.scale.set(1.2, 1.2, 1);
  node.add(icon);

  satellites.push({ node, a, bobSpeed: 0.9 + Math.random() * 0.6, bobOffset: Math.random() * 10 });
  scene.add(node);

  const end = node.position.clone();
  const points = [];
  const steps = 32;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const p = new THREE.Vector3().lerpVectors(new THREE.Vector3(0, 0.35, 0), end.clone().setY(0.35), t);
    p.y += Math.sin(t * Math.PI) * 0.35;
    points.push(p);
  }

  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({ color: 0x12cfee, transparent: true, opacity: 0.8 });
  const line = new THREE.Line(geo, mat);
  scene.add(line);

  const pulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x7ceeff })
  );
  scene.add(pulse);

  lines.push({ points, pulse, speed: 0.25 + Math.random() * 0.35, phase: Math.random() });
}

const clock = new THREE.Clock();

function animate() {
  const t = clock.getElapsedTime();

  core.rotation.y = Math.sin(t * 0.35) * 0.2;
  core.position.y = Math.sin(t * 1.4) * 0.12;
  corePlate.material.emissiveIntensity = 0.35 + Math.sin(t * 2.2) * 0.2;

  satellites.forEach((s, i) => {
    s.node.position.y = Math.sin(t * s.bobSpeed + s.bobOffset) * 0.12;
    s.node.rotation.z = Math.sin(t * 0.6 + i) * 0.03;
  });

  lines.forEach((l) => {
    const tt = (t * l.speed + l.phase) % 1;
    const idx = Math.floor(tt * (l.points.length - 1));
    l.pulse.position.copy(l.points[idx]);
    l.pulse.material.opacity = 0.75 + Math.sin(t * 8) * 0.25;
  });

  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
