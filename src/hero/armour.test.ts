import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createArmour } from './armour.ts';
import { inset } from './kit.ts';
import { createRig } from './model.ts';
import { createSheet } from './surface.ts';

test('inset moves each side of an outline by its own distance', () => {
  const square: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];
  assert.deepEqual(inset(square, [1, 2, 3, 4]).map((p) => p.map(Math.round)), [[4, 1], [8, 1], [8, 7], [4, 7]]);
});

test('texture areas never overlap and always fit', () => {
  const sheet = createSheet(64, 1), areas = [0.3, 0.5, 0.2, 0.4, 0.3].map((w, i) => sheet.reserve(w, 0.1 + i * 0.05));
  assert.ok(sheet.layout() <= 1);
  for (const a of areas) for (const b of areas) {
    if (a !== b) assert.ok(a.u + a.w <= b.u || b.u + b.w <= a.u || a.v + a.h <= b.v || b.v + b.h <= a.v);
  }
  sheet.reserve(2, 0.1);
  assert.throws(() => sheet.layout(), /full/);
});

test('every piece is valid geometry with its faces turned the way its normals point', () => {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (const [name, piece] of Object.entries(createArmour(1024).pieces)) for (const [kind, geo] of piece()) {
    const position = geo.getAttribute('position'), normal = geo.getAttribute('normal');
    for (const attribute of [position, normal]) assert.ok((attribute.array as Float32Array).every(Number.isFinite), `${name} ${kind}`);
    let wrong = 0;
    for (let i = 0; i < position.count; i += 3) {
      a.fromBufferAttribute(position, i); b.fromBufferAttribute(position, i + 1).sub(a); c.fromBufferAttribute(position, i + 2).sub(a);
      if (b.cross(c).dot(n.fromBufferAttribute(normal, i)) < -1e-9) wrong++;
    }
    assert.ok(wrong < position.count / 3 * 0.02, `${name} ${kind}: ${wrong} faces inside out`);
  }
});

test('the soles touch the ground in the rest pose and the reactor faces -Z', () => {
  const { object, chest } = createRig(1024);
  object.updateMatrixWorld(true);
  assert.ok(Math.abs(new THREE.Box3().setFromObject(object).min.y) < 0.012);
  const glow = chest.children.find((o) => o instanceof THREE.Mesh && o.material instanceof THREE.MeshBasicMaterial)!;
  assert.ok(new THREE.Box3().setFromObject(glow).min.z < -0.17);
});
