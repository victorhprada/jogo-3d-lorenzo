// Test page: the keepsake of one thing of the shop, and the files of it that players take away. lembranca.html lists the options.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CATALOG, isItem, type ItemId } from './shop/catalog.ts';
import { createKeepsake, SIZE } from './shop/keepsake.ts';

const query = new URLSearchParams(location.search), asked = query.get('nome'), id: ItemId = isItem(asked) ? asked : (Object.keys(CATALOG)[0] as ItemId);
const canvas = document.getElementById('stage') as HTMLCanvasElement, renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.01, 10);
scene.background = new THREE.Color(0x23214a);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
const lamp = new THREE.DirectionalLight(0xfff0d8, 2);
lamp.position.set(-1, 2, 2);
scene.add(lamp);

// With &arquivo, what is shown is the file already saved, as the player's device will read it.
const keepsake = query.has('arquivo') ? (await new GLTFLoader().loadAsync(`/loja/${id}.glb`)).scene : await createKeepsake(id);
scene.add(keepsake);
const box = new THREE.Box3().setFromObject(keepsake), middle = box.getCenter(new THREE.Vector3()), turn = query.has('giro') ? Number(query.get('giro')) * Math.PI / 180 : null, high = Number(query.get('alto') ?? 14) * Math.PI / 180;
renderer.setAnimationLoop((now: number) => {
  const width = canvas.clientWidth, height = canvas.clientHeight, angle = turn ?? now / 1800, far = Math.max(box.max.y - box.min.y, SIZE) * 3.2 / Math.min(1, width / height);
  camera.position.set(Math.sin(angle) * Math.cos(high) * far, middle.y + Math.sin(high) * far, Math.cos(angle) * Math.cos(high) * far);
  camera.lookAt(middle);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  renderer.render(scene, camera);
});

const text = (file: ArrayBuffer) => { const bytes = new Uint8Array(file); let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
/** The file of this keepsake, as base64. */
Object.assign(window, {
  async file() {
    keepsake.updateWorldMatrix(true, true);
    return text(await new GLTFExporter().parseAsync(keepsake, { binary: true }) as ArrayBuffer);
  },
});
document.title = 'pronto';
