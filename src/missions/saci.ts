// The Saci, in person: he hops along on his one leg, never in a hurry, with a sieve in his hands. A friend, and so not one of the bodies of villain-body.ts.
import * as THREE from 'three';
import { buildSaci } from './bodies/romao.ts';
import { createSkin } from './skin.ts';
import { romao } from './skins/romao.ts';
import { bodyParts } from './villain-body.ts';

/** wait: stands and looks round. hop: goes somewhere. catch: the sieve comes down. cap: the red cap in his hand. */
export type SaciAct = 'wait' | 'hop' | 'catch' | 'cap';
const PARENT: Record<string, string> = { tronco: 'quadril', 'coxa-e': 'quadril', 'canela-e': 'coxa-e', cabeca: 'tronco', peneira: 'tronco', 'braco-e': 'tronco', 'braco-d': 'tronco', 'antebraco-e': 'braco-e', 'antebraco-d': 'braco-d', 'presente-d': 'antebraco-d' };
const THIGH = 0.3, SHIN = 0.4; // m, in the model

export function createSaci(size: number) {
  const object = new THREE.Group(), joints = new Map<string, THREE.Mesh>(), rest = new Map<string, THREE.Vector3>(), skins = { saci: romao };
  object.scale.setScalar(size);
  object.visible = false;
  object.rotation.order = 'YXZ';
  let time = 0, beat = 0, down = 0;
  function dress() {
    const material = createSkin('saci', skins), parts = bodyParts(buildSaci(), skins);
    for (const { name, geometry } of parts) { const mesh = new THREE.Mesh(geometry, material); mesh.castShadow = mesh.receiveShadow = true; mesh.rotation.order = 'YXZ'; joints.set(name, mesh); }
    for (const { name, at } of parts) {
      const parent = PARENT[name], place = at.clone().sub(parts.find((p) => p.name === parent)?.at ?? new THREE.Vector3());
      joints.get(name)!.position.copy(place);
      rest.set(name, place);
      (joints.get(parent) ?? object).add(joints.get(name)!);
    }
  }
  if (typeof document !== 'undefined') setTimeout(dress);
  const turn = (name: string, x: number, y = 0, z = 0, k = 1) => { const { rotation: r } = joints.get(name)!; r.x += (x - r.x) * k; r.y += (y - r.y) * k; r.z += (z - r.z) * k; };

  return {
    object,
    pose(act: SaciAct, dt: number) {
      time += dt;
      if (!joints.size) return;
      const k = 1 - Math.exp(-12 * dt), breath = Math.sin(time * 1.9), sway = Math.sin(time * 1.1), hips = joints.get('quadril')!;
      beat = act === 'hop' ? (beat + dt * 2) % 1 : 0;
      const air = act === 'hop' ? Math.max(0, Math.sin(beat * Math.PI * 1.35)) : 0, bend = act === 'hop' ? 0.12 + (1 - air) * 0.45 : 0.06 + breath * 0.02;
      down += ((act === 'catch' ? 1 : 0) - down) * k;
      const knee = bend + down * 0.75;
      // The foot stays under him, flat on the ground, however far he bends his knee.
      turn('coxa-e', -knee, 0, 0, k); turn('canela-e', knee * 2, 0, 0, k);
      const { x } = joints.get('coxa-e')!.rotation;
      hips.position.y = rest.get('quadril')!.y - (THIGH + SHIN) * (1 - Math.cos(x)) + air * 0.34;
      hips.rotation.z = act === 'hop' ? 0 : sway * 0.025; // on one foot nobody stands quite still
      turn('tronco', 0.05 + down * 0.35 + breath * 0.015, sway * 0.05, 0, k);
      turn('cabeca', -0.05 - down * 0.2, sway * (act === 'hop' ? 0.05 : 0.3), sway * 0.05, k);
      const cap = act === 'cap', sieve = joints.get('peneira')!;
      joints.get('presente-d')!.visible = cap;
      sieve.position.copy(rest.get('peneira')!).add(cap ? new THREE.Vector3(0.36, -0.06, -0.2) : new THREE.Vector3(0, 0.05 - down * 0.5 + air * 0.05, 0.06 + down * 0.15));
      sieve.rotation.set(cap ? 0 : -0.15 + down * 0.2, 0, cap ? 1.35 : 0); // under his arm, once it has done its work
      turn('braco-e', cap ? -0.1 : -0.75 - down * 0.1, 0, cap ? 0.3 : 0.1, k); turn('antebraco-e', cap ? -0.5 : -0.75 + down * 0.6, 0, cap ? 0 : -0.15, k);
      turn('braco-d', cap ? -0.35 + breath * 0.05 : -0.75 - down * 0.1, 0, cap ? -0.3 : -0.1, k); turn('antebraco-d', cap ? -0.75 : -0.75 + down * 0.6, 0, cap ? 0.3 : 0.15, k);
    },
  };
}
