// Test page: one villain with the skin it has in the game. vilao.html lists the options in the address.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createSkin } from './missions/skin.ts';
import { createBody, loadParts, VILLAINS } from './missions/villain-body.ts';

const query = new URLSearchParams(location.search), number = (key: string, other: number) => Number(query.get(key) ?? other);
const name = VILLAINS.find((v) => v === query.get('nome')) ?? 'ferrugem', cold = query.has('fria');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.append(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x6b7580);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.7;
const sun = new THREE.DirectionalLight(cold ? 0xdfe8ff : 0xffd2a0, 4);
sun.position.set(-4, 6, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x59616a, roughness: 1 }));
floor.receiveShadow = true;

const body = createBody(name, 1, createSkin(name, query.has('liso') ? {} : undefined));
body.object.visible = true;
body.object.rotation.y = THREE.MathUtils.degToRad(number('giro', 0));
scene.add(sun, floor, body.object);

const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100), controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2.2 * number('alto', 0.5), 0);
camera.position.set(0, controls.target.y + 0.35, 5.6 / number('perto', 1));
await loadParts(name);
renderer.setAnimationLoop(() => {
  if (renderer.domElement.width !== innerWidth * renderer.getPixelRatio() || renderer.domElement.height !== innerHeight * renderer.getPixelRatio()) renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  controls.update();
  renderer.render(scene, camera);
  document.body.dataset.pronto = '1';
});
