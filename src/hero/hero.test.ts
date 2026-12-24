import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Box3, Mesh, Ray, Scene, Vector3 } from 'three';
import type { Hero, Hit, Input, World } from '../contracts.ts';
import { createHero } from './hero.ts';

/** Flat ground plus one 1 m thick, 40 m tall wall 60 m ahead. */
const box = new Box3(new Vector3(-40, 0, -61), new Vector3(40, 40, -60));
function fakeWorld(): World {
  const normal = new Vector3(), ray = new Ray();
  const inside = (x: number, z: number, r = 0) => x > box.min.x - r && x < box.max.x + r && z > box.min.z - r && z < box.max.z + r;
  return {
    spawn: new Vector3(),
    groundHeight: (x, z, fromY) => (inside(x, z) && fromY >= box.max.y ? box.max.y : 0),
    collide(p, r) {
      if (p.y >= box.max.y || !inside(p.x, p.z, r)) return null;
      const front = p.z > -60.5;
      p.z = front ? box.max.z + r : box.min.z - r;
      return normal.set(0, 0, front ? 1 : -1);
    },
    raycast(origin, dir, max): Hit | null {
      ray.set(origin, dir);
      const point = ray.intersectBox(box, new Vector3());
      const floor = dir.y < 0 ? -origin.y / dir.y : Infinity;
      const distance = Math.min(point ? point.distanceTo(origin) : Infinity, floor);
      return distance <= max ? { distance, point: ray.at(distance, new Vector3()), normal: new Vector3(0, 1, 0) } : null;
    },
    update() {},
  };
}
const idle: Input = { strafe: 0, forward: 0, up: false, down: false, boost: false, fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false };
const north = new Vector3(0, 0, -1), south = new Vector3(0, 0, 1);

function setup(dt = 1 / 60, world = fakeWorld()) {
  const scene = new Scene(), hero = createHero(scene, 1024);
  const run = (seconds: number, input: Partial<Input> = {}, aim = south, each?: (h: Hero) => void) => {
    for (let i = Math.round(seconds / dt); i > 0; i--) {
      hero.update(dt, { ...idle, ...input }, aim, world);
      assert.ok([...hero.position, ...hero.velocity, hero.shake].every(Number.isFinite), 'finite');
      each?.(hero);
    }
  };
  const press = (input: Partial<Input>, aim = south) => run(dt, input, aim);
  return { scene, hero, run, press };
}
const near = (a: number, b: number, tolerance: number) => assert.ok(Math.abs(a - b) <= tolerance, `${a} is not ${b} ± ${tolerance}`);

test('runs at 9 m/s and sprints at 18 along the aim', () => {
  const { hero, run } = setup();
  run(1.5, { forward: 1 });
  near(hero.velocity.z, 9, 0.2);
  run(1.5, { forward: 1, boost: true });
  near(hero.velocity.z, 18, 0.3);
  assert.equal(hero.state, 'ground');
});

test('a tap jumps and lands', () => {
  const { hero, run, press } = setup();
  let top = 0;
  press({ up: true });
  assert.equal(hero.state, 'jump');
  run(1.2, {}, south, (h) => { top = Math.max(top, h.position.y); });
  assert.ok(top > 1 && top < 3, `top ${top}`);
  assert.equal(hero.state, 'ground');
  assert.equal(hero.position.y, 0);
});

test('takes off by holding, by double press and by toggle; toggles off; descends to land', () => {
  const held = setup();
  held.run(0.4, { up: true });
  assert.equal(held.hero.state, 'hover');
  held.press({ toggleFlight: true, up: true });
  held.run(0.2, { up: true });
  assert.equal(held.hero.state, 'jump');

  const twice = setup();
  twice.press({ up: true });
  twice.press({});
  twice.press({ up: true });
  assert.equal(twice.hero.state, 'hover');

  const toggled = setup();
  toggled.press({ toggleFlight: true });
  toggled.run(1.5, { forward: 1 });
  assert.equal(toggled.hero.state, 'hover');
  near(toggled.hero.velocity.z, 16, 0.5);
  toggled.run(3, { down: true });
  assert.equal(toggled.hero.state, 'ground');
});

test('flies at 75 m/s for as long as boost is held, then eases to hover', () => {
  const { hero, run } = setup();
  run(0.5, { up: true });
  run(4, { boost: true });
  run(120, { boost: true }, south, (h) => assert.equal(h.state, 'flight'));
  near(hero.velocity.length(), 75, 1);
  run(6);
  assert.equal(hero.state, 'hover');
  assert.ok(hero.velocity.length() < 1);
});

test('does not tunnel through a 1 m wall at 1/20 s', () => {
  for (const aim of [north, new Vector3(0.6, 0, -0.8), new Vector3(0, -0.2, -1).normalize()]) {
    const { run } = setup(1 / 20);
    run(0.6, { up: true }, aim);
    run(1.6, { boost: true, dodge: true, strafe: 1 }, aim, (h) => {
      if (Math.abs(h.position.x) < 40) assert.ok(h.position.z >= -59.501, `z ${h.position.z}`);
    });
  }
});

test('slam lands with a shake and recovers, from air and ground', () => {
  for (const air of [true, false]) {
    const { hero, run, press } = setup();
    if (air) run(3, { up: true });
    press({ slam: true });
    let shake = 0, fastest = 0;
    run(2, { forward: 1 }, south, (h) => { shake = Math.max(shake, h.shake); fastest = Math.max(fastest, -h.velocity.y); });
    assert.equal(shake, 1);
    if (air) assert.ok(fastest > 50 && fastest <= 60, `dive ${fastest}`);
    assert.equal(hero.state, 'ground');
    assert.ok(hero.velocity.z > 5, 'moves again');
  }
});

test('dodge bursts and has a cooldown', () => {
  const { hero, press } = setup();
  press({ dodge: true, strafe: 1 });
  const speed = hero.velocity.x;
  assert.ok(speed < -20); // facing south, right is -x
  press({ dodge: true, strafe: 1 });
  assert.ok(hero.velocity.x > speed);
});

test('walks off edges, survives odd input and stays inside the budget', (t) => {
  const { scene, hero, run } = setup();
  hero.position.set(0, 40, -60.5);
  run(0.5);
  assert.equal(hero.state, 'ground');
  run(0.4, { forward: 1 });
  assert.equal(hero.state, 'jump');
  run(1, { fire: true, forward: 1, strafe: 1, boost: true }, new Vector3(0, 1, 0));
  run(1, { fire: true, up: true, boost: true }, new Vector3(0, -1, 0));

  let calls = 0, triangles = 0;
  scene.traverse((o) => {
    if (!('geometry' in o)) return;
    const mesh = o as Mesh, count = (mesh as { count?: number }).count ?? 1;
    calls++;
    // The pilot is only drawn until the helmet closes.
    if (mesh.isMesh && mesh.name !== 'Piloto') triangles += ((mesh.geometry.index ?? mesh.geometry.getAttribute('position')).count / 3) * count;
  });
  t.diagnostic(`${calls} draw calls, ${triangles} triangles`);
  assert.ok(calls < 60 && triangles < 70000);
});

test('reports each shot and each landing for one frame', () => {
  const { run, press } = setup();
  let shots = 0, landings = 0;
  const count = (h: Hero) => { shots += Number(h.fired); landings += Number(h.landed > 0); };
  run(1, { fire: true }, south, count);
  assert.ok(shots > 1 && shots < 30, `${shots} shots`);
  assert.equal(landings, 0);
  shots = 0;
  press({ up: true });
  run(2, {}, south, count);
  assert.deepEqual([shots, landings], [0, 1]);
});

test('takes the armour off, walks without it and puts it back on with a hand on the reactor', () => {
  const { hero, run, press } = setup();
  const suit = hero.object, reactor = new Vector3(), hand = new Vector3();
  run(0.5, { up: true });
  assert.equal(hero.state, 'hover');
  press({ toggleSuit: true });
  assert.equal(hero.suited, false);
  run(4, { up: true, boost: true, fire: true, chestBeam: true, slam: true, toggleFlight: true, dodge: true }, south, (h) => {
    assert.ok(h.state === 'ground' || h.state === 'jump', h.state);
    assert.ok(!h.fired && !h.beams.active);
  });
  run(1.5, { forward: 1, boost: true });
  near(hero.velocity.z, 9, 0.2);
  run(1);
  press({ toggleSuit: true });
  run(0.6);
  assert.equal(hero.suited, false, 'still pressing');
  const arm = suit.getObjectByName('hand')!, chest = suit.getObjectByName('reactor')!;
  assert.ok(arm.getWorldPosition(hand).distanceTo(chest.getWorldPosition(reactor)) < 0.16, `${hand.distanceTo(reactor)} m away`);
  press({ toggleSuit: true });
  run(0.3);
  assert.equal(hero.suited, true);
  run(3);
  press({ toggleFlight: true });
  assert.equal(hero.state, 'hover');
});

/** A pool 8 m deep everywhere south of z = 0, its surface 1 m below the quay; a beach climbs out of it at z > 100. */
function pool() {
  const world = fakeWorld(), splashes: number[] = [];
  const bed = (z: number) => (z < 0 ? 0 : z > 100 ? Math.min(0, -9 + (z - 100) * 0.5) : -9);
  world.groundHeight = (_x, z) => bed(z);
  world.collide = () => null;
  world.water = (_x, z) => (bed(z) < -1 ? -1 : -Infinity);
  world.splash = (_x, _z, power) => { splashes.push(power); };
  return { world, splashes };
}

test('falls into deep water with a splash and floats with the head out', () => {
  const { world, splashes } = pool(), { hero, run } = setup(1 / 60, world);
  hero.position.set(0, 0, -2);
  run(0.6, { forward: 1 });
  assert.equal(splashes.length, 0);
  run(4, { forward: 1 });
  assert.equal(hero.state, 'swim');
  near(hero.wet, 1.05, 0.1);
  near(hero.velocity.z, 4.5, 0.2);
  assert.ok(splashes[0] >= 0.1, `first splash ${splashes[0]}`);
  run(3, { forward: 1, boost: true });
  near(hero.velocity.z, 8, 0.3);
});

test('dives while `down` is held, to the bed at most, and comes back up', () => {
  const { world } = pool(), { hero, run } = setup(1 / 60, world);
  hero.position.set(0, -2.05, 30);
  run(1);
  assert.equal(hero.state, 'swim');
  run(1.2, { down: true });
  assert.ok(hero.wet > 4 && hero.wet < 8, `depth ${hero.wet}`);
  run(4, { down: true });
  assert.equal(hero.position.y, -9);
  assert.equal(hero.state, 'swim');
  run(6);
  near(hero.wet, 1.05, 0.1);
});

test('the armour takes off from the water; the pilot alone leaps and falls back', () => {
  const { world, splashes } = pool(), { hero, run, press } = setup(1 / 60, world);
  hero.position.set(0, -2.05, 30);
  run(0.5);
  press({ up: true });
  run(1.5, { up: true });
  assert.equal(hero.state, 'hover');
  assert.ok(hero.position.y > 5 && hero.wet === 0);
  assert.ok(splashes.length > 0);
  press({ toggleFlight: true });
  run(4);
  assert.equal(hero.state, 'swim');
  press({ toggleSuit: true });
  run(3);
  assert.equal(hero.suited, false);
  assert.equal(hero.state, 'swim');
  let top = -Infinity;
  press({ up: true });
  run(1, { up: true }, south, (h) => { top = Math.max(top, h.position.y); });
  assert.ok(top > -1.6 && top < 1, `leapt to ${top}`);
  run(3);
  assert.equal(hero.state, 'swim');
});

test('wades slower as the water deepens and walks out on a beach', () => {
  const { world } = pool(), { hero, run } = setup(1 / 60, world);
  hero.position.set(0, -2.05, 90);
  run(1);
  run(8, { forward: 1 });
  assert.equal(hero.state, 'ground');
  assert.ok(hero.position.z > 116 && hero.wet === 0, `z ${hero.position.z}`);
  near(hero.velocity.z, 9, 0.2);
  run(3, { forward: 1 }, north, (h) => { if (h.state === 'ground' && h.wet > 0.9) assert.ok(Math.hypot(h.velocity.x, h.velocity.z) < 7.5, `wading at ${h.velocity.z}`); });
  assert.equal(hero.state, 'swim');
});

test('fast flight slows down in the water and a slam goes to the bed', () => {
  const { world, splashes } = pool(), { hero, run, press } = setup(1 / 60, world);
  hero.position.set(0, 10, 10);
  press({ toggleFlight: true });
  run(1, { up: true });
  const dive = new Vector3(0, -0.5, 0.866);
  let fastest = 0;
  run(3, { boost: true }, dive, (h) => { if (h.wet > 1.2) fastest = Math.max(fastest, h.velocity.length()); });
  assert.ok(fastest > 5 && fastest < 45, `${fastest} m/s under water`);
  assert.ok(Math.max(...splashes) > 0.5, `splashes ${splashes}`);
  // The dive ends on the bed; with the thrusters idle the armour floats back up.
  run(6);
  assert.equal(hero.state, 'swim');
  press({ toggleFlight: true });
  run(2, { up: true });
  press({ slam: true });
  let landed = 0, lowest = 0;
  run(2, {}, south, (h) => { landed = Math.max(landed, h.landed); lowest = Math.min(lowest, h.position.y); });
  assert.ok(landed > 5 && lowest === -9, `landed at ${landed}, down to ${lowest}`);
});

test('thrusters stay off while swimming, also when swimming fast, dodging and wading', () => {
  const { world } = pool(), { hero, run, press } = setup(1 / 60, world);
  const thrust = () => (hero as unknown as { thrust: number }).thrust;
  hero.position.set(0, -2.05, 20);
  run(1);
  for (const input of [{}, { forward: 1 }, { forward: 1, boost: true }, { down: true }, { strafe: 1, boost: true }]) {
    run(1.5, input, south, () => assert.equal(thrust(), 0));
    assert.equal(hero.state, 'swim');
  }
  press({ dodge: true, forward: 1 });
  run(0.3, { forward: 1 }, south, () => assert.equal(thrust(), 0));
  assert.equal(hero.state, 'swim');
  hero.position.set(0, -2.05, 95);
  run(1);
  // Sprinting out over the beach: nothing until the water is below the knees.
  run(6, { forward: 1, boost: true }, south, () => { if (hero.wet >= 0.5) assert.equal(thrust(), 0); });
  // `run` changed the state the assertion above narrowed, which the compiler cannot see.
  assert.ok((hero.state as string) === 'ground' && hero.wet === 0 && thrust() > 0);
});
