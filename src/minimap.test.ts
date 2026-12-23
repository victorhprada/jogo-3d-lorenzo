import assert from 'node:assert/strict';
import { test } from 'node:test';
import { project } from './minimap.ts';

const near = (actual: number[], expected: number[]) => actual.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) < 1e-9, `${actual} != ${expected}`));

test('the camera direction is up and its right is right, at any yaw', () => {
  for (const yaw of [0, 0.7, Math.PI / 2, 3, -2]) {
    const s = Math.sin(yaw), c = Math.cos(yaw);
    near(project(-s * 100, -c * 100, yaw, 0.3, 70), [0, -30]);
    near(project(c * 100, -s * 100, yaw, 0.3, 70), [30, 0]);
  }
});

test('far points stay on the rim in their direction; the hero is the centre', () => {
  near(project(3000, -4000, 0, 0.3, 70), [42, -56]);
  near(project(-900, 0, Math.PI / 2, 0.3, 70), [0, -70]);
  near(project(0, 0, 1, 0.3, 70), [0, 0]);
});
