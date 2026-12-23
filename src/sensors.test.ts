import assert from 'node:assert/strict';
import test from 'node:test';
import { createSensors } from './sensors.ts';

const report = (gyro: number[], accel: number[]) => {
  const data = new DataView(new ArrayBuffer(63));
  gyro.forEach((v, i) => data.setInt16(15 + i * 2, v * 16.384, true)); // degrees per second
  accel.forEach((v, i) => data.setInt16(21 + i * 2, v * 8192, true)); // g
  return data;
};
const hold = (s: ReturnType<typeof createSensors>, from: number, gyro: number[], accel: number[]) => {
  for (let t = from; t <= from + 1000; t += 4) s.feed(report(gyro, accel), t);
};
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.02, `${a} is not ${b}`);

test('integrates rotation, ignores drift and clears after reading', () => {
  const s = createSensors();
  assert.equal(s.tilt(), null);
  hold(s, 0, [-30, 90, 0], [0, 1, 0]);
  const moved = s.take();
  near(moved.yaw, Math.PI / 2);
  near(moved.pitch, -Math.PI / 6);
  assert.equal(moved.shake, null);
  hold(s, 1004, [0.8, -0.8, 0], [0, 1, 0]);
  assert.deepEqual(s.take(), { yaw: 0, pitch: 0, shake: null });
});

test('reads tilt to the right and nose up', () => {
  const s = createSensors(), a = Math.PI / 6;
  hold(s, 0, [0, 0, 0], [-Math.sin(a), Math.cos(a), 0]);
  near(s.tilt()!.roll, a);
  hold(s, 1004, [0, 0, 0], [0, Math.cos(a), -Math.sin(a)]);
  near(s.tilt()!.pitch, a);
});

test('tells a sideways shake from a vertical one, once per gap', () => {
  const s = createSensors();
  hold(s, 0, [0, 0, 0], [0, 1, 0]);
  s.feed(report([0, 0, 0], [2, 1, 0]), 1004);
  assert.equal(s.take().shake, 'dodge');
  s.feed(report([0, 0, 0], [0, 3.5, 0]), 1100);
  assert.equal(s.take().shake, null);
  s.feed(report([0, 0, 0], [0, 3.5, 0]), 1800);
  assert.equal(s.take().shake, 'slam');
});
