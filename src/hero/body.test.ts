import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SkinnedMesh } from 'three';
import { createRig } from './model.ts';

test('the pilot\'s body is closed, finite, person sized and follows its joints', () => {
  const rig = createRig(1024), body = rig.pilot.children[0] as SkinnedMesh, g = body.geometry, index = g.getIndex()!.array;
  for (const name of ['position', 'normal', 'skinWeight', 'nanoOrder']) assert.ok([...g.getAttribute(name).array].every(Number.isFinite), name);
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  assert.ok(min.y >= 0 && min.y < 0.01 && max.y > 1.5 && max.y < 1.62 && max.x > 0.25 && max.x < 0.35, JSON.stringify({ min, max }));

  // Closed and consistently turned outwards: every edge is used once in each direction.
  const edges = new Map<string, number>();
  for (let i = 0; i < index.length; i += 3) for (let k = 0; k < 3; k++) {
    const a = index[i + k], b = index[i + ((k + 1) % 3)], key = a < b ? `${a} ${b}` : `${b} ${a}`;
    edges.set(key, (edges.get(key) ?? 0) + (a < b ? 1 : -1));
  }
  assert.ok([...edges.values()].every((n) => n === 0), 'open or flipped edges');

  // Bending the right elbow lifts the right hand and leaves the left one alone.
  const p = g.getAttribute('position');
  let right = 0, left = 0;
  for (let i = 0; i < p.count; i++) {
    if (p.getX(i) > 0.2 && p.getY(i) < 0.8) right = i;
    if (p.getX(i) < -0.2 && p.getY(i) < 0.8) left = i;
  }
  const at = (i: number) => { rig.object.updateMatrixWorld(true); body.skeleton.update(); return body.getVertexPosition(i, body.position.clone()); };
  const rightY = at(right).y, leftY = at(left).y;
  rig.sides[0].forearm.rotation.x = 1.5;
  assert.ok(at(right).y > rightY + 0.3 && Math.abs(at(left).y - leftY) < 1e-6);
});
