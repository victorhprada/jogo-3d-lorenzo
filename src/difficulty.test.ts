import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Object3D, Scene, Vector3 } from 'three';
import type { Hero, Input, World } from './contracts.ts';
import { createCity } from './city/city.ts';
import { createCombat } from './combat/combat.ts';
import { attract, chooseLevel, level, LEVELS, loadLevel, setLevel, type LevelName } from './difficulty.ts';
import { createBeams } from './hero/beam.ts';
import { createRig } from './hero/model.ts';
import { createMotion, stepMotion } from './hero/movement.ts';
import { createMissions } from './missions/missions.ts';

const NAMES: LevelName[] = ['facil', 'medio', 'dificil'], DT = 1 / 60;
const idle: Input = { strafe: 0, forward: 0, up: false, down: false, boost: false, fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false };
const open: World = { spawn: new Vector3(), groundHeight: () => 0, collide: () => null, raycast: () => null, update() {} };
const north = new Vector3(0, 0, -1);
afterEach(() => setLevel('medio'));
/** The same measurement in each level, easiest first. */
const each = <T>(measure: () => T) => NAMES.map((name) => { setLevel(name); return measure(); });
const rises = ([a, b, c]: number[]) => assert.ok(a < b && b < c, `${a}, ${b}, ${c}`);

test('the middle level changes nothing', () => {
  const { safeDodge, magnet, recoil, ...factors } = LEVELS.medio;
  assert.ok(Object.values(factors).every((f) => f === 1) && !safeDodge && !magnet && !recoil);
});

test('the choice is remembered, and damaged or blocked storage never stops the game', () => {
  const use = (value: unknown) => Object.defineProperty(globalThis, 'localStorage', { value, configurable: true });
  let text: string | null = null;
  use({ getItem: () => text, setItem: (_: string, value: string) => { text = value; } });
  assert.equal(loadLevel(null), 'medio');
  assert.equal(loadLevel('facil'), 'facil');
  chooseLevel('dificil');
  assert.equal(level.name, 'dificil');
  assert.equal(loadLevel('facil'), 'dificil');
  chooseLevel('toString');
  assert.equal(level.name, 'dificil');
  text = 'constructor';
  assert.equal(loadLevel('nada'), 'medio');
  const blocked = () => { throw new Error('blocked'); };
  use({ getItem: blocked, setItem: blocked });
  chooseLevel('facil');
  assert.equal(level.name, 'facil');
  assert.equal(loadLevel('dificil'), 'dificil');
});

test('the harder the level, the slower the hero answers, dodges and recharges', () => {
  const step = (m: ReturnType<typeof createMotion>, input: Partial<Input>) => stepMotion(m, DT, { ...idle, ...input }, north, open);
  rises(each(() => { const m = createMotion(); let t = 0; while (m.velocity.length() < 8) { step(m, { forward: 1 }); t++; } return t; }));
  rises(each(() => { const m = createMotion(); let t = 1; step(m, { dodge: true }); do { step(m, { dodge: true }); t++; } while (m.dodgeWait > m.dodge && m.dodge > 0 || m.dodgeWait > 2 * DT); return t; }));
  rises(each(() => { const m = createMotion(); step(m, { dodge: true, strafe: 1 }); return -m.velocity.x; }));
  rises(each(() => createBeams(new Scene(), createRig(64)).reload.chest));
});

const city = createCity(new Scene());
function mission(kind: 'swarm' | 'heavy' | 'ferrugem') {
  const hero = { position: city.spawn.clone(), velocity: new Vector3(), shake: 0, dodge: 0, state: 'hover', pods: [new Object3D(), new Object3D()] } as unknown as Hero;
  const combat = createCombat(new Scene(), hero, city), missions = createMissions(new Scene(), hero, city, combat);
  hero.position.copy(missions.beacons.find((b) => b.kind === kind)!.position);
  missions.update(DT, true);
  return { hero, combat, missions };
}

test('the harder the level, the more an enemy takes', () => {
  rises(each(() => { const { combat, missions } = mission('heavy'), heavy = combat.foes.find((f) => f.wait <= 0 && f.radius > 3)!; let n = 0; while (missions.active) { heavy.hurt(1); missions.update(0, false); n++; } return n; }));
  rises(each(() => { const { missions } = mission('ferrugem'); let n = 0; while (missions.active) { missions.villains.boss.hurt(0.5); missions.update(0, false); n++; } return n; }));
});

test('only in the easy level a dodge lets attacks through', () => {
  const least = each(() => {
    const { hero, combat, missions } = mission('swarm');
    hero.position.y += 25;
    hero.dodge = 1;
    let shield = 1;
    for (let t = 0; t < 25; t += DT) { combat.update(DT, false, north); missions.update(DT, false); shield = Math.min(shield, missions.shield); }
    return shield;
  });
  assert.equal(least[0], 1);
  assert.ok(least[1] < 1 && least[2] < 1, String(least));
});

test('a near miss counts in the easy level only, but never behind the hero', () => {
  const combat = createCombat(new Scene(), { position: new Vector3(), velocity: new Vector3(), shake: 0, pods: [] } as unknown as Hero, open), drone = combat.drones[0];
  for (const d of combat.drones) d.wait = 1;
  drone.wait = 0;
  drone.position.set(drone.radius * 1.3, 0, -30);
  assert.deepEqual(each(() => combat.world.raycast(new Vector3(), north, 100)?.target === drone), [true, false, false]);
  setLevel('facil');
  assert.equal(combat.world.raycast(new Vector3(), north, 100)!.distance, 30);
  assert.equal(combat.world.raycast(new Vector3(), north.clone().negate(), 100), null);
});

test('in the easy level the view turns to the enemy near the sight, also across half a turn', () => {
  const foe = (x: number, y: number, z: number, visible = true, wait = 0) => ({ position: new Vector3(x, y, z), visible, wait, hurt() {} }), eye = new Vector3();
  const look = (yaw: number, foes: ReturnType<typeof foe>[]) => { const view = { yaw, pitch: 0 }; for (let i = 0; i < 120; i++) attract(view, eye, foes, DT); return view; };
  setLevel('facil');
  const view = look(0, [foe(3, 2, -30), foe(-1, 0, -30, false), foe(-1, 0, -30, true, 5)]);
  assert.ok(Math.abs(view.yaw - Math.atan2(-3, 30)) < 1e-3 && Math.abs(view.pitch - Math.asin(2 / Math.hypot(3, 2, 30))) < 1e-3);
  const turned = look(Math.PI - 0.05, [foe(1.5, 0, 30)]).yaw; // the enemy is just past half a turn
  assert.ok(Math.abs(turned - (Math.PI + Math.atan(0.05))) < 1e-3, String(turned));
  assert.deepEqual(look(0, [foe(30, 0, -30)]), { yaw: 0, pitch: 0 });
  setLevel('medio');
  assert.deepEqual(look(0, [foe(3, 2, -30)]), { yaw: 0, pitch: 0 });
});
