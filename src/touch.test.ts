import assert from 'node:assert/strict';
import test from 'node:test';
import { thumb } from './touch.ts';

test('the thumb tilts the stick in proportion until its reach', () => {
  assert.deepEqual(thumb(0, 0, 50), [0, 0]);
  assert.deepEqual(thumb(25, 0, 50), [0.5, 0]);
  assert.deepEqual(thumb(0, -50, 50), [0, -1]);
});

test('past its reach the stick stays fully tilted in the same direction', () => {
  const [x, y] = thumb(300, -400, 50);
  assert.ok(Math.abs(x - 0.6) < 1e-9 && Math.abs(y + 0.8) < 1e-9);
});
