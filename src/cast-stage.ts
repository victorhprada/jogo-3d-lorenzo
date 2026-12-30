// The 3D stage of the release pages: one character at a time, each scene made when first picked.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HEROES } from './cast.ts';
import type { Input, World } from './contracts.ts';
import { CARCARA, ESTRONDO, loadArmour } from './hero/blender-armour.ts';
import { createHero } from './hero/hero.ts';
import { createStorm } from './hero/storm.ts';
import { createSkin } from './missions/skin.ts';
import { createSaci } from './missions/saci.ts';
import { createBody, loadParts, VILLAINS } from './missions/villain-body.ts';
import { calm, theme } from './release-base.ts';
import { createOutfit } from './shop/outfit.ts';
import type { Look } from './shop/wallet.ts';

const shadow = new THREE.ShadowMaterial(); // only the shadow: the page is the floor
/** front: the side the character faces, +1 for +Z. Villains and heroes leave Blender turned opposite ways. */
function room(front: number, environment: THREE.Texture) {
  const scene = new THREE.Scene();
  scene.environment = environment;
  scene.environmentIntensity = 0.7;
  const sun = new THREE.DirectionalLight(0xffd2a0, 4), rim = new THREE.DirectionalLight(0x9fc4ff, 4);
  sun.position.set(-4, 6, 7 * front);
  rim.position.set(6, 4, -7 * front);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 64).rotateX(-Math.PI / 2), shadow);
  floor.receiveShadow = true;
  scene.add(sun, rim, floor);
  return scene;
}

const up = new THREE.Vector3(0, 1, 0), aim = new THREE.Vector3(0, 0, -1);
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
const input: Input = {
  strafe: 0, forward: 0, up: false, down: false, boost: false,
  fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false,
};

interface Show { scene: THREE.Scene; front: number; tick(dt: number): void; /** Heroes only: tries on things of the shop. */ wear?(look: Look): void }
async function open(id: string, environment: THREE.Texture): Promise<Show> {
  if (id in HEROES) {
    const scene = room(-1, environment), storm = id === 'estrondo';
    const hero = (storm ? createStorm : createHero)(scene, undefined, await loadArmour(storm ? ESTRONDO : CARCARA));
    const outfit = createOutfit(scene, hero);
    return { scene, front: -1, wear: outfit.wear, tick: (dt) => { hero.update(dt, input, aim, world); outfit.update(dt); } };
  }
  const name = VILLAINS.find((v) => v === id)!;
  await loadParts(name); // the body shows a plain capsule while it waits, which is only good far away, in the game
  const scene = room(1, environment), body = createBody(name, 1, createSkin(name));
  body.object.visible = true;
  scene.add(body.object);
  if (name === 'romao') { // the two of them, now that they are friends
    const friend = createSaci(1);
    body.object.position.x = 0.55;
    friend.object.position.x = -0.55;
    friend.object.visible = true;
    scene.add(friend.object);
    return { scene, front: 1, tick: (dt) => { body.pose('idle', dt); friend.pose('wait', dt); } };
  }
  if (name !== 'anoes') return { scene, front: 1, tick: (dt) => body.pose('idle', dt) };
  const twin = createBody(name, 1, createSkin(name)); // two of them
  twin.second();
  twin.object.visible = true;
  body.object.position.x = -0.72;
  twin.object.position.x = 0.72;
  scene.add(twin.object);
  return { scene, front: 1, tick: (dt) => { body.pose('idle', dt); twin.pose('idle', dt); } };
}

/** Fills #stage. show: puts a character there; what a hero wears comes from the shop. */
export function createCastStage(stage: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  stage.prepend(renderer.domElement);
  const environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100), controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.1, 0);
  controls.enableZoom = controls.enablePan = false; // the wheel scrolls the page
  controls.autoRotate = !calm;
  controls.autoRotateSpeed = 1.5;
  controls.maxPolarAngle = Math.PI / 2;
  renderer.domElement.style.touchAction = 'pan-y'; // a finger going up or down still scrolls the page

  const shows = new Map<string, Promise<Show>>();
  let showing: Show | null = null, picked = '', seen = true;
  new IntersectionObserver(([{ isIntersecting }]) => { seen = isIntersecting; }).observe(stage); // off the screen it rests

  let last = performance.now();
  renderer.setAnimationLoop((now: number) => {
    const dt = Math.min(Math.max(0, now - last) / 1000, 0.05), { clientWidth: w, clientHeight: h } = stage;
    last = now;
    if (!showing || !w || !seen || document.querySelector('dialog[open]')) return; // nor behind an open book
    if (renderer.domElement.clientWidth !== w || renderer.domElement.clientHeight !== h) {
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    shadow.opacity = theme() === 'escuro' ? 0.6 : 0.28;
    showing.tick(dt);
    controls.update();
    renderer.render(showing.scene, camera);
  });

  return async (id: string, look: Look = {}) => {
    const again = id === picked;
    picked = id;
    if (!shows.has(id)) shows.set(id, open(id, environment));
    stage.dataset.estado = 'carregando';
    const show = await shows.get(id)!.catch((error) => { console.error(`Modelo ${id}:`, error); return null; });
    if (picked !== id) return; // another one was picked meanwhile
    stage.dataset.estado = show ? 'pronto' : 'erro';
    if (!show) { shows.delete(id); return; } // the next time tries again
    show.wear?.(look);
    if (again && showing === show) return; // only the clothes changed: the view stays
    showing = show;
    camera.position.set(1.6 * show.front, 1.5, 6.4 * show.front);
  };
}
