import assert from 'node:assert/strict';
import test from 'node:test';
import { createLatch, stick } from './gamepad.ts';

test('stick ignores drift, starts from zero and never exceeds one', () => {
  assert.deepEqual(stick(0.08, -0.08), [0, 0]);
  assert.ok(stick(0.13, 0)[0] < 0.02);
  assert.deepEqual(stick(0, -1), [0, -1]);
  assert.ok(Math.abs(Math.hypot(...stick(1, 1)) - 1) < 1e-9);
});

test('the latch charges after one press and lets go on the next, or at the end of a long one', () => {
  const tap = createLatch();
  assert.equal(tap(true, false, 0.02), true);
  assert.equal(tap(false, false, 0.02), true);
  assert.equal(tap(true, false, 1), true, 'pressing early does not lose the charge');
  assert.equal(tap(false, false, 1), true);
  assert.equal(tap(true, true, 5), false);
  assert.equal(tap(false, false, 0.02), false);
  assert.equal(tap(true, false, 0.02), false, 'a bouncing contact does not start another');
  assert.equal(tap(false, false, 1), false);
  assert.equal(tap(true, false, 1), true);

  const long = createLatch();
  assert.equal(long(true, false, 0.02), true);
  assert.equal(long(false, false, 3), true, 'lost contact');
  assert.equal(long(true, false, 0.02), true);
  assert.equal(long(true, true, 4), true);
  assert.equal(long(false, true, 0.02), false);
});
