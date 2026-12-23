import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { InstancedMesh, Mesh, Vector3 } from 'three';
import type { BufferGeometry } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createLayout } from './layout.ts';
import { createScenery } from './scenery.ts';

const count = (g: BufferGeometry) => (g.index ?? g.attributes.position).count / 3;

test('cars made in Blender fit the collision boxes and the budget of the city', async (t) => {
  const file = readFileSync(new URL('../../public/modelos/carros.glb', import.meta.url));
  const { scene: models } = await new GLTFLoader().parseAsync(new Uint8Array(file).buffer, '');
  const layout = createLayout(), city = createScenery(layout), { cars } = city, spawn = new Vector3(layout.spawn.x, layout.spawn.y, layout.spawn.z);
  const weight = () => cars.meshes.reduce((sum, m) => sum + count(m.geometry) * m.count, 0);
  const before = cars.meshes.slice(0, 8).map((m) => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox!; });
  cars.dress(models);
  cars.meshes.slice(0, 8).forEach(({ geometry: g }, i) => {
    for (const name of ['position', 'normal', 'aPart', 'aInfo', 'aTint']) assert.ok(g.attributes[name].array.every(Number.isFinite), name);
    g.computeBoundingBox();
    const now = g.boundingBox!;
    // Mirrors and roof rails stick out a little; the bodies themselves keep length and height, and so does the way they stop the hero.
    for (const [a, b] of [[now.min, before[i].min], [now.max, before[i].max]]) assert.ok(Math.abs(a.x - b.x) < 0.1 && Math.abs(a.y - b.y) < 0.06 && Math.abs(a.z - b.z) < 0.05, `car ${i}: ${a.toArray()} for ${b.toArray()}`);
    // Every face looks the way of its normals; a mirrored half turned inside out would vanish.
    const p = g.attributes.position, n = g.attributes.normal, [a, b, c, k] = [0, 1, 2, 3].map(() => new Vector3());
    let wrong = 0;
    for (let f = 0; f < g.index!.count; f += 3) {
      const [x, y, z] = [0, 1, 2].map((v) => g.index!.getX(f + v));
      a.fromBufferAttribute(p, x); b.fromBufferAttribute(p, y).sub(a); c.fromBufferAttribute(p, z).sub(a);
      if (b.cross(c).dot(k.fromBufferAttribute(n, x)) < -1e-7) wrong++;
    }
    assert.ok(wrong < count(g) * 0.02, `car ${i}: ${wrong} faces inside out`);
  });
  city.update(0, spawn);
  let total = 0;
  city.group.traverse((o) => { if (o instanceof Mesh) total += count(o.geometry) * (o instanceof InstancedMesh ? o.count : 1); });
  let most = 0;
  for (let x = -120; x <= 120; x += 40) for (let z = -400; z <= 400; z += 40) { cars.update(0, new Vector3(x, 0, z)); most = Math.max(most, weight()); }
  cars.update(0, spawn);
  t.diagnostic(`${cars.meshes.slice(0, 8).map((m) => count(m.geometry)).join(', ')} triangles, ${Math.round(file.length / 1024)} kB; cars ${weight()} at the start, ${most} at most; city ${total}`);
  // The old cars used 422,640 at the start.
  assert.ok(weight() <= 422_640 && most <= 427_548 && total < 1_200_000);
});
