import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Object3D, Scene, Vector3 } from 'three';
import type { Hero } from '../contracts.ts';
import { createCity } from '../city/city.ts';
import { createCombat } from '../combat/combat.ts';
import { createMissions } from './missions.ts';
import type { Kind } from './missions.ts';

const city = createCity(new Scene()), north = new Vector3(0, 0, -1);

function setup(event: 'virada' | 'pipas' | null = null) {
  const hero = { position: city.spawn.clone(), velocity: new Vector3(), shake: 0, state: 'hover', pods: [new Object3D(), new Object3D()] } as unknown as Hero;
  const combat = createCombat(new Scene(), hero, city), missions = createMissions(new Scene(), hero, city, combat, undefined, undefined, event);
  const run = (seconds: number, each = () => {}) => { for (let t = 0; t < seconds; t += 1 / 60) { combat.update(1 / 60, false, north); missions.update(1 / 60, false); each(); } };
  const foes = () => combat.foes.filter((f) => f.wait <= 0);
  const start = (kind: Kind) => {
    const b = missions.beacons.find((x) => x.kind === kind)!;
    hero.position.copy(b.position);
    missions.update(1 / 60, true);
    assert.equal(missions.active, kind);
    return b;
  };
  return { hero, combat, missions, run, foes, start };
}

test('missions are optional: standing in a beacon does nothing until asked', () => {
  const { hero, missions, run, foes } = setup();
  missions.update(1 / 60, true); // the button does nothing away from a beacon
  hero.position.copy(missions.beacons[0].position);
  run(20);
  assert.equal(missions.offer, missions.beacons[0]);
  assert.equal(missions.active, null);
  assert.equal(foes().length, 0);
});

test('beacons stand on open, flat ground', () => {
  for (let i = 0; i < 5; i++) for (const { position: p } of setup().missions.beacons) {
    assert.ok(Number.isFinite(p.x) && p.y >= 0 && p.y <= 60);
    assert.ok(Math.abs(city.groundHeight(p.x, p.z, 500) - p.y) < 0.01);
  }
});

test('every part of the island has missions, also after many wins', () => {
  for (let i = 0; i < 5; i++) {
    const { hero, missions } = setup(), { beacons } = missions;
    const check = () => {
      for (const a of beacons) for (const b of beacons) if (a !== b) assert.ok(a.position.distanceTo(b.position) > 100, `${a.kind} and ${b.kind} are ${a.position.distanceTo(b.position)} m apart`);
      for (let x = -400; x <= 400; x += 200) for (let z = -1000; z <= 1000; z += 200) {
        const nearest = Math.min(...beacons.map((b) => Math.hypot(b.position.x - x, b.position.z - z)));
        assert.ok(nearest < 500, `nothing within ${nearest} m of ${x}, ${z}`);
      }
    };
    check();
    for (let k = 0; k < 20; k++) {
      const b = beacons.filter((o) => o.kind === 'tour')[k % 3];
      hero.position.copy(b.position);
      missions.update(1 / 60, true);
      while (missions.active) { missions.update(1 / 60, false); if (missions.target) hero.position.copy(missions.target); }
      assert.equal(missions.done, k + 1);
      assert.deepEqual(missions.won.splice(0), [{ kind: 'tour', first: false }]);
    }
    check();
  }
});

test('the tour crosses the whole island and leaves time to fly it', () => {
  for (let i = 0; i < 5; i++) {
    const { hero, missions, run, start } = setup(), seen: Vector3[] = [];
    start('tour');
    run(400, () => {
      if (!missions.target) return;
      if (!seen.includes(missions.target)) seen.push(missions.target);
      const step = missions.target.clone().setY(80).sub(hero.position), d = step.length();
      hero.position.addScaledVector(step, Math.min(1, 55 / 60 / d));
    });
    assert.equal(missions.done, 1);
    assert.equal(seen.length, 8);
    assert.ok(Math.min(...seen.map((p) => p.z)) < -650 && Math.max(...seen.map((p) => p.z)) > 650);
    assert.ok(Math.min(...seen.map((p) => p.x)) < -100 && Math.max(...seen.map((p) => p.x)) > 100);
  }
});

test('three waves win the swarm and its beacon moves on', () => {
  const { missions, run, foes, start } = setup(), b = start('swarm'), before = b.position.clone();
  for (const size of [3, 4, 6]) {
    assert.equal(foes().length, size);
    foes().forEach((f) => f.hurt(3));
    run(2.2);
  }
  assert.equal(missions.active, null);
  assert.equal(missions.done, 1);
  assert.ok(b.position.distanceTo(before) > 60);
});

test('foes stay out of buildings and shoot an idle hero down, without any penalty', () => {
  const { hero, missions, run, foes, start } = setup(), b = start('swarm'), before = b.position.clone();
  hero.position.y += 25;
  let least = 1;
  run(180, () => {
    least = Math.min(least, missions.shield);
    for (const f of foes()) assert.equal(city.collide(f.position.clone().setY(f.position.y - 2), 1, 4), null);
  });
  assert.ok(least < 0.7, `shield never fell below ${least}`);
  assert.equal(missions.active, null);
  assert.equal(missions.done, 0);
  assert.equal(foes().length, 0);
  assert.ok(b.position.equals(before), 'the beacon waits for another try');
});

test('the heavy falls with its escort, and the button quits any time', () => {
  const { missions, run, foes, start } = setup();
  start('heavy');
  missions.update(1 / 60, true);
  assert.equal(missions.active, null);
  assert.equal(foes().length, 0);
  start('heavy');
  const heavy = foes().find((f) => f.radius > 3)!;
  heavy.hurt(59);
  run(0.1);
  assert.equal(missions.active, 'heavy');
  heavy.hurt(1);
  run(0.1);
  assert.equal(missions.done, 1);
  assert.equal(foes().length, 0);
});

test('the race can be flown in time in a straight line from ring to ring', () => {
  for (let i = 0; i < 4; i++) {
    const { hero, missions, run, start } = setup();
    start('race');
    let blocked = 0, goal: Vector3 | null = null;
    run(70, () => {
      if (!missions.target) return;
      // A ring counts before its centre is reached; only centre to centre is known to be clear.
      if (!goal || hero.position.distanceTo(goal) < 0.01) goal = missions.target;
      const step = goal.clone().sub(hero.position), d = step.length();
      if (d < 0.01) return;
      step.divideScalar(d);
      if (missions.objective && !missions.objective.startsWith('Anel 1 ') && city.raycast(hero.position, step, Math.min(d, 1))) blocked++;
      hero.position.addScaledVector(step, Math.min(d, 40 / 60));
    });
    assert.equal(missions.done, 1);
    assert.equal(blocked, 0);
  }
});

test('the messenger falls to the hero or escapes', () => {
  const { missions, run, foes, start } = setup(), b = start('chase');
  const runner = foes().find((f) => f.position.equals(missions.target!))!, others = foes().filter((f) => f !== runner);
  assert.equal(others.length, 2);
  others.forEach((f) => f.hurt(3));
  const from = runner.position.clone();
  run(2, () => assert.equal(city.collide(runner.position.clone().setY(runner.position.y - 0.5), 0.5, 1), null));
  assert.ok(runner.position.distanceTo(from) > 20);
  run(120);
  assert.equal(missions.active, null);
  assert.equal(missions.done, 0, 'escaped');
  assert.ok(b.mesh.position.equals(b.position));
  start('chase');
  foes().forEach((f) => f.hurt(45));
  run(0.1);
  assert.equal(missions.done, 1);
});

test('deliveries count only when landing on each roof', () => {
  for (let i = 0; i < 4; i++) {
    const { hero, missions, run, start } = setup();
    if (i === 0) { // the southern tip has few low roofs; whoever waits there already makes room
      const tip = new Vector3(80, 0, 1099);
      for (const b of missions.beacons) if (b.position.distanceTo(tip) < 40) b.position.z -= 300;
      missions.beacons.find((b) => b.kind === 'delivery')!.position.copy(tip);
    }
    start('delivery');
    for (let k = 0; k < 5; k++) {
      run(0.05);
      const roof = missions.target!.clone();
      assert.ok(roof.y >= 8 && Math.abs(city.groundHeight(roof.x, roof.z, roof.y + 1) - roof.y) < 0.01);
      hero.position.copy(roof);
      hero.state = 'hover';
      run(0.1);
      assert.ok(missions.target!.equals(roof), 'hovering is not a delivery');
      hero.state = 'ground';
      run(0.05);
    }
    assert.equal(missions.done, 1);
  }
});

test('the attackers of the antenna fly over the building that hides it', () => {
  const { hero, combat, missions, run, foes, start } = setup(), { position } = start('guard'), core = position.clone().setY(position.y + 7), way = new Vector3();
  hero.position.y += 300;
  run(3);
  const e = foes().find((f) => f.position.y < hero.position.y - 150)!, hides = () => city.raycast(e.position, way.subVectors(core, e.position).normalize(), e.position.distanceTo(core) - 1);
  assert.ok(e, 'one of them goes for the antenna');
  // In the streets around, with room to fly and a building in between.
  let tried = 0;
  for (let k = 0; k < 16; k++) for (const d of [45, 55, 65]) {
    e.position.set(core.x + Math.cos(k * Math.PI / 8) * d, core.y + 8, core.z + Math.sin(k * Math.PI / 8) * d);
    if (tried >= 6 || !hides() || combat.blocked(e.position, 3) || city.groundHeight(e.position.x, e.position.z, 500) > e.position.y) continue;
    tried++;
    let seen = false;
    for (let s = 0; s < 45 && !seen && missions.active; s++) run(1, () => { missions.shield = 1; seen ||= !hides(); }); // the tallest towers take half a minute
    if (!missions.active) return; // the antenna fell meanwhile, so they do reach it
    assert.ok(seen, `stuck at ${e.position.toArray().map(Math.round)}`);
  }
});

test('the antenna suffers when ignored and survives when defended', () => {
  const idle = setup();
  idle.start('guard');
  idle.hero.position.y += 300; // far from the fight, so only the antenna is at stake
  let least = 100;
  idle.run(80, () => { idle.missions.shield = 1; least = Math.min(least, Number(/\d+/.exec(idle.missions.objective) ?? 100)); });
  assert.ok(least < 60, `the antenna kept ${least}%`);
  const { missions, run, foes, start } = setup();
  start('guard');
  let t = 0;
  run(76, () => { missions.shield = 1; if (++t % 90 === 0) foes()[0]?.hurt(3); });
  assert.equal(missions.done, 1);
});

test('the fireworks are there only in the party, and leave time to fly down to each one', () => {
  assert.ok(!setup().missions.beacons.some((b) => b.kind === 'fireworks'));
  for (let i = 0; i < 6; i++) {
    const { hero, missions, run, start } = setup('virada');
    start('fireworks');
    let high = true, target: Vector3 | null = null;
    run(300, () => {
      if (!missions.target || !missions.active) return;
      if (target !== missions.target) { target = missions.target; high = true; assert.ok(target.y < 60 && Math.abs(city.groundHeight(target.x, target.z, 500) - target.y) < 0.01); }
      // Over the roofs, then straight down, at a calm pace.
      const flat = Math.hypot(target.x - hero.position.x, target.z - hero.position.z), goal = target.clone().setY(high && flat > 6 ? 90 : target.y + 3);
      if (flat <= 6) high = false;
      const step = goal.sub(hero.position), d = step.length();
      hero.position.addScaledVector(step, Math.min(1, 35 / 60 / Math.max(d, 0.01)));
    });
    assert.equal(missions.done, 1, missions.notice);
    assert.equal(missions.lit.length, 6);
    assert.deepEqual(missions.won, [{ kind: 'fireworks', first: false }]);
  }
});

test('no loose kite brushes a wall, however long it flies', () => {
  for (let i = 0; i < 40; i++) {
    const { hero, missions, start } = setup('pipas');
    start('kites');
    while (missions.kite) {
      hero.position.y = 900;
      for (let t = 0; t < 7 && missions.kite; t += 1 / 20) {
        missions.update(1 / 20, false);
        if (missions.kite) assert.equal(city.collide(missions.kite.clone().setY(missions.kite.y - 1), 0.5, 2), null);
      }
      if (missions.kite) hero.position.copy(missions.kite).setY(missions.kite.y - 1);
      missions.update(1 / 60, false);
    }
    assert.equal(missions.done, 1, missions.notice);
  }
});

test('the loose kites are there only in the festival, stay in open air and can be reached in time', () => {
  for (const event of [null, 'virada'] as const) assert.ok(!setup(event).missions.beacons.some((b) => b.kind === 'kites'));
  assert.ok(!setup('pipas').missions.beacons.some((b) => b.kind === 'fireworks'));
  for (let i = 0; i < 6; i++) {
    const { hero, missions, run, start } = setup('pipas');
    start('kites');
    run(300, () => {
      if (!missions.kite) return;
      assert.equal(missions.target, missions.kite);
      assert.equal(city.collide(missions.kite.clone().setY(missions.kite.y - 1), 0.5, 2), null);
      const step = missions.kite.clone().setY(missions.kite.y - 1).sub(hero.position), d = step.length();
      hero.position.addScaledVector(step, Math.min(1, 30 / 60 / Math.max(d, 0.01)));
    });
    assert.equal(missions.done, 1, missions.notice);
    assert.deepEqual(missions.won, [{ kind: 'kites', first: false }]);
    assert.ok(missions.caught >= 4 && missions.kite === null, `${missions.caught}`);
  }
  const { missions, run, start } = setup('pipas');
  start('kites');
  run(120);
  assert.deepEqual([missions.active, missions.done, missions.caught, missions.kite], [null, 0, 0, null]);
});
