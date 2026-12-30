import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DirectionalLight, InstancedMesh, Mesh, Scene, Vector3 } from 'three';
import { createCity } from './city.ts';
import { BRIDGE, createLayout, CURB, LAKE, random, SEA_BED, SEA_LEVEL } from './layout.ts';
import { RING, YGGDRASIL } from './asgard.ts';
import { createScenery } from './scenery.ts';
import { createPhysics, LIMITS } from './physics.ts';
import { BERTHS, buildSteamer } from './steamer.ts';
import { area, contains, bounds, intersect, planes, rect } from './polygon.ts';
import { LAKE_DEPTH, LAKE_LEVEL, waterLevel } from './water.ts';

const layout = createLayout();
const world = createPhysics(layout);
const s = layout.solids;
const R = 0.5, H = 1.9;
const at = (x: number, y: number, z: number) => new Vector3(x, y, z);

/** A free-standing building: nothing else within reach of its west wall or above its roof centre. */
const building = (() => {
  for (let i = 0; i < s.length; i += 6) {
    const [x0, y0, z0, x1, y1, z1] = s.slice(i, i + 6);
    if (layout.shapes.has(i) || y0 > 0.2 || y1 < 20 || x1 - x0 < 10) continue;
    const x = x0 + 1, z = z0 + 1;
    if (world.groundHeight(x, z, 500) === y1 && !world.collide(at(x0 - 2, 5, (z0 + z1) / 2), R, H)) return { x0, y1, z: (z0 + z1) / 2, roof: at(x, y1, z) };
  }
  throw new Error('no building found');
})();

test('spawn is clear, grounded and open towards -Z', () => {
  const p = world.spawn.clone();
  assert.equal(world.collide(p, R, H), null);
  assert.equal(world.groundHeight(p.x, p.z, p.y), p.y);
  const hit = world.raycast(p.clone().setY(p.y + 1.7), at(0, 0, -1), 2000);
  assert.ok(hit && hit.distance > 600, `view blocked at ${hit?.distance}`);
});

test('roofs are walkable and do not push', () => {
  const { roof } = building;
  assert.equal(world.groundHeight(roof.x, roof.z, roof.y + 5), roof.y);
  assert.ok(world.groundHeight(roof.x, roof.z, 3) < 1);
  for (const sink of [0, 0.39]) assert.equal(world.collide(at(roof.x, roof.y - sink, roof.z), R, H), null);
});

test('walls push outwards', () => {
  const p = at(building.x0 - 0.2, 5, building.z);
  const n = world.collide(p, R, H);
  assert.ok(n && n.x === -1);
  assert.ok(Math.abs(p.x - (building.x0 - R)) < 1e-6);
  assert.equal(p.y, 5);
});

test('undersides push down', () => {
  const p = new Vector3();
  let tested = 0;
  for (let i = 0; i < s.length && tested < 20; i += 6) {
    if (s[i + 1] < 20) continue;
    p.set((s[i] + s[i + 3]) / 2, s[i + 1] - H + 0.1, (s[i + 2] + s[i + 5]) / 2);
    const free = p.clone().setY(p.y - 0.2);
    if (world.collide(free, R, H) || Math.min(s[i + 3] - s[i], s[i + 5] - s[i + 2]) < 1) continue;
    assert.equal(world.collide(p, R, H)?.y, -1);
    tested++;
  }
  assert.ok(tested > 0);
});

test('collide leaves nobody inside a wall', () => {
  const rnd = random(5);
  let stuck = 0, moved = 0;
  for (let i = 0; i < 20000; i++) {
    const p = at(rnd() * 1140 - 570, rnd() * 60, rnd() * 2300 - 1150);
    if (world.collide(p, R, H)) moved++;
    const before = p.clone();
    world.collide(p, R, H);
    if (before.distanceTo(p) > 0.01) stuck++;
  }
  assert.ok(moved > 1000);
  assert.ok(stuck / moved < 0.01, `${stuck} of ${moved} unresolved`);
});

test('world limits pull back softly', () => {
  const p = at(LIMITS.x1 + 10, LIMITS.top + 10, 0);
  assert.ok(world.collide(p, R, H));
  assert.ok(p.x < LIMITS.x1 + 10 && p.x > LIMITS.x1 && p.y < LIMITS.top + 10);
});

test('raycast hits the expected faces and misses the sky', () => {
  const wall = world.raycast(at(building.x0 - 2, 5, building.z), at(1, 0, 0), 100)!;
  assert.ok(Math.abs(wall.distance - 2) < 1e-6);
  assert.deepEqual(wall.normal.toArray().map((v) => v + 0), [-1, 0, 0]);
  const roof = world.raycast(building.roof.clone().setY(440), at(0, -1, 0), 500)!;
  assert.ok(Math.abs(roof.point.y - building.y1) < 1e-6 && roof.normal.y === 1);
  assert.equal(world.raycast(at(0, 440, 0), at(0.6, 0.8, 0), 5000), null);
  assert.equal(world.raycast(at(0, 50, 290), at(0, -1, 0), 20), null);
  assert.ok(Math.abs(world.raycast(at(-5, 50, 290), at(0, -1, 0), 100)!.distance - 50) < 1e-6, 'ground');
});

test('raycast agrees with brute force', () => {
  const rnd = random(11);
  for (let k = 0; k < 400; k++) {
    const o = at(rnd() * 1300 - 650, 1 + rnd() * 200, rnd() * 2400 - 1200), d = at(rnd() - 0.5, rnd() * 0.6 - 0.3, rnd() - 0.5).normalize();
    let best = 900;
    for (let i = 0; i < s.length; i += 6) {
      let near = -Infinity, far = Infinity;
      for (let a = 0; a < 3; a++) {
        const t0 = (s[i + a] - o.getComponent(a)) / d.getComponent(a), t1 = (s[i + 3 + a] - o.getComponent(a)) / d.getComponent(a);
        near = Math.max(near, Math.min(t0, t1)); far = Math.min(far, Math.max(t0, t1));
      }
      for (const [nx, nz, e] of layout.shapes.has(i) ? planes(layout.shapes.get(i)!) : []) {
        const v = nx * d.x + nz * d.z, t = (e - nx * o.x - nz * o.z) / v;
        if (v < 0) near = Math.max(near, t); else far = Math.min(far, t);
      }
      if (near >= 0 && near <= far) best = Math.min(best, near);
    }
    const hit = world.raycast(o, d, 900)?.distance ?? 900;
    if (hit < best - 1e-6) assert.ok(o.y + d.y * hit < 0.001, 'only the ground may be nearer');
    else assert.ok(Math.abs(hit - best) < 1e-6);
  }
});

test('nothing taller than a kerb stands on a street', () => {
  const streets = layout.streets.map((r) => r.p), boxes = streets.map(bounds);
  for (let i = 0; i < s.length; i += 6) {
    if (s[i + 1] > 5 || s[i + 4] < 0.2) continue;
    const foot = layout.shapes.get(i) ?? rect(s[i], s[i + 2], s[i + 3], s[i + 5]);
    for (const [k, p] of streets.entries()) {
      const [x0, z0, x1, z1] = boxes[k];
      if (s[i] >= x1 || s[i + 3] <= x0 || s[i + 2] >= z1 || s[i + 5] <= z0) continue;
      const both = intersect(foot, p);
      assert.ok(!both.length || area(both) < 0.01, `solid ${i / 6} on a street`);
    }
  }
});

test('angled walls push, block rays and carry roofs along their real footprint', () => {
  let tested = 0;
  for (const [i, p] of layout.shapes) {
    const y0 = s[i + 1], y1 = s[i + 4];
    if (y0 > 0.2 || y1 < 9 || area(p) < 80) continue;
    planes(p).forEach(([nx, nz], k) => {
      const j = (k * 2 + 2) % p.length, x = (p[k * 2] + p[j]) / 2, z = (p[k * 2 + 1] + p[j + 1]) / 2;
      if (Math.abs(nx * nz) < 0.01 || Math.hypot(p[j] - p[k * 2], p[j + 1] - p[k * 2 + 1]) < 4 || world.collide(at(x + nx * 2, 5, z + nz * 2), R, H)) return;
      const q = at(x + nx * 0.2, 5, z + nz * 0.2), n = world.collide(q, R, H);
      assert.ok(n && n.distanceTo(at(nx, 0, nz)) < 1e-6 && Math.abs((q.x - x) * nx + (q.z - z) * nz - R) < 1e-6);
      const hit = world.raycast(at(x + nx * 2, 5, z + nz * 2), at(-nx, 0, -nz), 9)!;
      assert.ok(Math.abs(hit.distance - 2) < 1e-6 && hit.normal.distanceTo(at(nx, 0, nz)) < 1e-6);
      assert.ok(world.groundHeight(x - nx, z - nz, 500) >= y1 && world.groundHeight(x + nx, z + nz, 500) < 1);
      tested++;
    });
  }
  assert.ok(tested > 10, `${tested} walls`);
});

test('every large drawn solid collides', () => {
  let missing = 0, checked = 0;
  for (const { p, y0, y1, taper } of layout.prisms) {
    if (taper !== 1 || y1 - y0 < 2 || area(p) < 4 || y0 < -1) continue;
    const x = p.reduce((a, v, i) => (i % 2 ? a : a + v), 0) / (p.length / 2), z = p.reduce((a, v, i) => (i % 2 ? a + v : a), 0) / (p.length / 2);
    assert.ok(contains(p, x, z));
    checked++;
    if (!world.collide(at(x, (y0 + y1) / 2, z), 0.1, 0.5)) missing++;
  }
  assert.ok(checked > 3000 && missing === 0, `${missing} of ${checked}`);
});

test('bridges can be walked from the street to the middle of the river', () => {
  for (const { side, z } of layout.bridges) {
    let y = world.groundHeight(side * (BRIDGE.start - 3), z, 1);
    for (let x = BRIDGE.start - 3; x < 790; x += 0.25) {
      const next = world.groundHeight(side * x, z, y);
      assert.ok(Math.abs(next - y) <= 0.4, `step of ${next - y} at ${x}`);
      assert.equal(world.collide(at(side * x, next, z), R, H), null);
      y = next;
    }
    assert.equal(y, BRIDGE.top);
  }
});

test('the river is deep water whose surface and sea wall stop rays', () => {
  assert.equal(world.groundHeight(-650, 400, 10), SEA_BED);
  assert.equal(waterLevel(-650, 400), SEA_LEVEL);
  assert.equal(waterLevel(-300, 400), -Infinity);
  const hit = world.raycast(at(-700, -1, 400), at(1, 0, 0), 500)!;
  assert.ok(Math.abs(hit.distance - 125) < 1e-6 && hit.normal.x === -1);
  assert.equal(world.raycast(at(-700, 50, 400), at(0, -1, 0), 100)!.distance, 50 - SEA_LEVEL);
  // A diver's ray goes on to the bed, and out through the surface.
  assert.equal(world.raycast(at(-700, -3, 400), at(0, -1, 0), 100)!.distance, -3 - SEA_BED);
  assert.equal(world.raycast(at(-700, -3, 400), at(0, 1, 0), 100), null);
});

test('a diver cannot get under the island, and climbs out only from near the surface', () => {
  for (const y of [SEA_BED, -5, -2.65]) {
    const p = at(-574, y, 400), n = world.collide(p, R, H)!;
    assert.ok(n.x === -1 && Math.abs(p.x + 575 + R) < 1e-6, `at ${y}: ${p.x}`);
    assert.equal(world.groundHeight(-570, 400, y), SEA_BED);
  }
  assert.equal(world.groundHeight(-570, 400, 0), CURB);
  assert.equal(world.collide(at(-570, CURB, 400), R, H), null);
  // Piers are walls down to the bed.
  assert.ok(world.collide(at(-620, -6, -330), R, H));
});

test('the lake is a bowl of water in the park lawn', () => {
  const { x, z, rx } = LAKE;
  assert.equal(waterLevel(x, z), LAKE_LEVEL);
  assert.equal(waterLevel(x + rx + 1, z), -Infinity);
  assert.ok(Math.abs(world.groundHeight(x, z, 5) - (CURB - LAKE_DEPTH)) < 1e-9);
  // Walking in from the bank never meets a step or a wall, and no solid stands in the water.
  let y = world.groundHeight(x - rx - 3, z, 1);
  assert.equal(y, CURB);
  for (let px = x - rx - 3; px < x + rx + 3; px += 0.25) {
    const next = world.groundHeight(px, z, y);
    assert.ok(Math.abs(next - y) <= 0.1, `step of ${next - y} at ${px}`);
    assert.equal(world.collide(at(px, next, z), R, H), null);
    y = next;
  }
  assert.equal(y, CURB);
});

test('steaming manholes are common and lie on open asphalt', () => {
  const { steam, spawn, streets, cars, taxis } = layout;
  assert.ok(steam.length >= 120 && steam.length <= 200, `${steam.length} manholes`);
  assert.ok(steam.filter((m) => Math.hypot(m.x - spawn.x, m.z - spawn.z) < 150).length >= 4);
  for (const { x, y, z } of steam) {
    assert.ok(y === 0 && streets.some(({ p }) => contains(p, x, z)), `off the street at ${x}, ${z}`);
    assert.ok(![...cars, ...taxis].some((c) => Math.hypot(c.x - x, c.z - z) < 1.5
      || Math.abs((c.x - x) * Math.cos(c.turn) - (c.z - z) * Math.sin(c.turn)) < 1.5 && Math.hypot(c.x - x, c.z - z) < 3), `under a car at ${x}, ${z}`);
    for (let i = 0; i < s.length; i += 6) assert.ok(s[i + 4] < 0.01 || x < s[i] || x > s[i + 3] || z < s[i + 2] || z > s[i + 5] || (layout.shapes.has(i) && !contains(layout.shapes.get(i)!, x, z)), `solid over ${x}, ${z}`);
  }
});

test('layout is deterministic', () => {
  assert.deepEqual(createLayout(), layout);
  assert.notDeepEqual(createLayout(2).solids, layout.solids);
});

test('scene stays within budget', (t) => {
  const scene = new Scene();
  const start = performance.now();
  const city = createCity(scene);
  const ms = performance.now() - start;
  city.update(0.016, city.spawn);
  let draws = 0, triangles = 0;
  scene.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const g = o.geometry, n = (g.index ?? g.attributes.position).count / 3;
    draws++;
    triangles += n * (o instanceof InstancedMesh ? o.count : 1);
  });
  t.diagnostic(`${draws} meshes, ${Math.round(triangles)} triangles, ${s.length / 6} solids, ${Math.round(ms)} ms`);
  assert.ok(draws < 150 && triangles < 1_200_000 && ms < 1500);
});

test('cars stop the hero, carry him on the roof and brake for him', () => {
  const city = createCity(new Scene()), dry = createLayout().cars.find((c) => c.y === 0)!;
  const at = new Vector3(dry.x, 0, dry.z);
  city.update(0, at);
  assert.ok(city.groundHeight(dry.x, dry.z, 5) > 1.3);
  assert.equal(city.groundHeight(dry.x, dry.z, 0.5), 0);
  assert.ok(city.collide(at, 0.5, 1.9));
  assert.ok(Math.hypot(at.x - dry.x, at.z - dry.z) > 1);

  // A hero standing in a lane is never run over: nothing pushes him for a whole minute.
  const lane = createLayout().lanes.find((l) => !l.ramp && l.length > 400)!, hero = new Vector3(lane.x + lane.dx * 200, 0, lane.z + lane.dz * 200);
  city.update(0, hero);
  while (city.collide(hero.clone(), 0.5, 1.9)) hero.addScaledVector(new Vector3(lane.dx, 0, lane.dz), 1);
  let pushed = 0;
  for (let i = 0; i < 3600; i++) { city.update(1 / 60, hero); if (city.collide(hero.clone(), 0.5, 1.9)) pushed++; }
  assert.equal(pushed, 0);
});

test('people run from danger along the sidewalk, then calm down', () => {
  const { crowd, update } = createScenery(createLayout()), far = new Vector3(0, 0, 9999);
  const at = (p: (typeof crowd.people)[number]) => new Vector3(p.x + p.dx * p.way, 0, p.z + p.dz * p.way);
  const run = (seconds: number) => { for (let i = 0; i < seconds * 60; i++) update(1 / 60, far); };
  run(1);
  const calm = crowd.people.filter((p) => p.fear > 0);
  assert.equal(calm.length, 0);
  for (const side of [1, -1]) {
    const p = crowd.people.find((x) => x.length > 100 && Math.abs(x.way - x.length / 2) < 10 && x.fear === 0)!;
    const danger = at(p).add(new Vector3(p.dx * side * 6, 0, p.dz * side * 6)), start = at(p), before = at(p).distanceTo(danger);
    crowd.scare(danger, 15);
    const scared = crowd.people.filter((x) => x.fear > 0);
    assert.ok(scared.includes(p) && scared.length < crowd.people.length / 10);
    run(4);
    assert.ok(at(p).distanceTo(danger) > before + 14, `ran ${at(p).distanceTo(danger) - before} m`);
    assert.ok(Math.abs((at(p).x - start.x) * p.dz - (at(p).z - start.z) * p.dx) < 1e-6, 'stays on its strip');
    run(12);
    assert.equal(p.fear, 0);
    assert.ok(Math.abs(p.pace - p.speed) < 0.1, 'walks again');
  }
  crowd.scare(new Vector3(crowd.people[0].x, 80, crowd.people[0].z), 40);
  assert.equal(crowd.people.filter((p) => p.fear > 0).length, 0, 'too high to notice');
});

test('asgard is a walkable Norse ring fortress with places for every mission', () => {
  const realm = createLayout(1889, true), physics = createPhysics(realm);
  assert.deepEqual(createLayout(1889, true), realm);
  assert.equal(realm.lanes.length + realm.cars.length + realm.taxis.length + realm.bridges.length + realm.lamps.length, 0);
  assert.equal(physics.collide(physics.spawn.clone(), 0.5, 1.9), null);
  // On foot from the spawn out of the south gate, and along the rainbow bridge to its terrace.
  for (let z = 290; z < 600; z += 5) assert.ok(physics.groundHeight(0, z, 1) < 0.2 && !physics.collide(new Vector3(0, 0, z), 0.5, 1.9), `blocked at z=${z}`);
  for (let x = 560; x < 720; x += 5) assert.ok(Math.abs(physics.groundHeight(x, 0, 1) - 0.15) < 1e-6, `gap at x=${x}`);
  // Valhalla in the middle, the rampart round it and Yggdrasil above everything.
  assert.ok(physics.groundHeight(0, 0, 400) > 40);
  assert.ok(physics.groundHeight(RING.radius * Math.SQRT1_2, RING.radius * Math.SQRT1_2, 400) > 7);
  assert.ok(physics.groundHeight(YGGDRASIL.x, YGGDRASIL.z, 400) > 120);
  // Deliveries need flat decks between 8 and 60 m: the lookouts.
  let decks = 0;
  for (let x = -500; x <= 500; x += 5) for (let z = -500; z <= 500; z += 5) {
    const y = physics.groundHeight(x, z, 500);
    if (y >= 8 && y <= 60 && [[4, 0], [-4, 0], [0, 4], [0, -4]].every(([u, w]) => Math.abs(physics.groundHeight(x + u, z + w, 500) - y) <= 0.3)) decks++;
  }
  assert.ok(decks >= 20, `${decks} decks`);
  assert.doesNotThrow(() => createScenery(realm));
});

test('asgard keeps its roads, gates, start, rainbow bridge and lookouts clear', () => {
  const realm = createLayout(1889, true), physics = createPhysics(realm), { solids, shapes, streets, crafts } = realm;
  assert.equal(createLayout().crafts, null);
  for (const [kind, list] of Object.entries(crafts!)) assert.ok(list.length > 10, `${list.length} ${kind}`);
  for (let i = 0; i < solids.length; i += 6) {
    if (solids[i + 1] > 5 || solids[i + 4] < 0.21) continue;
    const foot = shapes.get(i) ?? rect(solids[i], solids[i + 2], solids[i + 3], solids[i + 5]);
    // Valhalla stands where the roads meet.
    for (const { p, along } of streets) if (along !== 'crossing') { const both = intersect(foot, p); assert.ok(!both.length || area(both) < 0.01, `solid ${i / 6} on a road`); }
  }
  for (let t = 120; t < 545; t += 3) for (const [x, z] of [[t, 0], [-t, 0], [0, t], [0, -Math.min(t, 450)]]) assert.equal(physics.collide(at(x, 0.2, z), R, H), null, `blocked at ${x}, ${z}`);
  for (let x = 560; x < 720; x += 3) for (const z of [-7, 0, 7]) assert.equal(physics.collide(at(x, 0.2, z), R, H), null, `bridge blocked at ${x}`);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [i, j] of [[110, 110], [110, 220], [220, 110], [110, 330], [330, 110]]) {
    const y = physics.groundHeight(sx * i, sz * j, 500);
    assert.ok(y >= 8 && !physics.collide(at(sx * i, y, sz * j), 4, H), 'free deck');
  }
});

test('people of asgard keep out of walls, rest, run from danger and calm down', () => {
  const realm = createLayout(1889, true), physics = createPhysics(realm), { crowd, update } = createScenery(realm), far = at(0, 0, 9999);
  const spot = (p: (typeof crowd.people)[number]) => at(p.x + p.dx * p.way, p.y, p.z + p.dz * p.way), run = (seconds: number) => { for (let i = 0; i < seconds * 30; i++) update(1 / 30, far); };
  for (const p of crowd.people) for (let t = 0; t <= p.length; t += p.stays ? 0.5 : 3) {
    const x = p.x + p.dx * t, z = p.z + p.dz * t;
    assert.equal(physics.collide(at(x, p.y + 0.1, z), 0.3, 1.6), null, `inside something at ${x}, ${z}`);
  }
  const locals = crowd.people.filter((p) => p.stays), within = (x0: number, z0: number, x1: number, z1: number) => locals.filter((p) => { const { x, z } = spot(p); return x > x0 && x < x1 && z > z0 && z < z1; }).length;
  assert.ok(within(-112, -62, 112, 62) > 40, 'round Valhalla');
  assert.ok(within(79, 79, 141, 141) > 8, 'in a yard');
  run(20);
  assert.ok(locals.some((p) => p.rest > 0) && locals.some((p) => p.pace > 1));
  const p = locals.find((o) => o.length > 20 && Math.abs(o.way - o.length / 2) < 3)!, danger = spot(p).add(at(p.dx * 3, 0, p.dz * 3)), before = spot(p).distanceTo(danger);
  crowd.scare(danger, 6);
  assert.ok(p.fear > 0);
  run(4);
  assert.ok(spot(p).distanceTo(danger) > before + 4, 'ran away');
  run(12);
  assert.ok(p.fear === 0 && p.pace <= p.speed + 0.1 && p.way >= 0 && p.way <= p.length, 'calm again, on the same path');
});

test('asgard stays within the budget of the city', (t) => {
  const realm = createLayout(1889, true), { group, update } = createScenery(realm);
  let most = 0, draws = 0;
  for (const [x, z] of [[0, 290], [0, 110], [110, 110], [0, 48], [0, -200], [-560, 0], [0, 1150]]) {
    update(0.016, at(x, 0, z));
    let triangles = 0;
    draws = 0;
    group.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      draws++;
      triangles += ((o.geometry.index ?? o.geometry.attributes.position).count / 3) * (o instanceof InstancedMesh ? o.count : 1);
    });
    most = Math.max(most, triangles);
  }
  t.diagnostic(`${draws} meshes, at most ${Math.round(most)} triangles, ${realm.prisms.length} prisms, ${realm.solids.length / 6} solids`);
  assert.ok(draws < 150 && most < 1_200_000);
});

test('a lower graphics level draws less of the city and drops the shadow map', () => {
  const scene = new Scene(), city = createCity(scene), sun = scene.children.find((o) => o instanceof DirectionalLight)!;
  const drawn = () => {
    city.update(0.016, city.spawn);
    let triangles = 0;
    scene.traverse((o) => { if (o instanceof InstancedMesh) triangles += ((o.geometry.index ?? o.geometry.attributes.position).count / 3) * o.count; });
    return triangles;
  };
  const full = drawn();
  city.detail!(0, 0.45);
  const light = drawn();
  assert.ok(light < full * 0.6, `${light} of ${full}`);
  assert.equal(sun.castShadow, false);
  city.detail!(1024, 1);
  // People and cars moved meanwhile, so the count comes back close, not equal.
  assert.ok(Math.abs(drawn() - full) < full * 0.02);
  assert.ok(sun.castShadow && sun.shadow.mapSize.x === 1024);
});

test('the ship with nobody in it is solid only at the berth where she lies', () => {
  const city = createPhysics(createLayout(1889)), down = new Vector3(0, -1, 0);
  const deck = (i: number) => city.raycast(new Vector3(BERTHS[i].x + 3, 60, BERTHS[i].z), down, 58)?.distance ?? Infinity;
  assert.deepEqual([deck(0), deck(1)], [Infinity, Infinity]);
  city.moor!(0);
  assert.ok(deck(0) < 55);
  assert.equal(deck(1), Infinity);
  city.moor!(1);
  assert.equal(deck(0), Infinity);
  assert.ok(deck(1) < 55);
  const { paint, lights } = buildSteamer();
  assert.ok((paint.attributes.position.count + lights.attributes.position.count) / 3 < 14000);
});
