import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Mesh, Scene, ShaderMaterial, Vector3 } from 'three';
import type { Input, Target, World } from '../contracts.ts';
import { BEAM_RELOAD, BEAM_TIME, createBeams } from './beam.ts';
import { createRig } from './model.ts';
import { createMotion } from './movement.ts';

const north = new Vector3(0, 0, -1), none = {} as Input, chest = { chestBeam: true } as Input, hands = { handBeam: true } as Input;
const rig = createRig(64);
rig.object.updateMatrixWorld(true);

/** An endless wall 50 m ahead. */
function setup(dt = 1 / 60, target?: Target) {
  const scene = new Scene(), beams = createBeams(scene, rig), motion = createMotion();
  const world = {
    raycast(origin: Vector3, dir: Vector3, max: number) {
      const distance = (-50 - origin.z) / dir.z;
      return distance >= 0 && distance <= max ? { distance, point: origin.clone().addScaledVector(dir, distance), normal: new Vector3(0, 0, 1), target } : null;
    },
  } as World;
  const frame = (input = none) => { beams.step(dt, input); beams.draw(motion, dt, north, world); };
  const run = (seconds: number, input = none) => { for (let i = Math.round(seconds / dt); i > 0; i--) frame(input); };
  return { scene, beams, frame, run };
}
const near = (a: number, b: number, tolerance: number) => assert.ok(Math.abs(a - b) <= tolerance, `${a} is not ${b} ± ${tolerance}`);

test('burns 5 s, recharges in 15 s, and ignores presses until then', () => {
  const { beams, frame, run } = setup();
  frame(chest);
  assert.equal(beams.active, 'chest');
  run(BEAM_TIME / 2, hands);
  assert.equal(beams.active, 'chest');
  near(beams.charge.chest, 0.5, 0.01);
  assert.equal(beams.charge.hands, 1);
  run(BEAM_TIME / 2 - 0.1);
  assert.equal(beams.active, 'chest');
  run(0.2);
  assert.equal(beams.active, null);
  run(BEAM_RELOAD - 0.3, chest);
  assert.equal(beams.active, null);
  run(0.4);
  assert.equal(beams.active, null, 'presses are not queued');
  assert.equal(beams.charge.chest, 1);
  frame(chest);
  assert.equal(beams.active, 'chest');
});

test('each beam has its own charge', () => {
  const { beams, frame, run } = setup();
  frame(chest);
  run(BEAM_TIME + 0.1);
  frame(hands);
  assert.equal(beams.active, 'hands');
  run(BEAM_TIME + 0.1);
  near(beams.charge.chest, 5.2 / BEAM_RELOAD, 0.02);
  near(beams.charge.hands, 0, 0.02);
});

test('deals about 50 damage at any frame rate, with both beams', () => {
  for (const press of [chest, hands]) for (const dt of [1 / 60, 1 / 20]) {
    let damage = 0;
    const { frame, run } = setup(dt, { hurt(n) { damage += n; } });
    frame(press);
    run(BEAM_TIME + 1);
    near(damage, 50, 1);
  }
});

test('stops at the wall and hides when it ends', () => {
  const { scene, frame, run } = setup();
  const mesh = scene.children.find((o): o is Mesh<never, ShaderMaterial> => o instanceof Mesh)!;
  assert.equal(mesh.visible, false);
  frame(hands);
  run(1);
  assert.equal(mesh.visible, true);
  near(mesh.material.uniforms.to.value.z, -50, 1e-6);
  run(BEAM_TIME);
  assert.equal(mesh.visible, false);
});
