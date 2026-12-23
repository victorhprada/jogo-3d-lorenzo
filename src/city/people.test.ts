import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { InstancedMesh, Mesh, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createLayout } from './layout.ts';
import { LOOKS, readPeople } from './people.ts';
import { createScenery } from './scenery.ts';

const file = readFileSync(new URL('../../public/modelos/pedestres.glb', import.meta.url));
const people = readPeople((await new GLTFLoader().parseAsync(new Uint8Array(file).buffer, '')).scene);

test('people made in Blender are light, stand on the ground and have the limbs the walk swings', (t) => {
  t.diagnostic(`${people.map((p) => p.map((g) => g.index!.count / 3).join('/')).join(' ')} triangles, ${Math.round(file.length / 1024)} kB`);
  assert.ok(people.length === LOOKS.length && file.length < 500_000);
  for (const levels of people) levels.forEach((g, level) => {
    assert.ok(g.index!.count / 3 <= [2600, 560, 130][level]);
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!, { position, normal, aBody } = g.attributes, joints = new Set<string>();
    assert.ok(min.y > -0.01 && min.y < 0.1 && max.y > 1.75 && max.y < 1.85 && max.x - min.x < 0.65 && Math.abs(max.x + min.x) < 0.05, `${LOOKS} ${level}: ${min.toArray()} ${max.toArray()}`);
    for (const { array } of [position, normal, aBody]) assert.ok(array.every(Number.isFinite));
    for (let i = 0; i < aBody.count; i++) {
      const part = aBody.getX(i), swing = aBody.getY(i);
      assert.ok(Number.isInteger(part) && part >= 0 && part <= 9);
      if (Math.abs(swing) > 0.3) joints.add(`${aBody.getZ(i).toFixed(2)} ${Math.sign(swing)} ${Math.sign(position.getX(i))}`);
    }
    // Each arm swings against the leg of its side.
    for (const joint of ['0.90 1 1', '0.90 -1 -1', '1.42 -1 1', '1.42 1 -1']) assert.ok(joints.has(joint), joint);
  });
});

test('the city stays within budget with the people made in Blender, also in a throng', (t) => {
  const { group, crowd, update } = createScenery(createLayout());
  crowd.wear(people);
  let most = 0, draws = 0;
  const weigh = (x: number, z: number) => {
    // The second time, the number of detailed people is already limited.
    for (let i = 0; i < 2; i++) update(0.016, new Vector3(x, 0, z));
    let triangles = 0;
    draws = 0;
    group.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      draws++;
      triangles += ((o.geometry.index ?? o.geometry.attributes.position).count / 3) * (o instanceof InstancedMesh ? o.count : 1);
    });
    most = Math.max(most, triangles);
    return triangles;
  };
  const start = weigh(0, 290);
  for (const [x, z] of [[15, 275], [0, 280], [-120, 280], [120, 280], [0, 360], [0, 400]]) weigh(x, z);
  t.diagnostic(`${draws} meshes, ${start} triangles at the start, at most ${most}`);
  assert.ok(draws < 150 && most < 1_200_000);

  for (const [i, p] of crowd.people.slice(0, 40).entries()) Object.assign(p, { x: 0, z: 280, dx: 1, dz: 0, length: 60, way: 20 + i * 0.5 });
  weigh(30, 280);
  assert.equal(crowd.meshes.slice(0, LOOKS.length).reduce((n, m) => n + m.count, 0), 10);
});
