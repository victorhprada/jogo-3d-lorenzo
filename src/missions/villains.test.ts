import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Box3, MeshBasicMaterial, Object3D, Scene, Texture, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { Mesh } from 'three';
import type { Hero, Input } from '../contracts.ts';
import { createCity } from '../city/city.ts';
import { createLayout } from '../city/layout.ts';
import type { Layout } from '../city/layout.ts';
import { createPhysics } from '../city/physics.ts';
import { contains } from '../city/polygon.ts';
import { createRoads } from '../city/roads.ts';
import { createCombat } from '../combat/combat.ts';
import { createMotion, stepMotion } from '../hero/movement.ts';
import { createMissions, KINDS } from './missions.ts';
import { bodyParts, createBody, HAND_MADE, parentOf, rosterOf, TIDE, VILLAINS, walks } from './villain-body.ts';
import type { Act, Part, Villain } from './villain-body.ts';
import { SUN } from '../city/materials.ts';
import { BITES, EMBER, BURNT, CORE_HEALTH, CRACKED, CRATE, ABREAST, AWAKE, CALM, CURIOUS, DEEP, EMBRACE, EXPOSED, DIZZY, FILING, GUST, LURKING, LOCK, PLEA, RESTING, SCREECH, SHY, SPRAWLED, TANGLED, TREMOR, WARNING, TWIGS, LOSE, ADRIFT, HEALS, NAPS, OAR, PERCHED, REFLECTIONS, REAL, RETURNED, SEEK, SHELL, SIP, SPLASH, SPUN, TRACK, TURNS, WEAK_BACK, WHISK, WOUND, FALLEN, JERK, ASTONISHED, BURNING, NUGGETS, PALM, COMPANY, FELLED, MERCY, NEARBY, HEAVE, SEEING_STARS, BAREHEADED, SPINNING, LISTENING, REPLY, SPEECHLESS, HOP, HOP_TIME, UPENDED, COMBED, OFFER, OVER, TEETER, GROUNDED, CAPLESS, CATCHES, KNOTTED, BELLY, DAYBREAK, WATCH, SEATED_DOWN, VANITY, LIMELIGHT, PUFFED, UNDERNEATH, WEDGED, AT_TABLE, HEAP, UPRIGHT, SPRAWL, SACKFUL, GATHERING } from './villains.ts';
import { setLevel } from '../difficulty.ts';
import { BEAM_TIME, TICK } from '../hero/beam.ts';
import { STYLE } from '../hero/storm.ts';

// Node cannot open pictures: the textures of a model arrive blank, which is enough to measure it.
const noPictures = () => ({ name: 'EXT_texture_webp', loadTexture: async () => new Texture() });

const city = createCity(new Scene()), DT = 1 / 60;

function duel(kind: Villain) {
  const hero = { position: city.spawn.clone(), velocity: new Vector3(), shake: 0, state: 'hover', pods: [new Object3D(), new Object3D()] } as unknown as Hero;
  const combat = createCombat(new Scene(), hero, city), missions = createMissions(new Scene(), hero, city, combat, true, rosterOf(true, !TIDE.includes(kind))), { villains } = missions;
  const view = new Vector3(0, 0, -1);
  const run = (seconds: number, each: () => unknown = () => {}) => { for (let t = 0; t < seconds; t += DT) { combat.update(DT, false, view); missions.update(DT, false); if (each() === true) return true; } return false; };
  const beacon = missions.beacons.find((b) => b.kind === kind)!;
  hero.position.copy(beacon.position).z += 4; // the ground is clear and flat up to here
  missions.update(DT, true);
  assert.equal(missions.active, kind);
  return { hero, combat, missions, villains, run, view, beacon, boss: villains.boss };
}

/** Flies past the Boto, fast and close enough to take his hat. */
function gust({ hero, missions, villains }: ReturnType<typeof duel>) {
  const { position } = villains.boss, before = hero.position.clone();
  hero.position.copy(position).add(new Vector3(4, -1, 0));
  hero.velocity.set(0, 0, 60);
  for (let i = 0; i < 300 && !villains.hatless; i++) { missions.shield = 1; hero.position.copy(position).add(new Vector3(4, -1, 0)); missions.update(DT, false); }
  hero.velocity.set(0, 0, 0);
  hero.position.copy(before);
  assert.ok(villains.hatless, 'the hat stayed on');
}

/** Stands still until the Boitatá puts its fire out. */
function hush({ hero, missions, villains, run }: ReturnType<typeof duel>) {
  hero.velocity.set(0, 0, 0);
  assert.ok(run(20, () => { missions.shield = 1; return villains.unlit; }), 'it never lost sight of the hero');
}

/** Waits by the end of the tail of Jörmungandr, always on the move, until she bites it. */
function lure({ hero, missions, villains }: ReturnType<typeof duel>) {
  const before = villains.bites;
  for (let i = 0; i < 60 * 40 && missions.active && villains.bites === before; i++) { missions.shield = 1; hero.position.copy(villains.tail).y -= 1; hero.velocity.set(9, 0, 0); missions.update(DT, false); }
  hero.velocity.set(0, 0, 0);
  assert.equal(villains.bites, before + 1, 'she never bit it');
}

/** Stands before Nidhogg and steps aside when he bites, until his teeth are stuck in the ground. */
function jam({ hero, missions, villains, run, boss, beacon }: ReturnType<typeof duel>) {
  let side = 1, tries = 0, last = '';
  assert.ok(run(60, () => {
    missions.shield = 1;
    const x = Math.cos(boss.yaw), z = -Math.sin(boss.yaw), chest = hero.position.clone().setY(hero.position.y + 1.2);
    if (villains.act === 'aim' && last !== 'aim' && ++tries % 5 === 0) hero.position.copy(beacon.position).z += 4; // cornered: back to the open place
    last = villains.act;
    if (villains.act === 'aim') side = city.raycast(chest, new Vector3(x, 0, z), 8) ? -1 : 1; // the side without a wall
    if (villains.act === 'dash') { // runs, and the walls stop him as in the game
      hero.position.x += x * side * 16 * DT;
      hero.position.z += z * side * 16 * DT;
      city.collide(hero.position, 0.5, 1.8);
    }
    return villains.act === 'stun';
  }), `his teeth never got stuck: hero at ${hero.position.toArray().map(Math.round)}, burrow at ${villains.den.toArray().map(Math.round)}, ${villains.act}`);
}

/** Flies around Hrungnir, fast and close to the ground, until he climbs on his shield. */
function sneak({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  let angle = Math.atan2(hero.position.x - boss.feet.x, hero.position.z - boss.feet.z);
  assert.ok(run(40, () => {
    missions.shield = 1;
    angle += 1.6 * DT;
    hero.position.set(boss.feet.x + Math.sin(angle) * 12, boss.feet.y + 1, boss.feet.z + Math.cos(angle) * 12);
    hero.velocity.set(Math.cos(angle) * 19, 0, -Math.sin(angle) * 19);
    return villains.act === 'stun';
  }), 'he never looked down');
  hero.velocity.set(0, 0, 0);
}

/** Breaks every oar on one side of the Naglfar. */
function maim({ missions, villains }: ReturnType<typeof duel>, right = false) {
  for (const oar of right ? villains.oars.slice(3) : villains.oars.slice(0, 3)) oar.hurt(OAR * 2);
  missions.shield = 1;
  missions.update(DT, false);
  assert.equal(villains.act, 'stun', 'the ship goes on');
  missions.update(DT, false);
}

/** Goes to the warm side of Hel, or to the icy one. */
function sit({ hero, villains, boss }: ReturnType<typeof duel>, warm = true) {
  const s = villains.half * (warm ? 1 : -1);
  hero.position.set(boss.position.x + Math.cos(boss.yaw) * 9 * s, boss.position.y - 1, boss.position.z - Math.sin(boss.yaw) * 9 * s);
}

/** Lands beside a coffee and waits there, until Matinta Perera sits down to it. */
function treat({ hero, missions, villains, run }: ReturnType<typeof duel>, state = 'ground') {
  const { at } = villains.coffees.find((c) => c.full)!, before = hero.state;
  Object.assign(hero, { state }).position.copy(at).x += 2.5;
  hero.velocity.set(0, 0, 0);
  const sat = run(5, () => { missions.shield = 1; return villains.act === 'stun'; });
  hero.state = before;
  return sat;
}

/** Hits the briefcase of the Lobisomem until it opens. */
function spill({ missions, villains, run }: ReturnType<typeof duel>) {
  assert.ok(run(20, () => { missions.shield = 1; villains.bag.hurt(LOCK); return villains.act === 'stun'; }), 'the briefcase never opened');
}

/** Puts the hero on the back of the Mula sem Cabeça. */
function perch({ hero, boss }: ReturnType<typeof duel>) { hero.position.copy(boss.feet).y += 3.1; hero.velocity.set(0, 0, 0); }
function mount(fight: ReturnType<typeof duel>) {
  assert.ok(fight.run(20, () => { fight.missions.shield = 1; perch(fight); return fight.villains.act === 'stun'; }), 'she never calmed down');
  fight.hero.position.addScaledVector(new Vector3(Math.sin(fight.boss.yaw), 0, Math.cos(fight.boss.yaw)), 9);
}

/** Keeps his back to the Iara until she comes to see why. */
function ignore({ hero, missions, villains, run, boss, view }: ReturnType<typeof duel>) {
  assert.ok(run(60, () => { missions.shield = 1; view.subVectors(hero.position, boss.position).setY(0).normalize(); return villains.act === 'stun'; }), 'she never came');
}

/** Finds the Curupira in his bush. */
function seek({ missions, villains, run }: ReturnType<typeof duel>) {
  assert.ok(run(60, () => { missions.shield = 1; if (villains.lair >= 0) villains.bushes[villains.lair].hurt(TWIGS * 2); return villains.act === 'stun'; }), 'he was never found');
}

/** Dives into the ground beside Skrymir. */
function shakeBed({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  const diver = hero as { landed: number };
  assert.ok(run(30, () => { missions.shield = 1; hero.position.set(boss.feet.x + 6, boss.feet.y, boss.feet.z); diver.landed = 60; return villains.act === 'stun'; }), 'he never woke up');
  diver.landed = 0;
}

/** Runs with Hugi and stops at once. */
function outrun({ hero, missions, villains, run }: ReturnType<typeof duel>) {
  assert.ok(run(20, () => { missions.shield = 1; hero.velocity.set(40, 0, 0); return villains.beside > ABREAST; }), 'he never came along');
  run(DT * 2, () => { missions.shield = 1; hero.velocity.set(0, 0, 0); });
  assert.equal(villains.act, 'stun');
}

/** Waits for Elli on the ground. */
function hug({ hero, missions, villains, run }: ReturnType<typeof duel>) {
  const motion = hero as { state: string }, before = motion.state;
  motion.state = 'ground';
  assert.ok(run(60, () => { missions.shield = 1; hero.velocity.set(0, 0, 0); return villains.act === 'stun'; }), 'she never came');
  motion.state = before;
}

/** Hits the cat of Utgard. */
function shoo({ missions, villains, run }: ReturnType<typeof duel>) {
  assert.ok(run(30, () => { missions.shield = 1; return villains.cat.wait <= 0; }), 'no cat');
  villains.cat.hurt(1);
  assert.equal(villains.act, 'stun');
}

/** Does not do what the Cabra says. */
function disobey({ missions, villains, run }: ReturnType<typeof duel>) {
  assert.ok(run(60, () => { missions.shield = 1; return villains.act === 'stun'; }), 'she never changed the story');
}

/** Waits for the rope of the Vaqueiro, and flies off with it. */
function unseat({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  const away = new Vector3();
  assert.ok(run(60, () => {
    missions.shield = 1;
    if (villains.roped) { away.subVectors(hero.position, boss.position).setY(8).normalize(); hero.velocity.copy(away).multiplyScalar(JERK * 1.4); hero.position.addScaledVector(hero.velocity, DT); }
    return villains.act === 'stun';
  }), 'he never fell');
  hero.velocity.set(0, 0, 0);
  hero.position.copy(boss.feet).add(away.set(0, 2, 10));
}

/** Says no, thank you, to the Mãe do Ouro. */
function decline({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  const spot = hero.position.clone();
  assert.ok(run(60, () => { missions.shield = 1; hero.velocity.set(0, 0, 0); hero.position.copy(spot); if (villains.act === 'dash') hero.position.y += 40; else if (spot.distanceTo(boss.position) > 30) spot.copy(boss.feet).add(new Vector3(0, 2, 12)); return villains.act === 'stun'; }), 'she never came down');
  hero.position.copy(boss.feet).add(new Vector3(0, 2, 10));
}

/** Brings the Boi down, lands beside him, and does nothing. */
function applaud({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  if (villains.act !== 'stun') boss.hurt(9999);
  assert.ok(run(COMPANY + 1, () => { missions.shield = 1; hero.state = 'ground'; hero.velocity.set(0, 0, 0); hero.position.copy(boss.feet).add(new Vector3(0, 0, NEARBY - 3)); return !missions.active; }), 'he is still down');
}

/** Stands between the brothers, and leaves when they are already coming. */
function sandwich({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  const { brother } = villains;
  let since = 0;
  assert.ok(run(90, () => {
    missions.shield = 1;
    hero.velocity.set(0, 0, 0);
    since = villains.act === 'dash' ? since + DT : 0;
    hero.position.addVectors(boss.feet, brother.feet).multiplyScalar(0.5).y += since > HEAVE ? 12 : 0;
    return villains.act === 'stun';
  }), 'they never hit each other');
}

/** Goes round Baugi, `way` 1 the way the yaw grows, for some seconds or until his drill falls. */
function circle({ hero, missions, villains, run, boss }: ReturnType<typeof duel>, way: number, seconds: number) {
  let a = Math.atan2(hero.position.x - boss.feet.x, hero.position.z - boss.feet.z);
  return run(seconds, () => { missions.shield = 1; hero.velocity.set(0, 0, 0); a += way * 1.4 * DT; hero.position.set(boss.feet.x + Math.sin(a) * 11, boss.feet.y + 2, boss.feet.z + Math.cos(a) * 11); return villains.act !== 'dash'; });
}
function unscrew(fight: ReturnType<typeof duel>) {
  const { missions, villains, run } = fight;
  for (let i = 0; i < 12 && villains.act !== 'stun'; i++) { run(60, () => { missions.shield = 1; return villains.act === 'dash'; }); circle(fight, -villains.drift, SPINNING); }
  assert.equal(villains.act, 'stun', 'the drill never fell');
}

/** Gives the song of Gunnlöð back, pot by pot. */
function answer({ missions, villains, run }: ReturnType<typeof duel>) {
  assert.ok(run(60, () => { missions.shield = 1; return villains.waiting; }), 'she never sang');
  for (const i of [...villains.tune]) { villains.pots[i].hurt(1); run(0.3, () => { missions.shield = 1; }); }
  assert.equal(villains.act, 'stun', 'she did not listen');
}

const FORGET_AFTER = 18;
/** Three different blows in a row for Bragi. */
function surprise({ missions, villains, run, boss }: ReturnType<typeof duel>) {
  for (const by of ['axe', 'throw', 'thunder'] as const) { boss.hurt(1, by); run(0.5, () => { missions.shield = 1; }); }
  assert.equal(villains.act, 'stun', 'he had heard them all');
}

/** Leaves the Perna Cabeluda alone until she is at the top of a hop. */
function upend({ missions, villains, run, boss }: ReturnType<typeof duel>) {
  assert.ok(run(60, () => { missions.shield = 1; if (villains.aloft) boss.hurt(1); return villains.act === 'stun'; }), 'she never hopped');
}

/** Takes a pot of honey to the Comadre Fulozinha. */
function offer({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  assert.ok(run(30, () => {
    missions.shield = 1;
    hero.velocity.set(0, 0, 0);
    const pot = villains.honeys.find((c) => c.full);
    if (villains.gift) hero.position.copy(boss.feet).add(new Vector3(0, 1, OFFER - 2)); else if (pot) hero.position.copy(pot.at);
    return villains.act === 'stun';
  }), 'she never took it');
}

/** Stays above the Pisadeira until she has no tiles left. */
function rise({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  assert.ok(run(60, () => {
    missions.shield = 1;
    hero.velocity.set(0, 0, 0);
    hero.position.copy(boss.feet).add(new Vector3(9, OVER + 3, 0));
    return villains.act === 'stun';
  }), 'she never fell');
}

/** Brings the whirlwind of Romãozinho to the Saci. */
function sift({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  const { saci } = villains;
  assert.ok(run(90, () => {
    missions.shield = 1;
    hero.velocity.set(0, 0, 0);
    if (villains.act !== 'dash' && villains.act !== 'stun') boss.hurt(1);
    hero.position.copy(saci.feet).add(saci.feet.clone().sub(boss.feet).setY(0).normalize().multiplyScalar(8)).y += 12;
    return villains.act === 'stun';
  }), 'the Saci never caught him');
}

/** Waits for the net of Rán inside its hole. */
function slip({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  let frame = 0;
  assert.ok(run(90, () => {
    missions.shield = 1;
    hero.velocity.set(0, 0, 0);
    if (villains.act === 'dash') hero.position.copy(villains.net.at(14));
    else { const side = Math.floor(frame++ / 400) * 2; hero.position.copy(boss.feet).add(new Vector3(Math.sin(side) * 14, 3, Math.cos(side) * 14)); } // another side when this one is walled
    return villains.act === 'stun';
  }), 'the net was never empty');
}

/** Throws the ball for Garm until he lies down. */
function play({ missions, villains, run }: ReturnType<typeof duel>) {
  assert.ok(run(60, () => { missions.shield = 1; if (villains.act !== 'dash') villains.toy!.hurt(5); return villains.act === 'stun'; }), 'he never lay down');
}

/** Goes round the lanterns of Nótt until all three burn. */
function light({ hero, missions, villains, run }: ReturnType<typeof duel>) {
  assert.ok(run(60, () => {
    missions.shield = 1;
    hero.velocity.set(0, 0, 0);
    const next = villains.lamps.find((l) => l.lit <= 0);
    if (next) hero.position.copy(next.at).y += 1;
    return villains.act === 'stun';
  }), 'the mantle never opened');
}

/** Stands at the post of Surt until he sits down. */
function relieve({ hero, missions, villains, run }: ReturnType<typeof duel>) {
  assert.ok(run(60, () => { missions.shield = 1; hero.velocity.set(0, 0, 0); hero.position.copy(villains.post.at); return villains.act === 'stun'; }), 'he never sat down');
}

/** Stands behind a mirror of the Alamoa until her own light comes back to her. */
function reflect({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  assert.ok(run(90, () => {
    missions.shield = 1;
    hero.velocity.set(0, 0, 0);
    const { at } = villains.mirrors.reduce((a, b) => (a.at.distanceTo(boss.feet) < b.at.distanceTo(boss.feet) ? a : b));
    hero.position.copy(at).addScaledVector(new Vector3().subVectors(at, boss.feet).setY(0).normalize(), 2);
    return villains.act === 'stun';
  }), 'she never saw herself');
}

/** Walks away from Barba Ruiva, without a blow, until his beard is dry. */
function dry({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  const d = new Vector3();
  assert.ok(run(90, () => {
    missions.shield = 1;
    hero.velocity.set(0, 0, 0);
    d.subVectors(boss.feet, villains.puddle.at).setY(0);
    if (d.length() < 0.5) d.set(0, 0, 1);
    hero.position.copy(boss.feet).addScaledVector(d.normalize(), 7);
    return villains.act === 'stun';
  }), 'he never dried');
}

/** Stands on the lid that bubbles until Maria Caninana hits it with her head. */
function waitAt({ hero, missions, villains, run }: ReturnType<typeof duel>) {
  assert.ok(run(90, () => {
    missions.shield = 1;
    hero.velocity.set(0, 0, 0);
    const lid = villains.hatches.find((h) => h.shake > 0);
    if (lid) hero.position.copy(lid.at);
    return villains.act === 'stun';
  }), 'she never got stuck');
}

/** Waits for the Cobra Grande to open the door, and goes in. */
function board({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  assert.ok(run(90, () => {
    missions.shield = 1;
    hero.velocity.set(0, 0, 0);
    if (villains.act === 'dash') hero.position.copy(villains.doorstep);
    else hero.position.set(boss.feet.x, boss.feet.y + 1, boss.feet.z + 12);
    return villains.act === 'stun';
  }), 'nobody ever came in');
}

/** Goes to one side of Senhor Treze and to the other, until the tower falls. */
function wobble({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  let t = 0;
  assert.ok(run(40, () => {
    missions.shield = 1;
    t += DT;
    const a = Math.sin(t * 2) * 1.1;
    hero.velocity.set(0, 0, 0);
    hero.position.set(boss.feet.x + Math.sin(a) * 9, boss.feet.y + 3, boss.feet.z + Math.cos(a) * 9);
    return villains.act === 'stun';
  }), 'the tower never fell');
}

/** Stays on the other side of the nearest heap of snow, in peace, until Leppalúði slides into it. */
function scoot({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  assert.ok(run(60, () => {
    missions.shield = 1;
    const heap = villains.heaps.reduce((a, b) => (a.distanceTo(boss.feet) < b.distanceTo(boss.feet) ? a : b)), away = boss.feet.clone().sub(heap).setY(0).normalize();
    hero.velocity.set(0, 0, 0);
    hero.position.copy(boss.feet).addScaledVector(away, 9);
    hero.position.y += 3;
    return villains.act === 'stun';
  }), 'the sofa never got stuck');
}

/** Leads the Christmas Cat with blows on the ground, a few metres at a time, onto the nearest ice. */
function sparkle({ combat, missions, villains, run, boss }: ReturnType<typeof duel>) {
  assert.ok(run(40, () => {
    missions.shield = 1;
    const ice = villains.rinks.reduce((a, b) => (a.distanceTo(boss.feet) < b.distanceTo(boss.feet) ? a : b)), way = ice.clone().sub(boss.feet).setY(0), far = way.length(), at = boss.feet.clone().addScaledVector(way.normalize(), Math.min(far, 5));
    combat.world.struck!(at.setY(city.groundHeight(at.x, at.z, boss.feet.y + 2)));
    return villains.act === 'stun';
  }), 'he never slipped');
}

/** Fills the sack of Grýla, holds fire, goes round her and hits the patch. */
function unstitch({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  const ahead = (side: number) => { missions.shield = 1; hero.velocity.set(0, 0, 0); hero.position.copy(boss.feet).add(new Vector3(Math.sin(boss.yaw), 0, Math.cos(boss.yaw)).multiplyScalar(9 * side)); hero.position.y += 2; };
  assert.ok(run(20, () => { ahead(1); if (villains.act !== 'leap') boss.hurt(1); return villains.act === 'dash'; }), 'the sack never got full');
  run(0.5, () => ahead(-1));
  boss.hurt(1);
  assert.equal(villains.act, 'stun', 'the patch held');
}

/** Stands without armour before the Old Lady of the Iron Wood when she pulls. */
function undress({ hero, missions, villains, run }: ReturnType<typeof duel>) {
  assert.ok(run(60, () => { missions.shield = 1; hero.velocity.set(0, 0, 0); hero.suited = villains.act !== 'dash'; return villains.act === 'stun'; }), 'she never pulled');
  hero.suited = true;
}

/** Keeps away from the sun, before Alvíss, until his feet are stone, and then goes behind him. */
function sunstroke({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  const flat = Math.hypot(SUN.x, SUN.z), by = (d: number) => { hero.velocity.set(0, 0, 0); hero.position.set(boss.feet.x + (SUN.x / flat) * d, boss.feet.y + 2, boss.feet.z + (SUN.z / flat) * d); };
  assert.ok(run(30, () => { missions.shield = 1; if (villains.act !== 'leap') by(-11); return villains.act === 'stun'; }), 'his feet never set');
  by(9);
  missions.update(0, false);
}

/** Bursts a barrel beside Logi, wherever it stood. */
function soak({ missions, villains, run, boss }: ReturnType<typeof duel>) {
  assert.ok(run(20, () => { missions.shield = 1; return villains.act !== 'leap' && villains.barrels.some((c) => c.wait <= 0); }), 'no water');
  const barrel = villains.barrels.find((c) => c.wait <= 0)!;
  barrel.feet.copy(boss.feet).x += 4;
  barrel.position.copy(barrel.feet).y += 1;
  barrel.hurt(99);
  assert.equal(villains.act, 'stun', 'he stays dry');
}

/** Waits ahead of Sköll, on his way, until he notices. */
function startle({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  assert.ok(run(8, () => {
    missions.shield = 1;
    hero.velocity.set(0, 0, 0);
    hero.position.copy(boss.position).add(new Vector3(Math.sin(boss.yaw) * 12, -1, Math.cos(boss.yaw) * 12));
    return villains.act === 'stun';
  }), 'he never looked ahead');
}

/** Stops every clock around the Cuca and keeps quiet until she yawns. */
function lull({ hero, missions, villains, run }: ReturnType<typeof duel>) {
  const before = villains.naps;
  hero.fired = false;
  for (const c of villains.cores) if (c.wait <= 0) c.hurt(99);
  assert.ok(run(9, () => { missions.shield = 1; return !missions.active || villains.naps > before; }), 'she never yawned');
}
/** Waits in sight of the Mapinguari until the hour comes and his belly opens at somebody. */
function alarm({ hero, missions, villains, run, boss }: ReturnType<typeof duel>) {
  const eye = boss.feet.clone(), way = eye.clone();
  const before = () => {
    for (let i = 0; i < 16; i++) {
      const a = boss.yaw + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI / 8;
      eye.copy(boss.feet).setY(boss.feet.y + 2.75);
      way.set(Math.sin(a), 0, Math.cos(a));
      if (i < 15 && city.raycast(eye, way, 14)) continue;
      hero.velocity.set(0, 0, 0);
      hero.position.set(boss.feet.x + way.x * 12, boss.feet.y + 2, boss.feet.z + way.z * 12);
      return;
    }
  };
  run(40, () => { missions.shield = 1; if (villains.act !== 'leap') before(); return villains.act === 'stun'; });
  assert.equal(villains.act, 'stun', 'the alarms never rang');
  run(1.5, () => { missions.shield = 1; return Math.abs(Math.sin((Math.atan2(hero.position.x - boss.feet.x, hero.position.z - boss.feet.z) - boss.yaw) / 2)) < 0.3; });
}
/** Goes right up to the Bicho-Papão, or keeps away from him, until his size has changed. */
function meet({ hero, missions, villains, run, boss }: ReturnType<typeof duel>, away = 7) {
  run(4, () => { missions.shield = 1; return villains.act === 'walk'; }); // after his entrance
  hero.position.copy(boss.feet).x += away;
  // Up close, he finishes his blow before he gives up.
  run(away < 10 ? 5 : 1, () => { missions.shield = 1; hero.position.copy(boss.feet).x += away; return away < 10 && villains.grown < REAL && villains.act === 'stun'; });
}

const models: Record<string, { file: { length: number }; parts: Part[] }> = Object.fromEntries(await Promise.all(VILLAINS.map(async (name) => {
  if (HAND_MADE[name]) return [name, { file: '', parts: bodyParts(HAND_MADE[name]!()) }];
  const file = readFileSync(new URL(`../../public/modelos/${name}.glb`, import.meta.url));
  return [name, { file, parts: bodyParts((await new GLTFLoader().register(noPictures).parseAsync(new Uint8Array(file).buffer, '')).scene) }];
})));

for (const name of VILLAINS) test(`the ${name} model is light, stands on its feet and keeps together in every pose`, (t) => {
  const { file, parts } = models[name], names = parts.map((p) => p.name);
  const triangles = parts.reduce((n, p) => n + p.geometry.index!.count / 3, 0);
  t.diagnostic(`${triangles} triangles, ${parts.length} parts, ${Math.round(file.length / 1024)} kB`);
  // Noel, the star of the special, is sculpted in more detail; he is only downloaded in December.
  assert.ok(name === 'noel' ? triangles < 60_000 && file.length < 2_300_000 : triangles < 12_000 && file.length < 600_000);
  for (const part of ['quadril', 'tronco', 'cabeca', ...(['boitata', 'jormungandr', 'nidhogg'].includes(name) ? ['mandibula', 'rolo', 'gomo'] : ['braco-e', 'braco-d', 'antebraco-e', 'antebraco-d'])]) assert.ok(names.includes(part), part);
  for (const p of names) if (p !== 'quadril') assert.ok(names.includes(parentOf(p)), `${p} hangs from ${parentOf(p)}`);
  for (const { geometry, name: part } of parts) for (const key of ['position', 'normal', 'color', 'aMat']) assert.ok(geometry.attributes[key].array.every(Number.isFinite), `${part} ${key}`);
  const body = createBody(name, 2, new MeshBasicMaterial());
  body.dress(parts);
  const box = new Box3().setFromObject(body.object, true);
  assert.ok(box.min.y > -0.1 && box.min.y < 0.2 && box.max.y > 3.6 && box.max.y < 5.2, `${box.min.y} to ${box.max.y}`);
  for (const act of ['idle', 'walk', 'fly', 'aim', 'strike', 'dash', 'leap', 'stun', 'down'] as Act[]) {
    for (let k = 0; k <= 20; k++) body.pose(act, 0.05, k / 20, 7);
    const size = new Box3().setFromObject(body.object, true).getSize(new Vector3());
    assert.ok([size.x, size.y, size.z].every((v) => v > 0.5 && v < 8), `${act}: ${size.toArray()}`);
  }
});

for (const [name, fish] of [...VILLAINS.map((v) => [v, false] as const), ['boto', true] as const, ['matinta', true] as const]) test(`${name}${!fish ? '' : name === 'boto' ? ' without his hat' : ' as an owl'} neither sinks into the ground nor floats over it in any pose`, () => {
  const { parts } = models[name], wrong: string[] = [], point = new Vector3();
  // A third of the points is plenty, and much faster on Noel.
  const lows = (body: ReturnType<typeof createBody>) => {
    body.object.updateMatrixWorld(true);
    const found = new Map<string, number>();
    body.object.visible = true;
    body.object.traverseVisible((o) => {
      const part = parts.find((p) => p.geometry === (o as Mesh).geometry);
      if (!part) return;
      const { position } = part.geometry.attributes;
      let low = Infinity;
      for (let i = 0; i < position.count; i += 3) low = Math.min(low, point.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld).y);
      found.set(part.name, low);
    });
    return found;
  };
  const stands: Act[] = fish ? [] : walks(name) ? ['idle', 'walk', 'aim', 'strike', 'stun', 'down'] : ['down'];
  for (const act of ['idle', 'walk', 'fly', 'aim', 'strike', 'dash', 'leap', 'stun', 'down'] as Act[]) {
    if (act === 'walk' && !walks(name) || act === 'fly' && walks(name)) continue;
    const body = createBody(name, 1, new MeshBasicMaterial()), length = act === 'down' ? 2.8 : 1.4;
    body.dress(parts);
    if (fish) { if (name === 'boto') body.hatless(true); else body.owl(true); }
    for (let k = 0; k < 30; k++) body.pose('idle', DT);
    for (let time = 0, k = 0; time < length; time += DT, k++) {
      body.pose(act, DT, time / length, act === 'walk' ? 7 / 2.6 : 0);
      if (k % 6) continue;
      const found = lows(body), low = Math.min(...found.values());
      for (const [part, y] of found) if (y < -0.03) wrong.push(`${act} at ${time.toFixed(1)} s: ${part} ${y.toFixed(2)}`);
      if (stands.includes(act) && time > length / 2 && low > 0.05) wrong.push(`${act} at ${time.toFixed(1)} s: floats ${low.toFixed(2)}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('each villain waits in its own quarter of the island, and Noel near the hero, only at Christmas', () => {
  const hero = { position: city.spawn.clone(), velocity: new Vector3(), shake: 0, pods: [] } as unknown as Hero;
  for (let i = 0; i < 5; i++) {
    const { beacons } = createMissions(new Scene(), hero, city, createCombat(new Scene(), hero, city), i % 2 === 0);
    const noel = beacons.filter((b) => b.kind === 'noel');
    assert.equal(noel.length, i % 2 === 0 ? 1 : 0);
    if (noel.length) { const d = Math.hypot(noel[0].position.x - hero.position.x, noel[0].position.z - hero.position.z); assert.ok(d > 100 && d < 425, `${d} m away`); }
    const quarters = rosterOf(false, false).map((v) => { const own = beacons.filter((b) => b.kind === v); assert.equal(own.length, 1); return `${Math.sign(own[0].position.x)} ${Math.sign(own[0].position.z)}`; });
    assert.equal(new Set(quarters).size, 4);
  }
});

for (const kind of VILLAINS) test(`${kind} hurts an idle hero but never gets lost or stuck in walls`, () => {
  const { hero, missions, villains, run, boss, beacon } = duel(kind), before = beacon.position.clone();
  let least = 1, far = 0;
  const lost = run(100, () => {
    if (!missions.active) return true;
    least = Math.min(least, missions.shield);
    far = Math.max(far, boss.position.distanceTo(hero.position));
    if (!walks(kind)) assert.equal(city.collide(boss.position.clone().setY(boss.position.y - 1), 0.8, 2), null);
    else if (villains.act !== 'leap') assert.ok(boss.position.y > (kind === 'papao' ? 1 : 2.5));
    return false;
  });
  assert.ok(least < 0.8, `shield never fell below ${least}`);
  assert.ok(far < 175, `${far} m away`);
  if (lost) assert.ok(missions.done === 0 && beacon.position.equals(before), 'the villain waits for another try');
});

for (const kind of VILLAINS) test(`the hero cannot go through ${kind}, waiting or fighting`, () => {
  const { hero, combat, missions, villains, boss } = duel(kind), body = combat.solids.find((s) => s.object.name === kind)!;
  const p = body.object.position, gap = () => Math.hypot(hero.position.x - p.x, hero.position.z - p.z);
  for (const fighting of [true, false]) {
    if (!fighting) missions.update(DT, true); // the button also quits
    missions.update(0, false);
    assert.ok(body.object.visible);
    for (const [state, boost, y] of [['ground', false, 0], ['hover', false, 1], ['flight', true, 1.5]] as const) for (const [x, z] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const motion = Object.assign(createMotion(), { state, position: hero.position }), aim = new Vector3(-x, 0, -z);
      hero.position.set(p.x + x * 3.5, p.y + y, p.z + z * 3.5);
      if (state === 'ground') hero.position.y = combat.world.groundHeight(hero.position.x, hero.position.z, p.y + 1);
      const low = hero.position.y + 1.9 < p.y; // the ones who hover leave room under them
      let touched = false;
      for (let t = 0; t < 1; t += DT) {
        stepMotion(motion, DT, { forward: 1, strafe: 0, up: false, down: false, boost } as Input, aim, combat.world);
        touched ||= gap() < boss.radius + 0.05;
        if (!low) assert.ok(gap() > boss.radius - 0.01 || hero.position.y >= p.y + body.height - 0.01, `${state}: ${gap()} m`);
      }
      if (!low) assert.ok(touched, `${state} never got there`);
    }
    // From above, the head holds the hero.
    const fall = Object.assign(createMotion(), { state: 'jump', position: hero.position });
    hero.position.set(p.x, p.y + body.height + 3, p.z);
    for (let t = 0; t < 2; t += DT) stepMotion(fall, DT, { forward: 0, strafe: 0, up: false, down: false } as Input, new Vector3(0, 0, -1), combat.world);
    assert.equal(fall.state, 'ground');
    assert.ok(Math.abs(hero.position.y - p.y - body.height) < 0.01);
  }
  assert.equal(villains.health, null);
});

test('the wave of Ferrugem passes under a flying hero, and his furnace takes double damage', () => {
  const { hero, missions, villains, run, boss } = duel('ferrugem');
  const health = () => Math.round(villains.health! * boss.full);
  // He starts looking at the hero, so his back is on the other side.
  boss.hurt(10);
  assert.equal(health(), boss.full - 10);
  hero.position.addScaledVector(boss.position.clone().sub(hero.position).setY(0), 2);
  missions.update(0, false);
  boss.hurt(10);
  assert.equal(health(), boss.full - 10 - 10 * WEAK_BACK);
  // Low flight keeps him stomping: nothing of it reaches the hero.
  const ground = hero.position.y;
  let stomps = 0, last = '';
  run(12, () => { hero.position.y = ground + 5; if (last === 'strike' && villains.act === 'stun') stomps++; last = villains.act; });
  assert.ok(stomps > 0);
  assert.equal(missions.shield, 1);
});

test('the ice of Thrym only cracks after he hits the ground, and only from the front', () => {
  const { hero, missions, villains, run, boss } = duel('thrym'), health = () => Math.round(villains.health! * boss.full);
  boss.hurt(10);
  assert.equal(health(), boss.full - 10, 'closed at the start');
  assert.ok(run(20, () => { missions.shield = 1; return villains.act === 'stun'; }), 'he never cracked');
  assert.match(missions.objective, /rachou/);
  boss.hurt(10);
  assert.equal(health(), boss.full - 10 - 10 * CRACKED);
  hero.position.addScaledVector(boss.position.clone().sub(hero.position).setY(0), 2);
  missions.update(0, false);
  boss.hurt(10);
  assert.equal(health(), boss.full - 20 - 10 * CRACKED, 'his back is whole');
  assert.ok(run(5, () => { missions.shield = 1; return villains.act !== 'stun'; }), 'it freezes again');
});

test('the villains of Asgard never leave it, and those of the tide never go there', () => {
  for (const name of TIDE) assert.ok(rosterOf(false, false).includes(name) && !rosterOf(true, true).includes(name));
  for (const name of ['thrym', 'thjazi', 'loki', 'fenrir', 'nidhogg', 'hrungnir', 'hrym', 'hel', 'skoll', 'logi', 'alviss', 'velha', 'gryla', 'gato', 'leppa', 'treze', 'surt', 'nott', 'garm', 'ran', 'bragi', 'gunnlod', 'baugi', 'anoes', 'utgarda', 'elli', 'hugi', 'skrymir'] as const) {
    assert.ok(rosterOf(true, true).includes(name));
    assert.ok(!rosterOf(true, false).includes(name));
  }
});

test('the wings of Thjazi only burn when he dives by a fire, and then he takes more', () => {
  const { hero, missions, villains, run, boss } = duel('thjazi'), health = () => Math.round(villains.health! * boss.full), high = hero.position.y + 16;
  assert.ok(villains.fires.filter((f) => f.lit).length >= 2, 'fires to choose from');
  // Far above the fires, dives do nothing to him. They go 16 m past the hero, so he has to be well over that.
  let dives = 0, last = '';
  run(40, () => { missions.shield = 1; hero.position.y = high + 24; if (villains.act === 'dash' && last !== 'dash') dives++; last = villains.act; assert.ok(!villains.burning); });
  assert.ok(dives > 1, `${dives} dives`);
  const before = health();
  boss.hurt(10);
  assert.equal(health(), before - 10);
  // A fire may stand close to a wall, out of reach of a dive: the hero moves on to the next one, as a player would.
  const lit = villains.fires.filter((f) => f.lit);
  assert.ok(lit.some((fire) => run(40, () => { missions.shield = 1; hero.position.copy(fire.at).x += 2; return villains.burning; })), 'he never burnt');
  assert.equal(villains.act, 'stun');
  boss.hurt(10);
  assert.equal(health(), before - 10 - 10 * BURNT);
  assert.ok(run(6, () => { missions.shield = 1; return !villains.burning; }), 'the fire goes out');
});

test('a flying villain gets away from the wall that stopped its dive', () => {
  for (const kind of ['thjazi', 'vespeira'] as const) for (let i = 0; i < 6; i++) {
    const { hero, combat, missions, villains, run, boss } = duel(kind);
    // Pressed against the nearest wall, closer than it ever flies by itself.
    const at = boss.position.clone().setY(hero.position.y + 6), way = new Vector3();
    const walls = Array.from({ length: 16 }, (_, k) => { way.set(Math.cos(k * Math.PI / 8), 0, Math.sin(k * Math.PI / 8)); const hit = city.raycast(at, way, 200); return hit && { way: way.clone(), distance: hit.distance }; }).filter((w) => !!w).sort((a, b) => a.distance - b.distance);
    if (!walls.length) continue;
    boss.position.copy(at).addScaledVector(walls[0].way, walls[0].distance - 1.4);
    hero.position.copy(boss.position).addScaledVector(walls[0].way, -12);
    const from = boss.position.clone();
    assert.ok(combat.blocked(from, 2));
    assert.ok(run(12, () => { missions.shield = 1; return villains.act !== 'stun' && boss.position.distanceTo(from) > 6; }), `${kind} is stuck`);
  }
});

test('a flying villain finds its way over the building that hides the hero', () => {
  let tried = 0;
  for (const kind of ['thjazi', 'vespeira'] as const) for (let i = 0; i < 4; i++) {
    const { hero, combat, missions, villains, run, boss } = duel(kind), at = hero.position.clone().setY(hero.position.y + 6), way = new Vector3(), there = new Vector3();
    // A building nearby with room for the hero right behind it.
    search: for (let k = 0; k < 32; k++) {
      way.set(Math.cos(k * Math.PI / 16), 0, Math.sin(k * Math.PI / 16));
      const wall = city.raycast(at, way, 60);
      if (!wall) continue;
      boss.position.copy(at).addScaledVector(way, wall.distance - 2.3);
      if (combat.blocked(boss.position, 2)) continue;
      for (let far = 12; far < 34; far += 2) {
        there.copy(boss.position).addScaledVector(way, far).setY(hero.position.y);
        if (combat.blocked(there.clone().setY(there.y + 2), 1) || !city.raycast(boss.position, way, far)) continue;
        // Not a tower, and with open sky over the hero.
        if (city.raycast(boss.position.clone().setY(there.y + 60), way, far) || city.raycast(there.clone().setY(there.y + 1), new Vector3(0, 1, 0), 60)) continue;
        hero.position.copy(there);
        tried++;
        assert.ok(run(40, () => { missions.shield = 1; hero.position.copy(there); return villains.act === 'dash'; }), `${kind} never dives`);
        break search;
      }
    }
  }
  assert.ok(tried, 'a building to hide behind');
});

test('Loki borrows two faces, and only their weak spots tear the mask off', () => {
  const { hero, missions, villains, run, boss } = duel('loki'), ground = hero.position.y, seen = new Set<string>();
  boss.hurt(10);
  assert.equal(boss.health, boss.full - 10, 'he starts as himself');
  assert.ok(run(10, () => { missions.shield = 1; return villains.form === 'thrym'; }), 'no mask');
  boss.hurt(50);
  assert.equal(boss.health, boss.full - 10, 'blows go through a mask');
  assert.ok(run(25, () => { missions.shield = 1; hero.position.y = ground; return villains.act === 'stun' && villains.form === 'thrym'; }), 'Thrym never cracked');
  boss.hurt(1);
  assert.equal(villains.form, 'loki');
  boss.hurt(10);
  assert.equal(boss.health, boss.full - 20);
  // Whoever finds nothing out still sees his face now and then.
  let shown = 0, last = '';
  run(110, () => { missions.shield = 1; seen.add(villains.form); if (villains.form === 'loki' && last !== 'loki') shown++; last = villains.form; });
  assert.deepEqual([...seen].sort(), ['loki', 'thjazi', 'thrym']);
  assert.ok(shown >= 2, `${shown} times`);
});

test('blows get lost in the feathers of Matinta Perera, but she sits down with whoever lands beside a coffee', () => {
  const fight = duel('matinta'), { hero, missions, villains, run, boss } = fight, away = hero.position.clone();
  const served = () => villains.coffees.filter((c) => c.full).length, hit = () => { const before = boss.health; boss.hurt(1); return Math.round((before - boss.health) * 1000) / 1000; };
  assert.ok(served() >= 3, `${served()} coffees`);
  for (const { at, full } of villains.coffees) if (full) assert.ok(Math.abs(city.groundHeight(at.x + 3, at.z, at.y + 1) - at.y) < 0.31, 'room for the hero');
  assert.equal(hit(), 0);
  assert.ok(!treat(fight, 'hover'), 'to hover over the table is bad manners');
  assert.equal(hit(), 0);
  for (let left = served(); left > 0; left--) {
    assert.ok(treat(fight), 'she never came down');
    missions.update(0, false);
    assert.match(missions.objective, /café/);
    assert.equal(hit(), 1);
    assert.ok(villains.coffees.some((c) => c.full && c.at.distanceTo(boss.feet) < 3), 'by the table');
    hero.position.copy(away).y += 25;
    assert.ok(run(SIP * 1.5, () => { missions.shield = 1; return villains.act !== 'stun'; }), 'she drinks for ever');
    assert.equal(hit(), 0, 'she is an owl again');
    assert.ok(served() === left - 1 || left === 1 && served() >= 3, `${served()} left, and new ones when the last is over`);
  }
});

test('the belly of the Mapinguari only opens on the hour, pulls the hero in and only takes blows from the front', () => {
  const fight = duel('mapinguari'), { hero, missions, villains, run, boss } = fight, hit = () => { const before = boss.health; boss.hurt(1); return Math.round((before - boss.health) * 1000) / 1000; };
  assert.equal(hit(), 0, 'fur');
  const start = villains.hour;
  run(3, () => { missions.shield = 1; return false; });
  assert.ok(villains.hour > start && villains.hour < 1);
  alarm(fight);
  assert.equal(villains.act, 'stun');
  assert.equal(hit(), 1);
  missions.update(0, false);
  assert.match(missions.objective, /abriu/);
  hero.velocity.set(0, 0, 0);
  const inwards = boss.position.clone().sub(hero.position);
  missions.update(1 / 60, false);
  assert.ok(hero.velocity.dot(inwards) > 0, 'he breathes in');
  hero.position.x -= Math.sin(boss.yaw) * 24; hero.position.z -= Math.cos(boss.yaw) * 24;
  missions.update(1 / 60, false);
  assert.equal(hit(), 0, 'his back');
  hero.position.set(boss.feet.x + Math.sin(boss.yaw) * 3.5, boss.feet.y + 1.5, boss.feet.z + Math.cos(boss.yaw) * 3.5);
  missions.shield = 1;
  missions.update(1 / 60, false);
  assert.ok(missions.shield < 0.9, 'too close: a bite');
  assert.ok(run(9, () => { missions.shield = 1; return villains.act !== 'stun'; }));
  assert.ok(villains.hour < 0.1);
  assert.equal(hit(), 0);
});

test('the Lobisomem sidesteps every blow until his briefcase bursts, and then he is too busy', () => {
  const { missions, villains, run, boss, hero } = duel('lobisomem'), { full } = boss, { bag } = villains;
  run(10, () => { missions.shield = 1; boss.hurt(1); });
  assert.equal(boss.health, full);
  // A scratch now and then is not enough: he mends it.
  for (let i = 0; i < 14; i++) { bag.hurt(1); run(1.5, () => { missions.shield = 1; }); }
  assert.notEqual(villains.act, 'stun');
  assert.ok(bag.position.distanceTo(boss.position) > 1.8, 'the case hides behind him');
  spill({ missions, villains, run, boss, hero } as ReturnType<typeof duel>);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(FILING + 1, () => { missions.shield = 1; return villains.act !== 'stun'; }));
  assert.ok(bag.wait <= 0, 'he forgot his briefcase');
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('blows only feed the fire of the Mula sem Cabeça: she wants company on her back', () => {
  const fight = duel('mula'), { hero, missions, villains, run, boss } = fight, { full } = boss;
  run(12, () => { missions.shield = 1; boss.hurt(1); });
  assert.equal(boss.health, full);
  assert.notEqual(villains.act, 'stun');
  // Passing over her now and then is not company.
  for (let i = 0; i < 6; i++) { run(0.4, () => { missions.shield = 1; perch(fight); }); run(2, () => { missions.shield = 1; hero.position.set(boss.feet.x + 14, boss.feet.y + 6, boss.feet.z); }); }
  assert.notEqual(villains.act, 'stun');
  // Once up there she carries him along; he does nothing else.
  const last = boss.feet.clone();
  let put = false, far = 0;
  assert.ok(run(20, () => { missions.shield = 1; if (villains.act === 'walk' && !put) { perch(fight); put = true; } far += last.distanceTo(boss.feet); last.copy(boss.feet); return villains.act === 'stun'; }), 'she threw him off');
  assert.ok(far > 8, 'she stood still with somebody on her back');
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  hero.position.x += 20;
  assert.ok(run(CALM + 1, () => { missions.shield = 1; return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('the Iara sings for whoever looks, and comes out of the water for whoever does not', () => {
  const fight = duel('iara'), { hero, missions, villains, run, boss, view } = fight, { full } = boss, away = new Vector3();
  const look = (sign: number) => { away.subVectors(boss.position, hero.position).setY(0).normalize().multiplyScalar(sign); view.copy(away); };
  let low = 1;
  run(40, () => { look(1); low = Math.min(low, missions.shield); missions.shield = 1; boss.hurt(1); assert.notEqual(villains.act, 'stun'); });
  assert.equal(boss.health, full);
  assert.ok(low < 1, 'nothing happens to who listens');
  // Turning his back when she is not singing means nothing.
  assert.ok(run(40, () => { look(villains.act === 'dash' ? 1 : -1); missions.shield = 1; return villains.act === 'dash'; }));
  assert.ok(run(SHY + 2, () => { look(-1); missions.shield = 1; return villains.act === 'stun'; }), 'she was not curious');
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(CURIOUS + 1, () => { missions.shield = 1; return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('the Curupira is where his footprints seem to come from', () => {
  const { missions, villains, run, boss } = duel('curupira'), { full } = boss, safe = () => { missions.shield = 1; };
  run(4, () => { safe(); boss.hurt(1); });
  assert.equal(boss.health, full);
  const hides = () => assert.ok(run(60, () => { safe(); return villains.lair >= 0; }), 'he never hid');
  // The bush the toes point to is full of thorns.
  for (let i = 0; i < 6; i++) {
    hides();
    const { bushes, lair, tracks } = villains, here = bushes[lair].position.clone(), up = bushes.filter((b) => b.wait <= 0);
    assert.ok(up.length >= 3 && tracks.steps.length >= 3 && boss.wait > 0);
    const ahead = (b: { position: Vector3 }) => { const d = b.position.clone().sub(tracks.steps[0]).setY(0).normalize(); return d.x * Math.sin(tracks.yaw) + d.z * Math.cos(tracks.yaw); };
    assert.ok(ahead(bushes[lair]) < -0.8, 'the toes point to him');
    const bait = up.reduce((a, b) => (ahead(a) > ahead(b) ? a : b));
    assert.ok(ahead(bait) > 0.8);
    bait.hurt(TWIGS * 2);
    assert.ok(villains.lair < 0 && villains.act !== 'stun' && boss.wait <= 0 && boss.position.distanceTo(here) < 6);
    run(1, safe);
  }
  assert.equal(boss.health, full);
  hides();
  villains.bushes[villains.lair].hurt(TWIGS * 2);
  assert.equal(villains.act, 'stun');
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(TANGLED + 1, () => { safe(); return villains.act !== 'stun'; }));
  // Nobody finds him: he gets bored.
  hides();
  assert.ok(run(LURKING + 1, () => { safe(); return villains.lair < 0; }));
  assert.ok(boss.wait <= 0 && villains.act !== 'stun');
});

test('Skrymir sleeps through every blow and wakes when his bed shakes', () => {
  const { hero, missions, villains, run, boss } = duel('skrymir'), { full } = boss, land = (at: number, speed: number, up = 0) => {
    run(0.1, () => { missions.shield = 1; hero.position.set(boss.feet.x + at, boss.feet.y + up, boss.feet.z); });
    (hero as { landed: number }).landed = speed;
    run(DT / 2);
    (hero as { landed: number }).landed = 0;
  };
  run(4, () => { missions.shield = 1; boss.hurt(1); });
  assert.equal(boss.health, full);
  const settled = () => { run(DEEP, () => { missions.shield = 1; }); assert.ok(run(10, () => { missions.shield = 1; return villains.act === 'walk'; })); };
  settled();
  land(6, 5); // a step
  assert.notEqual(villains.act, 'stun');
  land(TREMOR + 6, 60); // too far away
  assert.notEqual(villains.act, 'stun');
  assert.ok(run(10, () => { missions.shield = 1; return villains.act === 'walk'; }));
  land(6, 60);
  assert.equal(villains.act, 'stun');
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(AWAKE + 1, () => { missions.shield = 1; return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  run(1, () => { missions.shield = 1; });
  land(6, 60); // fast asleep
  assert.notEqual(villains.act, 'stun');
  settled();
  land(0, 60, 5.8); // on his head
  assert.equal(villains.act, 'stun');
});

test('Hugi runs beside whoever runs, and cannot brake', () => {
  const { hero, missions, villains, run, boss } = duel('hugi'), { full } = boss;
  run(4, () => { missions.shield = 1; boss.hurt(1); });
  assert.equal(boss.health, full);
  const race = (seconds: number, speed: number) => run(seconds, () => { missions.shield = 1; hero.velocity.set(speed, 0, 0); });
  race(3, 12); // nobody calls that running
  assert.notEqual(villains.act, 'dash');
  race(2.5, 40);
  assert.equal(villains.act, 'dash');
  run(SCREECH + 0.5, () => { missions.shield = 1; hero.velocity.set(9, 0, 0); }); // slows down little by little
  assert.ok(villains.act !== 'dash' && villains.act !== 'stun');
  outrun({ hero, missions, villains, run } as ReturnType<typeof duel>);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(SPRAWLED + 1, () => { missions.shield = 1; return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('Elli throws whoever is in the air and sits down with whoever waits for her', () => {
  const { hero, missions, villains, run, boss } = duel('elli'), { full } = boss, motion = hero as { state: string };
  run(4, () => { missions.shield = 1; boss.hurt(1); });
  assert.equal(boss.health, full);
  const comes = () => assert.ok(run(30, () => { missions.shield = 1; hero.velocity.set(0, 0, 0); return villains.act === 'dash'; }), 'she never opened her arms');
  for (const [state, speed] of [['hover', 0], ['ground', 8]] as const) {
    motion.state = state;
    comes();
    missions.shield = 1;
    assert.ok(run(EMBRACE + 0.5, () => { hero.velocity.set(speed, 0, 0); return villains.act !== 'dash'; }));
    assert.ok(villains.act !== 'stun' && missions.shield < 0.95, state);
  }
  motion.state = 'ground';
  comes();
  missions.shield = 1;
  assert.ok(run(EMBRACE + 0.5, () => { hero.velocity.set(0, 0, 0); return villains.act !== 'dash'; }));
  assert.equal(villains.act, 'stun');
  assert.equal(missions.shield, 1);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(RESTING + 1, () => { missions.shield = 1; return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('Utgarda-Loki is the one who watches', () => {
  const { hero, missions, villains, run, boss } = duel('utgarda'), { full } = boss, { cat } = villains, safe = () => { missions.shield = 1; };
  run(6, () => { safe(); boss.hurt(1); });
  assert.equal(boss.health, full);
  for (let i = 0; i < 4; i++) {
    assert.ok(run(20, () => { safe(); return cat.wait <= 0; }), 'nobody is watching');
    assert.ok(cat.position.distanceTo(hero.position) < 48);
    run(7, safe);
  }
  assert.ok(run(20, () => { safe(); return cat.wait <= 0; }));
  assert.ok(!cat.visible, 'the aim gives him away');
  cat.hurt(1);
  assert.ok(villains.act === 'stun' && cat.wait > 0);
  run(1, safe);
  assert.ok(villains.swell < 0.75);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(EXPOSED + 1, () => { safe(); return villains.act !== 'stun'; }));
  run(1, safe);
  assert.ok(villains.swell > 0.9);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('the Cabra Cabriola always says the opposite', () => {
  const { missions, villains, run, boss } = duel('cabra'), { full } = boss, safe = () => { missions.shield = 1; };
  const until = (act: string) => assert.ok(run(40, () => { safe(); return villains.act === act; }), act);
  boss.hurt(1);
  assert.equal(boss.health, full);
  // Who obeys "attack now!" gets the blow back, and never sees her guard down.
  for (let i = 0; i < 3; i++) {
    until('dash');
    run(WARNING / 2, safe);
    boss.hurt(1); // a shot that was already on its way
    assert.equal(villains.act, 'dash');
    run(WARNING, safe);
    boss.hurt(1);
    assert.equal(villains.act, 'strike');
    assert.ok(missions.shield < 1);
    assert.ok(!run(1, () => { safe(); return villains.act === 'stun'; }));
  }
  assert.equal(boss.health, full);
  until('dash');
  until('stun');
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(PLEA + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('a rope has two ends, and the Vaqueiro holds one of them', () => {
  const { hero, missions, villains, run, boss } = duel('vaqueiro'), { full } = boss, away = new Vector3(), safe = () => { missions.shield = 1; };
  let frames = 0;
  const caught = () => assert.ok(run(60, () => {
    safe();
    hero.velocity.set(0, 0, 0);
    // Now and then to another side of him: there may be a wall in between.
    if (++frames % 300 === 1) hero.position.copy(boss.feet).add(away.set(Math.sin(frames) * 11, 2, Math.cos(frames) * 11));
    return villains.roped;
  }), 'the rope catches who stands still');
  boss.hurt(10);
  assert.equal(boss.health, full);
  caught();
  // Hauled in, hand over hand, and one jerk at the end.
  const first = boss.position.distanceTo(hero.position);
  let least = 1;
  assert.ok(run(9, () => { least = Math.min(least, missions.shield); safe(); boss.hurt(1); return !villains.roped; }));
  assert.ok(least < 1 && villains.act !== 'stun', `${first}`);
  assert.equal(boss.health, full);
  // Slowly to the end of the rope: it holds.
  const leave = (speed: number) => run(5, () => { safe(); away.subVectors(hero.position, boss.position).normalize(); hero.velocity.copy(away.setY(Math.max(0.4, away.y)).normalize()).multiplyScalar(speed); hero.position.addScaledVector(hero.velocity, DT); return villains.act === 'stun'; });
  caught();
  assert.ok(!leave(JERK * 0.6));
  assert.ok(run(12, () => { safe(); return !villains.roped; }));
  // At full speed, he is the one who flies.
  caught();
  assert.ok(leave(JERK * 1.4), 'he fell off');
  assert.ok(!villains.roped);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(FALLEN + 1, () => { safe(); return villains.act !== 'stun'; }));
});

test('nobody ever refused the gold of the Mãe do Ouro', () => {
  const { hero, missions, villains, run, boss } = duel('mae'), { full } = boss, safe = () => { missions.shield = 1; };
  const until = (act: string) => assert.ok(run(60, () => { safe(); hero.velocity.set(0, 0, 0); return villains.act === act; }), act);
  boss.hurt(10);
  assert.equal(boss.health, full);
  // Whoever stands still ends up with gold on them: it comes by itself.
  until('dash');
  assert.equal(villains.nuggets.filter((n) => n.on).length, NUGGETS);
  assert.ok(villains.nuggets.every((n) => n.at.distanceTo(hero.position) > PALM));
  assert.ok(run(BURNING + 1, () => { safe(); return villains.act !== 'dash'; }));
  assert.notEqual(villains.act, 'stun');
  assert.ok(villains.nuggets.every((n) => !n.on));
  // One is already too many: she grows stronger, and does not come down.
  const wound = () => { until('dash'); refuse(); boss.hurt(100); assert.equal(boss.health, full - 100); run(ASTONISHED + 1, () => { safe(); return villains.act !== 'stun'; }); };
  const refuse = () => { const spot = hero.position.clone(); assert.ok(run(BURNING + 1, () => { safe(); hero.velocity.set(0, 0, 0); hero.position.copy(spot).y += 40; return villains.act !== 'dash'; })); hero.position.copy(spot); assert.equal(villains.act, 'stun'); };
  wound();
  until('dash');
  hero.position.copy(villains.nuggets[0].at);
  run(0.05, safe);
  assert.ok(boss.health > full - 100);
  const spot = hero.position.clone();
  assert.ok(run(BURNING + 1, () => { safe(); hero.position.copy(spot).y += 40; return villains.act !== 'dash'; }));
  assert.notEqual(villains.act, 'stun');
});

test('the Boi falls every year, and only somebody who does not strike can change the end', () => {
  const { hero, missions, villains, run, boss } = duel('boi'), { full } = boss, away = new Vector3(), safe = () => { missions.shield = 1; };
  const land = (d: number) => { hero.state = 'ground'; hero.velocity.set(0, 0, 0); hero.position.copy(boss.feet).add(away.set(0, 0, d)); };
  run(3, safe);
  boss.hurt(50);
  assert.equal(boss.health, full - 50);
  boss.hurt(full * 2);
  assert.equal(villains.act, 'stun');
  assert.ok(boss.health > 0);
  // The shots that were already on their way do not count; the last blow does.
  boss.hurt(20);
  assert.equal(villains.act, 'stun');
  run(MERCY + 0.1, () => { safe(); hero.position.copy(boss.feet).y += 30; });
  boss.hurt(1);
  assert.equal(boss.health, full);
  assert.notEqual(villains.act, 'stun');
  // Nobody comes near: he gets up by himself.
  boss.hurt(full * 2);
  assert.ok(run(FELLED + 1, () => { safe(); hero.state = 'hover'; hero.position.copy(boss.feet).y += 6; return villains.act !== 'stun'; }));
  assert.ok(boss.health > 1 && boss.health < full);
  // Close by, on foot, without a blow.
  boss.hurt(full * 2);
  run(COMPANY + 1, () => { safe(); land(NEARBY + 3); });
  assert.equal(villains.vigil, 0);
  assert.ok(run(COMPANY + 0.5, () => { safe(); land(NEARBY - 3); return !missions.active; }));
  assert.ok(missions.beaten.has('boi'));
});

test('Fjalar and Galar guard each other until somebody leaves the middle in time', () => {
  const fight = duel('anoes'), { hero, missions, villains, run, boss } = fight, { full } = boss, { brother } = villains, safe = () => { missions.shield = 1; };
  const middle = () => { hero.velocity.set(0, 0, 0); hero.position.addVectors(boss.feet, brother.feet).multiplyScalar(0.5); };
  run(8, () => { safe(); if (villains.act !== 'stun') { boss.hurt(1); brother.hurt(1); } });
  assert.equal(boss.health, full);
  // Whoever stays there is hit from both sides.
  assert.ok(run(30, () => { missions.shield = 1; middle(); return villains.act === 'dash'; }), `they never charged: ${villains.act}, ${boss.feet.toArray().map(Math.round)}, ${brother.feet.toArray().map(Math.round)}, ${brother.wait}`);
  let least = 1;
  run(4, () => { least = Math.min(least, missions.shield); safe(); if (villains.act === 'dash') middle(); return villains.act !== 'dash'; });
  assert.ok(least < 0.95);
  assert.notEqual(villains.act, 'stun');
  // Leaving at once is too early.
  assert.ok(run(30, () => { safe(); middle(); return villains.act === 'dash'; }));
  assert.ok(run(HEAVE * 0.4, () => { safe(); hero.position.copy(boss.feet).y += 20; return villains.act !== 'dash'; }));
  assert.notEqual(villains.act, 'stun');
  sandwich(fight);
  brother.hurt(10);
  assert.equal(boss.health, full - 10);
  boss.hurt(10);
  assert.equal(boss.health, full - 20);
  assert.ok(run(SEEING_STARS + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 20);
});

test('Baugi loses his drill to whoever goes round against his spin', () => {
  const fight = duel('baugi'), { missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(3, () => { safe(); boss.hurt(1); });
  assert.equal(boss.health, full);
  // With the spin it only gets tighter.
  assert.ok(run(60, () => { safe(); return villains.act === 'dash'; }), 'he never spun');
  circle(fight, villains.drift, 6);
  boss.hurt(1);
  assert.equal(boss.health, full);
  assert.ok(!villains.loosened);
  unscrew(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(BAREHEADED + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('Gunnlöð listens to whoever gives her song back in order', () => {
  const fight = duel('gunnlod'), { hero, missions, villains, run, boss } = fight, { full } = boss, { pots } = villains, safe = () => { missions.shield = 1; };
  run(2, () => { safe(); boss.hurt(1); pots[0].hurt(1); });
  assert.equal(boss.health, full);
  // Out of order the song is lost.
  assert.ok(run(60, () => { safe(); return villains.waiting; }), 'she never sang');
  pots[villains.tune[1]].hurt(1);
  assert.ok(!villains.waiting);
  // And nobody answers forever.
  assert.ok(run(60, () => { safe(); return villains.waiting; }));
  assert.ok(run(REPLY + 1, () => { safe(); return !villains.waiting; }));
  // Whoever sees her sees the pots, wherever she goes.
  let hidden = 0, looks = 0;
  run(20, () => {
    safe();
    const see = (p: Vector3) => { const d = p.clone().sub(hero.position); return !city.raycast(hero.position, d.clone().normalize(), d.length() - 0.5); };
    if (villains.act === 'leap' || !see(boss.position)) return;
    looks++;
    if (pots.some((p) => !see(p.position))) hidden++;
  });
  assert.ok(looks > 60 && hidden < looks * 0.15, `${hidden} of ${looks} looks missed a pot`);
  answer(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(LISTENING + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('Bragi gives back what he has heard, and three new blows in a row leave him speechless', () => {
  const fight = duel('bragi'), { missions, villains, run, boss, combat } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(1, () => { safe(); boss.hurt(1, 'bolt'); });
  assert.equal(boss.health, full);
  assert.deepEqual(villains.heard, ['bolt']);
  boss.hurt(3, 'missile');
  assert.equal(villains.heard.length, 2);
  // Those that were in the air do no harm; one he knows, later, wipes the pages.
  boss.hurt(1, 'bolt');
  assert.equal(villains.heard.length, 2);
  run(1, safe);
  boss.hurt(1, 'bolt');
  assert.deepEqual(villains.heard, ['bolt']);
  run(FORGET_AFTER, safe);
  assert.equal(villains.heard.length, 0);
  surprise(fight);
  boss.hurt(10, 'bolt');
  assert.equal(boss.health, full - 10);
  assert.ok(run(SPEECHLESS + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10, 'bolt');
  assert.equal(boss.health, full - 10);
  assert.ok(combat);
});

test('every weapon of both heroes says what it is', () => {
  const sources = ['hero/effects.ts', 'hero/beam.ts', 'hero/storm.ts', 'hero/thunder.ts', 'combat/combat.ts'].map((f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')).join('\n');
  const blows = [...sources.matchAll(/\.hurt\(([^)]*)\)/g)].map((m) => m[1]);
  assert.ok(blows.length >= 6);
  for (const blow of blows) assert.match(blow, /, /, `hurt(${blow}) does not say its weapon`);
});

test('the Perna Cabeluda kicks everything back, and only falls from the top of a hop', () => {
  const fight = duel('perna'), { missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  // Poked all the time, she never leaves the ground for long.
  let hops = 0;
  run(20, () => { safe(); boss.hurt(1); if (villains.act === 'dash' || villains.aloft) hops++; });
  assert.equal(hops, 0);
  assert.equal(boss.health, full);
  // On the way up it is too early.
  assert.ok(run(30, () => { safe(); return villains.act === 'dash'; }), 'she never hopped');
  boss.hurt(1);
  assert.notEqual(villains.act, 'stun');
  assert.ok(run(HOP_TIME, () => { safe(); return villains.aloft; }));
  assert.ok(boss.feet.y > HOP * 0.6);
  boss.hurt(1);
  assert.equal(villains.act, 'stun');
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(UPENDED + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  upend(fight);
});

test('the hair of the Comadre Fulozinha opens only for whoever brings her honey without a blow', () => {
  const fight = duel('fulo'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  boss.hurt(10);
  assert.equal(boss.health, full);
  const pick = () => { if (!villains.honeys.some((c) => c.full)) run(DT / 2, safe); const pot = villains.honeys.filter((c) => c.full).sort((a, b) => b.at.distanceTo(boss.feet) - a.at.distanceTo(boss.feet))[0]; assert.ok(pot, 'no honey'); hero.velocity.set(0, 0, 0); hero.position.copy(pot.at); run(DT / 2, safe); assert.ok(villains.gift); };
  // Near her with empty hands, nothing happens.
  run(1, () => { safe(); hero.position.copy(boss.feet).z += 4; });
  assert.notEqual(villains.act, 'stun');
  pick();
  boss.hurt(1);
  assert.ok(!villains.gift, 'the pot breaks');
  assert.equal(boss.health, full);
  offer(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(COMBED + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  // There is always another pot.
  for (let i = 0; i < 6; i++) { pick(); boss.hurt(1); }
});

test('the Pisadeira cannot bear anybody above her, until the tiles run out', () => {
  const fight = duel('pisa'), { hero, missions, villains, run, boss } = fight, { full } = boss;
  const at = (up: number) => () => { missions.shield = 1; hero.velocity.set(0, 0, 0); hero.position.copy(boss.feet).add(new Vector3(9, up, 0)); };
  boss.hurt(10);
  assert.equal(boss.health, full);
  // A hero below her stays below her.
  run(4, at(1));
  assert.equal(villains.climbs, 0);
  // One jump, and nobody above her any more: she comes back down.
  assert.ok(run(20, () => { at(OVER + 3)(); return villains.climbs === 1; }));
  boss.hurt(10);
  assert.equal(boss.health, full);
  assert.ok(run(TEETER + 3, () => { at(-6)(); return villains.climbs === 0; }));
  assert.notEqual(villains.act, 'stun');
  rise(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(GROUNDED + 1, () => { missions.shield = 1; return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('Romãozinho runs from everybody, and only the one who waits for him catches him', () => {
  const fight = duel('romao'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  const { saci } = villains;
  assert.ok(saci.feet.distanceTo(boss.feet) < 26, 'the Saci is there');
  run(3, () => { safe(); return villains.act === 'walk' || villains.act === 'idle'; });
  boss.hurt(10);
  assert.equal(boss.health, full);
  assert.equal(villains.act, 'dash', 'he runs after whoever provokes him');
  boss.hurt(10);
  assert.equal(boss.health, full);
  for (let i = 1; i <= CATCHES; i++) {
    sift(fight);
    boss.hurt(10);
    assert.equal(boss.health, full - 10 * i);
    assert.ok(run(CAPLESS + 1, () => { safe(); hero.position.copy(boss.feet).y += 14; return villains.act !== 'stun'; }));
    assert.equal(villains.tamed, i === CATCHES);
  }
  // Without the cap there is no wind to hide in.
  boss.hurt(10);
  assert.equal(boss.health, full - 10 * (CATCHES + 1));
  run(12, () => { safe(); assert.notEqual(villains.act, 'dash'); });
});

test('nothing gets past the net of Rán, except whoever goes through the hole in it', () => {
  const fight = duel('ran'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(1, safe);
  boss.hurt(10);
  assert.equal(boss.health, full);
  // In the way of the net, away from the hole.
  assert.ok(run(40, () => { safe(); return villains.act === 'dash'; }), 'she never cast it');
  let least = 1;
  const { net } = villains;
  hero.position.copy(net.at(14, -1));
  run(6, () => { least = Math.min(least, missions.shield); hero.velocity.set(0, 0, 0); return villains.act !== 'dash'; });
  assert.ok(least < 0.95, 'the net caught him');
  assert.notEqual(villains.act, 'stun');
  slip(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(KNOTTED + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('Garm swats everything away until somebody throws his ball', () => {
  const fight = duel('garm'), { missions, villains, run, boss, hero } = fight, { full } = boss, safe = () => { missions.shield = 1; }, { toy } = villains;
  run(1, safe);
  boss.hurt(10);
  assert.equal(boss.health, full);
  assert.ok(toy!.position.distanceTo(hero.position) < 40, 'the ball is at hand');
  play(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(BELLY + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  // Covered in drool, it slips.
  toy!.hurt(5);
  run(0.5, safe);
  assert.notEqual(villains.act, 'dash');
  play(fight);
});

test('the mantle of Nótt opens only when the three lanterns burn together', () => {
  const fight = duel('nott'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(1, safe);
  boss.hurt(10);
  assert.equal(boss.health, full);
  // One alone does not last.
  const { lamps } = villains;
  assert.equal(lamps.length, 3);
  const away = new Vector3().copy(boss.feet).setY(boss.feet.y + 14);
  assert.ok(run(10, () => { safe(); hero.velocity.set(0, 0, 0); hero.position.copy(lamps[0].at).y += 1; return lamps[0].lit > 0; }));
  assert.ok(run(25, () => { safe(); hero.velocity.set(0, 0, 0); hero.position.copy(away); return lamps[0].lit <= 0; }), 'she puts it out');
  boss.hurt(10);
  assert.equal(boss.health, full);
  light(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(DAYBREAK + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('Surt sits down only when somebody stands in for him', () => {
  const fight = duel('surt'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(1, safe);
  boss.hurt(10);
  assert.equal(boss.health, full);
  // A blow from the post breaks the trust.
  const stand = () => { safe(); hero.velocity.set(0, 0, 0); hero.position.copy(villains.post.at); return villains.act === 'stun'; };
  assert.ok(run(20, () => { stand(); return villains.post.duty > WATCH / 2; }));
  boss.hurt(10);
  assert.equal(boss.health, full);
  assert.equal(villains.post.duty, 0);
  relieve(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(SEATED_DOWN + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('the Alamoa is light, until one of her mirrors shows her to herself', () => {
  const fight = duel('alamoa'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(1, safe);
  boss.hurt(10);
  assert.equal(boss.health, full);
  // In the open, the light hurts and nothing else happens.
  let least = 1;
  const open = () => { const [a] = villains.mirrors, d = new Vector3().subVectors(a.at, boss.feet).setY(0).normalize(); hero.velocity.set(0, 0, 0); hero.position.set(boss.feet.x - d.x * 6, boss.feet.y, boss.feet.z - d.z * 6); };
  assert.ok(run(30, () => { safe(); open(); return villains.act === 'dash'; }), 'she never lit the lamp');
  run(LIMELIGHT + 0.5, () => { least = Math.min(least, missions.shield); open(); return villains.act !== 'dash'; });
  assert.ok(least < 0.95, 'the light hurts');
  assert.notEqual(villains.act, 'stun');
  boss.hurt(10);
  assert.equal(boss.health, full);
  reflect(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(VANITY + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('Barba Ruiva is only as strong as his beard is wet', () => {
  const fight = duel('barba'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(0.5, safe);
  boss.hurt(10);
  assert.equal(boss.health, full, 'the water heals him');
  // A blow halfway sends him back.
  const away = () => { const { at } = villains.puddle, d = new Vector3().subVectors(boss.feet, at).setY(0); if (d.length() < 0.5) d.set(0, 0, 1); hero.velocity.set(0, 0, 0); hero.position.copy(boss.feet).addScaledVector(d.normalize(), 7); safe(); };
  assert.ok(run(30, () => { away(); return villains.puddle.wet < 0.6; }));
  boss.hurt(10);
  assert.equal(boss.health, full);
  assert.equal(villains.act, 'dash');
  assert.ok(run(12, () => { safe(); return villains.puddle.wet === 1; }));
  dry(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(PUFFED + 1, () => { safe(); return villains.act !== 'stun'; }));
  assert.ok(run(12, () => { safe(); return villains.puddle.wet === 1; }), 'and he runs back');
});

test('Maria Caninana gets stuck when somebody waits for her at the door', () => {
  const fight = duel('caninana'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(1, safe);
  boss.hurt(10);
  assert.equal(boss.health, full);
  // Away from the hatches, she always comes out.
  const far = () => { safe(); hero.velocity.set(0, 0, 0); hero.position.copy(villains.hatches[0].at).setY(villains.hatches[0].at.y + 12); return false; };
  assert.ok(run(20, () => { far(); return villains.act === 'dash'; }), 'she never went down');
  boss.hurt(10);
  assert.equal(boss.health, full);
  run(UNDERNEATH + 0.5, () => { far(); return villains.act !== 'dash'; });
  assert.notEqual(villains.act, 'stun');
  waitAt(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(WEDGED + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('the Cobra Grande lowers her guard for whoever comes in', () => {
  const fight = duel('cobra'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(1, safe);
  boss.hurt(10);
  assert.equal(boss.health, full);
  // A blow shuts the door.
  const wait = () => { safe(); hero.velocity.set(0, 0, 0); hero.position.set(boss.feet.x, boss.feet.y + 7, boss.feet.z + 11); return villains.act === 'dash'; };
  assert.ok(run(30, wait), 'she never opened the door');
  run(1, () => { wait(); return false; });
  boss.hurt(10);
  assert.equal(boss.health, full);
  assert.equal(villains.act, 'strike');
  board(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(AT_TABLE + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('Senhor Treze only comes down when he is made to sway', () => {
  const fight = duel('treze'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(1, safe);
  boss.hurt(10);
  assert.equal(boss.health, full);
  // Round and round, always the same way, does nothing.
  let a = 0;
  assert.ok(!run(12, () => { safe(); a += DT * 2; hero.velocity.set(0, 0, 0); hero.position.set(boss.feet.x + Math.sin(a) * 9, boss.feet.y + 3, boss.feet.z + Math.cos(a) * 9); return villains.act === 'stun'; }), 'he fell without swaying');
  wobble(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(HEAP + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('Leppalúði only stands up when his sofa backs into the snow', () => {
  const fight = duel('leppa'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(1, safe);
  boss.hurt(10);
  assert.equal(boss.health, full);
  // As long as somebody keeps hitting him, the sofa stays where it is.
  const at = boss.feet.clone();
  run(8, () => { safe(); boss.hurt(10); hero.velocity.set(0, 0, 0); hero.position.set(at.x, at.y + 3, at.z + 9); return false; });
  assert.ok(boss.feet.distanceTo(at) < 0.5, 'the sofa moved');
  assert.equal(boss.health, full);
  scoot(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(UPRIGHT + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('the Christmas Cat steps aside, and slips on the ice after a glint', () => {
  const fight = duel('gato'), { missions, villains, run, boss, combat } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  run(1, safe);
  boss.hurt(10);
  assert.equal(boss.health, full);
  // A blow far from him, or on a wall, says nothing to him.
  combat.world.struck!(boss.feet.clone().add(new Vector3(60, 0, 0)));
  run(0.2, safe);
  assert.notEqual(villains.act, 'dash');
  combat.world.struck!(boss.feet.clone().add(new Vector3(0, 9, 5)));
  run(0.2, safe);
  assert.notEqual(villains.act, 'dash');
  sparkle(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(SPRAWL + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('the sack of Grýla swallows everything but a blow on its patch', () => {
  const fight = duel('gryla'), { hero, missions, villains, run, boss } = fight, { full } = boss, safe = () => { missions.shield = 1; };
  const stand = (side: number) => () => { safe(); hero.velocity.set(0, 0, 0); hero.position.copy(boss.feet).add(new Vector3(Math.sin(boss.yaw), 0, Math.cos(boss.yaw)).multiplyScalar(9 * side)); hero.position.y += 2; };
  run(1, safe);
  const fill = () => { run(5, () => { stand(1)(); return villains.act === 'walk'; }); for (let i = 0; i < 5; i++) boss.hurt(SACKFUL / 5 + 0.01); assert.equal(villains.act, 'dash'); };
  // From behind, while there is still room in it, a blow goes the way of all the others.
  run(3, () => { stand(-1)(); return villains.act === 'walk'; });
  stand(-1)();
  boss.hurt(1);
  assert.notEqual(villains.act, 'stun');
  assert.equal(boss.health, full);
  // Full, one more from the front empties it over the hero.
  fill();
  run(2, stand(1));
  assert.equal(villains.act, 'dash');
  boss.hurt(1);
  assert.equal(villains.act, 'strike');
  assert.equal(boss.health, full);
  unstitch(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(GATHERING + 1, () => { safe(); return villains.act !== 'stun'; }));
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
});

test('the shawl of the Old Lady keeps every blow until she pulls and there is no iron to pull', () => {
  const fight = duel('velha'), { hero, missions, villains, run, boss } = fight, { full } = boss;
  // In armour: she pulls the hero, and the blows are lost on her.
  let pulled = 0;
  hero.suited = true;
  run(25, () => { missions.shield = 1; boss.hurt(1); if (villains.act === 'dash') pulled = Math.max(pulled, hero.velocity.length()); hero.velocity.set(0, 0, 0); assert.notEqual(villains.act, 'stun'); });
  assert.equal(boss.health, full);
  assert.ok(pulled > 0, 'she never pulled');
  undress(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  assert.ok(run(SPUN + 1, () => { missions.shield = 1; return villains.act !== 'stun'; }));
  // Undressed at any other time, nothing happens.
  hero.suited = false;
  assert.ok(run(20, () => { missions.shield = 1; hero.velocity.set(0, 0, 0); if (villains.act === 'dash') return true; boss.hurt(1); }));
  assert.equal(boss.health, full - 10);
  // Estrondo: only the axe in the air counts.
  hero.suited = true;
  boss.hurt(4);
  assert.equal(villains.act, 'dash');
  Object.assign(hero, { hurled: true });
  boss.hurt(4);
  assert.equal(villains.act, 'stun');
  Object.assign(hero, { hurled: false });
});

test('the umbrella of Alvíss stops every blow until the sun is on his back, and then only what comes from behind gets by', () => {
  const fight = duel('alviss'), { hero, missions, villains, run, boss } = fight, full = boss.full, flat = Math.hypot(SUN.x, SUN.z);
  const by = (d: number) => { hero.velocity.set(0, 0, 0); hero.position.set(boss.feet.x + (SUN.x / flat) * d, boss.feet.y + 2, boss.feet.z + (SUN.z / flat) * d); };
  // With the sun behind the hero, the umbrella does both of its jobs.
  run(12, () => { missions.shield = 1; if (villains.act !== 'leap') by(11); boss.hurt(1); assert.notEqual(villains.act, 'stun'); });
  assert.equal(boss.health, full);
  sunstroke(fight);
  const { yaw } = boss;
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  by(-9);
  missions.update(0, false);
  boss.hurt(10);
  assert.equal(boss.health, full - 10, 'the umbrella is still there');
  run(3, () => { missions.shield = 1; });
  assert.equal(boss.yaw, yaw, 'stone does not turn');
  run(8, () => { missions.shield = 1; by(9); });
  assert.notEqual(villains.act, 'stun');
});

test('Logi eats every blow and grows, and only a barrel of water beside him makes him small enough to feel one', () => {
  const fight = duel('logi'), { missions, villains, run, boss } = fight, full = boss.full, still = (s: number) => run(s, () => { missions.shield = 1; });
  boss.hurt(60);
  still(0.5);
  assert.equal(boss.health, full);
  assert.ok(villains.swell > 1.3, `${villains.swell}`);
  // Too far, the water only wets the street.
  const barrel = villains.barrels.find((c) => c.wait <= 0)!;
  barrel.position.copy(boss.feet).x += SPLASH + 1;
  barrel.hurt(99);
  assert.ok(villains.act !== 'stun' && barrel.wait > 0);
  soak(fight);
  still(1.5);
  assert.ok(villains.swell < EMBER + 0.05, `${villains.swell}`);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  // Then he catches fire again, and another barrel comes.
  still(14);
  assert.ok(villains.swell > 0.9);
  assert.ok(barrel.wait <= 0, 'no more water');
});

test('Sköll runs in a ring and feels nothing until somebody turns up ahead of him', () => {
  const fight = duel('skoll'), { hero, missions, villains, run, boss } = fight, full = boss.full;
  run(3, () => { missions.shield = 1; hero.position.copy(villains.track).y += 40; }); // up to his track in the sky
  hero.position.copy(villains.track).setY(boss.position.y);
  const turned = { last: boss.yaw, sum: 0 };
  run(6, () => {
    missions.shield = 1;
    const step = Math.atan2(Math.sin(boss.yaw - turned.last), Math.cos(boss.yaw - turned.last));
    turned.last = boss.yaw;
    turned.sum += step;
    assert.ok(step >= 0, 'always the same way');
    assert.ok(Math.abs(Math.hypot(boss.position.x - villains.track.x, boss.position.z - villains.track.z) - TRACK) < 0.1);
  });
  assert.ok(turned.sum > 3, `${turned.sum}`);
  // Behind him, however close, he never knows.
  run(4, () => { missions.shield = 1; hero.position.copy(boss.position).add(new Vector3(-Math.sin(boss.yaw) * 8, 0, -Math.cos(boss.yaw) * 8)); boss.hurt(5); assert.notEqual(villains.act, 'stun'); });
  assert.equal(boss.health, full);
  startle(fight);
  boss.hurt(10);
  assert.equal(boss.health, full - 10);
  // And the ring goes after a hero who leaves.
  const before = villains.track.clone();
  hero.position.x += 120;
  run(12, () => { missions.shield = 1; });
  assert.ok(villains.track.distanceTo(before) > 20);
});

test('no blow helps against the Cuca: she yawns in silence, once the clocks have stopped, and noise wakes them', () => {
  const fight = duel('cuca'), { hero, missions, villains, run, boss } = fight, clocks = () => villains.cores.filter((c) => c.wait <= 0).length;
  assert.equal(clocks(), 3);
  boss.hurt(5);
  assert.equal(villains.health, 1);
  run(8, () => { missions.shield = 1; });
  assert.equal(villains.naps, 0, 'no sleep while they ring');
  lull(fight);
  assert.ok(Math.abs(villains.health! - 2 / 3) < 0.01);
  assert.equal(clocks(), 3, 'snooze');
  for (const c of villains.cores) c.hurt(WOUND);
  assert.equal(clocks(), 0);
  missions.update(0, false);
  assert.match(missions.objective, /Shhh/);
  let shots = 0;
  assert.ok(run(12, () => { missions.shield = 1; hero.fired = ++shots % 10 === 0; return clocks() > 0; }), 'the spare clock never rang');
  assert.equal(villains.naps, 1, 'she cannot yawn with shots around her');
  hero.fired = false;
  boss.hurt(99);
  assert.equal(villains.naps, 0);
  assert.equal(villains.health, 1, 'wide awake again');
  // The yawn is catching.
  for (const c of villains.cores) if (c.wait <= 0) c.hurt(99);
  hero.position.copy(boss.position).x += 8;
  hero.velocity.set(20, 0, 0);
  assert.ok(run(9, () => { missions.shield = 1; hero.position.copy(boss.position).x += 8; return villains.naps > 0; }));
  assert.ok(hero.velocity.length() < 10, 'slow with sleep');
});

test('the Bicho-Papão is only as big as the distance, and only the small one is real', () => {
  const fight = duel('papao'), { missions, villains, run, boss } = fight, hit = () => { const before = boss.health; boss.hurt(1); return Math.round((before - boss.health) * 1000) / 1000; };
  const seen: number[] = [];
  for (const away of [45, 30, 18]) { meet(fight, away); seen.push(villains.grown); assert.equal(hit(), 0, `a shadow at ${away} m`); }
  assert.ok(seen[0] > seen[1] && seen[1] > seen[2] && seen[0] > 2, seen.join());
  meet(fight);
  assert.ok(villains.grown < REAL);
  assert.equal(hit(), 1);
  missions.update(0, false);
  assert.match(missions.objective, /tamaninho/);
  const stood = boss.feet.clone();
  assert.ok(run(12, () => { missions.shield = 1; return villains.act === 'leap'; }), 'he never runs away');
  assert.ok(run(4, () => { missions.shield = 1; return villains.act !== 'leap'; }));
  assert.ok(boss.feet.distanceTo(stood) > 15 && villains.grown > REAL, 'far and big again');
  assert.equal(hit(), 0);
});

test('blows only tire Fenrir: three turns of the ribbon hold him', () => {
  const { hero, missions, villains, run, boss } = duel('fenrir'), away = hero.position.clone(), rings = () => villains.loops.filter((l) => l.on && !l.done);
  boss.hurt(boss.full * 5);
  assert.ok(boss.health > boss.full / 2, 'one blow does not decide it');
  assert.equal(rings().length, 5);
  const left = boss.health;
  boss.hurt(50);
  assert.equal(boss.health, left);
  // Too slow: he gets his breath back.
  assert.ok(run(20, () => { missions.shield = 1; hero.position.copy(away).y += 40; return !rings().length; }));
  assert.ok(boss.health > left);
  for (let turn = 1; turn <= TURNS; turn++) {
    boss.hurt(boss.full * 5);
    for (let guard = 0; guard < 9 && rings().length; guard++) { hero.position.copy(rings()[0].at).y -= 1; missions.shield = 1; missions.update(DT, false); }
    assert.equal(rings().length, 0);
    missions.update(DT, false);
    assert.equal(missions.active, turn < TURNS ? 'fenrir' : null);
  }
  assert.ok(missions.beaten.has('fenrir'));
});

test('blows only crack the shell of Tenaz; bare, he runs to the nearest container, and stays bare without one', () => {
  const { hero, missions, villains, run, boss } = duel('tenaz'), away = hero.position.clone(), up = () => { missions.shield = 1; hero.position.copy(away).y += 25; };
  const standing = () => villains.crates.filter((c) => c.wait <= 0), clear = () => { for (const c of standing()) c.hurt(CRATE * 2); };
  assert.ok(standing().length >= 2, `${standing().length} containers`);
  boss.hurt(SHELL - 1);
  assert.equal(boss.health, boss.full);
  assert.ok(villains.home);
  boss.hurt(500);
  assert.equal(boss.health, boss.full, 'nothing of the last blow goes through');
  assert.equal(villains.home, 0);
  boss.hurt(10);
  assert.equal(boss.health, boss.full - 10);
  missions.update(DT, false);
  assert.match(missions.objective, /sem casa/);
  let bare = 0;
  assert.ok(run(20, () => { up(); bare += DT; return !!villains.home; }), 'he never found a home');
  assert.ok(bare > 1.5, `${bare} s without a shell`);
  boss.hurt(10);
  assert.equal(boss.health, boss.full - 10);
  // With the others destroyed there is nowhere to go for a good while.
  clear();
  boss.hurt(SHELL * 2);
  assert.ok(!run(8, () => { up(); return !!villains.home; }), 'a home out of nowhere');
  assert.ok(run(60, () => { up(); return !!villains.home; }), 'the sea brings another one');
});

test('blows never reach the Boto until the wind of a hero flying past takes his hat', () => {
  const fight = duel('boto'), { hero, missions, villains, run, boss } = fight, near = (x: number) => hero.position.copy(boss.position).add(new Vector3(x, -1, 0));
  boss.hurt(500);
  assert.equal(boss.health, boss.full, 'he turns, and the blow goes by');
  // Close but slow, or fast but far, the hat stays.
  run(4, () => { missions.shield = 1; near(4); hero.velocity.set(0, 0, GUST - 5); });
  assert.ok(!villains.hatless);
  run(4, () => { missions.shield = 1; near(WHISK + 5); hero.velocity.set(0, 0, 75); });
  assert.ok(!villains.hatless);
  gust(fight);
  const flaps = boss.feet.clone();
  const { x, z } = boss.feet, floor = () => Math.max(city.groundHeight(x, z, boss.feet.y + 1), city.water?.(x, z) ?? -Infinity);
  assert.ok(run(4, () => { missions.shield = 1; return boss.feet.y < floor() + 1; }), `he falls to the ground: ${boss.feet.toArray().map(Math.round)}, floor ${floor()}, dry ${city.groundHeight(x, z, boss.feet.y + 1)}`);
  assert.ok(Math.hypot(boss.feet.x - flaps.x, boss.feet.z - flaps.z) < 0.1);
  boss.hurt(10);
  assert.equal(boss.health, boss.full - 10);
  assert.match(missions.objective, /boto/);
  assert.ok(run(12, () => { missions.shield = 1; return !villains.hatless; }), 'the hat comes back');
  boss.hurt(10);
  assert.equal(boss.health, boss.full - 10);
  // He holds it with his hand for a while: no second gust right away.
  run(2, () => { missions.shield = 1; near(4); hero.velocity.set(0, 0, 75); });
  assert.ok(!villains.hatless);
  hero.velocity.set(0, 0, 0);
  gust(fight);
});

test('the Boto takes to the air again wherever he falls', () => {
  for (let i = 0; i < 6; i++) {
    const fight = duel('boto'), { missions, villains, run, boss } = fight;
    run(3 + i, () => { missions.shield = 1; });
    gust(fight);
    assert.ok(run(12, () => { missions.shield = 1; return !villains.hatless; }));
    const from = boss.position.clone();
    assert.ok(run(12, () => { missions.shield = 1; return boss.position.distanceTo(from) > 6; }), `stuck at ${from.toArray().map(Math.round)}`);
  }
});

test('the fire of the Boitatá swallows every blow, until a hero who keeps still fades from its sight', () => {
  const fight = duel('boitata'), { hero, missions, villains, run, boss } = fight, up = () => { missions.shield = 1; };
  boss.hurt(500);
  assert.equal(boss.health, boss.full, 'wood for its fire');
  // Whoever keeps moving is always in sight.
  assert.ok(!run(15, () => { up(); hero.velocity.set(8, 0, 0); return villains.unlit; }));
  hero.velocity.set(0, 0, 0);
  assert.ok(!run(LOSE + SEEK - 0.2, () => { up(); return villains.unlit; }), 'too soon');
  hush(fight);
  boss.hurt(10);
  assert.equal(boss.health, boss.full - 10);
  missions.update(DT, false);
  assert.match(missions.objective, /apagou/);
  // A start does not give the hero away, a walk does.
  run(0.3, () => { up(); hero.velocity.set(20, 0, 0); });
  assert.ok(villains.unlit);
  hero.velocity.set(0, 0, 0);
  run(0.2, up);
  assert.ok(run(1, () => { up(); hero.velocity.set(8, 0, 0); return !villains.unlit; }), 'it did not notice');
  boss.hurt(10);
  assert.equal(boss.health, boss.full - 10);
  // It does not stay in the dark for ever either.
  hush(fight);
  assert.ok(run(12, () => { up(); return !villains.unlit; }));
});

test('no blow brings Jörmungandr down: only her own tail, three times, and never by chance', () => {
  const fight = duel('jormungandr'), { hero, missions, villains, run, boss } = fight, up = () => { missions.shield = 1; };
  boss.hurt(5000);
  assert.equal(boss.health, boss.full);
  // Whoever stands still by the tail is bitten, and she never catches herself.
  run(25, () => { up(); hero.position.copy(villains.tail); });
  assert.equal(villains.bites, 0);
  for (let n = 1; n < BITES; n++) {
    lure(fight);
    assert.ok(Math.abs(villains.health! - (1 - n / BITES)) < 1e-9);
    missions.update(DT, false);
    assert.match(missions.objective, /círculo/);
    assert.ok(run(15, () => { up(); return villains.act !== 'stun'; }), 'she lets go');
  }
  lure(fight);
  missions.update(DT, false);
  assert.ok(missions.beaten.has('jormungandr'));
});

test('Nidhogg chews every blow until he bites the ground, and only a hero who gets out of the way makes him', () => {
  const fight = duel('nidhogg'), { hero, missions, villains, run, boss } = fight, up = () => { missions.shield = 1; }, ground = hero.position.y;
  boss.hurt(500);
  assert.equal(boss.health, boss.full);
  // Whoever stands there is bitten, and there is no ground left for his teeth. Nor is there any in the air.
  assert.ok(!run(20, () => { up(); return villains.act === 'stun'; }), 'he bit the ground through the hero');
  assert.ok(run(10, () => { up(); return villains.act === 'fly'; }), 'he ends that bite');
  hero.position.y = ground + 60; // before he takes aim again
  assert.ok(!run(20, () => { up(); hero.position.y = ground + 60; return villains.act === 'stun'; }), 'he bit the ground from up there');
  hero.position.y = ground;
  for (let n = 0; n < 3; n++) {
    jam(fight);
    const before = boss.health;
    boss.hurt(10);
    assert.equal(boss.health, before - 10);
    missions.update(DT, false);
    assert.match(missions.objective, /presos/);
    const { x, y, z } = villains.maw, floor = Math.max(city.groundHeight(x, z, y + 1), city.water?.(x, z) ?? -Infinity); // the river counts as ground
    assert.ok(Math.abs(y - floor) < 0.1, `teeth ${y - floor} m over the ground`);
    assert.ok(boss.position.y - y > 1 && boss.position.y - y < 3, 'within reach of the hero');
    assert.ok(run(9, () => { up(); return villains.act !== 'stun'; }), 'he gets loose');
    boss.hurt(10);
    assert.equal(boss.health, before - 10);
  }
});

test('nothing goes through the shield of Hrungnir, and he only climbs on it for a hero who flies fast and low', () => {
  const fight = duel('hrungnir'), { hero, missions, villains, run, boss } = fight, spin = (high: number, speed: number, state: string) => {
    let angle = 0;
    hero.state = state as Hero['state'];
    const fooled = run(12, () => {
      missions.shield = 1;
      angle += (speed / 12) * DT;
      hero.position.set(boss.feet.x + Math.sin(angle) * 12, boss.feet.y + high, boss.feet.z + Math.cos(angle) * 12);
      hero.velocity.set(Math.cos(angle) * speed, 0, -Math.sin(angle) * speed);
      return villains.act === 'stun';
    });
    hero.state = 'hover';
    return fooled;
  };
  boss.hurt(500);
  assert.equal(boss.health, boss.full);
  assert.ok(!spin(9, 25, 'flight'), 'too high');
  assert.ok(!spin(1, 6, 'hover'), 'too slow');
  assert.ok(!spin(0, 14, 'ground'), 'on foot');
  for (let n = 0; n < 2; n++) {
    sneak(fight);
    const before = boss.health;
    boss.hurt(10);
    assert.equal(boss.health, before - 10);
    missions.update(DT, false);
    assert.match(missions.objective, /coração/);
    assert.ok(run(PERCHED * 1.5, () => { missions.shield = 1; return villains.act !== 'stun'; }), 'he climbs down');
    boss.hurt(10);
    assert.equal(boss.health, before - 10);
  }
});

test('the hull of the Naglfar takes every blow; without the oars of one side it turns in circles, and they grow back', () => {
  const fight = duel('hrym'), { hero, missions, villains, run, boss } = fight, { oars } = villains, safe = () => { missions.shield = 1; };
  hero.position.y += 6;
  run(1, safe);
  boss.hurt(500);
  assert.equal(boss.health, boss.full);
  // One here and one there only slows nobody down, and each grows again.
  oars[0].hurt(OAR); oars[1].hurt(OAR); oars[4].hurt(OAR);
  run(1, safe);
  assert.notEqual(villains.act, 'stun');
  boss.hurt(500);
  assert.equal(boss.health, boss.full);
  assert.ok(run(14, () => { safe(); return oars.every((o) => o.wait <= 0); }), 'the oars grow back');
  for (const right of [false, true]) {
    const before = boss.health, yaw = boss.yaw;
    maim(fight, right);
    run(0.8, safe);
    assert.equal(Math.sign(boss.yaw - yaw), right ? -1 : 1);
    assert.ok(boss.position.distanceTo(boss.feet) > 4, 'the captain stands at the stern');
    assert.match(missions.objective, /capitão/);
    boss.hurt(10);
    assert.equal(boss.health, before - 10);
    assert.ok(run(ADRIFT * 1.5, () => { safe(); return villains.act !== 'stun'; }));
    assert.ok(oars.every((o) => o.wait <= 0));
    boss.hurt(10);
    assert.equal(boss.health, before - 10);
  }
});

test('Hel only feels a blow on her warm side, the icy one gives it back, and she changes sides', () => {
  const fight = duel('hel'), { hero, missions, villains, run, boss } = fight, safe = () => { missions.shield = 1; };
  // The arena only reads where the hero is when it moves on.
  const hit = (warm: boolean, damage: number) => { sit(fight, warm); missions.shield = 1; missions.update(0, false); boss.hurt(damage); };
  hit(true, 100);
  assert.equal(boss.health, boss.full - 100);
  hit(false, 60);
  assert.equal(boss.health, boss.full - 100 + 60 * HEALS);
  hit(false, 9999);
  assert.equal(boss.health, boss.full, 'never more than she had');
  // To whoever stands still she shows her cold shoulder.
  hero.position.copy(boss.position).add(new Vector3(0, 0, 14));
  assert.ok(run(12, () => { safe(); const before = boss.health; boss.health -= 1; boss.hurt(1); const cold = boss.health > before - 1; boss.health = before; return cold; }), 'the icy side comes round');
  const { half } = villains;
  assert.ok(run(40, () => { safe(); return villains.half !== half; }), 'she changes sides with time');
  run(1.5, safe);
  const now = villains.half;
  hit(true, boss.full * 0.3);
  assert.ok(boss.health < boss.full * 0.75);
  assert.ok(run(6, () => { safe(); return villains.half !== now; }), 'and when she is hurt');
});

test('Nidhogg digs his way to a hero who has gone far, or behind a wall', () => {
  const { hero, missions, villains, run } = duel('nidhogg'), places = missions.beacons.filter((b) => b.kind !== 'nidhogg').map((b) => b.position.clone());
  for (let i = 0; i < 5; i++) {
    const there = places.splice(places.findIndex((p) => p.distanceTo(villains.den) > 70), 1)[0];
    hero.position.copy(there);
    assert.ok(run(12, () => { missions.shield = 1; return villains.den.distanceTo(there) < 32 && villains.act === 'fly'; }), 'he never came');
  }
});

test('no riddle or line at the start of a duel gives the weak spot away', () => {
  for (const name of VILLAINS) assert.doesNotMatch(KINDS[name].brief, /dano|acerte|atire|destrua|esquive|voe |mire/i, name);
});

test('Ferrugem follows the hero onto roofs', () => {
  const { hero, run, boss, missions } = duel('ferrugem');
  const roof = missions.beacons.map((b) => b.position).concat(Array.from({ length: 16000 }, () => { const x = (Math.random() - 0.5) * 900, z = (Math.random() - 0.5) * 1900; return new Vector3(x, city.groundHeight(x, z, 500), z); }))
    .find((p) => p.y > 15 && p.y < 60 && [[14, 0], [-14, 0], [0, 14], [0, -14]].every(([x, z]) => Math.abs(city.groundHeight(p.x + x, p.z + z, 500) - p.y) < 0.3))!;
  hero.position.copy(roof);
  assert.ok(run(25, () => { missions.shield = 1; return boss.position.distanceTo(roof) < 25 && Math.abs(boss.position.y - 2.7 - roof.y) < 1; }), 'he never arrived');
});

test('Vespeira is dizzy after a dive and never keeps more than a few helpers', () => {
  const { missions, villains, run, combat } = duel('vespeira');
  let dizzy = 0, dives = 0, last = '', most = 0;
  run(45, () => {
    missions.shield = 1;
    if (villains.act !== last) { if (villains.act === 'stun') { dizzy++; assert.equal(last, 'dash'); } if (villains.act === 'dash') dives++; }
    last = villains.act;
    most = Math.max(most, combat.foes.filter((f) => f.wait <= 0).length - 1);
  });
  assert.ok(dives >= 2 && dizzy >= dives - 1, `${dives} dives, ${dizzy} times dizzy`);
  assert.ok(most > 0 && most <= 4, `${most} helpers`);
});

test('reflections of Miragem vanish at a touch, and he mixes them again as he weakens', () => {
  const { missions, villains, boss, run } = duel('miragem'), standing = () => villains.reflections.filter((r) => r.wait <= 0).length;
  assert.equal(standing(), REFLECTIONS);
  assert.equal(missions.target, null, 'the marker keeps the secret');
  for (const r of villains.reflections) r.hurt(1);
  assert.equal(standing(), 0);
  assert.equal(villains.health, 1);
  const at = boss.position.clone();
  boss.hurt(boss.full / 4 + 1);
  run(0.05);
  assert.equal(standing(), REFLECTIONS);
  assert.ok(boss.position.distanceTo(at) > 1);
});

test('the shield of Barão Eclipse holds until the cores are gone, and comes back', () => {
  const { missions, villains, boss, run } = duel('eclipse'), left = () => villains.cores.filter((c) => c.wait <= 0).length;
  boss.hurt(50);
  assert.equal(villains.health, 1);
  assert.equal(left(), 3);
  for (const c of villains.cores) c.hurt(CORE_HEALTH);
  assert.equal(left(), 0);
  run(0.1);
  boss.hurt(boss.full / 2);
  assert.equal(villains.health, 0.5);
  run(12, () => { missions.shield = 1; });
  assert.equal(left(), 3);
  boss.hurt(boss.full / 2);
  assert.equal(villains.health, 0.5);
});

test('beating a villain counts, clears the fight and moves the duel', () => {
  for (const kind of VILLAINS) {
    const fight = duel(kind), { hero, missions, villains, boss, combat, run, beacon } = fight, before = beacon.position.clone();
    for (const c of villains.cores) c.hurt(CORE_HEALTH);
    if (kind === 'boto') gust(fight);
    if (kind === 'boitata') hush(fight);
    if (kind === 'nidhogg') jam(fight);
    if (kind === 'hrungnir') sneak(fight);
    if (kind === 'hrym') maim(fight);
    if (kind === 'hel') { sit(fight); missions.update(0, false); }
    if (kind === 'papao') meet(fight);
    if (kind === 'mapinguari') alarm(fight);
    if (kind === 'gryla' && villains.act !== 'stun') unstitch(fight);
    if (kind === 'gato' && villains.act !== 'stun') sparkle(fight);
    if (kind === 'leppa' && villains.act !== 'stun') scoot(fight);
    if (kind === 'treze' && villains.act !== 'stun') wobble(fight);
    if (kind === 'cobra' && villains.act !== 'stun') board(fight);
    if (kind === 'caninana' && villains.act !== 'stun') waitAt(fight);
    if (kind === 'barba' && villains.act !== 'stun') dry(fight);
    if (kind === 'alamoa' && villains.act !== 'stun') reflect(fight);
    if (kind === 'surt' && villains.act !== 'stun') relieve(fight);
    if (kind === 'nott' && villains.act !== 'stun') light(fight);
    if (kind === 'garm' && villains.act !== 'stun') play(fight);
    if (kind === 'ran' && villains.act !== 'stun') slip(fight);
    if (kind === 'romao' && villains.act !== 'stun' && !villains.tamed) sift(fight);
    if (kind === 'pisa' && villains.act !== 'stun') rise(fight);
    if (kind === 'fulo' && villains.act !== 'stun') offer(fight);
    if (kind === 'perna' && villains.act !== 'stun') upend(fight);
    if (kind === 'bragi' && villains.act !== 'stun') surprise(fight);
    if (kind === 'gunnlod' && villains.act !== 'stun') answer(fight);
    if (kind === 'baugi' && villains.act !== 'stun') unscrew(fight);
    if (kind === 'anoes' && villains.act !== 'stun') sandwich(fight);
    if (kind === 'boi') applaud(fight);
    if (kind === 'mae' && villains.act !== 'stun') decline(fight);
    if (kind === 'vaqueiro' && villains.act !== 'stun') unseat(fight);
    if (kind === 'cabra' && villains.act !== 'stun') disobey(fight);
    if (kind === 'utgarda' && villains.act !== 'stun') shoo(fight);
    if (kind === 'elli' && villains.act !== 'stun') hug(fight);
    if (kind === 'hugi' && villains.act !== 'stun') outrun(fight);
    if (kind === 'skrymir' && villains.act !== 'stun') shakeBed(fight);
    if (kind === 'curupira' && villains.act !== 'stun') seek(fight);
    if (kind === 'iara' && villains.act !== 'stun') ignore(fight);
    if (kind === 'mula' && villains.act !== 'stun') mount(fight);
    if (kind === 'lobisomem' && villains.act !== 'stun') spill(fight);
    if (kind === 'velha' && villains.act !== 'stun') undress(fight);
    if (kind === 'alviss' && villains.act !== 'stun') sunstroke(fight);
    if (kind === 'logi' && villains.act !== 'stun') soak(fight);
    if (kind === 'skoll' && villains.act !== 'stun') startle(fight);
    if (kind === 'matinta' && villains.act !== 'stun') assert.ok(treat(fight), 'she never came down');
    if (kind === 'jormungandr') for (let i = 0; i < BITES; i++) lure(fight);
    if (kind === 'cuca') for (let i = 0; i < NAPS; i++) lull(fight);
    if (kind === 'tenaz') boss.hurt(SHELL * 2); // out of his shell
    for (let i = 0; i < 400 && missions.active; i++) {
      missions.shield = 1;
      const ring = villains.loops.find((l) => l.on && !l.done);
      if (ring) hero.position.copy(ring.at).y -= 1; // the ribbon ties Fenrir
      if (kind === 'hel') { sit(fight); missions.update(0, false); }
      if (kind === 'papao') meet(fight);
      if (kind === 'mapinguari') alarm(fight);
      if (kind === 'gryla' && villains.act !== 'stun') unstitch(fight);
      if (kind === 'gato' && villains.act !== 'stun') sparkle(fight);
      if (kind === 'leppa' && villains.act !== 'stun') scoot(fight);
      if (kind === 'treze' && villains.act !== 'stun') wobble(fight);
      if (kind === 'cobra' && villains.act !== 'stun') board(fight);
      if (kind === 'caninana' && villains.act !== 'stun') waitAt(fight);
      if (kind === 'barba' && villains.act !== 'stun') dry(fight);
      if (kind === 'alamoa' && villains.act !== 'stun') reflect(fight);
      if (kind === 'surt' && villains.act !== 'stun') relieve(fight);
      if (kind === 'nott' && villains.act !== 'stun') light(fight);
      if (kind === 'garm' && villains.act !== 'stun') play(fight);
      if (kind === 'ran' && villains.act !== 'stun') slip(fight);
      if (kind === 'romao' && villains.act !== 'stun' && !villains.tamed) sift(fight);
      if (kind === 'pisa' && villains.act !== 'stun') rise(fight);
      if (kind === 'fulo' && villains.act !== 'stun') offer(fight);
      if (kind === 'perna' && villains.act !== 'stun') upend(fight);
      if (kind === 'bragi' && villains.act !== 'stun') surprise(fight);
      if (kind === 'gunnlod' && villains.act !== 'stun') answer(fight);
      if (kind === 'baugi' && villains.act !== 'stun') unscrew(fight);
      if (kind === 'anoes' && villains.act !== 'stun') sandwich(fight);
      if (kind === 'boi') applaud(fight);
      if (kind === 'mae' && villains.act !== 'stun') decline(fight);
      if (kind === 'vaqueiro' && villains.act !== 'stun') unseat(fight);
      if (kind === 'cabra' && villains.act !== 'stun') disobey(fight);
      if (kind === 'utgarda' && villains.act !== 'stun') shoo(fight);
      if (kind === 'elli' && villains.act !== 'stun') hug(fight);
      if (kind === 'hugi' && villains.act !== 'stun') outrun(fight);
      if (kind === 'skrymir' && villains.act !== 'stun') shakeBed(fight);
      if (kind === 'curupira' && villains.act !== 'stun') seek(fight);
      if (kind === 'iara' && villains.act !== 'stun') ignore(fight);
      if (kind === 'mula' && villains.act !== 'stun') mount(fight);
      if (kind === 'lobisomem' && villains.act !== 'stun') spill(fight);
      if (kind === 'velha' && villains.act !== 'stun') undress(fight);
      if (kind === 'alviss' && villains.act !== 'stun') sunstroke(fight);
      if (kind === 'logi' && villains.act !== 'stun') soak(fight);
      if (kind === 'skoll' && villains.act !== 'stun') startle(fight);
      if (kind === 'matinta' && villains.act !== 'stun') assert.ok(treat(fight), 'she never came down');
      boss.hurt(boss.full / 10);
      missions.update(DT, false);
    }
    assert.equal(missions.active, null);
    assert.equal(missions.done, 1);
    assert.deepEqual([...missions.beaten], [kind]);
    assert.equal(combat.foes.filter((f) => f.wait <= 0).length, 0);
    assert.ok(beacon.position.distanceTo(before) > 60);
    assert.equal(missions.boss, null);
    run(3.5);
  }
});

test('no villain falls to two of the strongest attacks, even on a weak spot and in the easy level', () => {
  // A whole beam of Carcará, and the last attack of Estrondo: nothing else takes as much at once.
  const strongest = Math.max(BEAM_TIME / TICK, STYLE.hands.damage * STYLE.hands.time / TICK);
  const weak: Partial<Record<Villain, number>> = { ferrugem: WEAK_BACK, noel: DIZZY, thrym: CRACKED, thjazi: BURNT };
  setLevel('facil');
  try {
    for (const kind of VILLAINS.filter((v) => v !== 'jormungandr' && v !== 'cuca')) { // no blow hurts them
      const fight = duel(kind), { missions, villains, boss } = fight;
      for (const c of villains.cores) c.hurt(99);
      if (kind === 'boto') gust(fight);
      if (kind === 'boitata') hush(fight);
      if (kind === 'nidhogg') jam(fight);
      if (kind === 'hrungnir') sneak(fight);
      if (kind === 'hrym') maim(fight);
      if (kind === 'hel') { sit(fight); missions.update(0, false); }
      if (kind === 'papao') meet(fight);
      if (kind === 'mapinguari') alarm(fight);
      if (kind === 'gryla' && villains.act !== 'stun') unstitch(fight);
      if (kind === 'gato' && villains.act !== 'stun') sparkle(fight);
      if (kind === 'leppa' && villains.act !== 'stun') scoot(fight);
      if (kind === 'treze' && villains.act !== 'stun') wobble(fight);
      if (kind === 'cobra' && villains.act !== 'stun') board(fight);
      if (kind === 'caninana' && villains.act !== 'stun') waitAt(fight);
      if (kind === 'barba' && villains.act !== 'stun') dry(fight);
      if (kind === 'alamoa' && villains.act !== 'stun') reflect(fight);
      if (kind === 'surt' && villains.act !== 'stun') relieve(fight);
      if (kind === 'nott' && villains.act !== 'stun') light(fight);
      if (kind === 'garm' && villains.act !== 'stun') play(fight);
      if (kind === 'ran' && villains.act !== 'stun') slip(fight);
      if (kind === 'romao' && villains.act !== 'stun' && !villains.tamed) sift(fight);
      if (kind === 'pisa' && villains.act !== 'stun') rise(fight);
      if (kind === 'fulo' && villains.act !== 'stun') offer(fight);
      if (kind === 'perna' && villains.act !== 'stun') upend(fight);
      if (kind === 'bragi' && villains.act !== 'stun') surprise(fight);
      if (kind === 'gunnlod' && villains.act !== 'stun') answer(fight);
      if (kind === 'baugi' && villains.act !== 'stun') unscrew(fight);
      if (kind === 'anoes' && villains.act !== 'stun') sandwich(fight);
      if (kind === 'mae' && villains.act !== 'stun') decline(fight);
      if (kind === 'vaqueiro' && villains.act !== 'stun') unseat(fight);
      if (kind === 'cabra' && villains.act !== 'stun') disobey(fight);
      if (kind === 'utgarda' && villains.act !== 'stun') shoo(fight);
      if (kind === 'elli' && villains.act !== 'stun') hug(fight);
      if (kind === 'hugi' && villains.act !== 'stun') outrun(fight);
      if (kind === 'skrymir' && villains.act !== 'stun') shakeBed(fight);
      if (kind === 'curupira' && villains.act !== 'stun') seek(fight);
      if (kind === 'iara' && villains.act !== 'stun') ignore(fight);
      if (kind === 'mula' && villains.act !== 'stun') mount(fight);
      if (kind === 'lobisomem' && villains.act !== 'stun') spill(fight);
      if (kind === 'velha' && villains.act !== 'stun') undress(fight);
      if (kind === 'alviss' && villains.act !== 'stun') sunstroke(fight);
      if (kind === 'logi' && villains.act !== 'stun') soak(fight);
      if (kind === 'skoll' && villains.act !== 'stun') startle(fight);
      if (kind === 'matinta' && villains.act !== 'stun') assert.ok(treat(fight), 'she never came down');
      if (kind === 'tenaz') boss.hurt(SHELL * 2);
      const before = boss.health;
      boss.hurt(1);
      assert.equal(boss.health, before - 1, `${kind} takes plain damage here`);
      const taken = 2 * strongest * (weak[kind] ?? 1);
      boss.health = Math.max(0, boss.full - taken);
      assert.equal(missions.update(DT, false), undefined);
      assert.equal(missions.active, kind, `${kind}: ${boss.full} of health of health against ${taken}`);
    }
  } finally { setLevel('medio'); }
});

test('a present of Noel shot in the air goes back and leaves him dizzy, open to double damage', () => {
  const { missions, villains, boss, run } = duel('noel'), health = () => Math.round(villains.health! * boss.full);
  const flying = () => villains.gifts.find((g) => g.wait <= 0);
  assert.ok(run(20, () => { missions.shield = 1; return !!flying(); }), 'he never threw one');
  boss.hurt(10);
  const hit = health();
  assert.equal(hit, boss.full - 10);
  for (const g of villains.gifts) g.hurt(1);
  assert.ok(run(3, () => { missions.shield = 1; return villains.act === 'stun'; }), 'the present never came back');
  const left = health();
  assert.ok(left <= hit - RETURNED);
  boss.hurt(5);
  assert.equal(health(), left - 5 * DIZZY);
});

test('Noel goes on throwing at a hero who hovers high above him', () => {
  const { hero, missions, villains, run } = duel('noel'), high = hero.position.y + 35;
  let thrown = 0, before = 0;
  run(25, () => { hero.position.y = high; missions.shield = 1; const n = villains.gifts.filter((g) => g.wait <= 0).length; if (n > before) thrown++; before = n; });
  assert.ok(thrown >= 3, `${thrown} throws`);
});

for (const asgard of [false, true]) test(`no villain waits under a tree, on a road or on a roof in ${asgard ? 'Asgard' : 'Porto Áureo'}`, () => {
  const layout: Layout = createLayout(1889, asgard), { trees } = layout, physics = createPhysics(layout);
  const world = { ...city, ...physics, crownGap: (x: number, z: number) => Math.min(...trees.map((t) => Math.hypot(t.x - x, t.z - z) - 4.2 * t.scale)), nearRoad: createRoads(layout.streets) };
  const hero = { position: physics.spawn.clone(), velocity: new Vector3(), shake: 0, pods: [] } as unknown as Hero;
  for (let i = 0; i < 8; i++) {
    const { beacons } = createMissions(new Scene(), hero, world, createCombat(new Scene(), hero, world), true, rosterOf(true, asgard));
    for (const { kind, position: p } of beacons.filter((b) => (VILLAINS as readonly string[]).includes(b.kind))) {
      assert.ok(Number.isFinite(p.x), `${kind} found no place`);
      const gap = Math.min(...trees.map((t) => Math.hypot(t.x - p.x, t.z - p.z) - 4.2 * t.scale));
      assert.ok(gap >= 4, `${kind}: leaves ${gap.toFixed(1)} m away`);
      assert.ok(p.y < 1 && !layout.streets.some((s) => contains(s.p, p.x, p.z)) && !world.nearRoad(p.x, p.z, 4), `${kind} at ${p.toArray()}`);
      if (kind === 'noel') assert.ok(Math.hypot(p.x - hero.position.x, p.z - hero.position.z) < 425, 'Noel is still close by');
    }
  }
});
