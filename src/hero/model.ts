import * as THREE from 'three';
import { createArmour } from './armour.ts';
import { createBody } from './body.ts';
import { createDye } from './dye.ts';
import type { Kind, Piece, V3 } from './kit.ts';
import { lerp } from './movement.ts';
import { createNano } from './nano.ts';
import { createPilot } from './pilot.ts';

/** Lengths of the leg; with the hip at 0.96 m they put the sole exactly on the ground. */
export const THIGH = 0.4, SHIN = 0.42, ANKLE = 0.14;

export interface Side {
  shoulder: THREE.Group; elbow: THREE.Group; hip: THREE.Group; knee: THREE.Group; ankle: THREE.Group;
  /** The pilot's own shoulder and elbow, which sit closer to the body than the armour's. */
  arm: THREE.Object3D; forearm: THREE.Object3D;
  /** Flight panel that slides out of the pack. */
  wing: THREE.Group; wingtip: THREE.Object3D;
  muzzle: THREE.Object3D; pod: THREE.Object3D; calfJet: THREE.Object3D; wingJet: THREE.Object3D;
}
export interface Rig {
  object: THREE.Group; body: THREE.Group; chest: THREE.Group; head: THREE.Group;
  /** Index 0 is the right side, 1 the left (mirrored, so equal angles are symmetric). */
  sides: [Side, Side];
  nano: ReturnType<typeof createNano>;
  /** Colours of the armour. */
  dye: ReturnType<typeof createDye>;
  /** The person inside; only drawn while the armour is open. */
  pilot: THREE.Object3D;
  shells: THREE.Mesh[];
  /** Weapons in the right and left hand; empty for the soldier. */
  held: THREE.Group[];
}

export interface Armour {
  pieces: Record<'body' | 'chest' | 'head' | 'shoulder' | 'elbow' | 'hip' | 'knee' | 'ankle' | 'wing', Piece> & { shoulderLeft?: Piece; held?: Piece[] };
  materials: Partial<Record<Kind, THREE.Material>>;
}

export type BuildArmour = (textureSize?: number) => Armour;

export function createRig(textureSize?: number, build: BuildArmour = createArmour): Rig {
  const nano = createNano(), { pieces, materials } = build(textureSize);
  const dye = createDye();
  if (materials.plate) dye.patch(materials.plate);
  for (const material of Object.values(materials)) nano.patch(material);

  const joint = (parent: THREE.Object3D, [x, y, z]: V3, piece: Piece) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    for (const [kind, geo] of piece()) {
      const mesh = new THREE.Mesh(geo, materials[kind]);
      mesh.castShadow = mesh.receiveShadow = kind !== 'glow';
      g.add(mesh);
    }
    parent.add(g);
    return g;
  };

  const object = new THREE.Group();
  const body = joint(object, [0, 1, 0], pieces.body);
  body.rotation.order = 'ZXY';
  const chest = joint(body, [0, 0.12, 0], pieces.chest);
  const reactor = new THREE.PointLight(0x2f9dff, 0.07, 0.6, 2);
  reactor.position.set(0, 0.255, -0.253);
  chest.add(reactor);
  const head = joint(chest, [0, 0.45, 0], pieces.head);

  const pilot = createPilot();
  head.add(pilot);
  // Sits on the shirt, so the breastplates cover it.
  const implant = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.054, 0.02, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0b0c10 }));
  const core = new THREE.Mesh(new THREE.CircleGeometry(0.036, 6).rotateY(Math.PI).translate(0, 0, -0.012), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.7, 3) }));
  implant.add(core);
  implant.position.set(0, 0.255, -0.115);
  implant.scale.setScalar(0.8);
  implant.name = 'reactor';
  chest.add(implant);

  const makeSide = (sign: number): Side => {
    const flip = (parent: THREE.Object3D) => {
      const g = new THREE.Group();
      g.scale.x = sign;
      parent.add(g);
      return g;
    };
    const mark = (parent: THREE.Object3D, ...at: V3) => {
      const o = new THREE.Object3D();
      o.position.set(...at);
      parent.add(o);
      return o;
    };
    const upper = flip(chest), lower = flip(body);
    const shoulder = joint(upper, [0.29, 0.36, 0], (sign < 0 && pieces.shoulderLeft) || pieces.shoulder), elbow = joint(shoulder, [0, -0.3, 0], pieces.elbow);
    const hip = joint(lower, [0.13, -0.04, 0], pieces.hip), knee = joint(hip, [0, -THIGH, 0], pieces.knee), ankle = joint(knee, [0, -SHIN, 0], pieces.ankle);
    const arm = mark(upper, 0.2, 0.325, 0), forearm = mark(arm, 0.05, -0.245, 0);
    const wing = joint(upper, [0.17, 0.4, 0.2], pieces.wing);
    return {
      shoulder, elbow, hip, knee, ankle, arm, forearm, wing, wingtip: mark(wing, 0, 0.56, 0),
      muzzle: mark(elbow, 0, -0.42, -0.02), pod: mark(upper, 0.112, 0.52, 0.17),
      calfJet: mark(knee, 0, -0.35, 0.104), wingJet: mark(upper, 0.112, 0.11, 0.178),
    };
  };
  const sides: [Side, Side] = [makeSide(1), makeSide(-1)];
  const held = (pieces.held ?? []).map((piece, i) => Object.assign(joint(sides[i].elbow, [0, -0.4, -0.02], piece), { name: `weapon ${i}` }));
  const palm = new THREE.Object3D();
  palm.position.set(0.012, -0.36, -0.02);
  palm.name = 'hand';
  sides[0].forearm.add(palm);
  object.updateMatrixWorld(true);
  const clothed = createBody([body, chest, head, ...sides.flatMap((s) => [s.arm, s.forearm, s.hip, s.knee, s.ankle])]);
  nano.cover(pilot, true);
  nano.cover(clothed, false);
  pilot.add(clothed);
  pilot.visible = false;
  return { object, body, chest, head, sides, held, nano, dye, pilot, shells: nano.bake(object, head, materials) };
}

/** open 0 = tucked beside the pack, 1 = full span; sweep 0..1 folds the panel back. */
export function poseWing(side: Side, open: number, sweep: number) {
  side.wing.rotation.z = -lerp(3.02, 1.3 + sweep * 0.75, open);
  side.wing.scale.setScalar(lerp(0.62, 1, open));
}
