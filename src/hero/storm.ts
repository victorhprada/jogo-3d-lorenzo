import { PointLight, Vector3 } from 'three';
import type { BeamKind, CreateHero, Target, World } from '../contracts.ts';
import { createAnimator } from './animate.ts';
import { createBeams, type Style } from './beam.ts';
import { createEffects, createParticles } from './effects.ts';
import { createRig } from './model.ts';
import { clamp, createMotion, damp, lerp, stepMotion, wrap } from './movement.ts';
import { createStormArmour } from './storm-armour.ts';

/** 'chest' is the lightning from the axe, 'hands' the last attack with both weapons joined. */
const STYLE: Style = {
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
const rand = (n: number) => (Math.random() - 0.5) * 2 * n;
const smooth = (t: number) => t * t * (3 - 2 * t);

export const createStorm: CreateHero = (scene, textureSize) => {
  const rig = createRig(textureSize, createStormArmour), animator = createAnimator(rig), effects = createEffects(scene, rig);
  const [axe, hammer] = rig.held, heads = [axe, hammer].map((weapon, i) => {
    const head = new Vector3(0, 0, i ? -0.4 : -0.66);
    return (to: Vector3) => to.copy(head).applyMatrix4(weapon.matrixWorld);
  });
  const beams = createBeams(scene, rig, STYLE, (kind, from) => from.forEach((p, i) => heads[kind === 'hands' ? i : 0](p)));
  const particles = createParticles(scene, 240);
  rig.object.name = 'Estrondo';
  rig.chest.children.find((o): o is PointLight => o instanceof PointLight)?.color.setHex(0x8a3cff);
  // The weapon pulls this hero through the air, so there are no jets and the trails start at the axe.
  for (const side of rig.sides) {
    side.calfJet.visible = side.wingJet.visible = false;
    side.wingtip = axe;
  }
  scene.add(rig.object);

  const motion = createMotion(), tip = new Vector3(), eye = new Vector3(), dir = new Vector3(), right = new Vector3(), up = new Vector3();
  const arm = [0, 0, 0.3, 0];
  let blow = -1, next = 0, struck = false, weight = 0, grip = 0.4, turn = 0;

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
    for (const target of hits) target.hurt(damage);
    if (!hits.size) return;
    motion.shake = Math.max(motion.shake, 0.4);
    tip.copy(eye).addScaledVector(aim, 2);
    particles.emit(tip.x, tip.y, tip.z, 0, 0, 0, 0.14, 3, SPARK, 0);
    for (let i = 0; i < 24; i++) particles.emit(tip.x, tip.y, tip.z, rand(12), rand(9) + 3, rand(12), 0.25 + Math.random() * 0.3, 0.16, i % 2 ? 0xffffff : SPARK, 0);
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
    if (active === 'hands') gripGoal = 1;
    else if (active === 'chest') {
      goal = [clamp(Math.PI / 2 + Math.asin(clamp(aim.y, -1, 1)) - pitch, -0.6, 3.6), clamp(-wrap(motion.aimYaw - motion.yaw), -0.5, 0.5), 0.1];
      gripGoal = 0.6;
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
    hammer.visible = active === 'hands';
  }

  return Object.assign(motion, {
    object: rig.object,
    beams,
    pods: rig.sides.map((side) => side.pod),
    suitUp() {},
    update(rawDt, pressed, aim, world) {
      const dt = Math.min(rawDt, 1 / 20);
      if (!(dt > 0)) return;
      const free = motion.state !== 'slam' && motion.recover <= 0;
      beams.step(dt, { ...pressed, chestBeam: free && (pressed.chestBeam || pressed.missiles), handBeam: free && pressed.handBeam });
      const { active } = beams;
      if (active || !free) blow = -1;
      motion.fired = false;
      swing(dt, pressed.fire && free && !active, aim, world);
      // The body turns to the aim while it attacks.
      stepMotion(motion, dt, active || blow >= 0 ? { ...pressed, fire: true } : pressed, aim, world);
      if (motion.state === 'slam') blow = -1;
      animator.update(motion, dt, false, aim, active === 'hands' ? active : null, false);
      pose(dt, aim, active);
      rig.object.updateMatrixWorld(true);
      effects.update(motion, dt, false, aim, world);
      if (blow >= 0 || active || motion.state === 'flight' || Math.random() < dt * 5) {
        heads[0](tip);
        particles.emit(tip.x + rand(0.12), tip.y + rand(0.12), tip.z + rand(0.12), rand(1.5), rand(1.5), rand(1.5), 0.22, 0.2, SPARK, 0);
      }
      particles.update(dt);
      beams.draw(motion, dt, aim, world);
    },
  } satisfies Pick<ReturnType<CreateHero>, 'object' | 'beams' | 'pods' | 'update' | 'suitUp'>);
};
