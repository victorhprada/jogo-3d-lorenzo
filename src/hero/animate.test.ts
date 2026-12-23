import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Vector3 } from 'three';
import type { BeamKind, HeroState } from '../contracts.ts';
import { createAnimator } from './animate.ts';
import { createRig } from './model.ts';
import { createMotion } from './movement.ts';

const rig = createRig(1024);

function setup(state: HeroState) {
  const animator = createAnimator(rig), motion = Object.assign(createMotion(), { state });
  if (state === 'flight') motion.velocity.set(0, 0, -75);
  /** Muzzles, right then left, in body-facing world axes relative to the shoulder line. */
  return (seconds: number, beam: BeamKind | null, aim = new Vector3(0, 0, -1)) => {
    for (let i = Math.round(seconds * 60); i > 0; i--) animator.update(motion, 1 / 60, false, aim, beam, false);
    assert.ok(animator.aiming < 0.01, 'cannons stay off target');
    rig.object.updateMatrixWorld(true);
    const from = rig.chest.localToWorld(new Vector3(0, 0.36, 0));
    return rig.sides.map((s) => s.muzzle.getWorldPosition(new Vector3()).sub(from));
  };
}

for (const state of ['ground', 'hover', 'flight'] as const) {
  test(`${state}: joins the hands on the aim`, (t) => {
    const run = setup(state);
    run(2, null);
    for (const y of state === 'flight' ? [0] : [0, 0.7, -0.5]) {
      const aim = new Vector3(0, y, -Math.sqrt(1 - y * y)), [right, left] = run(0.6, 'hands', aim);
      const gap = right.distanceTo(left), middle = right.add(left).divideScalar(2);
      t.diagnostic(`aim y ${y}: gap ${gap.toFixed(3)} m, ${(middle.angleTo(aim) * 57.3).toFixed(1)}° off, reach ${middle.length().toFixed(2)} m`);
      assert.ok(gap > 0.09 && gap < 0.2, `gap ${gap}`);
      assert.ok(Math.abs(middle.x) < 0.02, `centre ${middle.x}`);
      assert.ok(middle.length() > 0.6 && middle.angleTo(aim) < 0.2, `off by ${middle.angleTo(aim)}`);
    }
  });

  test(`${state}: sweeps the arms away from the chest beam and returns to idle`, () => {
    const run = setup(state), idle = run(2, null);
    for (const muzzle of run(0.6, 'chest')) {
      rig.chest.worldToLocal(muzzle.add(rig.chest.localToWorld(new Vector3(0, 0.36, 0))));
      assert.ok(muzzle.z > 0 && Math.abs(muzzle.x) > 0.5, `${muzzle.toArray()}`);
    }
    const settled = (beam: BeamKind) => {
      run(0.6, beam);
      // Breathing and hovering keep the idle pose moving by a few centimetres.
      run(1.5, null).forEach((p, i) => assert.ok(p.distanceTo(idle[i]) < 0.06, `${beam}: ${p.distanceTo(idle[i])}`));
    };
    settled('chest');
    settled('hands');
  });
}
