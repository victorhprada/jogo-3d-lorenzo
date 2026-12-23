import assert from 'node:assert/strict';
import test from 'node:test';
import { stick } from './gamepad.ts';

test('stick ignores drift, starts from zero and never exceeds one', () => {
  assert.deepEqual(stick(0.08, -0.08), [0, 0]);
  assert.ok(stick(0.13, 0)[0] < 0.02);
  assert.deepEqual(stick(0, -1), [0, -1]);
  assert.ok(Math.abs(Math.hypot(...stick(1, 1)) - 1) < 1e-9);
});
