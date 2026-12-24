import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { createRig } from './hero/model.ts';
import { createPost } from './post.ts';

const only = new URLSearchParams(location.search).get('so');
for (const f of document.querySelectorAll('figure')) if (only && f.id !== only) f.remove();
const angle = Number(new URLSearchParams(location.search).get('giro') ?? 0);
const near = Number(new URLSearchParams(location.search).get('perto') ?? 1), height = Number(new URLSearchParams(location.search).get('altura') ?? 0.94);

/** Same light, lens and post-processing for every model, so only the model differs. */
function show(id: string, model: THREE.Object3D) {
  const box = document.getElementById(id);
  if (!box) return;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  box.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x707276);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.02).texture;
  scene.environmentIntensity = 1.05;
  const key = new THREE.DirectionalLight(0xfff1e0, 2.6), rim = new THREE.DirectionalLight(0xbcd4ff, 2.2);
  key.position.set(1.2, 3.2, -2.2);
  rim.position.set(-2.4, 1.4, 0.7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -1.1, right: 1.1, top: 1.6, bottom: -1.6, near: 0.5, far: 6 });
  key.shadow.normalBias = 0.006;
  key.shadow.bias = -0.0012;
  scene.add(key, rim, model);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.3, 12), controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, height, 0);
  camera.position.set(-Math.sin(angle * Math.PI / 180), 0.03, -Math.cos(angle * Math.PI / 180)).multiplyScalar(4.9 / near).add(controls.target);
  controls.minDistance = 0.6;
  controls.maxDistance = 7;
  const post = createPost(renderer, scene, camera, 0.13, 0.1);
  new ResizeObserver(() => {
    renderer.setSize(box.clientWidth, box.clientHeight, false);
    camera.aspect = box.clientWidth / box.clientHeight;
    camera.updateProjectionMatrix();
    post.resize();
  }).observe(box);
  renderer.setAnimationLoop((now: number) => { controls.update(); post.render(now); });
}

const start = performance.now(), { object, sides, pilot, shells, nano } = createRig();
// `?piloto` shows the person inside instead of the armour.
const bare = new URLSearchParams(location.search).has('piloto');
if (bare) { nano.toggle(); nano.update(9); pilot.visible = true; for (const shell of shells) shell.visible = false; }
for (const side of sides) { side.shoulder.rotation.z = 0.42; side.arm.rotation.z = 0.04; side.hip.rotation.z = bare ? 0 : 0.1; side.wing.visible = false; }
let triangles = 0;
object.traverse((o) => { if (o instanceof THREE.Mesh) triangles += o.geometry.getAttribute('position').count / 3; });
console.info(`soldier: ${triangles} triangles, ${Math.round(performance.now() - start)} ms`);
show('novo', object);

const { scene: trellis } = await new GLTFLoader().loadAsync('/modelos-de-teste/soldado-3-vistas.glb');
trellis.traverse((o) => {
  if (!(o instanceof THREE.Mesh)) return;
  o.geometry = toCreasedNormals(o.geometry, 0.9); // the file has no normals
  Object.assign(o.material, { metalness: 0.35, roughness: 0.55, flatShading: false });
  o.castShadow = o.receiveShadow = true;
});
trellis.rotation.y = Math.PI / 2;
trellis.scale.setScalar(1.88);
trellis.position.y = 0.94;
show('trellis', trellis);
