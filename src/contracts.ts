import type { Camera, InstancedMesh, Object3D, Scene, Vector3 } from 'three';
import type { Finish, TRAILS } from './shop/catalog.ts';

// Units: metres, seconds. Y is up. The hero model faces -Z at yaw 0.

/** What a blow came from: each hero has four or five of these. */
export type Weapon = 'bolt' | 'missile' | 'chest' | 'hands' | 'axe' | 'throw' | 'thunder';
export interface Target { hurt(damage: number, by?: Weapon): void }

/** Something missiles can chase. */
export interface Prey extends Target {
  position: Vector3;
  /** Above 0 while destroyed: seconds until it comes back. */
  wait: number;
}

/** Prey in the air, which missiles lock on to by themselves. */
export interface Foe extends Prey {
  radius: number;
  /** The hero can see it. */
  visible: boolean;
  /** Shoots back, so missiles go for it first. */
  hostile?: boolean;
  /** Missiles and the aim never lock on it: that would give it away. */
  secret?: boolean;
}

export interface Hit { distance: number; point: Vector3; normal: Vector3; /** Set when something destructible was hit. */ target?: Target }

export interface World {
  /** Feet position where the hero starts, on a clear surface. */
  spawn: Vector3;
  /** Height of the highest walkable surface at (x, z) that is at or below fromY. */
  groundHeight(x: number, z: number, fromY: number): number;
  /** Pushes a vertical capsule (feet at pos) out of buildings and world limits, mutating pos.
   *  Returns the push normal (valid until the next call) or null when nothing was touched. */
  collide(pos: Vector3, radius: number, height: number): Vector3 | null;
  /** dir must be normalised. Hits buildings, ground and cars. */
  raycast(origin: Vector3, dir: Vector3, maxDistance: number): Hit | null;
  update(dt: number, focus: Vector3): void;
  /** Call after update, with the camera as it will draw: what it cannot see is left out of the frame. Never called, all is drawn. */
  view?(camera: Camera): void;
  /** Porto Áureo: brings the ship with nobody in it to one of its berths, or sends it away (-1). */
  moor?(berth: number): void;
  /** Asgard: puts out the red of the rainbow bridge, or lights it again. */
  fadeRed?(out: boolean): void;
  /** Asgard: the star made of spoons, from 0 (none) to 4 (finished and lit). */
  growStar?(stage: number): void;
  /** Has `view` leave out the copies of this mesh too. Call what it returns with how many copies were written, each time they change. */
  watch?(mesh: InstancedMesh): (count: number) => void;
  /** Graphics level: side of the sun's shadow map in pixels, 0 for none, and a factor on how far away small things are drawn. */
  detail?(shadows: number, reach: number): void;
  /** Height of the water surface over (x, z), or -Infinity where the ground is dry. The bed under it is groundHeight. */
  water?(x: number, z: number): number;
  /** Something broke the water over (x, z): spray flies and rings spread. power: 0 a swimmer's stroke, 1 an explosion. */
  splash?(x: number, z: number, power: number): void;
  /** A blow of the hero ended here, on nothing alive. */
  struck?(at: Vector3): void;
  /** Something frightening happened: people within the radius run from it. */
  scare?(at: Vector3, radius: number): void;
  /** Metres from (x, z) to the nearest tree crown, negative under it. Crowns are not solid, so collide does not feel them. */
  crownGap?(x: number, z: number): number;
  /** Whether a road, where cars drive and park, comes within room metres of (x, z). */
  nearRoad?(x: number, z: number, room: number): boolean;
  /** Living enemies in the upright cylinder of this radius around a point, at any height. */
  within?(at: Vector3, radius: number): Prey[];
  cars?: {
    /** The car closest to the line of sight, ignoring walls. */
    aim(origin: Vector3, dir: Vector3, maxDistance: number): Prey | null;
    blast(at: Vector3, radius: number, damage: number): void;
    /** Destroyed cars, still burning. */
    wrecks: Prey[];
    /** Cars destroyed since the reader last emptied the list. */
    blown: Prey[];
    /** Moves the smoke particle at offset i of pos and vel out of any car. */
    shove(pos: Float32Array, vel: Float32Array, i: number): void;
  };
}

export interface Input {
  /** -1..1, right positive. */
  strafe: number;
  /** -1..1, forward positive. */
  forward: number;
  /** Held: jump, then take off and climb. */
  up: boolean;
  /** Held: descend. */
  down: boolean;
  /** Held: sprint on the ground, supersonic flight in the air. */
  boost: boolean;
  /** Held: pulse shots. */
  fire: boolean;
  /** True for one frame on press. */
  dodge: boolean;
  /** True for one frame on press: dive and hit the ground. */
  slam: boolean;
  /** True for one frame on press: shoulder missile salvo. */
  missiles: boolean;
  /** True for one frame on press: turn flight off/on. */
  toggleFlight: boolean;
  /** True for one frame on press: blue beam from the chest. */
  chestBeam: boolean;
  /** True for one frame on press: red lasers from the joined hands. */
  handBeam: boolean;
  /** Held: gather the thunderstorm; it falls on release once it is full. Only the storm hero has it. */
  thunder: boolean;
  /** True for one frame on press: take the armour off or put it back on. */
  toggleSuit: boolean;
}

export type HeroState = 'ground' | 'jump' | 'hover' | 'flight' | 'slam' | 'swim';

export type BeamKind = 'chest' | 'hands';

export interface Hero {
  /** Feet position. */
  position: Vector3;
  velocity: Vector3;
  state: HeroState;
  /** 0..1, decays by itself; the camera shakes with it. */
  shake: number;
  /** Above 0 during a dodge: seconds left of it. */
  dodge: number;
  /** Impact speed on the frame of a landing, otherwise 0. */
  landed: number;
  /** True on the frame a shot leaves. */
  fired: boolean;
  /** Metres of water over the feet; 0 on dry ground and in the air. */
  wet: number;
  object: Object3D;
  /** charge: 1 = ready; drains to 0 while the beam burns, then refills. */
  beams: { readonly active: BeamKind | null; readonly charge: Readonly<Record<BeamKind, number>>;
    /** Seconds from empty to ready. */
    readonly reload: Readonly<Record<BeamKind, number>> };
  /** Thunderstorm, for heroes that have it: charge 1 = full. */
  thunder?: { readonly charge: number; /** Why it cannot start now, while its button is held. */ readonly blocked: string };
  /** True while the weapon of a hero who throws it is away from his hand. */
  readonly hurled?: boolean;
  /** Missile launch points on the right and left shoulder. */
  pods: Object3D[];
  /** What the shop changes on him; nothing given means as he was made. */
  outfit: {
    dye(colors?: { main: number; trim: number; finish?: Finish }): void;
    trail(trail?: { color: number; second?: number; style: typeof TRAILS[number] }): void;
    /** Joints that carry the emblem: the chest, the right shoulder and, where it is a plate, the left one. */
    chest: Object3D; shoulders: Object3D[];
  };
  /** False while the pilot goes without armour. */
  suited: boolean;
  /** Plays the nanotech armour closing over the pilot. */
  suitUp(): void;
  /** aim is the normalised camera forward vector. */
  update(dt: number, input: Input, aim: Vector3, world: World): void;
}

export type CreateHero = (scene: Scene, textureSize?: number) => Hero;
/** Adds everything it needs to the scene, including sky, fog and lights. */
export type CreateCity = (scene: Scene) => World;
