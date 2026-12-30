// The Curupira, made in code like thrym.ts until his sculpted model is ready. A boy of the forest: big head, hair of fire, a tunic of leaves, a whistle made of a nut, and feet that point backwards.
// Also the bushes he hides in (`buildBush`) and his footprints (`buildPrint`), with the toes towards +z.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0x8f5230, 0.7, 0], urucum: [0xc22f1c, 0.75, 0], fogo: [0xff3d00, 0.6, 0, 0.9], chama: [0xff9a08, 0.6, 0, 1], folha: [0x3f8f35, 0.8, 0], broto: [0x86c94a, 0.8, 0], seca: [0xb98a34, 0.85, 0], galho: [0x4a3220, 0.9, 0],
  olho: [0xfdf8ea, 0.2, 0], iris: [0x3fc24a, 0.2, 0, 0.7], pupila: [0x10160c, 0.1, 0], boca: [0x5a1d18, 0.6, 0], dente: [0xb8e08a, 0.35, 0], noz: [0x6b3f1e, 0.35, 0], rastro: [0xcff57a, 0.9, 0, 0.55],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.72, 0], tronco: [0, 0.78, 0], cabeca: [0, 1.27, 0], juba: [0, 1.72, -0.03],
  'braco-e': [0.2, 1.16, 0], 'antebraco-e': [0.34, 0.93, 0.0], 'coxa-e': [0.1, 0.7, 0], 'canela-e': [0.115, 0.38, 0.0],
};
const leaf = (at: Point, tip: Point, wide: number, thick = 0.3): THREE.BufferGeometry => {
  const a = new THREE.Vector3(...at), b = new THREE.Vector3(...tip), long = a.distanceTo(b);
  const g = facets(new THREE.OctahedronGeometry(1, 0).scale(wide, long / 2, wide * thick).translate(0, long / 2, 0));
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize())).translate(...at);
};

export function buildCurupira() {
  const { model, part, other } = assemble('Curupira', LOOKS, JOINTS), roll = dice(29);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  /** A ring of leaves around the body, hanging down and out. */
  const skirt = (y: number, r: number, n: number, long: number, wide: number, turn = 0): Piece[] => Array.from({ length: n }, (_, i): Piece => {
    const a = (i / n) * Math.PI * 2 + turn, x = Math.sin(a), z = Math.cos(a) * 0.85, l = long * (0.85 + roll() * 0.3);
    return [(['folha', 'broto', 'folha', 'seca', 'folha'] as const)[Math.floor(roll() * 5)], leaf([x * r, y, z * r], [x * (r + l * 0.35), y - l, z * (r + l * 0.35)], wide)];
  });

  part('quadril', [['pele', skinOver(ball([0, 0.72, 0], [0.155, 0.11, 0.125]), [-0.22, 0.56, -0.19], [0.22, 0.88, 0.19], 0.055)], ...skirt(0.8, 0.14, 13, 0.27, 0.062), ...skirt(0.79, 0.15, 11, 0.18, 0.055, 0.25)]);
  const chest = melt(0.05, ball([0, 0.86, 0], [0.145, 0.13, 0.115]), ball([0, 1.05, 0], [0.165, 0.15, 0.12]), limb([0, 1.15, 0], [0, 1.28, 0], 0.075, 0.062));
  part('tronco', [
    ['pele', skinOver(chest, [-0.26, 0.7, -0.2], [0.26, 1.36, 0.2], 0.055)], ...skirt(1.17, 0.125, 11, 0.2, 0.06, 0.1), ...skirt(1.07, 0.15, 12, 0.21, 0.06), ...skirt(0.96, 0.145, 11, 0.19, 0.058, 0.2),
    ['galho', bare(new THREE.TorusGeometry(0.115, 0.011, 5, 18).rotateX(1.25)).translate(0, 1.18, 0.035)], ['noz', gem([0.036, 0.044, 0.034], [0, 1.09, 0.165])], ['pupila', gem([0.01, 0.01, 0.008], [0, 1.1, 0.197], 6, 4)],
  ]);

  const skull = melt(0.045, ball([0, 1.52, 0], [0.225, 0.205, 0.2]), ball([0, 1.4, 0.035], [0.155, 0.1, 0.145]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.3, 1.24, -0.26], [0.3, 1.78, 0.26], 0.055)], ['pele', gem([0.036, 0.03, 0.036], [0, 1.475, 0.208], 9, 6)],
    ['boca', strand([[-0.1, 1.425, 0.155], [-0.05, 1.39, 0.188], [0, 1.38, 0.196], [0.05, 1.39, 0.188], [0.1, 1.425, 0.155]], [0.008, 0.024, 0.028, 0.024, 0.008], 6, 8)],
    ...[-1.5, -0.5, 0.5, 1.5].map((i): Piece => ['dente', facets(new THREE.BoxGeometry(0.027, 0.022, 0.014).translate(i * 0.03, 1.4 + Math.abs(i) * 0.004, 0.214 - Math.abs(i) * 0.008))]),
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.056, 0.058, 0.022], [s * 0.088, 1.545, 0.178])], ['iris', gem([0.031, 0.035, 0.011], [s * 0.082, 1.542, 0.196], 9, 6)], ['pupila', gem([0.015, 0.019, 0.007], [s * 0.08, 1.542, 0.206], 7, 5)], ['olho', gem([0.006, 0.007, 0.004], [s * 0.08 + 0.01, 1.555, 0.212], 5, 3)],
      ['fogo', strand([[s * 0.03, 1.605, 0.2], [s * 0.095, 1.64, 0.185], [s * 0.165, 1.615, 0.135]], [0.012, 0.017, 0.003], 5, 5)], // eyebrows of fire too
      ['pele', facets(new THREE.ConeGeometry(0.045, 0.14, 6).scale(1, 1, 0.5).rotateZ(-s * 1.05).translate(s * 0.265, 1.55, -0.01))],
      ...[0, 1].map((i): Piece => ['urucum', strand([[s * 0.075, 1.465 - i * 0.03, 0.19], [s * 0.135, 1.475 - i * 0.032, 0.158], [s * 0.18, 1.485 - i * 0.036, 0.105]], [0.004, 0.009, 0.004], 4, 5)]),
    ]),
  ]);
  const tongue = (stuff: Piece[0], a: number, tilt: number, long: number, r: number): Piece => {
    const x = Math.sin(a), z = Math.cos(a), base: Point = [x * 0.15 * tilt, 1.64 + (1 - tilt) * 0.09, z * 0.14 * tilt - 0.02], out = tilt * 0.16;
    return [stuff, strand([base, [base[0] + x * out, base[1] + long * 0.45, base[2] + z * out - 0.02], [base[0] + x * out * 0.8 + (roll() - 0.5) * 0.08, base[1] + long, base[2] + z * out * 0.7 - 0.08]], [r, r * 0.95, 0], 6, 6, false)];
  };
  part('juba', [
    ['fogo', skinOver((x, y, z) => Math.max(ball([0, 1.54, -0.02], [0.262, 0.24, 0.245])(x, y, z), 1.6 - y + Math.max(0, -z) * -1.3), [-0.33, 1.26, -0.33], [0.33, 1.86, 0.28], 0.06)],
    ...Array.from({ length: 9 }, (_, i) => tongue('fogo', (i / 9) * Math.PI * 2, 1, 0.26 + roll() * 0.1, 0.075)), ...Array.from({ length: 6 }, (_, i) => tongue('chama', (i / 6) * Math.PI * 2 + 0.4, 0.7, 0.33 + roll() * 0.08, 0.055)), tongue('fogo', 0, 0.1, 0.42, 0.09), tongue('chama', 2, 0.35, 0.38, 0.05),
  ]);

  const upper = (): Piece[] => [['pele', skinOver(limb([0.18, 1.16, 0], [0.34, 0.93, 0], 0.058, 0.046), [0.08, 0.84, -0.09], [0.42, 1.25, 0.09], 0.042)], ['urucum', bare(new THREE.TorusGeometry(0.054, 0.01, 5, 14).rotateX(Math.PI / 2).rotateZ(0.61)).translate(0.262, 1.045, 0)], ['broto', leaf([0.27, 1.05, 0.03], [0.34, 0.95, 0.08], 0.03)]];
  const lower = (): Piece[] => [['pele', skinOver(melt(0.02, limb([0.34, 0.93, 0], [0.42, 0.72, 0.03], 0.046, 0.036), ball([0.435, 0.665, 0.04], [0.036, 0.048, 0.042])), [0.24, 0.56, -0.08], [0.52, 1.0, 0.13], 0.038)],
    ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.44, 0.64, 0.04 + i * 0.026], [0.452, 0.595, 0.045 + i * 0.03], [0.44, 0.56, 0.05 + i * 0.03]], [0.016, 0.015, 0.01], 5, 3)]), ['galho', bare(new THREE.TorusGeometry(0.042, 0.009, 5, 12).rotateX(Math.PI / 2).rotateZ(0.35)).translate(0.408, 0.755, 0.025)]];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['pele', skinOver(limb([0.1, 0.7, 0], [0.115, 0.38, 0], 0.075, 0.056), [0, 0.28, -0.1], [0.22, 0.8, 0.1], 0.046)]];
  // The heel in front, the toes behind.
  const shin = (): Piece[] => [['pele', skinOver(floorAt(0, melt(0.03, limb([0.115, 0.38, 0], [0.12, 0.1, 0], 0.055, 0.042), ball([0.12, 0.045, 0.035], [0.05, 0.045, 0.055]), ball([0.122, 0.045, -0.13], [0.072, 0.045, 0.09]))), [0.02, -0.05, -0.27], [0.23, 0.46, 0.13], 0.042)],
    ...[-2, -1, 0, 1, 2].map((i): Piece => ['pele', gem([i === -2 ? 0.026 : 0.019, 0.022, 0.028], [0.122 + i * 0.031, 0.026, -0.222 + Math.abs(i + 0.5) * 0.012], 7, 5)]), ['urucum', bare(new THREE.TorusGeometry(0.05, 0.009, 5, 14).rotateX(Math.PI / 2)).translate(0.119, 0.17, 0)], ['broto', leaf([0.12, 0.17, 0.045], [0.13, 0.07, 0.09], 0.028)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}

/** A bush, 1 m tall, that stands on its origin. */
export function buildBush() {
  const { model, part } = assemble('Curupira', LOOKS, { quadril: [0, 0, 0] }), roll = dice(5);
  const bulk = skinOver(melt(0.08, ball([0, 0.42, 0], [0.46, 0.4, 0.46]), ball([0.3, 0.3, 0.16], [0.28, 0.28, 0.28]), ball([-0.3, 0.32, -0.1], [0.3, 0.3, 0.28]), ball([-0.05, 0.28, 0.32], [0.3, 0.27, 0.24]), ball([0.08, 0.72, -0.04], [0.26, 0.22, 0.26])), [-0.75, -0.08, -0.65], [0.75, 1.05, 0.72], 0.14);
  part('quadril', [['folha', bulk], ...Array.from({ length: 70 }, (_, i): Piece => {
    const a = i * 2.4, h = 0.08 + (i / 70) * 0.82, r = Math.sqrt(Math.max(0.02, 1 - ((h - 0.35) / 0.62) ** 2)) * 0.52, x = Math.cos(a), z = Math.sin(a);
    return [(['folha', 'broto', 'folha'] as const)[i % 3], leaf([x * r * 0.9, h, z * r * 0.9], [x * (r + 0.16), h + 0.06 + roll() * 0.14, z * (r + 0.16)], 0.055 + roll() * 0.02)];
  }), ...[0, 1, 2, 3, 4].map((i): Piece => ['chama', bare(new THREE.SphereGeometry(0.035, 6, 4)).translate(Math.cos(i * 1.3) * 0.5, 0.35 + i * 0.09, Math.sin(i * 1.3) * 0.5)])]);
  return model;
}

/** One footprint, 1 m long, lying on its origin. */
export function buildPrint() {
  const { model, part } = assemble('Curupira', LOOKS, { quadril: [0, 0, 0] });
  const blob = (x: number, z: number, a: number, b: number): Piece => ['rastro', bare(new THREE.SphereGeometry(1, 12, 5)).scale(a, 0.03, b).translate(x, 0.02, z)];
  part('quadril', [blob(0, -0.3, 0.13, 0.17), blob(0.02, -0.06, 0.09, 0.2), blob(0, 0.16, 0.18, 0.17), blob(-0.17, 0.42, 0.075, 0.09), blob(-0.055, 0.46, 0.05, 0.065), blob(0.04, 0.445, 0.045, 0.06), blob(0.12, 0.4, 0.04, 0.055), blob(0.19, 0.33, 0.036, 0.05)]);
  return model;
}
