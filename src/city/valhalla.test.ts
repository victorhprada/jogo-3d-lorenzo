import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PORTAL, valhallaBays } from './asgard.ts';
import { createLayout } from './layout.ts';
import { createPhysics } from './physics.ts';
import { placePortals } from './valhalla.ts';

test('the portals of Valhalla are valid, stand on both long walls and match their solids', async (t) => {
  const file = readFileSync(new URL('../../public/modelos/portal-valhalla.glb', import.meta.url));
  const { scene } = await new GLTFLoader().parseAsync(new Uint8Array(file).buffer, '');
  const halves = placePortals(scene), triangles = halves.reduce((n, g) => n + g.attributes.position.count / 3, 0);
  t.diagnostic(`${triangles} triangles, ${Math.round(file.length / 1024)} kB`);
  assert.ok(triangles < 120_000 && file.length < 1_200_000);
  halves.forEach((half, i) => {
    for (const name of ['position', 'normal', 'color', 'aMat']) assert.ok(half.attributes[name].array.every(Number.isFinite), name);
    const side = i ? -1 : 1, p = half.attributes.position;
    // Up to the height of a person, nothing is drawn beyond the steps, where people walk. The gable hides the eaves, below the ridge of the hall.
    let front = 0, top = 0;
    for (let j = 0; j < p.count; j++) {
      assert.ok(p.getZ(j) * side > -3); // the middle bay of a gable reaches a little over the line
      if (p.getY(j) < 3) front = Math.max(front, p.getZ(j) * side);
      top = Math.max(top, p.getY(j));
    }
    assert.ok(front > PORTAL.wall + 6 && front < 29.5, `front at ${front}`);
    assert.ok(top > 40 && top < 49, `top at ${top}`);
  });
});

test('one can walk up to the doors of Valhalla between columns that stop the way', () => {
  const physics = createPhysics(createLayout(1889, true)), { wall, out, columns } = PORTAL;
  for (const s of [-1, 1]) {
    let y = 0;
    for (let d = 40; d > wall + 1; d -= 0.1) {
      y = physics.groundHeight(0, s * d, y);
      assert.equal(physics.collide(new Vector3(0, y, s * d), 0.5, 1.9), null, `blocked at ${s * d}`);
    }
    assert.ok(Math.abs(y - 0.75) < 1e-6, `threshold at ${y}`);
    for (const x of columns) for (const side of [-x, x]) assert.ok(physics.collide(new Vector3(side, 0.8, s * (wall + out)), 0.5, 1.9), 'column');
  }
  for (const { x, z, nx, nz, post } of valhallaBays()) {
    assert.equal(!!physics.collide(new Vector3(x + nx * 0.75, 0.2, z + nz * 0.75), 0.1, 1.9), post, `post at ${x}, ${z}`);
    assert.equal(physics.collide(new Vector3(x + nx * 1.6, 0.2, z + nz * 1.6), 0.4, 1.9), null, `clear before ${x}, ${z}`);
  }
});
