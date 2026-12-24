// The difficulty levels. 'medio' is the reference: 1 everywhere, no help and no hindrance.
import type { Vector3 } from 'three';
import type { Prey } from './contracts.ts';

const KEY = 'carcara-dificuldade';

export interface Level {
  // Enemies, as factors of their normal values.
  health: number; damage: number;
  /** How fast they and their shots move. */
  speed: number;
  /** Time between their attacks. */
  pause: number;
  /** How far ahead of a moving hero they aim. */
  lead: number;
  /** Warning before a villain attacks, and time he stays dizzy. */
  opening: number;

  // Control of the hero, as factors.
  /** How quickly the hero follows the direction asked for. */
  grip: number;
  dodgeSpeed: number; dodgeWait: number;
  /** Time on the knees after a dive. */
  recover: number;
  /** Time beams, missiles and the storm take to charge. */
  recharge: number;
  /** Size of enemies for the hero's attacks, and opening of the missile sight. */
  target: number; lock: number;
  /** Attacks pass through the hero during a dodge. */
  safeDodge: boolean;
  /** 1/s: how strongly the view is drawn to the enemy near the sight while attacking. */
  magnet: number;
  /** Radians the view jumps with each shot. */
  recoil: number;
}

export const LEVELS = {
  facil: {
    health: 0.6, damage: 0.5, speed: 0.8, pause: 1.5, lead: 0.3, opening: 1.4,
    grip: 1.5, dodgeSpeed: 1.2, dodgeWait: 0.6, recover: 0.5, recharge: 0.65, target: 1.6, lock: 1.4, safeDodge: true, magnet: 4, recoil: 0,
  },
  medio: {
    health: 1, damage: 1, speed: 1, pause: 1, lead: 1, opening: 1,
    grip: 1, dodgeSpeed: 1, dodgeWait: 1, recover: 1, recharge: 1, target: 1, lock: 1, safeDodge: false, magnet: 0, recoil: 0,
  },
  dificil: {
    health: 1.25, damage: 1.2, speed: 1.1, pause: 0.85, lead: 1.25, opening: 0.85,
    grip: 0.7, dodgeSpeed: 0.9, dodgeWait: 1.5, recover: 1.4, recharge: 1.3, target: 1, lock: 0.7, safeDodge: false, magnet: 0, recoil: 0.005,
  },
} satisfies Record<string, Level>;
export type LevelName = keyof typeof LEVELS;
const isLevel = (name: unknown): name is LevelName => typeof name === 'string' && Object.hasOwn(LEVELS, name);

/** The level being played. Everything reads it live, so it can change in the middle of a game. */
export const level: Level & { name: LevelName } = { name: 'medio', ...LEVELS.medio };
export function setLevel(name: LevelName) { Object.assign(level, LEVELS[name], { name }); }

/** The level this browser remembers, or the one in the address when it remembers none. */
export function loadLevel(address: string | null): LevelName {
  let saved: string | null = null;
  try { saved = localStorage.getItem(KEY); } catch { /* storage blocked */ }
  return isLevel(saved) ? saved : isLevel(address) ? address : 'medio';
}
/** Changes the level and remembers it; an unknown name changes nothing. */
export function chooseLevel(name: unknown) {
  if (!isLevel(name)) return;
  setLevel(name);
  try { localStorage.setItem(KEY, name); } catch { /* storage blocked: it lasts until the page closes */ }
}

const CONE = 0.2, FAR = 160, CLOSE = 2;
/** Turns the view a little towards the visible enemy nearest to the sight. */
export function attract(view: { yaw: number; pitch: number }, eye: Vector3, foes: Iterable<Prey & { visible: boolean }>, dt: number) {
  if (!level.magnet) return;
  let best = CONE, turn = 0, tilt = 0;
  for (const { position: p, visible, wait } of foes) {
    if (!visible || wait > 0) continue;
    const x = p.x - eye.x, y = p.y - eye.y, z = p.z - eye.z, distance = Math.hypot(x, y, z);
    if (distance > FAR || distance < CLOSE) continue;
    const yaw = Math.atan2(-x, -z) - view.yaw, a = Math.atan2(Math.sin(yaw), Math.cos(yaw)), b = Math.asin(y / distance) - view.pitch;
    const off = Math.hypot(a * Math.cos(view.pitch), b);
    if (off < best) { best = off; turn = a; tilt = b; }
  }
  const pull = 1 - Math.exp(-level.magnet * dt);
  view.yaw += turn * pull;
  view.pitch += tilt * pull;
}
