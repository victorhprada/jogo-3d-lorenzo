import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clockAt, LULLABY, windowsAt } from './nightfall.ts';

test('the last minute passes, the windows light up and all go out', () => {
  assert.equal(clockAt(0), '17:47');
  assert.equal(clockAt(6), '17:48');
  assert.equal(windowsAt(0), 0);
  assert.equal(windowsAt(15), 1);
  assert.equal(windowsAt(35), 0);
  LULLABY.forEach(([at], i) => assert.ok(!i || at - LULLABY[i - 1][0] >= 3, 'time to read'));
});
