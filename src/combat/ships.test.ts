import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Box3 } from 'three';
import type { BufferGeometry } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { heavyGeometry, heavyGlow, stingGeometry, stingGlow } from '../missions/missions.ts';
import { droneGeometry } from './combat.ts';
import { shipParts } from './ships.ts';
import type { ShipName } from './ships.ts';

const triangles = (geo: BufferGeometry) => (geo.index ?? geo.attributes.position).count / 3;
const boxOf = (geo: BufferGeometry) => { geo.computeBoundingBox(); return geo.boundingBox as Box3; };

/** Name, simple hull and lamps, most triangles, most bytes. Up to 50 drones and 10 Ferrões fly at once, but one Couraçado. */
const SHIPS: [ShipName, BufferGeometry, BufferGeometry | undefined, number, number][] = [
  ['couracado', heavyGeometry(), heavyGlow(), 12_000, 700_000],
  ['ferrao', stingGeometry(), stingGlow(), 6_000, 350_000],
  ['drone', droneGeometry(), undefined, 950, 80_000],
];

for (const [name, simple, glow, most, bytes] of SHIPS) test(`the ${name} model is light, valid and fits the shape that aiming was built around`, async (t) => {
  const file = readFileSync(new URL(`../../public/modelos/${name}.glb`, import.meta.url));
  const { hull, lamps } = shipParts((await new GLTFLoader().parseAsync(new Uint8Array(file).buffer, '')).scene);
  t.diagnostic(`${triangles(hull)} + ${lamps ? triangles(lamps) : 0} triangles (simple shape: ${triangles(simple)} + ${glow ? triangles(glow) : 0}), ${hull.attributes.position.count} points, ${Math.round(file.length / 1024)} kB`);
  assert.ok(triangles(hull) < most && file.length < bytes);
  for (const part of ['position', 'normal', 'color', 'aMat']) assert.ok(hull.attributes[part].array.every(Number.isFinite), part);
  const near = (a: BufferGeometry, b: BufferGeometry, gap: number) => {
    const p = boxOf(a), q = boxOf(b);
    for (const end of ['min', 'max'] as const) assert.ok(p[end].distanceTo(q[end]) < gap, `${end}: ${p[end].toArray()} and ${q[end].toArray()}`);
  };
  near(hull, simple, 0.1);
  assert.equal(!!lamps, !!glow);
  if (lamps) near(lamps, glow!, 0.15);
});
