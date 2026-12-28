import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { armourFrom, CARCARA, ESTRONDO } from './blender-armour.ts';
import { createHero } from './hero.ts';
import { createRig } from './model.ts';
import { createStorm } from './storm.ts';

/** The real file without its pictures, which Node cannot decode. */
async function load({ file: path, prefix }: typeof CARCARA) {
  const file = readFileSync(new URL(`../../public/${path}`, import.meta.url)), size = file.readUInt32LE(12);
  const json = JSON.parse(file.toString('utf8', 20, 20 + size));
  for (const material of json.materials) for (const part of [material, material.pbrMetallicRoughness]) for (const key of Object.keys(part)) if (key.endsWith('Texture')) delete part[key];
  delete json.textures; delete json.images; delete json.extensionsUsed; delete json.extensionsRequired;
  // Pad by UTF-8 bytes, not characters, so the binary chunk stays intact.
  const bytes = new Uint8Array(file);
  bytes.fill(32, 20, 20 + size); bytes.set(Buffer.from(JSON.stringify(json)), 20);
  return armourFrom((await new GLTFLoader().parseAsync(bytes.buffer, '')).scene, prefix);
}
const armour = await load(CARCARA), storm = await load(ESTRONDO), build = () => armour;

test('every piece of the models has sound geometry turned outward', () => {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (const [name, piece] of [armour, storm].flatMap(({ pieces: { held = [], shoulderLeft = () => [], ...rest } }) => [...Object.entries(rest), ...held.map((p, i) => [`weapon ${i}`, p] as const), ['left shoulder', shoulderLeft] as const])) for (const [kind, geo] of piece()) {
    const position = geo.getAttribute('position'), normal = geo.getAttribute('normal'), index = geo.index!;
    for (const attribute of [position, normal]) assert.ok((attribute.array as Float32Array).every(Number.isFinite), `${name} ${kind}`);
    let wrong = 0;
    for (let i = 0; i < index.count; i += 3) {
      a.fromBufferAttribute(position, index.getX(i)); b.fromBufferAttribute(position, index.getX(i + 1)).sub(a); c.fromBufferAttribute(position, index.getX(i + 2)).sub(a);
      if (b.cross(c).dot(n.fromBufferAttribute(normal, index.getX(i))) < -1e-9) wrong++;
    }
    assert.ok(wrong < index.count / 3 * 0.02, `${name} ${kind}: ${wrong} faces inside out`);
  }
});

test('the model stands on the ground, faces -Z and keeps its jets and hands where the effects start', () => {
  const { object, chest, sides } = createRig(undefined, build);
  object.updateMatrixWorld(true);
  const box = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o);
  assert.ok(Math.abs(box(object).min.y) < 0.012, `${box(object).min.y}`);
  assert.ok(box(chest.children.find((o) => o instanceof THREE.Mesh && o.material === armour.materials.glow)!).min.z < -0.17);
  const at = new THREE.Vector3();
  for (const side of sides) for (const [mark, joint] of [[side.muzzle, side.elbow], [side.calfJet, side.knee], [side.wingJet, chest], [side.wingtip, side.wing]] as const) {
    const near = box(joint.children.find((o) => o instanceof THREE.Mesh)!).distanceToPoint(mark.getWorldPosition(at));
    assert.ok(near < 0.03, `${near} m away`);
  }
});

test('the hero with the model stays inside the same budget as before', (t) => {
  const scene = new THREE.Scene();
  createHero(scene, undefined, build);
  let calls = 0, triangles = 0;
  scene.traverse((o) => {
    if (!('geometry' in o)) return;
    const mesh = o as THREE.Mesh, count = (mesh as { count?: number }).count ?? 1;
    calls++;
    if (mesh.isMesh && mesh.name !== 'Piloto') triangles += ((mesh.geometry.index ?? mesh.geometry.getAttribute('position')).count / 3) * count;
  });
  t.diagnostic(`${calls} draw calls, ${triangles} triangles`);
  assert.ok(calls < 60 && triangles < 70000);
});

test('Estrondo stands on the ground, holds both weapons where the lightning starts and stays inside his budget', (t) => {
  const { object, sides, held } = createRig(undefined, () => storm), at = new THREE.Vector3();
  object.updateMatrixWorld(true);
  const feet = new THREE.Box3();
  for (const side of sides) for (const part of side.ankle.children) feet.expandByObject(part);
  assert.ok(Math.abs(feet.min.y) < 0.012, `${feet.min.y}`);
  assert.equal(held.length, 2);
  // storm.ts starts the lightning 66 and 40 cm ahead of the hands.
  for (const [i, ahead] of [0.66, 0.4].entries()) {
    const box = new THREE.Box3().setFromObject(held[i]);
    assert.ok(box.containsPoint(held[i].localToWorld(at.set(0, 0, -ahead))) && box.containsPoint(held[i].getWorldPosition(at)));
  }
  const scene = new THREE.Scene();
  createStorm(scene, undefined, () => storm);
  let triangles = 0;
  object.traverse((o) => { if (o instanceof THREE.Mesh) triangles += (o.geometry.index ?? o.geometry.getAttribute('position')).count / 3; });
  t.diagnostic(`${triangles} triangles`);
  assert.ok(triangles < 90000);
});
