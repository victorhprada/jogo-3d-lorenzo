// Test page (comparar.html): the game as it is, plus the Ferrugem of the game and the generated one, side by side.
// K puts both in front of the camera, on the ground, facing it. Nothing here ships: the page is not in the build.
// ?arquivo=partes loads the generated model cut into the parts of the game's, which then moves like it; ?ato=walk moves both.
import './main.ts';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createSkin } from './missions/skin.ts';
import { createBody, loadParts } from './missions/villain-body.ts';
import type { Act, Part } from './missions/villain-body.ts';

const { scene, camera, world } = (window as unknown as { game: { scene: THREE.Scene; camera: THREE.Camera; world: { groundHeight(x: number, z: number, fromY: number): number } } }).game;
const SIZE = 2.6; // LOOKS.ferrugem.size in villains.ts
const query = new URLSearchParams(location.search), APART = 7, AHEAD = Number(query.get('longe') ?? 16);
const act = (query.get('ato') ?? 'idle') as Act;

const current = createBody('ferrugem', SIZE, createSkin('ferrugem'));
await loadParts('ferrugem');
const height = new THREE.Box3().setFromObject(current.object).getSize(new THREE.Vector3()).y;

const { scene: made } = await new GLTFLoader().loadAsync(`/modelos-de-teste/ferrugem-gerado-${query.get('arquivo') ?? 'lowpoly'}.glb`);
made.updateWorldMatrix(true, true);
let material: THREE.MeshStandardMaterial | undefined;
made.traverse((o) => {
  o.castShadow = o.receiveShadow = true;
  if (!(o instanceof THREE.Mesh)) return;
  material = o.material as THREE.MeshStandardMaterial;
  if (query.has('cru')) return;
  // The file is made for studio light. Under the low orange sun its black turns brown and nothing glows:
  // more contrast, less sky, and the bright yellow of the eyes and the furnace gives off light.
  material.normalScale.setScalar(1.6);
  material.envMapIntensity = 0.6;
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
vec3 raw = diffuseColor.rgb;
float lamp = smoothstep(.45, .6, raw.g) * smoothstep(.75, .9, raw.r) * (1. - smoothstep(.15, .3, raw.b));
diffuseColor.rgb = pow(raw, vec3(1.35)) * .85;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .72, .2) * lamp * 3.;');
  };
});

// A file cut by modelos-de-teste/cortar-ferrugem.py has one mesh per part, named like the game's and with its origin at the joint.
const cut = made.children.filter((o): o is THREE.Mesh => o instanceof THREE.Mesh && o.name.startsWith('Ferrugem-'));
const jointed = cut.length > 1 ? createBody('ferrugem', SIZE, material!) : null;
let generated: THREE.Object3D;
if (jointed) {
  await loadParts('ferrugem'); // lets the body dress itself as the game's Ferrugem first, which is then replaced
  jointed.object.clear();
  jointed.dress(cut.map((o): Part => ({ name: o.name.slice(o.name.indexOf('-') + 1), at: o.getWorldPosition(new THREE.Vector3()), geometry: o.geometry })));
  generated = jointed.object;
} else {
  const box = new THREE.Box3().setFromObject(made);
  made.scale.setScalar(height / (box.max.y - box.min.y));
  made.position.set(0, -box.min.y * made.scale.y, 0);
  generated = new THREE.Group().add(made);
}
generated.visible = false;
scene.add(current.object, generated);

const hint = Object.assign(document.createElement('div'), { textContent: 'K: pôr os dois Ferrugens à frente (esquerda: do jogo, direita: gerado)' });
hint.style.cssText = 'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:9;padding:6px 10px;background:#17181ad9;color:#f0ece2;font:500 13px system-ui';
document.body.append(hint);

const ahead = new THREE.Vector3(), side = new THREE.Vector3();
function place() {
  camera.getWorldDirection(ahead).setY(0).normalize();
  side.set(-ahead.z, 0, ahead.x);
  [current.object, generated].forEach((o, i) => {
    o.position.copy(camera.position).addScaledVector(ahead, AHEAD).addScaledVector(side, (i - 0.5) * APART);
    o.position.y = world.groundHeight(o.position.x, o.position.z, camera.position.y + 50);
    o.rotation.y = Math.atan2(-ahead.x, -ahead.z) + THREE.MathUtils.degToRad(Number(query.get('giro') ?? 0));
    o.visible = true;
  });
}
addEventListener('keydown', (e) => { if (e.code === 'KeyK' && !e.repeat) place(); });
Object.assign(window, { comparar: { place, current: current.object, generated } });

let last = performance.now();
(function frame(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05), phase = now / 2800 % 1, speed = act === 'walk' ? 2.7 : 0;
  current.pose(act, dt, phase, speed);
  jointed?.pose(act, dt, phase, speed);
  last = now;
  requestAnimationFrame(frame);
})(last);
