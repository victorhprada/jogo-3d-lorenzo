import { Vector3 } from 'three';
import type { HeroState, Input, World } from '../contracts.ts';
import { level } from '../difficulty.ts';

const RADIUS = 0.5, HEIGHT = 1.9, STEP_UP = 0.5, MAX_STEP = 0.8;
const RUN = 9, SPRINT = 18, HOVER = 16, CLIMB = 11, FLIGHT = 75, DIVE = 60;
const GRAVITY = 24, JUMP = 8.5, HOLD_TO_FLY = 0.25;
const DODGE_SPEED = 26, DODGE_COOLDOWN = 0.8;
export const DODGE_TIME = 0.45;

export interface Motion {
  position: Vector3;
  velocity: Vector3;
  state: HeroState;
  shake: number;
  yaw: number;
  aimYaw: number;
  /** 0..1 thruster demand. */
  thrust: number;
  /** Seconds left. */
  dodge: number;
  dodgeSide: number;
  dodgeWait: number;
  recover: number;
  slamTime: number;
  slamWindup: number;
  upTime: number;
  boostHeld: boolean;
  /** Visual height left over from stepping on kerbs, decays to 0. */
  stepLag: number;
  /** Impact speed on the frame of a landing, otherwise 0. */
  landed: number;
  slammed: boolean;
  tookOff: boolean;
  /** True on the frame a shot leaves. */
  fired: boolean;
  /** False while the pilot goes without armour: no flight, weapons or thrusters. */
  suited: boolean;
}

export const createMotion = (): Motion => ({
  position: new Vector3(), velocity: new Vector3(), state: 'ground', shake: 0,
  yaw: 0, aimYaw: 0, thrust: 0, dodge: 0, dodgeSide: 1, dodgeWait: 0, recover: 0,
  slamTime: 0, slamWindup: 0, upTime: 0, boostHeld: false, stepLag: 0,
  landed: 0, slammed: false, tookOff: false, fired: false, suited: true,
});

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const damp = (a: number, b: number, rate: number, dt: number) => b + (a - b) * Math.exp(-rate * dt);
export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

const wish = new Vector3(), right = new Vector3(), target = new Vector3();

function takeOff(m: Motion) {
  m.state = 'hover';
  m.velocity.y = Math.max(m.velocity.y, 8);
  m.tookOff = true;
}

function land(m: Motion, impact: number) {
  m.landed = Math.max(impact, 0.01);
  if (m.state === 'slam') {
    m.slammed = true;
    m.shake = 1;
    m.recover = 0.55 * level.recover;
    m.velocity.set(0, 0, 0);
  } else m.shake = Math.max(m.shake, clamp((impact - 14) / 50, 0, 0.6));
  m.state = 'ground';
  m.velocity.y = 0;
}

/** Feet reached a floor while airborne. */
function touch(m: Motion, aim: Vector3, h: number) {
  const impact = -m.velocity.y;
  if (m.state === 'flight' && impact < 25 && aim.y > -0.35) {
    m.velocity.y = 0;
    m.velocity.multiplyScalar(Math.exp(-0.5 * h)); // shallow flight skims the ground
  } else land(m, impact);
}

function choose(m: Motion, input: Input, boost: boolean, upPressed: boolean, boostPressed: boolean) {
  if (m.recover > 0 || m.state === 'slam') return;
  const flying = m.state === 'hover' || m.state === 'flight';
  if (input.slam) {
    const grounded = m.state === 'ground';
    m.state = 'slam';
    m.slamTime = 0;
    m.slamWindup = grounded ? 0.26 : 0.12;
    if (grounded) m.velocity.y = 9;
    return;
  }
  if (input.toggleFlight) {
    if (flying) { m.state = 'jump'; m.upTime = -Infinity; } else takeOff(m);
  } else if (m.state === 'ground' && upPressed) {
    m.state = 'jump';
    m.velocity.y = JUMP;
  } else if (m.state === 'jump' && (upPressed || m.upTime >= HOLD_TO_FLY)) takeOff(m);
  // From a jump only a fresh press starts flight, so sprint-jumping stays a jump.
  if (boost && (m.state === 'hover' || (m.state === 'jump' && boostPressed))) m.state = 'flight';
  else if (!boost && m.state === 'flight') m.state = 'hover';
}

function steer(m: Motion, dt: number, input: Input, aim: Vector3, boost: boolean) {
  const v = m.velocity, speed = v.length(), moving = wish.lengthSq() > 0;
  const grip = m.dodge > 0 ? 0.25 : level.grip;
  const planar = (max: number, rate: number) => {
    v.x = damp(v.x, wish.x * max, rate * grip, dt);
    v.z = damp(v.z, wish.z * max, rate * grip, dt);
  };
  let thrust = 0;
  switch (m.state) {
    case 'ground':
      if (m.recover > 0) wish.set(0, 0, 0);
      planar(boost ? SPRINT : RUN, boost ? 5 : 9);
      v.y = 0;
      if (boost && moving) thrust = 0.45;
      break;
    case 'jump':
      if (moving) planar(Math.max(RUN, Math.hypot(v.x, v.z)), 2.5);
      v.y = Math.max(v.y - GRAVITY * dt, -55);
      break;
    case 'hover': {
      const rate = lerp(3.5, 1.5, clamp((speed - HOVER) / 40, 0, 1));
      const climb = Number(input.up) - Number(input.down);
      planar(HOVER, rate);
      v.y = damp(v.y, climb * CLIMB, (rate + 1) * level.grip, dt);
      thrust = 0.4 + 0.25 * climb;
      break;
    }
    case 'flight':
      target.copy(aim).multiplyScalar(FLIGHT).addScaledVector(right, input.strafe * 14);
      v.lerp(target, 1 - Math.exp(-2.4 * grip * dt));
      thrust = 1;
      break;
    case 'slam':
      m.slamTime += dt;
      if (m.slamTime < m.slamWindup) {
        v.x = damp(v.x, 0, 8, dt);
        v.z = damp(v.z, 0, 8, dt);
      } else {
        target.set(-Math.sin(m.aimYaw) * 0.3, -0.954, -Math.cos(m.aimYaw) * 0.3).multiplyScalar(DIVE);
        v.lerp(target, 1 - Math.exp(-14 * dt));
        thrust = 1;
      }
  }
  m.thrust = m.dodge > 0 ? 1 : thrust;

  let face = m.yaw;
  if (m.state === 'flight') { if (Math.hypot(v.x, v.z) > 4) face = Math.atan2(-v.x, -v.z); }
  else if (m.state === 'hover' || m.state === 'slam' || input.fire) face = m.aimYaw;
  else if (moving && m.recover <= 0) face = Math.atan2(-wish.x, -wish.z);
  m.yaw = wrap(m.yaw + wrap(face - m.yaw) * (1 - Math.exp(-11 * dt)));
}

function integrate(m: Motion, dt: number, aim: Vector3, world: World) {
  const { position: p, velocity: v } = m;
  const steps = Math.max(1, Math.ceil((v.length() * dt) / MAX_STEP)), h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const fromY = p.y;
    p.addScaledVector(v, h);
    const floor = world.groundHeight(p.x, p.z, fromY + STEP_UP);
    if (m.state === 'ground') {
      if (p.y - floor <= STEP_UP) { m.stepLag += p.y - floor; p.y = floor; } else m.state = 'jump';
    } else if (p.y <= floor) {
      p.y = floor;
      if (v.y <= 0) touch(m, aim, h);
    }
    const n = world.collide(p, RADIUS, HEIGHT);
    if (!n) continue;
    const into = -v.dot(n);
    if (into <= 0) continue;
    if (n.y > 0.6 && m.state !== 'ground') { touch(m, aim, h); continue; }
    const speed = v.length();
    v.addScaledVector(n, into).multiplyScalar(1 - (0.4 * into) / speed);
    if (into > 20) m.shake = Math.max(m.shake, Math.min(0.6, into / 90));
  }
}

export function stepMotion(m: Motion, dt: number, input: Input, aim: Vector3, world: World) {
  m.landed = 0;
  m.slammed = m.tookOff = false;
  m.shake = Math.max(0, m.shake - 1.6 * dt);
  m.recover = Math.max(0, m.recover - dt);
  m.dodge = Math.max(0, m.dodge - dt);
  m.dodgeWait = Math.max(0, m.dodgeWait - dt);
  m.stepLag = damp(m.stepLag, 0, 14, dt);

  if (Math.hypot(aim.x, aim.z) > 1e-3) m.aimYaw = Math.atan2(-aim.x, -aim.z);
  const s = Math.sin(m.aimYaw), c = Math.cos(m.aimYaw);
  right.set(c, 0, -s);
  wish.set(-s, 0, -c).multiplyScalar(input.forward).addScaledVector(right, input.strafe);
  if (wish.lengthSq() > 1) wish.normalize();

  const { boost } = input;
  const upPressed = input.up && m.upTime === 0;
  const boostPressed = input.boost && !m.boostHeld;
  m.boostHeld = input.boost;
  m.upTime = input.up ? m.upTime + dt : 0;
  choose(m, input, boost, upPressed, boostPressed);

  if (input.dodge && m.dodgeWait <= 0 && m.recover <= 0 && m.state !== 'slam') {
    m.dodge = DODGE_TIME;
    m.dodgeWait = DODGE_COOLDOWN * level.dodgeWait;
    const burst = DODGE_SPEED * level.dodgeSpeed;
    m.dodgeSide = input.strafe < 0 ? -1 : 1;
    // Flight already moves forward, so there the burst is always sideways.
    if (m.state === 'flight' || wish.lengthSq() === 0) m.velocity.addScaledVector(right, m.dodgeSide * burst);
    else m.velocity.set(wish.x * burst, m.velocity.y, wish.z * burst);
  }

  steer(m, dt, input, aim, boost);
  integrate(m, dt, aim, world);
}
