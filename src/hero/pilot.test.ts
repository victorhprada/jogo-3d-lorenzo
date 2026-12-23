import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Raycaster, Vector3 } from 'three';
import { createPilot } from './pilot.ts';

test('the pilot has a closed, finite head that fits inside the helmet and faces -Z', () => {
  const pilot = createPilot(), g = pilot.geometry;
  for (const name of ['position', 'normal']) assert.ok([...g.getAttribute(name).array].every(Number.isFinite), name);
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  assert.ok(max.x < 0.1 && min.x > -0.1 && max.y < 0.3 && min.z > -0.126 && max.z < 0.12, JSON.stringify({ min, max }));
  // Front faces only: a hit from every side means the surface is turned outwards.
  const ray = new Raycaster(), centre = new Vector3(0, 0.16, 0);
  for (const from of [[0, 0.16, -1], [0, 0.16, 1], [1, 0.16, 0], [-1, 0.16, 0], [0, 1.16, 0.004]]) {
    const origin = new Vector3(...from);
    ray.set(origin, centre.clone().sub(origin).normalize());
    assert.ok(ray.intersectObject(pilot).length, `open from ${from}`);
  }
  // The nose is what reaches furthest forward.
  const p = g.getAttribute('position');
  let tip = 0;
  for (let i = 1; i < p.count; i++) if (p.getZ(i) < p.getZ(tip)) tip = i;
  assert.ok(Math.abs(p.getX(tip)) < 0.004 && p.getY(tip) > 0.11 && p.getY(tip) < 0.13);
});
