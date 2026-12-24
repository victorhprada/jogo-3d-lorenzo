import type { Vector3 } from 'three';
import type { BeamKind, HeroState } from '../contracts.ts';
import { ANKLE, poseWing, SHIN, THIGH } from './model.ts';
import type { Rig } from './model.ts';
import { clamp, damp, DODGE_TIME, lerp, wrap } from './movement.ts';
import type { Motion } from './movement.ts';

// Angles in radians; legs and arms swing forward with positive values, knees bend with negative ones.
const SPINE = 0, ARM = 1, ARM_OUT = 2, ELBOW = 3, THIGHS = 4, KNEES = 6, FOOT = 8, WING = 9, SWEEP = 10;
const POSES: Record<HeroState, number[]> = {
  ground: [-0.02, -0.05, 0.3, 0.3, -0.06, 0.12, -0.08, -0.16, 0, 0, 0],
  jump: [0.05, -0.4, 0.55, 0.7, 0.15, 0.95, -0.6, -1.35, -0.5, 0.5, 0.35],
  hover: [0.05, -0.25, 0.42, 0.5, -0.05, 0.38, -0.25, -0.75, -0.55, 0.92, 0.05],
  flight: [0.1, -0.2, 0.16, 0.12, 0.03, -0.06, -0.12, -0.06, -1.1, 1, 0.5],
  slam: [-0.1, -0.5, 0.35, 0.4, 0.25, 0.6, -0.6, -1.1, -0.9, 0.5, 0.95],
  swim: [0.06, -0.15, 0.4, 0.55, 0.2, 0.35, -0.3, -0.6, -0.7, 0, 0],
};
// Thighs and knees hold a right, left pair.
const STATES = Object.keys(POSES) as HeroState[];
const HIP_HEIGHT = 0.96;
// Turns a stretched arm inward so that the hands meet on the centre line, 11 cm between muzzles.
const JOIN = -Math.asin((0.29 - 0.055) / 0.72);

// Shoulder x, y, z and elbow that put the pilot's right hand on the reactor.
const PRESS = [-0.76, 1.01, 0.62, 2.35];

export function createAnimator(rig: Rig) {
  const weight: Record<HeroState, number> = { ground: 1, jump: 0, hover: 0, flight: 0, slam: 0, swim: 0 };
  const pose = new Float64Array(11);
  const recoil = [0, 0];
  let time = 0, stride = 0, pitch = 0, lean = 0, bank = 0, yawRate = 0, lastYaw = 0;
  let crouch = 0, crouchGoal = 0, aiming = 0, joined = 0, thrust = 0, press = 0, headX = 0, headY = 0, rollsInFlight = false;

  return {
    recoil,
    /** 0..1: arms are on target. */
    get aiming() { return aiming; },
    update(m: Motion, dt: number, firing: boolean, aim: Vector3, beam: BeamKind | null, pressing: boolean, armoured = 1) {
      time += dt;
      const blend = m.recover > 0 ? 20 : 10;
      for (const s of STATES) weight[s] = damp(weight[s], s === m.state ? 1 : 0, blend, dt);
      pose.fill(0);
      for (const s of STATES) for (let i = 0; i < 11; i++) pose[i] += weight[s] * POSES[s][i];

      const v = m.velocity, speed = v.length(), sin = Math.sin(m.yaw), cos = Math.cos(m.yaw);
      const ahead = -v.x * sin - v.z * cos, side = v.x * cos - v.z * sin;
      yawRate = damp(yawRate, wrap(m.yaw - lastYaw) / dt, 8, dt);
      lastYaw = m.yaw;

      // Body attitude
      let pitchGoal = 0, leanGoal = -side * 0.022, bankGoal = 0;
      if (m.state === 'ground') { pitchGoal = -clamp(ahead * 0.019, -0.15, 0.34); leanGoal = yawRate * 0.03; }
      else if (m.state === 'jump') pitchGoal = -clamp(ahead * 0.012, -0.1, 0.25);
      else if (m.state === 'hover') pitchGoal = -clamp(ahead * 0.028, -0.35, 0.8);
      else if (m.state === 'flight') {
        pitchGoal = -(Math.PI / 2 - Math.asin(clamp(v.y / Math.max(speed, 1), -1, 1))) * clamp(speed / 30, 0, 1);
        leanGoal = 0;
        bankGoal = clamp(-yawRate * 0.75 + side * 0.03, -1.15, 1.15);
      } else if (m.state === 'swim') pitchGoal = -clamp(Math.hypot(ahead, side) * 0.3, 0, 1.3); // upright treading water, stretched out when under way
      else pitchGoal = m.slamTime < m.slamWindup ? 0.3 : -2.2;
      pitch = damp(pitch, pitchGoal, m.recover > 0 ? 22 : m.state === 'slam' ? 14 : 8, dt);
      lean = damp(lean, clamp(leanGoal, -0.4, 0.4), 8, dt);
      bank = damp(bank, bankGoal, 6, dt);

      // Barrel roll: around the body axis when horizontal, around the view axis when upright
      if (m.dodge >= DODGE_TIME - dt) rollsInFlight = m.state === 'flight';
      const t = 1 - m.dodge / DODGE_TIME, roll = m.dodge > 0 ? t * t * (3 - 2 * t) * Math.PI * 2 * m.dodgeSide : 0;
      const tuck = m.dodge > 0 && !rollsInFlight ? Math.sin(t * Math.PI) : 0;
      rig.body.rotation.set(pitch, bank + (rollsInFlight ? roll : 0), lean - (rollsInFlight ? 0 : roll));

      // Landing crouch: the goal decays while the pose chases it, so nothing pops
      if (m.landed) crouchGoal = Math.max(crouchGoal, clamp(m.landed / 22, 0.15, 1));
      crouchGoal = m.recover > 0.15 ? 1 : damp(crouchGoal, 0, 6, dt);
      crouch = damp(crouch, crouchGoal, 22, dt);
      const ground = weight.ground, bend = Math.max(crouch * ground, tuck * 0.8);

      // Run cycle, phase driven by distance so feet match the ground speed
      const pace = Math.hypot(ahead, side), run = ground * clamp(pace / 6, 0, 1) * (1 - bend);
      stride = (stride + ((ahead < -0.5 ? -1 : 1) * pace * dt * Math.PI * 2) / (1.9 + pace * 0.17)) % (Math.PI * 2);
      const swing = run * lerp(0.55, 0.95, clamp((pace - 5) / 13, 0, 1));
      const breath = Math.sin(time * 1.9) * (1 - run);
      // Swimming: a crawl whose strokes follow the speed, or slow sculling when treading water.
      const swim = weight.swim, crawl = swim * clamp(pace / 3, 0, 1), beat = time * (2.2 + pace * 0.7);

      const free = m.state !== 'slam' && m.recover <= 0;
      aiming = damp(aiming, firing && free ? 1 : 0, firing ? 20 : 7, dt);
      joined = damp(joined, beam === 'hands' && free ? 1 : 0, 13, dt);
      press = damp(press, pressing ? 1 : 0, 11, dt);
      thrust = damp(thrust, beam === 'chest' && free ? 1 : 0, 13, dt);

      const aimPitch = Math.asin(clamp(aim.y, -1, 1)), tilt = (aimPitch - pitch) * 0.45;
      const arch = (thrust * clamp(tilt + 0.16, -0.4, 0.45) + joined * clamp(tilt, -0.4, 0.15)) * (1 - weight.flight);
      const spine = pose[SPINE] - bend * 0.55 + breath * 0.012 + arch;
      rig.chest.rotation.set(spine, Math.sin(stride) * swing * 0.22 * (1 - joined), 0);
      const aimTurn = wrap(m.aimYaw - m.yaw);
      // Angle from "arm hanging" to the aim, kept continuous when the body is horizontal
      const armAim = clamp(Math.PI / 2 + aimPitch - pitch - spine, -0.6, 3.6);
      headX = damp(headX, clamp(aimPitch - pitch - spine, -0.6, 1.15), 10, dt);
      headY = damp(headY, clamp(aimTurn, -0.9, 0.9) * (1 - weight.flight), 10, dt);
      rig.head.rotation.set(headX, headY, 0);

      let lowest = Infinity;
      for (let i = 0; i < 2; i++) {
        const s = rig.sides[i], sign = i ? -1 : 1, phase = stride + (i ? Math.PI : 0);
        recoil[i] = damp(recoil[i], 0, 14, dt);
        const arm = pose[ARM] - Math.sin(phase) * swing * 0.95 + bend * (i ? -0.7 : 0.75)
          + crawl * (1.9 + Math.sin(beat + i * Math.PI) * 1.1) + (swim - crawl) * Math.sin(time * 2.6 + i * Math.PI) * 0.25;
        const out = pose[ARM_OUT] * lerp(0.1, 1, armoured) + bend * 0.35 + breath * 0.02;
        const beamed = (v: number, back: number, ahead: number) => lerp(lerp(v, back, thrust), ahead, joined);
        // The floor keeps joined arms out of the torso when aiming straight down.
        s.shoulder.rotation.set(
          beamed(lerp(arm, armAim, aiming), -0.8, Math.max(armAim, 0.8)), 0,
          beamed(lerp(out, clamp(aimTurn * -sign, -0.5, 0.5) - 0.06, aiming), 0.7, JOIN),
        );
        s.elbow.rotation.x = beamed(lerp(pose[ELBOW] + run * 1.15 + bend * 0.2, 0.05, aiming), 0.5, 0.05) + recoil[i] * 0.45;
        if (!i) { // the right hand presses the reactor
          const { x, y, z } = s.shoulder.rotation;
          s.shoulder.rotation.set(lerp(x, PRESS[0], press), lerp(y, PRESS[1], press), lerp(z, PRESS[2], press));
          s.elbow.rotation.x = lerp(s.elbow.rotation.x, PRESS[3], press);
        }
        s.arm.rotation.copy(s.shoulder.rotation);
        s.forearm.rotation.copy(s.elbow.rotation);

        const dangle = Math.sin(time * 1.7 + i * 1.3) * 0.06 * weight.hover + Math.sin(beat * 2 + i * Math.PI) * (0.14 + 0.2 * crawl) * swim;
        const thigh = pose[THIGHS + i] * (1 - run) + run * 0.18 + Math.sin(phase) * swing + bend * (i ? 1.5 : 1.0) + dangle;
        const knee = pose[KNEES + i] * (1 - run) - run * 0.25 - Math.max(0, Math.cos(phase)) * swing * 1.5 - bend * (i ? 1.75 : 2.0) - dangle;
        s.hip.rotation.set(thigh, 0, 0.06 * armoured + bend * 0.18);
        s.knee.rotation.x = Math.min(knee, 0);
        const flat = -(pitch + thigh + s.knee.rotation.x) - Math.max(0, -Math.sin(phase)) * swing * 0.5;
        s.ankle.rotation.x = clamp(lerp(pose[FOOT], flat, ground), -1.2, 0.9);
        lowest = Math.min(lowest, HIP_HEIGHT - THIGH * Math.cos(pitch + thigh) - SHIN * Math.cos(pitch + thigh + s.knee.rotation.x) - ANKLE);

        const flap = Math.sin(time * 3.4) * 0.16 * weight.hover + Math.sin(time * 9) * 0.02 * weight.flight;
        const open = clamp(pose[WING] + run * clamp((pace - 10) / 8, 0, 1) * 0.4 + bend * 0.5 * ground + breath * 0.01, 0, 1);
        s.wing.rotation.set(0, -0.12 * open - flap * 0.3, 0);
        poseWing(s, open, clamp(pose[SWEEP] * lerp(0.4, 1, clamp(speed / 70, 0, 1)), 0, 1));
      }

      const hop = Math.abs(Math.cos(stride)) * swing * 0.07 + tuck * 0.25;
      const bob = Math.sin(time * 2.1) * 0.07 * weight.hover;
      // Stretched out, the body lies along the surface instead of hanging under it.
      rig.body.position.y = 1 - lowest * ground * (1 - tuck) + hop + bob + swim * (Math.sin(time * 2.3) * 0.05 + clamp(-pitch / 1.3, 0, 1) * 0.4);
      rig.object.position.copy(m.position);
      rig.object.position.y += m.stepLag;
      rig.object.rotation.y = m.yaw;
    },
  };
}
