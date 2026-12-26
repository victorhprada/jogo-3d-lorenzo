// Test page (comparar.html): the villain of the game beside test files of it, in the studio of vilao.html and with the same options.
// comparar.html?nome=vespeira&arquivos=vespeira-gerada-partes,vespeira-hibrida-partes reads modelos-de-teste/<arquivo>.glb.
// Nothing here ships: the page is not in the build. The skins of the test files live here until one of them is chosen.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createSkin, SKINS } from './missions/skin.ts';
import type { Skin } from './missions/skin.ts';
import { bodyParts, createBody, loadParts, VILLAINS, walks } from './missions/villain-body.ts';
import type { Act } from './missions/villain-body.ts';

const query = new URLSearchParams(location.search), number = (key: string, other: number) => Number(query.get(key) ?? other);
const name = VILLAINS.find((v) => v === query.get('nome')) ?? 'vespeira';
const files = (query.get('arquivos') ?? '').split(',').filter(Boolean);

/** The generated shell: its paint is made for studio light, and the lemon of the eyes gives off light. */
const SHELL = /* glsl */`
  float lamp = smoothstep(.0, .06, paint.g - paint.r * .97) * smoothstep(.55, .75, paint.g) * (1. - smoothstep(.35, .6, paint.b));
  paint = pow(paint, vec3(1.3)) * .9;
  skinGlow = vec3(.75, 1., .15) * lamp * 2.2;
`;
/** By material of the test file: all generated, or generated with parts kept from the model made of pieces, which keep its skin. */
const TEST: Record<string, Skin> = {
  gerada: { parts: ['casca'], code: SHELL },
  hibrida: { parts: ['casca', ...SKINS[name]!.parts], code: `if (is(k_casca)) {${SHELL}} else {${SKINS[name]!.code}}` },
};

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.append(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x6b7580);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.7;
const sun = new THREE.DirectionalLight(query.has('fria') ? 0xdfe8ff : 0xffd2a0, 4);
sun.position.set(-4, 6, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x59616a, roughness: 1 }));
floor.receiveShadow = true;
scene.add(sun, floor);

const APART = number('vao', 3.4), act = (query.get('ato') ?? (walks(name) ? 'idle' : 'idle')) as Act;
const bodies = [createBody(name, 1, createSkin(name))];
await loadParts(name);
for (const file of files) {
  const kind = file.includes('hibrida') ? 'hibrida' : 'gerada', skins = { [name]: TEST[kind] };
  const material = createSkin(name, skins);
  material.customProgramCacheKey = () => `skin ${name} ${kind}`; // or it would reuse the program of the game's skin
  const body = createBody(name, 1, material);
  const { scene: made } = await new GLTFLoader().loadAsync(`/modelos-de-teste/${file}.glb`);
  body.object.clear(); // by now it has dressed itself as the game's villain; the test file takes its place
  body.dress(bodyParts(made, skins));
  bodies.push(body);
}
bodies.forEach((body, i) => {
  body.object.visible = true;
  body.object.position.x = (i - (bodies.length - 1) / 2) * APART;
  body.object.rotation.y = THREE.MathUtils.degToRad(number('giro', 0));
  scene.add(body.object);
});

const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100), controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2.2 * number('alto', 0.5), 0);
camera.position.set(0, controls.target.y + 0.35, (3 + APART * bodies.length * 0.75) / number('perto', 1));
const LOOP = 2.8;
let last = performance.now(), clock = 0;
renderer.setAnimationLoop((now: number) => {
  const dt = Math.min(Math.max(0, now - last) / 1000, 0.05);
  last = now;
  clock += dt;
  for (const body of bodies) body.pose(act, dt, clock % LOOP / LOOP, act === 'walk' ? 2.7 : act === 'fly' ? 10 : 0);
  if (renderer.domElement.width !== innerWidth * renderer.getPixelRatio() || renderer.domElement.height !== innerHeight * renderer.getPixelRatio()) renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  controls.update();
  renderer.render(scene, camera);
});
