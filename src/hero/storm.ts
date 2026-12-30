import { Group, PointLight, Vector3, type Scene } from 'three';
import type { BeamKind, CreateHero, Prey, Target, World } from '../contracts.ts';
import { createAnimator } from './animate.ts';
import { createBeams, type Style } from './beam.ts';
import { createEffects, createParticles } from './effects.ts';
import { createRig, type BuildArmour } from './model.ts';
import { clamp, createMotion, damp, lerp, stepMotion, wrap } from './movement.ts';
import { createStormArmour } from './storm-armour.ts';
import { createThunder } from './thunder.ts';

/** 'chest' is the lightning from the axe, 'hands' the last attack with both weapons joined. */
export const STYLE: Style = {
  chest: { rays: 3, width: 0.09, weave: 0.1, jag: 0.9, hex: 0x8a3cff, glow: 1.1, flash: 3.2, time: 0.35, reload: 1.2, damage: 1, spread: 0, windup: 0 },
  hands: { rays: 6, width: 0.3, weave: 0.5, jag: 1.7, hex: 0x8a3cff, glow: 2.6, flash: 9, time: 3.8, reload: 25, damage: 3, spread: 2.5, windup: 0.8 },
};
/** Shoulder x and z, elbow, and chest turn at the start and end of each blow: across, back, from above. */
const BLOWS = [
  { from: [1.9, 1.25, 0.7, -0.7], to: [0.95, -0.55, 0.15, 0.65], damage: 2 },
  { from: [1.5, -0.75, 0.9, 0.7], to: [1.4, 1.15, 0.1, -0.6], damage: 2 },
  { from: [3.0, 0.15, 0.9, -0.25], to: [0.55, 0, 0.05, 0.2], damage: 3 },
];
const BLOW_TIME = 0.42, STRIKE = 0.45, REACH = 4.5, LUNGE = 16, LUNGE_SPEED = 26, SPARK = 0xa866ff;
const THROW_TIME = 0.24, THROW_SPEED = 85, THROW_RANGE = 110, THROW_DAMAGE = 4, SPIN = 22;
const rand = (n: number) => (Math.random() - 0.5) * 2 * n;
const smooth = (t: number) => t * t * (3 - 2 * t);

export const createStorm = (scene: Scene, textureSize?: number, build: BuildArmour = createStormArmour): ReturnType<CreateHero> => {
  const rig = createRig(textureSize, build), animator = createAnimator(rig), effects = createEffects(scene, rig);
  const [axe, hammer] = rig.held, heads = [axe, hammer].map((weapon, i) => {
    const head = new Vector3(0, 0, i ? -0.4 : -0.66);
    return (to: Vector3) => to.copy(head).applyMatrix4(weapon.matrixWorld);
  });
  const beams = createBeams(scene, rig, STYLE, (kind, from) => from.forEach((p, i) => heads[kind === 'hands' ? i : 0](p)));
  const particles = createParticles(scene, 480), thunder = createThunder(scene, particles);
  rig.object.name = 'Estrondo';
  rig.dye.storm();
  rig.chest.children.find((o): o is PointLight => o instanceof PointLight)?.color.setHex(0x8a3cff);
  // The weapon pulls this hero through the air, so there are no jets and the trails start at the axe.
  for (const side of rig.sides) {
    side.calfJet.visible = side.wingJet.visible = false;
    side.wingtip = axe;
  }
  scene.add(rig.object);

  // The axe in the air turns around the middle of its shaft.
  const thrown = new Group(), flying = axe.clone();
  flying.position.set(0, 0, 0.4);
  flying.rotation.set(0, 0, 0);
  thrown.add(flying);
  thrown.name = 'thrown axe';
  thrown.rotation.order = 'YXZ';
  thrown.visible = false;
  scene.add(thrown);

  const motion = createMotion(), way = new Vector3(), hand = new Vector3(), tip = new Vector3(), eye = new Vector3(), dir = new Vector3(), right = new Vector3(), up = new Vector3();
  const arm = [0, 0, 0.3, 0];
  let blow = -1, next = 0, struck = false, weight = 0, grip = 0.4, turn = 0;
  /** Seconds left of the arm swing before the axe leaves, and metres it may still fly out. */
  let windup = 0, left = 0, flight: 'held' | 'out' | 'back' = 'held', chased: Target | undefined;

  /** Everything within reach in front of the hero is hit once. */
  function strike(damage: number, aim: Vector3, world: World) {
    const hits = new Set<Target>();
    right.set(Math.cos(motion.aimYaw), 0, -Math.sin(motion.aimYaw));
    up.crossVectors(right, aim);
    for (const a of [-0.6, -0.3, 0, 0.3, 0.6]) for (const b of [-0.4, 0, 0.4]) {
      dir.copy(aim).addScaledVector(right, a).addScaledVector(up, b).normalize();
      const target = world.raycast(eye, dir, REACH)?.target;
      if (target) hits.add(target);
    }
    for (const target of hits) target.hurt(damage, 'axe');
    if (!hits.size) return;
    motion.shake = Math.max(motion.shake, 0.4);
    tip.copy(eye).addScaledVector(aim, 2);
    particles.emit(tip.x, tip.y, tip.z, 0, 0, 0, 0.14, 3, SPARK, 0);
    for (let i = 0; i < 24; i++) particles.emit(tip.x, tip.y, tip.z, rand(12), rand(9) + 3, rand(12), 0.25 + Math.random() * 0.3, 0.16, i % 2 ? 0xffffff : SPARK, 0);
  }

  /** Aims a little generously: rays around the sight look for a target too. */
  function release(aim: Vector3, world: World) {
    right.set(Math.cos(motion.aimYaw), 0, -Math.sin(motion.aimYaw));
    up.crossVectors(right, aim);
    // Same shoulder point as the crosshair in main.ts.
    eye.copy(motion.position).addScaledVector(right, 0.7);
    eye.y += 1.9;
    const seen = world.raycast(eye, aim, THROW_RANGE);
    chased = seen?.target;
    for (let ring = 1; ring <= 2 && !chased; ring++) for (let i = 0; i < 8 && !chased; i++) {
      const a = (i * Math.PI) / 4;
      dir.copy(aim).addScaledVector(right, Math.cos(a) * ring * 0.035).addScaledVector(up, Math.sin(a) * ring * 0.035).normalize();
      chased = world.raycast(eye, dir, THROW_RANGE)?.target;
    }
    axe.getWorldPosition(thrown.position);
    way.copy(aim).multiplyScalar(seen ? Math.max(seen.distance, 2) : THROW_RANGE).add(eye).sub(thrown.position).normalize();
    left = THROW_RANGE;
    flight = 'out';
    motion.fired = true;
  }

  function flyAxe(dt: number, world: World) {
    if (flight === 'held') return;
    const at = thrown.position;
    let step = THROW_SPEED * dt;
    if (flight === 'out') {
      const prey = chased as Partial<Prey> | undefined;
      if (prey?.position && !(prey.wait! > 0)) way.subVectors(prey.position, at).normalize();
      const hit = world.raycast(at, way, step);
      at.addScaledVector(way, hit ? hit.distance : step);
      left -= step;
      if (hit) {
        if (hit.target) hit.target.hurt(THROW_DAMAGE, 'throw'); else world.struck?.(at);
        particles.emit(at.x, at.y, at.z, 0, 0, 0, 0.16, 4, SPARK, 0);
        for (let i = 0; i < 24; i++) particles.emit(at.x, at.y, at.z, rand(12), rand(9) + 3, rand(12), 0.25 + Math.random() * 0.3, 0.16, i % 2 ? 0xffffff : SPARK, 0);
        world.scare?.(at, 14);
      }
      if (hit || left <= 0) flight = 'back';
    } else {
      // Always faster than the hero, and through walls, so it can never be lost.
      step += motion.velocity.length() * dt;
      axe.getWorldPosition(hand);
      const distance = way.subVectors(hand, at).length();
      if (distance <= step + 0.3) {
        flight = 'held';
        motion.shake = Math.max(motion.shake, 0.25);
        particles.emit(hand.x, hand.y, hand.z, 0, 0, 0, 0.14, 1.6, SPARK, 0);
      } else at.addScaledVector(way.divideScalar(distance), step);
    }
    thrown.rotation.set(thrown.rotation.x - SPIN * dt, Math.atan2(-way.x, -way.z), 0);
    // Behind the axe, so the trail does not hide it.
    particles.emit(at.x - way.x * 0.9, at.y - way.y * 0.9, at.z - way.z * 0.9, rand(1), rand(1), rand(1), 0.3, 0.2, SPARK, 0);
  }

  function swing(dt: number, fire: boolean, aim: Vector3, world: World) {
    eye.copy(motion.position);
    eye.y += 1.4;
    if (blow < 0 && fire) {
      blow = 0;
      struck = false;
      const seen = world.raycast(eye, aim, LUNGE);
      if (seen?.target && seen.distance > 2.5) motion.velocity.copy(aim).multiplyScalar(LUNGE_SPEED);
    }
    if (blow < 0) return;
    blow += dt / BLOW_TIME;
    if (!struck && blow >= STRIKE) {
      struck = motion.fired = true;
      strike(BLOWS[next].damage, aim, world);
    }
    if (blow >= 1) { blow = -1; next = (next + 1) % BLOWS.length; }
  }

  /** Puts the right arm and the axe where the current action needs them, over the shared animation. */
  function pose(dt: number, aim: Vector3, active: BeamKind | null) {
    const { shoulder, elbow, arm: inner, forearm } = rig.sides[0], pitch = rig.body.rotation.x + rig.chest.rotation.x;
    let goal: number[] | null = null, gripGoal = 0.4, turnGoal = 0;
    if (thunder.charge > 0) { goal = [3.05, 0.1, 0.05]; gripGoal = 1; } // the axe calls the sky
    else if (active === 'hands') gripGoal = 1;
    else if (active === 'chest') {
      goal = [clamp(Math.PI / 2 + Math.asin(clamp(aim.y, -1, 1)) - pitch, -0.6, 3.6), clamp(-wrap(motion.aimYaw - motion.yaw), -0.5, 0.5), 0.1];
      gripGoal = 0.6;
    } else if (windup > 0) { goal = [2.95, 0.15, 1.1]; turnGoal = -0.5; gripGoal = 0; }
    else if (flight !== 'held') {
      goal = [clamp(Math.PI / 2 - pitch, -0.6, 3.6), 0, 0.1]; // the open hand waits for the axe
      gripGoal = 0;
    } else if (blow >= 0) {
      const { from, to } = BLOWS[next], t = smooth(clamp((blow - 0.2) / 0.4, 0, 1));
      goal = from.map((v, i) => lerp(v, to[i], t));
      turnGoal = goal[3];
      gripGoal = lerp(0, 0.75, t);
    } else if (motion.state === 'flight') { goal = [2.95, 0.02, 0.08]; gripGoal = 1; }
    else if (motion.state === 'slam') { goal = motion.slamTime < motion.slamWindup ? [2.9, 0.1, 0.8] : [2.7, 0, 0.1]; gripGoal = 0.8; }
    weight = damp(weight, goal ? 1 : 0, goal ? 26 : 9, dt);
    if (goal) for (let i = 0; i < 3; i++) arm[i] = damp(arm[i], goal[i], 30, dt);
    grip = damp(grip, gripGoal, 22, dt);
    turn = damp(turn, turnGoal, 24, dt);
    rig.chest.rotation.y += turn;
    shoulder.rotation.x = lerp(shoulder.rotation.x, arm[0], weight);
    shoulder.rotation.z = lerp(shoulder.rotation.z, arm[1], weight);
    elbow.rotation.x = lerp(elbow.rotation.x, arm[2], weight);
    inner.rotation.copy(shoulder.rotation);
    forearm.rotation.copy(elbow.rotation);
    for (const weapon of rig.held) weapon.rotation.x = -grip * Math.PI / 2;
    axe.visible = flight === 'held';
    thrown.visible = !axe.visible;
    hammer.visible = active === 'hands';
  }

  Object.defineProperty(motion, 'hurled', { get: () => flight !== 'held' });
  return Object.assign(motion, {
    object: rig.object,
    beams,
    thunder,
    pods: rig.sides.map((side) => side.pod),
    outfit: { dye: rig.dye.set, trail: effects.paintTrail, chest: rig.chest, shoulders: [rig.sides[0].shoulder] }, // the left one is under the fur
    suitUp() {},
    update(rawDt, pressed, aim, world) {
      const dt = Math.min(rawDt, 1 / 20);
      if (!(dt > 0)) return;
      const free = motion.state !== 'slam' && motion.recover <= 0;
      // Every other attack needs the axe in the hand.
      const ready = free && flight === 'held' && windup <= 0;
      thunder.blocked = !pressed.thunder || thunder.charge > 0 ? '' : !free ? 'mergulho em andamento' : !ready ? 'o machado não está na mão' : beams.active ? 'outro raio em andamento' : '';
      motion.fired = thunder.step(dt, ready && !beams.active && pressed.thunder, motion.position, world);
      // Gathering the storm takes the axe: he can move and dodge, but not attack or dive.
      const gathering = thunder.charge > 0, armed = ready && !gathering;
      if (gathering) { blow = -1; pressed = { ...pressed, slam: false, fire: false }; }
      beams.step(dt, { ...pressed, chestBeam: armed && pressed.missiles, handBeam: armed && pressed.handBeam });
      const { active } = beams;
      if (armed && !active && pressed.chestBeam) windup = THROW_TIME;
      else if (windup > 0 && !free) windup = 0;
      else if (windup > 0 && (windup -= dt) <= 0) release(aim, world);
      if (active || !free || windup > 0) blow = -1;
      swing(dt, pressed.fire && armed && !active && windup <= 0, aim, world);
      // The body turns to the aim while it attacks.
      stepMotion(motion, dt, active || blow >= 0 || windup > 0 ? { ...pressed, fire: true } : pressed, aim, world);
      if (motion.state === 'slam') blow = -1;
      animator.update(motion, dt, false, aim, active === 'hands' ? active : null, false);
      pose(dt, aim, active);
      rig.object.updateMatrixWorld(true);
      flyAxe(dt, world);
      effects.update(motion, dt, false, aim, world);
      if (flight === 'held' && (blow >= 0 || active || motion.state === 'flight' || Math.random() < dt * 5)) {
        heads[0](tip);
        particles.emit(tip.x + rand(0.12), tip.y + rand(0.12), tip.z + rand(0.12), rand(1.5), rand(1.5), rand(1.5), 0.22, 0.2, SPARK, 0);
      }
      heads[0](tip);
      if (thunder.draw(dt, motion.position, tip, world)) motion.shake = Math.max(motion.shake, 0.6);
      particles.update(dt);
      beams.draw(motion, dt, aim, world);
    },
  } satisfies Pick<ReturnType<CreateHero>, 'object' | 'beams' | 'thunder' | 'pods' | 'outfit' | 'update' | 'suitUp'>);
};
