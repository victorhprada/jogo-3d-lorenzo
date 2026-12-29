import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Box3, Mesh, Scene, Vector3 } from 'three';
import type { Input, World } from '../contracts.ts';
import { createRig, type BuildArmour } from './model.ts';
import { armourFrom, ESTRONDO } from './blender-armour.ts';
import { createStormArmour } from './storm-armour.ts';
import { createStorm } from './storm.ts';

const idle: Input = { strafe: 0, forward: 0, up: false, down: false, boost: false, fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false };
const north = new Vector3(0, 0, -1);

// Load the production geometry. Node does not decode the embedded textures.
const source = readFileSync(new URL('../../public/' + ESTRONDO.file, import.meta.url));
const size = source.readUInt32LE(12);
const json = JSON.parse(source.toString('utf8', 20, 20 + size));
for (const material of json.materials) {
  for (const part of [material, material.pbrMetallicRoughness]) {
    for (const key of Object.keys(part)) if (key.endsWith('Texture')) delete part[key];
  }
}
delete json.textures; delete json.images; delete json.extensionsUsed; delete json.extensionsRequired;
const bytes = new Uint8Array(source);
bytes.fill(32, 20, 20 + size);
bytes.set(Buffer.from(JSON.stringify(json)), 20);
const imported = armourFrom((await new GLTFLoader().parseAsync(bytes.buffer, '')).scene, ESTRONDO.prefix);
const buildImported = () => imported;

function stormTests(build: BuildArmour) {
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
    const scene = new Scene(), hero = createStorm(scene, 64, build);
    const run = (seconds: number, input: Partial<Input> = {}) => {
      for (let i = Math.round(seconds / dt); i > 0; i--) hero.update(dt, { ...idle, ...input }, north, world);
      assert.ok([...hero.position, ...hero.velocity].every(Number.isFinite));
    };
    return { hero, scene, run, press: (input: Partial<Input>) => run(dt, input), damage: () => damage };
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

  test('the storm needs 7 s of holding, falls on release and hits every enemy within 10 m, at any height', () => {
    for (const dt of [1 / 60, 1 / 20]) {
      const prey = [[9.5, 0, 0], [0, 60, -9], [10.5, 0, 0]].map(([x, y, z]) => ({ position: new Vector3(x, y, z), wait: 0, damage: 0, hurt(n: number) { this.damage += n; } }));
      const world: World = {
        spawn: new Vector3(), groundHeight: () => 0, collide: () => null, update() {}, raycast: () => null,
        within: (at, radius) => prey.filter((p) => Math.hypot(p.position.x - at.x, p.position.z - at.z) <= radius),
      };
      const hero = createStorm(new Scene(), 64, build), hits = () => prey.map((p) => p.damage > 0);
      const run = (seconds: number, input: Partial<Input> = {}) => { for (let i = Math.round(seconds / dt); i > 0; i--) hero.update(dt, { ...idle, ...input }, north, world); };
      run(6.8, { thunder: true });
      run(2);
      assert.deepEqual(hits(), [false, false, false], 'let go too early');
      assert.equal(hero.thunder!.charge, 0);
      run(7.1, { thunder: true, missiles: true, handBeam: true, slam: true });
      assert.equal(hero.beams.active, null, 'no other attack meanwhile');
      assert.equal(hero.thunder!.charge, 1);
      assert.deepEqual(hits(), [false, false, false], 'waits for the release');
      run(1.2);
      assert.deepEqual(hits(), [true, true, false]);
      const once = prey[0].damage;
      run(2);
      assert.equal(prey[0].damage, once);
    }
  });

  test('a roof shelters from the storm', () => {
    const target = { position: new Vector3(3, 0, 0), wait: 0, hurt() { assert.fail('hit through the roof'); } };
    const world: World = {
      spawn: new Vector3(), groundHeight: () => 0, collide: () => null, update() {}, within: () => [target],
      raycast: (origin, dir, max) => (dir.y === -1 && origin.y > 8 && origin.y - 8 <= max ? { distance: origin.y - 8, point: origin.clone().setY(8), normal: new Vector3(0, 1, 0) } : null),
    };
    const hero = createStorm(new Scene(), 64, build);
    for (let i = 0; i < 520; i++) hero.update(1 / 60, { ...idle, thunder: i < 430 }, north, world);
  });

  test('the thrown axe hits once, comes back, and blocks the other attacks meanwhile', () => {
    for (const dt of [1 / 60, 1 / 20]) {
      const { hero, scene, run, press, damage } = setup(50, dt);
      const held = hero.object.getObjectByName('weapon 0')!, thrown = scene.getObjectByName('thrown axe')!;
      press({ chestBeam: true });
      run(0.4);
      assert.ok(!held.visible && thrown.visible);
      press({ missiles: true, handBeam: true });
      assert.equal(hero.beams.active, null);
      run(0.5);
      assert.equal(damage(), 4);
      run(1);
      assert.ok(held.visible && !thrown.visible);
      assert.equal(damage(), 4);
    }
  });

  test('the thrown axe follows a drone that flies away sideways', () => {
    const scene = new Scene(), hero = createStorm(scene, 64, build), position = new Vector3(0.7, 1.9, -45);
    let damage = 0;
    const drone = { position, wait: 0, hurt(n: number) { damage += n; } };
    const world: World = {
      spawn: new Vector3(), groundHeight: () => 0, collide: () => null, update() {},
      raycast(origin, dir, max) {
        const along = position.clone().sub(origin).dot(dir), point = origin.clone().addScaledVector(dir, along);
        return along >= 0 && along <= max && point.distanceTo(position) < 1.5 ? { distance: along, point, normal: north.clone().negate(), target: drone } : null;
      },
    };
    for (let i = 0; i < 120; i++) {
      hero.update(1 / 60, { ...idle, chestBeam: i === 0 }, north, world);
      if (scene.getObjectByName('thrown axe')!.visible) position.x += 20 / 60;
    }
    assert.ok(position.x > 5);
    assert.equal(damage, 4);
    assert.ok(hero.object.getObjectByName('weapon 0')!.visible);
  });

  test('the axe turns back when it hits nothing and catches up with a hero in fast flight', () => {
    const { hero, run, press } = setup(1e5);
    run(0.5, { up: true });
    run(3, { boost: true });
    press({ chestBeam: true, boost: true });
    run(0.6, { boost: true });
    const held = hero.object.getObjectByName('weapon 0')!;
    assert.ok(!held.visible);
    run(3, { boost: true });
    assert.ok(held.visible);
  });

  test('flies, and holds the axe ahead', () => {
    const { hero, run } = setup(1e5);
    run(0.5, { up: true });
    run(3, { boost: true });
    assert.equal(hero.state, 'flight');
    assert.ok(hero.object.getObjectByName('weapon 0')!.getWorldPosition(new Vector3()).z < hero.position.z - 0.8);
  });
}

describe('procedural armour', () => stormTests(createStormArmour));
describe('production GLB armour', () => stormTests(buildImported));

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
