import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { HeroState, Input, World } from './contracts.ts';
import { CARCARA, ESTRONDO, loadArmour } from './hero/blender-armour.ts';
import { createHero } from './hero/hero.ts';
import { createStorm } from './hero/storm.ts';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x24262a);
scene.fog = new THREE.Fog(0x24262a, 25, 90);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.6;
const sun = new THREE.DirectionalLight(0xffdfb0, 3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 60 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 1, envMapIntensity: 0.4 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
const grid = new THREE.GridHelper(240, 120, 0x303338, 0x292b2f);
grid.position.y = 0.01;
const rims = [[7, 5, 9, 0x9fc4ff, 5], [-8, 4, 7, 0xffa04d, 4]].map(([x, y, z, color, power]) => {
  const light = new THREE.DirectionalLight(color, power);
  light.position.set(x, y, z);
  return light;
});
scene.add(sun, sun.target, floor, grid, ...rims);

const up = new THREE.Vector3(0, 1, 0);
const world: World = {
  spawn: new THREE.Vector3(),
  groundHeight: () => 0,
  collide: () => null,
  raycast: (origin, dir, max) => {
    const distance = dir.y < 0 ? -origin.y / dir.y : Infinity;
    return distance <= max ? { distance, point: origin.clone().addScaledVector(dir, distance), normal: up } : null;
  },
  update() {},
};
const storm = new URLSearchParams(location.search).get('heroi') === 'estrondo';
const hero = (storm ? createStorm : createHero)(scene, undefined, await loadArmour(storm ? ESTRONDO : CARCARA));
if (storm) document.title = document.querySelector('h1')!.textContent = 'Estrondo';
const aim = new THREE.Vector3(0, 0, -1);
const input: Input = {
  strafe: 0, forward: 0, up: false, down: false, boost: false,
  fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false,
};
const idle = { ...input };

interface Action { label: string; state: HeroState; height: number; hold?: Partial<Input>; sheet?: boolean; repeat?: { key: 'dodge' | 'slam' | 'suit' | 'chestBeam' | 'handBeam' | 'missiles' | 'thunder'; every: number } }
const actions: Record<string, Action> = {
  ficha: { label: 'Frente e costas', state: 'ground', height: 0, sheet: true },
  vestir: { label: 'Vestir', state: 'ground', height: 0, repeat: { key: 'suit', every: 5 } },
  parado: { label: 'Parado', state: 'ground', height: 0 },
  correr: { label: 'Correr', state: 'ground', height: 0, hold: { forward: 1 } },
  pairar: { label: 'Pairar', state: 'hover', height: 2 },
  voar: { label: 'Voar', state: 'flight', height: 5, hold: { boost: true } },
  disparar: { label: storm ? 'Golpear' : 'Disparar', state: 'hover', height: 2, hold: { fire: true } },
  esquivar: { label: 'Esquivar', state: 'hover', height: 4, repeat: { key: 'dodge', every: 1.8 } },
  ...(storm && {
    raio: { label: 'Raio', state: 'ground', height: 0, repeat: { key: 'missiles', every: 2.2 } },
    arremessar: { label: 'Arremessar', state: 'ground', height: 0, repeat: { key: 'chestBeam', every: 4 } },
    supremo: { label: 'Supremo', state: 'hover', height: 2, repeat: { key: 'handBeam', every: 30 } },
    tempestade: { label: 'Tempestade', state: 'ground', height: 0, repeat: { key: 'thunder', every: 10 } },
  }),
  mergulhar: { label: 'Mergulhar', state: 'hover', height: 16, repeat: { key: 'slam', every: 3 } },
};

const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 300);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 1.2;
controls.maxDistance = 14;
const focus = new THREE.Vector3(0, 1, 0);
camera.position.set(-2.6, 1.9, -4.6);
controls.target.copy(focus);

let action = actions.parado;
let clock = 0;
function restart() {
  clock = 0;
  hero.position.y = action.height;
  hero.velocity.set(0, 0, 0);
  hero.state = action.state;
  if (action.repeat?.key === 'suit') hero.suitUp();
}
function select(name: string) {
  action = actions[name] ?? actions.parado;
  restart();
  if (action.sheet) camera.position.copy(focus).add(new THREE.Vector3(-0.8, 0.3, innerWidth > innerHeight ? -3.5 : -4.4));
  resize();
  for (const b of nav.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.name === name));
}
if (storm) delete actions.vestir;
const nav = document.getElementById('actions')!;
for (const [name, { label }] of Object.entries(actions)) {
  const button = document.createElement('button');
  button.textContent = label;
  button.dataset.name = name;
  button.onclick = () => select(name);
  nav.append(button);
}
select(location.hash.slice(1) in actions ? location.hash.slice(1) : 'parado');

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  renderer.setViewport(0, 0, innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight / (action.sheet ? 2 : 1);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const shift = new THREE.Vector3();
const behind = new THREE.PerspectiveCamera();
let last = performance.now();
renderer.setAnimationLoop((now: number) => {
  const dt = Math.min(Math.max(0, now - last) / 1000, 0.05);
  last = now;
  Object.assign(input, idle, action.hold);
  if (action.repeat) {
    const before = clock;
    clock += dt;
    if (action.repeat.key !== 'suit' && before < 0.5 && clock >= 0.5) input[action.repeat.key] = true;
    if (action.repeat.key === 'thunder') input.thunder = clock >= 0.5 && clock < 7.8;
    if (clock > action.repeat.every) restart();
  }
  hero.update(dt, input, aim, world);

  shift.set(hero.position.x, hero.position.y + 1, hero.position.z).sub(focus);
  focus.add(shift);
  controls.target.add(shift);
  camera.position.add(shift);
  controls.update();
  camera.position.y = Math.max(camera.position.y, 0.15);
  floor.position.set(focus.x, 0, focus.z);
  grid.position.set(Math.round(focus.x / 2) * 2, 0.01, Math.round(focus.z / 2) * 2);
  sun.target.position.copy(focus);
  sun.position.copy(focus).add(shift.set(-8, 14, -10));
  if (!action.sheet) return renderer.render(scene, camera);
  // Same light rig on both views, so the back is as readable as the front.
  const half = innerWidth / 2;
  renderer.setScissorTest(true);
  renderer.setViewport(0, 0, half, innerHeight);
  renderer.setScissor(0, 0, half, innerHeight);
  renderer.render(scene, camera);
  behind.copy(camera);
  behind.position.sub(focus).applyAxisAngle(up, Math.PI).add(focus);
  behind.lookAt(focus);
  sun.position.sub(focus).applyAxisAngle(up, Math.PI).add(focus);
  for (const light of rims) light.position.applyAxisAngle(up, Math.PI);
  renderer.setViewport(half, 0, half, innerHeight);
  renderer.setScissor(half, 0, half, innerHeight);
  renderer.render(scene, behind);
  for (const light of rims) light.position.applyAxisAngle(up, Math.PI);
  renderer.setScissorTest(false);
});
