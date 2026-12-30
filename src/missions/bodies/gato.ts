// The Christmas Cat, made in code until its sculpted model is ready: a black cat as big as a house, nearly all of it fur, with snow on its nose.
// Four legs, with the names Garm uses. `cachecol` is the scarf it gets at the end, long enough for a street. buildRink() makes a sheet of ice.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { assemble, ball, bare, dice, floorAt, limb, melt, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  preto: [0x22222f, 0.95, 0], ponta: [0x44445c, 0.95, 0], neve: [0xf4f8ff, 0.8, 0, 0.12], rosa: [0xe58a94, 0.5, 0], olho: [0xf2d52c, 0.12, 0, 0.9], pupila: [0x07070a, 0.1, 0], bigode: [0xf3f3f7, 0.4, 0, 0.2], garra: [0xe9e2d2, 0.4, 0],
  la: [0xd23a3a, 0.95, 0], branco: [0xf4efe6, 0.95, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.0, -0.5], tronco: [0, 1.02, -0.2], cabeca: [0, 1.36, 0.6], cauda: [0, 1.16, -0.9], cachecol: [0, 1.3, 0.5], 'orelha-e': [0.19, 1.92, 0.66],
  'braco-e': [0.2, 0.86, 0.36], 'antebraco-e': [0.21, 0.46, 0.37], 'coxa-e': [0.21, 0.88, -0.56], 'canela-e': [0.24, 0.44, -0.62],
};

export function buildGato() {
  const { model, part, other } = assemble('Gato', LOOKS, JOINTS), roll = dice(25), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const fur = (skin: THREE.BufferGeometry, every: number, thick: number, where: (p: THREE.Vector3) => number, back = v(0, -0.5, -1), stuff: Piece[0] = 'preto'): Piece[] =>
    tufts(skin, every, thick, roll, (p, n) => { const long = where(p); return long ? { to: back.clone().addScaledVector(n, 0.8), long: long * roll(0.8, 1.2) } : null; }).map((g) => [stuff, g]);
  const orb = (r: Point, at: Point, wide = 9, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);

  const hips = skinOver(melt(0.12, ball([0, 0.98, -0.6], [0.45, 0.44, 0.42]), limb([0, 1.0, -0.4], [0, 1.02, -0.1], 0.4, 0.42)), [-0.7, 0.36, -1.22], [0.7, 1.62, 0.42], 0.105);
  part('quadril', [['preto', hips], ...fur(hips, 2.6, 0.09, (p) => (p.y < 0.7 ? 0.13 : 0), v(0, -1, -0.5))]);
  const trunk = skinOver(melt(0.14, ball([0, 1.0, 0.26], [0.45, 0.47, 0.4]), ball([0, 0.96, -0.1], [0.47, 0.45, 0.42]), limb([0, 1.12, 0.38], [0, 1.44, 0.58], 0.33, 0.25)), [-0.7, 0.3, -0.72], [0.7, 1.92, 1.06], 0.105);
  part('tronco', [['preto', trunk], ...fur(trunk, 1.7, 0.09, (p) => (p.z > 0.42 && p.y > 0.85 && p.y < 1.42 ? 0.2 : 0), v(0, -1, 0.1), 'ponta'), ...fur(trunk, 2.4, 0.09, (p) => (p.y < 0.66 ? 0.13 : 0), v(0, -1, -0.3)), ['neve', orb([0.19, 0.05, 0.26], [0.03, 1.405, -0.12], 9, 4)]]);

  // A round head, all cheeks, with the look of somebody checking your coat.
  const skull = skinOver(melt(0.06, ball([0, 1.7, 0.7], [0.29, 0.235, 0.24]), ball([0.18, 1.6, 0.76], [0.13, 0.12, 0.12]), ball([-0.18, 1.6, 0.76], [0.13, 0.12, 0.12]), ball([0.055, 1.585, 0.915], [0.085, 0.065, 0.08]), ball([-0.055, 1.585, 0.915], [0.085, 0.065, 0.08])), [-0.44, 1.32, 0.34], [0.44, 2.04, 1.12], 0.082);
  part('cabeca', [
    ['preto', skull], ...fur(skull, 2.2, 0.085, (p) => (Math.abs(p.x) > 0.2 && p.y < 1.74 && p.z < 0.88 ? 0.2 : 0), v(0, -0.5, -0.5)), ...fur(skull, 3.5, 0.06, (p) => (Math.abs(p.x) > 0.2 && p.y < 1.7 && p.z < 0.84 ? 0.22 : 0), v(0, -0.3, -0.6), 'ponta'),
    ['rosa', orb([0.036, 0.026, 0.024], [0, 1.632, 1.0], 7, 5)], ['neve', orb([0.062, 0.03, 0.05], [0.01, 1.672, 0.972], 8, 5)], ['neve', orb([0.022, 0.018, 0.022], [0.075, 1.652, 0.978], 6, 4)], ['neve', orb([0.1, 0.03, 0.09], [-0.03, 1.925, 0.68], 8, 4)],
    ['pupila', strand([[-0.075, 1.548, 0.97], [-0.035, 1.53, 0.99], [0, 1.555, 1.0], [0.035, 1.53, 0.99], [0.075, 1.548, 0.97]], [0.006, 0.009, 0.007, 0.009, 0.006], 4, 6)], ['rosa', orb([0.022, 0.034, 0.014], [0.012, 1.512, 0.985], 6, 5)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', orb([0.082, 0.078, 0.034], [s * 0.128, 1.75, 0.898], 12, 8).rotateY(0)], ['pupila', orb([0.024, 0.064, 0.016], [s * 0.122, 1.75, 0.926], 7, 6)], ['neve', orb([0.014, 0.014, 0.008], [s * 0.1, 1.78, 0.94], 5, 4)],
      // One brow up: that coat is from last year.
      ['preto', strand([[s * 0.03, 1.825 + (s > 0 ? 0.03 : -0.012), 0.918], [s * 0.12, 1.845 + (s > 0 ? 0.035 : -0.012), 0.905], [s * 0.21, 1.81 + (s > 0 ? 0.02 : 0), 0.85]], [0.022, 0.032, 0.014], 5, 4)],
      ...[0.05, 0, -0.045].map((dy, i): Piece => ['bigode', strand([[s * 0.1, 1.59 + dy * 0.4, 0.965], [s * 0.3, 1.6 + dy * 1.6, 0.95], [s * 0.47, 1.56 + dy * 2.6 + i * 0.01, 0.86]], [0.007, 0.006, 0.001], 4, 4)]),
    ]),
  ]);
  const ear = (): Piece[] => {
    const cone = (r: number, h: number, z: number) => bare(new THREE.ConeGeometry(r, h, 7, 2)).scale(1, 1, 0.5).rotateX(-0.08).rotateZ(-0.3).translate(0.2, 1.97, z);
    return [['preto', cone(0.115, 0.28, 0.67)], ['rosa', cone(0.07, 0.2, 0.705).translate(0, -0.02, 0)], ['ponta', strand([[0.16, 1.88, 0.72], [0.18, 1.97, 0.75], [0.2, 2.02, 0.75]], [0.022, 0.014, 0.002], 4, 2)]];
  };
  part('orelha-e', ear()); part('orelha-d', other(ear()));

  // The tail asks a question of its own.
  const brush = strand([[0, 1.12, -0.86], [0, 1.2, -1.16], [0.02, 1.5, -1.3], [0.04, 1.8, -1.2], [0.05, 1.98, -1.02], [0.05, 1.9, -0.86], [0.05, 1.79, -0.88]], [0.11, 0.14, 0.165, 0.175, 0.165, 0.13, 0.04], 10, 18);
  part('cauda', [['preto', brush], ...fur(brush, 1.5, 0.08, (p) => (p.y > 1.7 ? 0.14 : 0), v(0, 0.5, 0.5), 'ponta')]);

  const paw = (x: number, z: number): Piece[] => [['preto', skinOver(floorAt(0.008, melt(0.03, ball([x, 0.1, z], [0.135, 0.1, 0.14]), ball([x - 0.06, 0.07, z + 0.1], [0.055, 0.065, 0.065]), ball([x + 0.06, 0.07, z + 0.1], [0.055, 0.065, 0.065]))), [x - 0.22, -0.07, z - 0.22], [x + 0.22, 0.3, z + 0.26], 0.07)], ...[-0.07, 0, 0.07].map((d): Piece => ['garra', strand([[x + d, 0.05, z + 0.16], [x + d, 0.025, z + 0.21]], [0.014, 0.002], 4, 1)])];
  const leg = (a: Point, b: Point, r: number, s: number, min: Point, max: Point, long: number): Piece[] => { const g = skinOver(limb(a, b, r, s), min, max, 0.085); return [['preto', g], ...fur(g, 3.2, 0.07, (p) => (p.z < a[2] - 0.08 ? long * 0.7 : 0), v(0, -1, -0.4))]; };
  const upperFront = () => leg([0.21, 0.9, 0.36], [0.21, 0.44, 0.37], 0.19, 0.13, [-0.12, 0.18, 0.02], [0.52, 1.24, 0.7], 0.14);
  const lowerFront = () => [...leg([0.21, 0.46, 0.37], [0.21, 0.14, 0.38], 0.11, 0.1, [-0.02, -0.08, 0.12], [0.44, 0.72, 0.62], 0.1), ...paw(0.21, 0.42)];
  const upperHind = () => leg([0.21, 0.88, -0.54], [0.24, 0.46, -0.6], 0.25, 0.14, [-0.14, 0.18, -0.94], [0.58, 1.26, -0.18], 0.18);
  const lowerHind = () => [...leg([0.24, 0.46, -0.62], [0.24, 0.14, -0.62], 0.11, 0.095, [0, -0.08, -0.88], [0.48, 0.72, -0.36], 0.1), ...paw(0.24, -0.57)];
  part('braco-e', upperFront()); part('braco-d', other(upperFront()));
  part('antebraco-e', lowerFront()); part('antebraco-d', other(lowerFront()));
  part('coxa-e', upperHind()); part('coxa-d', other(upperHind()));
  part('canela-e', lowerHind()); part('canela-d', other(lowerHind()));

  // Knitted by the whole street: red and white in turns, twice round the neck.
  const turn = (a: number): Point => [Math.sin(a) * 0.37, 1.24 + Math.cos(a) * -0.08 + a * 0.012, 0.47 + Math.cos(a) * 0.35];
  const wool: Piece[] = Array.from({ length: 10 }, (_, i): Piece => [i % 2 ? 'branco' : 'la', strand([0, 0.5, 1].map((k) => turn((i + k * 1.04) * 0.63)), [0.1, 0.105, 0.1], 7, 3)]);
  const tail: Piece[] = Array.from({ length: 5 }, (_, i): Piece => [i % 2 ? 'branco' : 'la', bare(new THREE.BoxGeometry(0.2, 0.125, 0.06)).rotateX(0.1).rotateZ(-0.1).translate(0.14 + i * 0.012, 1.1 - i * 0.12, 0.86 - i * 0.012)]);
  part('cachecol', [...wool, ...tail]);
  return model;
}

/** A sheet of ice `radius` metres wide with a rim of snow, and the marks of old skates. */
export function buildRink(radius: number) {
  const edge = (a: number) => radius * (1 + Math.sin(a * 3 + 1) * 0.06 + Math.sin(a * 5) * 0.04), round = (k: number) => Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return new THREE.Vector2(Math.cos(a) * edge(a) * k, Math.sin(a) * edge(a) * k); });
  const flat = (g: THREE.BufferGeometry, y: number) => g.rotateX(-Math.PI / 2).translate(0, y, 0);
  const rim = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(round(1).map((p, i) => new THREE.Vector3(p.x, 0.04 + Math.sin(i * 1.7) * 0.05, p.y)), true), 60, 0.2, 5, true);
  const marks = mergeGeometries([[0.3, 0.2, 0.55, 0.5], [-0.35, -0.3, 0.6, 2.2], [0.1, -0.5, 0.45, 3.9], [-0.4, 0.35, 0.5, 5.2]].map(([x, y, r, a]) => flat(new THREE.RingGeometry(r * radius - 0.03, r * radius + 0.03, 24, 1, a, 1.7).translate(x * radius * 0.6, y * radius * 0.6, 0), 0.12)))!;
  return { ice: flat(new THREE.ShapeGeometry(new THREE.Shape(round(1))), 0.09), rim, marks };
}
