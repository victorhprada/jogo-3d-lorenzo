import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Box3, Mesh, Scene, Vector3 } from 'three';
import type { Input, World } from '../contracts.ts';
import { createRig } from './model.ts';
import { createStormArmour } from './storm-armour.ts';
import { createStorm } from './storm.ts';

const idle: Input = { strafe: 0, forward: 0, up: false, down: false, boost: false, fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, toggleSuit: false };
const north = new Vector3(0, 0, -1);

/** A target that fills the view, `distance` metres north of the origin. */
function setup(distance: number, dt = 1 / 60) {
  let damage = 0;
  const target = { hurt(n: number) { damage += n; } };
  const world: World = {
    spawn: new Vector3(), groundHeight: () => 0, collide: () => null, update() {},
    raycast(origin, dir, max) {
      const d = (-distance - origin.z) / dir.z;
      return d >= 0 && d <= max ? { distance: d, point: origin.clone().addScaledVector(dir, d), normal: new Vector3(0, 0, 1), target } : null;
    },
  };
  const hero = createStorm(new Scene(), 64);
  const run = (seconds: number, input: Partial<Input> = {}) => {
    for (let i = Math.round(seconds / dt); i > 0; i--) hero.update(dt, { ...idle, ...input }, north, world);
    assert.ok([...hero.position, ...hero.velocity].every(Number.isFinite));
  };
  return { hero, run, press: (input: Partial<Input>) => run(dt, input), damage: () => damage };
}

test('three blows hit once each and stop out of reach', () => {
  const close = setup(2);
  close.run(0.42 * 3 + 0.05, { fire: true });
  assert.equal(close.damage(), 7);
  const far = setup(40);
  far.run(2, { fire: true });
  assert.equal(far.damage(), 0);
});

test('a blow lunges at a target that is near but out of reach', () => {
  const { hero, press } = setup(12);
  press({ fire: true });
  assert.ok(hero.velocity.z < -10);
});

test('the lightning destroys a drone (3 damage) at any frame rate, then recharges', () => {
  for (const dt of [1 / 60, 1 / 20]) {
    const { hero, run, press, damage } = setup(60, dt);
    press({ missiles: true });
    assert.equal(hero.beams.active, 'chest');
    run(1);
    assert.ok(damage() >= 3 && damage() <= 4, `${damage()}`);
    assert.ok(hero.beams.charge.chest < 1);
    run(1);
    assert.equal(hero.beams.charge.chest, 1);
  }
});

test('the last attack joins both weapons, gathers first and is the strongest', () => {
  const { hero, run, press, damage } = setup(60);
  const [axe, hammer] = ['axe', 'hammer'].map((_, i) => hero.object.getObjectByName(`weapon ${i}`)!);
  run(0.1);
  assert.ok(axe.visible && !hammer.visible);
  press({ handBeam: true });
  run(0.6);
  assert.ok(hammer.visible);
  assert.equal(damage(), 0);
  assert.ok(axe.getWorldPosition(new Vector3()).distanceTo(hammer.getWorldPosition(new Vector3())) < 0.35);
  run(4);
  assert.ok(damage() > 80, `${damage()}`);
  assert.ok(!hammer.visible);
});

test('flies, and holds the axe ahead', () => {
  const { hero, run } = setup(1e5);
  run(0.5, { up: true });
  run(3, { boost: true });
  assert.equal(hero.state, 'flight');
  assert.ok(hero.object.getObjectByName('weapon 0')!.getWorldPosition(new Vector3()).z < hero.position.z - 0.8);
});

test('the armour fits its texture sheet, faces outward and stands on the ground', () => {
  const { pieces, used } = createStormArmour(64);
  assert.ok(used < 1);
  const rig = createRig(64, createStormArmour);
  rig.object.updateMatrixWorld(true);
  let triangles = 0;
  const feet = new Box3();
  rig.sides.forEach((s) => s.ankle.children.forEach((o) => feet.expandByObject(o)));
  assert.ok(Math.abs(feet.min.y) < 0.012, `${feet.min.y}`);
  rig.object.traverse((o) => { if (o instanceof Mesh) triangles += o.geometry.getAttribute('position').count / 3; });
  assert.ok(triangles < 90000, `${triangles}`);
  assert.equal(pieces.held.length, 2);
});
