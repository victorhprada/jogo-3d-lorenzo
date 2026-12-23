import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RIDGE } from './asgard.ts';
import { flatten, placeDragons } from './models.ts';

test('the dragons of Valhalla are light, valid and rear outwards from both ends of the ridge', async (t) => {
  const file = readFileSync(new URL('../../public/modelos/cabeca-dragao.glb', import.meta.url));
  const { scene } = await new GLTFLoader().parseAsync(new Uint8Array(file).buffer, '');
  const dragon = flatten(scene), triangles = dragon.attributes.position.count / 3;
  t.diagnostic(`${triangles} triangles, ${Math.round(file.length / 1024)} kB`);
  assert.ok(triangles < 5000 && file.length < 300_000);
  const both = placeDragons(dragon);
  for (const name of ['position', 'normal', 'color', 'aMat']) assert.ok(both.attributes[name].array.every(Number.isFinite), name);
  both.computeBoundingBox();
  const { min, max } = both.boundingBox!;
  assert.ok(Math.abs(min.x + max.x) < 0.01 && max.x > RIDGE.x + 8 && max.x < RIDGE.x + 20);
  assert.ok(min.y < RIDGE.y && max.y > RIDGE.y + 15 && max.y < RIDGE.y + 30);
});
