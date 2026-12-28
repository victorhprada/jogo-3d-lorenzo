import * as THREE from 'three';
import type { Input, World } from './contracts.ts';
import { CARCARA, ESTRONDO, loadArmour } from './hero/blender-armour.ts';
import { createHero } from './hero/hero.ts';
import { createStorm } from './hero/storm.ts';
import { createPost } from './post.ts';

/** Studio for the game icon: the real models under a sunset. `?versao=` picks the picture, `?lado=` its size in pixels.
 *  capas/icone.mjs saves it. Not part of the published game. */
type V3 = [number, number, number];
interface Shot {
  camera: V3; look: V3; fov: number;
  /** Centre of the sun on the picture (0..1, from the bottom left) and its radius. */
  sun: [number, number, number];
  hero?: V3; storm?: V3; turn?: number; stormTurn?: number;
  /** Turn of the head: down, sideways, tilt. */
  head?: V3; flying?: boolean;
}
const SHOTS: Record<string, Shot> = {
  capacete: { camera: [-0.5, 1.54, -1.1], look: [0.01, 1.712, 0], fov: 20.5, sun: [0.5, 0.54, 0.38], hero: [0, 0, 0], head: [0.02, 0.1, 0] },
  frente: { camera: [0, 1.5, -1.25], look: [0, 1.712, 0], fov: 19, sun: [0.5, 0.54, 0.4], hero: [0, 0, 0], head: [-0.1, 0, 0] },
  busto: { camera: [-0.55, 1.1, -1.35], look: [0, 1.63, 0], fov: 28, sun: [0.5, 0.6, 0.36], hero: [0, 0, 0], head: [-0.16, 0.2, 0] },
  voo: { camera: [-0.62, 0.55, -1.75], look: [0.02, 1.14, 0], fov: 45, sun: [0.5, 0.52, 0.38], hero: [0, 0, 0], flying: true },
  dupla: { camera: [0, 1.52, -2.4], look: [0, 1.66, 0], fov: 20, sun: [0.5, 0.56, 0.38], hero: [0.17, -0.03, -0.12], storm: [-0.17, 0.02, 0.1], turn: 0.3, stormTurn: -0.38 },
};
const query = new URLSearchParams(location.search);
const shot = SHOTS[query.get('versao') ?? ''] ?? SHOTS.capacete, side = Number(query.get('lado')) || 1024;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(side, side);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(shot.fov, 1, 0.05, 60);
camera.position.set(...shot.camera);
camera.lookAt(...shot.look);

/** What the metal and the visor reflect: dusk sky, dark ground, a warm window on one side and a cold one on the other. */
function reflections() {
  const room = new THREE.Scene();
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 vAt; void main() { vAt = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: /* glsl */`varying vec3 vAt; void main() { float y = vAt.y;
      vec3 sky = mix(vec3(1.5, .5, .16), vec3(.1, .08, .26), smoothstep(0., .55, y));
      gl_FragColor = vec4(mix(vec3(.03, .02, .04), sky, smoothstep(-.06, .04, y)), 1.); }`,
  })));
  const panel = (x: number, y: number, z: number, w: number, h: number, color: THREE.Color) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel(-9, 6, -9, 5, 7, new THREE.Color(9, 6.5, 4.5));
  panel(12, 3, -3, 2.5, 10, new THREE.Color(1.5, 4, 9));
  panel(0, 14, -2, 10, 4, new THREE.Color(4, 3.4, 3.4));
  return new THREE.PMREMGenerator(renderer).fromScene(room, 0.01).texture;
}
scene.environment = reflections();

const light = (color: number, power: number, ...at: V3) => {
  const made = new THREE.DirectionalLight(color, power);
  made.position.set(...at).add(made.target.position.set(...shot.look));
  scene.add(made, made.target);
  return made;
};
const key = light(0xffd9b0, 3.4, -3, 3.5, -4);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.normalBias = 0.004;
key.shadow.radius = 3;
Object.assign(key.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: 0.5, far: 12 });
light(0xff7a26, 9, 3.2, 2, 4);
light(0xff9a3c, 7, -4, 2.4, 3.4);
light(0x4aa8ff, 2.2, 4, -1.6, -1.6);

// Sunset with a large sun and rays, drawn behind everything. Values above 1 feed the bloom.
const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, toneMapped: false, uniforms: { sun: { value: new THREE.Vector3(...shot.sun) } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }',
  fragmentShader: /* glsl */`varying vec2 vUv; uniform vec3 sun; void main() {
    vec2 to = vUv - sun.xy; float d = length(to) / sun.z, a = atan(to.y, to.x);
    vec3 c = mix(vec3(.5, .035, .09), vec3(.02, .008, .07), smoothstep(.9, 1.9, d));
    float ray = smoothstep(-.12, .12, sin(a * 14. + .4));
    c *= 1. + ray * .55 * smoothstep(2.2, 1., d);
    vec3 disc = mix(vec3(1.7, .2, .03), vec3(2.3, 1.05, .12), smoothstep(-.9, .9, to.y / sun.z));
    c = mix(c, disc, smoothstep(1.008, .992, d));
    gl_FragColor = vec4(c, 1.); }`,
}));
sky.frustumCulled = false;
sky.renderOrder = -1;
scene.add(sky);

const world: World = { spawn: new THREE.Vector3(), groundHeight: () => 0, collide: () => null, raycast: () => null, update() {} };
const input: Input = {
  strafe: 0, forward: 0, up: false, down: false, boost: false,
  fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false,
};
async function place(create: typeof createHero, file: typeof CARCARA, at: V3 | undefined, turn = 0) {
  if (!at) return;
  const hero = create(scene, undefined, await loadArmour(file)), object = hero.object;
  const aim = new THREE.Vector3(0, shot.flying ? 0.25 : 0, -1).normalize();
  if (shot.flying) { hero.state = 'flight'; hero.position.y = 40; }
  for (let i = 0; i < 90; i++) hero.update(1 / 60, shot.flying ? { ...input, boost: true } : input, aim, world);
  object.position.set(...at);
  object.rotation.y += turn;
  if (shot.head) hero.outfit.chest.children.find((part) => Math.abs(part.position.y - 0.45) < 0.01 && !part.position.x)!.rotation.set(...shot.head);
}
await place(createHero, CARCARA, shot.hero, shot.turn);
await place(createStorm, ESTRONDO, shot.storm, shot.stormTurn);

const post = createPost(renderer, scene, camera, 0.24, 0.12);
post.resize();
post.render(0);
document.title = 'pronto';
