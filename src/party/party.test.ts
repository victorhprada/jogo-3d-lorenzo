import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Scene, Vector3 } from 'three';
import { turnOf } from '../events.ts';
import { midnight, partyClock, showing } from './clock.ts';
import { createFireworks } from './fireworks.ts';

test('the party lasts from the first minute of December 31 to the last of January 1', () => {
  assert.deepEqual([new Date(2026, 11, 30, 23, 59), new Date(2026, 11, 31), new Date(2027, 0, 1, 23, 59), new Date(2027, 0, 2), new Date(2027, 0, 31), new Date(2026, 9, 31)].map((d) => turnOf('virada', d).on), [false, true, true, false, false, false]);
});

test('the clock counts to midnight, says the last ten seconds aloud and then greets the new year', () => {
  const at = (h: number, m: number, s: number, ms = 0) => partyClock(new Date(2026, 11, 31, h, m, s, ms));
  assert.deepEqual(at(0, 0, 0), { label: '2027 em 24:00:00', count: null });
  assert.deepEqual(at(22, 58, 57), { label: '2027 em 01:01:03', count: null });
  assert.deepEqual([at(23, 59, 49).count, at(23, 59, 50).count, at(23, 59, 59).count, at(23, 59, 59, 900).count], [null, 10, 1, 1]);
  assert.deepEqual(partyClock(new Date(2027, 0, 1)), { label: 'Feliz 2027!', count: null });
  assert.deepEqual([showing(new Date(2026, 11, 31, 23, 59, 59)), showing(new Date(2027, 0, 1, 0, 0, 30)), showing(new Date(2027, 0, 1, 0, 2))], [false, true, false]);
  assert.equal(midnight(new Date(2026, 11, 31)).year, 2027);
});

test('there is always something in the sky, much more in the great show, and the light never flares', () => {
  const works = createFireworks(new Scene()), hero = new Vector3(), count = (seconds: number) => {
    let sum = 0;
    for (let t = 0; t < seconds; t += 1 / 30) { works.update(1 / 30, hero); sum += works.alive; const { r, g, b } = works.light.color; assert.ok(Math.max(r, g, b) <= 1.001); }
    return sum / seconds / 30;
  };
  const calm = count(40);
  works.finale(20);
  const show = count(18);
  assert.ok(calm > 1 && show > calm * 2.5, `${calm} then ${show}`);
});
