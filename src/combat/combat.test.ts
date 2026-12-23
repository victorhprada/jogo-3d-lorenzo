import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Object3D, Scene, Vector3 } from 'three';
import type { Hero, World } from '../contracts.ts';
import { createCity } from '../city/city.ts';
import { createLayout } from '../city/layout.ts';
import { createPhysics } from '../city/physics.ts';
import { createCombat } from './combat.ts';

const north = new Vector3(0, 0, -1);

/** Open ground, optionally with an endless wall at z = -20. */
function setup(wall = false) {
  const world: World = {
    spawn: new Vector3(), groundHeight: () => 0, collide: () => null, update() {},
    raycast(origin, dir, max) {
      const floor = dir.y < 0 ? -origin.y / dir.y : Infinity;
      const side = wall && dir.z < 0 && origin.z > -20 ? (-20 - origin.z) / dir.z : Infinity;
      const distance = Math.min(floor, side);
      return distance <= max ? { distance, point: origin.clone().addScaledVector(dir, distance), normal: new Vector3() } : null;
    },
  };
  const hero = { position: new Vector3(), velocity: new Vector3(), shake: 0, pods: [new Object3D(), new Object3D()] } as unknown as Hero;
  const combat = createCombat(new Scene(), hero, world);
  const run = (seconds: number, fire = false) => { for (let t = 0; t < seconds; t += 1 / 60) combat.update(1 / 60, fire && t === 0, north); };
  run(0.1);
  // Three drones ahead, the others behind the hero.
  combat.drones.forEach((d, i) => d.goal.copy(d.home.copy(d.position.set(i < 3 ? i * 25 - 25 : 0, 25, i < 3 ? -90 : 120 + i))));
  run(0.4);
  return { combat, run };
}

test('locks the drones ahead and one salvo destroys them all', () => {
  const { combat, run } = setup();
  assert.equal(combat.locked.length, 3);
  run(3, true);
  assert.equal(combat.destroyed, 3);
});

test('a wall blocks the lock and stops the missiles', () => {
  const { combat, run } = setup(true);
  assert.equal(combat.locked.length, 0);
  run(3, true);
  assert.equal(combat.destroyed, 0);
});

test('reloads before the next salvo and brings drones back', () => {
  const { combat, run } = setup();
  run(1, true);
  assert.ok(combat.ready < 0.5);
  run(6);
  assert.equal(combat.ready, 1);
  assert.equal(combat.drones.filter((d) => d.wait > 0).length, 3);
  run(5);
  assert.ok(combat.drones.every((d) => d.wait <= 0));
});

test('cannon rays hit drones and three shots destroy one', () => {
  const { combat } = setup();
  const drone = combat.drones[0], from = drone.position.clone().add(new Vector3(0, 0, 30));
  const hit = combat.world.raycast(from, north, 300);
  assert.equal(hit?.target, drone);
  for (let i = 0; i < 3; i++) hit?.target?.hurt(1);
  assert.equal(combat.destroyed, 1);
  assert.notEqual(combat.world.raycast(from, north, 300)?.target, drone);
});

test('finds living enemies around a point, whatever their height', () => {
  const { combat } = setup(), [near, far, dead] = combat.drones;
  near.position.set(6, 60, 6);
  far.position.set(8, 5, 8);
  dead.position.set(1, 5, 1);
  dead.hurt(99);
  assert.deepEqual(combat.world.within!(new Vector3(), 10), [near]);
});

test('fifty drones roam the real city without entering buildings', () => {
  const physics = createPhysics(createLayout());
  const hero = { position: physics.spawn.clone(), velocity: new Vector3(), shake: 0, pods: [new Object3D(), new Object3D()] } as unknown as Hero;
  const combat = createCombat(new Scene(), hero, { ...physics, update() {} });
  for (let i = 0; i < 120; i++) combat.update(1 / 60, false, north);
  assert.equal(combat.drones.length, 50);
  const before = combat.drones.map((d) => d.position.clone());
  const travelled = before.map(() => 0);
  for (let i = 0; i < 1200; i++) {
    combat.update(1 / 60, false, north);
    combat.drones.forEach((d, k) => {
      const step = d.position.distanceTo(before[k]);
      assert.ok(step < 0.2, 'moves smoothly');
      travelled[k] += step;
      before[k].copy(d.position);
    });
  }
  assert.ok(travelled.every((m) => m > 20), `slowest moved ${Math.min(...travelled)} m`);
  for (const d of combat.drones) assert.equal(physics.collide(d.position.clone().setY(d.position.y - 2), 2, 4), null);
});

test('a salvo wrecks the car in the sight, the wreck goes after 5 s and a new car drives in from the end of a road', () => {
  const city = createCity(new Scene()), cars = city.cars!, layout = createLayout();
  const lane = layout.lanes.find((l) => !l.ramp && l.length > 400)!;
  const hero = { position: new Vector3(lane.x + lane.dx * 200, 12, lane.z + lane.dz * 200), velocity: new Vector3(), shake: 0, pods: [new Object3D(), new Object3D()] } as unknown as Hero;
  for (const pod of hero.pods) pod.matrixWorld.setPosition(hero.position);
  city.update(0, hero.position);
  const combat = createCombat(new Scene(), hero, city), eye = hero.position.clone().add(new Vector3(0, 1.9, 0)), aim = new Vector3();
  const step = (fire = false) => { combat.update(1 / 60, fire, aim); city.update(1 / 60, hero.position); };
  // Aim ahead at the road until something drives into the sight.
  aim.set(lane.dx * 30, -13, lane.dz * 30).normalize();
  let car = null;
  for (let i = 0; i < 3600 && !car; i++) { step(); car = combat.locked.find((p) => p.position.y < 3) ?? null; }
  assert.ok(car);
  assert.equal(city.raycast(eye, car.position.clone().sub(eye).normalize(), 240)?.target, car);
  step(true);
  for (let i = 0; i < 240 && car.wait <= 0; i++) step();
  assert.ok(car.wait > 0, 'destroyed');
  assert.ok(cars.wrecks.includes(car));
  const stopped = car.position.clone();
  for (let i = 0; i < 240; i++) step();
  assert.ok(car.wait > 0 && car.position.equals(stopped), 'the wreck stays where it burns');
  for (let i = 0; i < 120; i++) step();
  assert.ok(car.wait <= 0 && !cars.wrecks.includes(car), 'gone after 5 s');
  assert.ok(car.position.distanceTo(stopped) > 100, 'and the new car comes in far away');
  const ends = layout.lanes.map((l) => Math.hypot(car.position.x - l.x, car.position.z - l.z));
  assert.ok(Math.min(...ends) < 15, 'at the start of a lane');
  // Smoke inside a car is pushed out of it.
  const smoke = new Float32Array([car.position.x, car.position.y - 0.3, car.position.z]), speed = new Float32Array(3);
  city.update(0, car.position);
  cars.shove(smoke, speed, 0);
  assert.ok(smoke[0] !== car.position.x || smoke[1] !== car.position.y - 0.3 || smoke[2] !== car.position.z);
  assert.ok(speed[1] > 0, 'and rises');
  const before = [...smoke];
  cars.shove(smoke, speed, 0);
  assert.deepEqual([...smoke], before, 'once out, it is left alone');
  // Three cannon shots do the same.
  for (let i = 0; i < 3; i++) { assert.ok(car.wait <= 0); car.hurt(1); }
  assert.ok(car.wait > 0);
});
