import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Scene } from 'three';
import { createSpoonStar } from './spoonstar.ts';

test('the star of spoons grows with every chapter, and lights up only at the end', () => {
  const scene = new Scene(), { group, spoons, grow } = createSpoonStar(scene), [, light] = group.children;
  assert.equal(group.visible, false);
  const counts = [1, 2, 3, 4].map((stage) => { grow(stage); assert.ok(group.visible); assert.equal(light.visible, stage === 4); return spoons.count; });
  assert.ok(counts.every((n, i) => !i || n > counts[i - 1]), `${counts}`);
  assert.equal(counts[3], spoons.instanceMatrix.count);
  assert.ok(spoons.geometry.index!.count / 3 * counts[3] < 90_000, 'too heavy for the sky');
  grow(0);
  assert.equal(group.visible, false);
});
