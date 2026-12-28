import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Object3D, Scene, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createCity } from '../city/city.ts';
import { createCombat } from '../combat/combat.ts';
import { shipParts } from '../combat/ships.ts';
import type { Hero } from '../contracts.ts';
import { createCoins } from './coins.ts';

const city = createCity(new Scene());
function setup() {
  const hero = { position: city.spawn.clone(), velocity: new Vector3(), shake: 0, pods: [new Object3D(), new Object3D()] } as unknown as Hero;
  const at = city.spawn.clone().setY(city.spawn.y + 1), combat = createCombat(new Scene(), hero, city), coins = createCoins(new Scene(), city, combat);
  const run = (frames: number) => { let taken = 0; for (let i = 0; i < frames; i++) taken += coins.update(1 / 60, at); return taken; };
  return { at, combat, coins, run };
}

test('rows of coins appear around the hero, out of the walls and the water, on streets, roofs and in the air', () => {
  const { at, combat, coins, run } = setup();
  assert.equal(run(900), 0);
  const full = coins.rows.filter((row) => row.coins.length);
  assert.ok(full.length > coins.rows.length * 0.8, `${full.length} rows`);
  for (const row of full) {
    assert.ok(Math.hypot(row.centre.x - at.x, row.centre.z - at.z) < 420);
    for (const { at: p } of row.coins) {
      assert.ok(!combat.blocked(new Vector3(p.x, p.y + 1.4, p.z), 0.5), `inside a wall at ${p.toArray()}`);
      assert.ok(p.y > (city.water?.(p.x, p.z) ?? -Infinity));
      assert.ok(p.y > city.groundHeight(p.x, p.z, p.y) + 0.5);
    }
  }
  assert.equal(new Set(full.map((row) => coins.rows.indexOf(row) % 3)).size, 3);
});

test('each coin is taken once, also at full speed, and a finished row comes back', () => {
  const { at, coins, run } = setup();
  run(900);
  // Another row may lie across the way by chance, and its coins would count too: takes one with nothing else around.
  const alone = (r: typeof coins.rows[number]) => coins.rows.every((o) => o === r || o.coins.every((c) => r.coins.every((d) => c.at.distanceTo(d.at) > 40)));
  const row = coins.rows.find((r, i) => i % 3 === 0 && r.coins.length && alone(r))!, spots = row.coins.map((c) => c.at.clone()), way = spots[1].clone().sub(spots[0]).normalize();
  // A jump across the map takes nothing on the way.
  at.copy(spots[0]).addScaledVector(way, -8);
  run(1);
  let taken = 0;
  for (let i = 0; i < 12; i++) { at.addScaledVector(way, 4); taken += run(1); }
  assert.equal(taken, spots.length);
  assert.equal(run(1), 0);
  assert.equal(row.coins.length, 0);
  run(60 * 40);
  assert.ok(row.coins.length);
});

test('the coin model is light and has the size of the simple shape', async (t) => {
  const file = readFileSync(new URL('../../public/modelos/moeda.glb', import.meta.url));
  const { hull } = shipParts((await new GLTFLoader().parseAsync(new Uint8Array(file).buffer, '')).scene), triangles = hull.index!.count / 3;
  t.diagnostic(`${triangles} triangles, ${Math.round(file.length / 1000)} kB`);
  assert.ok(triangles <= 700 && file.length <= 60_000);
  hull.computeBoundingBox();
  const size = hull.boundingBox!.getSize(new Vector3()), centre = hull.boundingBox!.getCenter(new Vector3());
  assert.ok(Math.abs(size.x - 1) < 0.03 && Math.abs(size.y - 1) < 0.03 && size.z < 0.2 && centre.length() < 0.02);
});
