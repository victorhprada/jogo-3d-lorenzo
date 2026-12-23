import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { armourFrom, CARCARA } from './carcara.ts';
import { createHero } from './hero.ts';
import { createRig } from './model.ts';

/** The real file without its pictures, which Node cannot decode. */
async function load() {
  const file = readFileSync(new URL(`../../public/${CARCARA}`, import.meta.url)), size = file.readUInt32LE(12);
  const json = JSON.parse(file.toString('utf8', 20, 20 + size));
  for (const material of json.materials) for (const part of [material, material.pbrMetallicRoughness]) for (const key of Object.keys(part)) if (key.endsWith('Texture')) delete part[key];
  delete json.textures; delete json.images; delete json.extensionsUsed; delete json.extensionsRequired;
  // Same length as before, so the rest of the file stays valid.
  const bytes = new Uint8Array(file);
  bytes.set(Buffer.from(JSON.stringify(json).padEnd(size)), 20);
  return (await new GLTFLoader().parseAsync(bytes.buffer, '')).scene;
}
const armour = armourFrom(await load()), build = () => armour;

test('every piece of the model has sound geometry turned outward', () => {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (const [name, piece] of Object.entries(armour.pieces) as [string, () => [string, THREE.BufferGeometry][]][]) for (const [kind, geo] of piece()) {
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
