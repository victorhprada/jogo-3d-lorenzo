// Maria Caninana, made in code until her sculpted model is ready: a girl to the waist and a yellow and black snake from there down, with two long braids, a grin and the cap of a captain who is still looking for it.
// `rolo` is the coil she slides on and `cauda` the end of the tail, with a bow. buildHatch() makes the four hatches of the ship; the lid moves on its own.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { assemble, ball, bare, facets, limb, melt, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xb87447, 0.6, 0], cabelo: [0x2a1c22, 0.45, 0.05], escama: [0xffc81f, 0.3, 0.15, 0.08], ventre: [0xfff0b8, 0.4, 0.05], blusa: [0xe8413a, 0.75, 0], laco: [0x35c4c0, 0.6, 0, 0.1], pano: [0xf7f3ea, 0.7, 0], aba: [0x1c2748, 0.35, 0.1], ouro: [0xf0bd48, 0.3, 0.8],
  olho: [0xffffff, 0.2, 0, 0.15], iris: [0xffa81f, 0.2, 0, 0.6], pupila: [0x140d10, 0.1, 0], boca: [0x8e2433, 0.4, 0], dente: [0xfffbf2, 0.2, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.98, 0], tronco: [0, 1.04, 0], cabeca: [0, 1.52, 0.01], rolo: [0, 0.94, 0], cauda: [0.32, 0.11, 0.36], trancas: [0, 1.66, -0.03], chapeu: [0, 1.8, 0],
  'braco-e': [0.18, 1.39, 0], 'antebraco-e': [0.27, 1.13, 0],
};

export function buildCaninana() {
  const { model, part, other } = assemble('Caninana', LOOKS, JOINTS);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const bow = (at: Point, k: number): Piece[] => [...[1, -1].map((s): Piece => ['laco', facets(new THREE.ConeGeometry(k * 0.75, k * 1.5, 6).scale(1, 1, 0.5).rotateZ(s * 1.35).translate(at[0] + s * k * 0.75, at[1], at[2]))]), ['laco', gem([k * 0.4, k * 0.4, k * 0.4], at, 7, 5)]];

  part('quadril', [['escama', skinOver(ball([0, 0.97, 0], [0.185, 0.13, 0.15]), [-0.29, 0.77, -0.24], [0.29, 1.15, 0.24], 0.068)]]);
  const bust = melt(0.05, ball([0, 1.13, 0], [0.128, 0.14, 0.1]), ball([0, 1.31, 0], [0.16, 0.135, 0.108]), limb([0, 1.4, 0], [0, 1.52, 0.01], 0.07, 0.05));
  part('tronco', [
    ['pele', skinOver(bust, [-0.26, 0.94, -0.19], [0.26, 1.61, 0.19], 0.054)],
    // A sailor's blouse, with a scarf.
    ['blusa', skinOver((x, y, z) => Math.max(bust(x, y, z) - 0.017, y - 1.43, 1.0 - y), [-0.29, 0.95, -0.21], [0.29, 1.48, 0.21], 0.05)],
    ['pano', strand(Array.from({ length: 9 }, (_, i) => { const a = (i / 4 - 1) * 2.3; return [Math.sin(a) * 0.115, 1.43 + (1 - Math.cos(a)) * 0.028, Math.cos(a) * 0.1] as Point; }), [0.02, 0.03, 0.02], 5, 14)], ...bow([0, 1.41, 0.125], 0.045),
    ...[1.32, 1.23, 1.14].map((y): Piece => ['ouro', gem([0.014, 0.014, 0.008], [0, y, 0.123 - Math.abs(y - 1.25) * 0.1], 7, 5)]),
  ]);

  const skull = melt(0.03, ball([0, 1.69, 0.02], [0.122, 0.135, 0.122]), ball([0, 1.61, 0.045], [0.085, 0.066, 0.08]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.19, 1.49, -0.17], [0.19, 1.88, 0.21], 0.042)], ['pele', gem([0.017, 0.014, 0.018], [0, 1.655, 0.147], 7, 5)],
    // A grin that goes to one side, with a fang.
    ['boca', strand([[-0.052, 1.603, 0.112], [-0.015, 1.588, 0.13], [0.03, 1.592, 0.128], [0.066, 1.618, 0.104]], [0.006, 0.017, 0.018, 0.004], 6, 8)], ['dente', strand([[-0.03, 1.6, 0.13], [0.0, 1.596, 0.139], [0.04, 1.605, 0.128]], [0.004, 0.008, 0.005], 4, 5)], ['dente', facets(new THREE.ConeGeometry(0.008, 0.024, 5).rotateX(Math.PI)).translate(0.036, 1.588, 0.134)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.036, 0.037, 0.014], [s * 0.053, 1.698, 0.127])], ['iris', gem([0.022, 0.026, 0.008], [s * 0.051, 1.697, 0.138], 9, 6)], ['pupila', gem([0.006, 0.021, 0.005], [s * 0.051, 1.697, 0.145], 7, 6)], ['olho', gem([0.005, 0.006, 0.003], [s * 0.051 + 0.009, 1.708, 0.149], 5, 3)],
      ['cabelo', strand([[s * 0.014, 1.722, 0.136], [s * 0.054, 1.738, 0.134], [s * 0.1, 1.722, 0.104]], [0.005, 0.009, 0.003], 4, 5)], ['cabelo', strand([[s * 0.018, 1.756 + (s > 0 ? 0.018 : 0), 0.138], [s * 0.056, 1.776 + (s > 0 ? 0.022 : 0), 0.128], [s * 0.1, 1.758, 0.1]], [0.008, 0.012, 0.003], 4, 5)],
      ['ouro', bare(new THREE.TorusGeometry(0.026, 0.006, 4, 12)).translate(s * 0.126, 1.6, 0.03)],
    ]),
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.705, -0.002], [0.146, 0.155, 0.146])(x, y, z), z - 0.05 - (y - 1.735) * 0.85), [-0.22, 1.49, -0.22], [0.22, 1.92, 0.18], 0.052)],
  ]);
  // Two braids, link by link, swinging away from the head.
  part('trancas', [1, -1].flatMap((s): Piece[] => {
    const at = (t: number): Point => [s * (0.13 + Math.sin(t * 2.2) * 0.17), 1.67 - t * 0.62 + t * t * 0.1, -0.05 - Math.sin(t * 2.6) * 0.09 + t * 0.05];
    return [...Array.from({ length: 9 }, (_, i): Piece => { const p = at(i / 9), k = 0.05 - i * 0.0022; return ['cabelo', gem([k, k * 0.85, k * 0.8], [p[0] + (i % 2 ? 0.012 : -0.012), p[1], p[2]], 7, 5)]; }), ...bow(at(1), 0.05), ['cabelo', strand([at(1), [at(1)[0] + s * 0.03, at(1)[1] - 0.08, at(1)[2]], [at(1)[0] + s * 0.07, at(1)[1] - 0.15, at(1)[2] + 0.02]], [0.03, 0.036, 0.002], 5, 5)]];
  }));
  // The cap, too big and to one side.
  const crown = (g: THREE.BufferGeometry) => g.rotateZ(-0.24).rotateX(-0.1).translate(0.035, 1.835, 0);
  part('chapeu', [
    ['aba', crown(bare(new THREE.CylinderGeometry(0.142, 0.148, 0.06, 18)))], ['pano', crown(bare(new THREE.SphereGeometry(0.2, 18, 8)).scale(1, 0.36, 1).translate(0, 0.065, 0))], ['ouro', crown(bare(new THREE.TorusGeometry(0.149, 0.009, 4, 20).rotateX(Math.PI / 2)).translate(0, 0.014, 0))],
    ['aba', crown(bare(new THREE.CylinderGeometry(0.145, 0.145, 0.014, 16, 1, false, -1.05, 2.1).scale(1, 1, 1.45)).translate(0, -0.03, 0.02))], ['ouro', crown(gem([0.03, 0.03, 0.012], [0, 0.045, 0.175], 7, 5))],
  ]);

  // --- The snake: from the waist to the ground, and round and round. ---
  const coil: Point[] = [[0, 0.98, 0], [0, 0.72, 0.05], [0.03, 0.44, 0.02], [0.1, 0.24, -0.1]];
  for (let i = 0; i <= 13; i++) { const a = 2.5 - i * 0.62, r = 0.2 + i * 0.022; coil.push([Math.sin(a) * r, 0.2 - Math.min(i, 7) * 0.013, Math.cos(a) * r]); }
  part('rolo', [['escama', strand(coil, [0.162, 0.15, 0.142, 0.135, 0.13, 0.125, 0.12, 0.115, 0.11, 0.105, 0.1, 0.092, 0.085], 10, 54)], ['ventre', strand([[0, 0.93, 0.08], [0, 0.72, 0.135], [0.02, 0.5, 0.105], [0.05, 0.34, 0.05]], [0.09, 0.098, 0.085, 0.05], 7, 8)]]);
  const end = coil.at(-1)!, x = end[0], z = end[2];
  part('cauda', [['escama', strand([[x, 0.11, z], [x + 0.13, 0.1, z + 0.04], [x + 0.27, 0.17, z + 0.05], [x + 0.35, 0.36, z + 0.03], [x + 0.31, 0.55, z]], [0.085, 0.074, 0.06, 0.042, 0.02], 8, 16)], ...bow([x + 0.335, 0.42, z + 0.03], 0.075), ['escama', gem([0.03, 0.045, 0.03], [x + 0.3, 0.58, z], 7, 5)]]);

  const upper = (): Piece[] => [['pele', skinOver(limb([0.175, 1.39, 0], [0.27, 1.13, 0], 0.05, 0.041), [0.06, 1.0, -0.12], [0.38, 1.5, 0.12], 0.04)], ['blusa', skinOver(ball([0.18, 1.4, 0], [0.068, 0.066, 0.068]), [0.07, 1.28, -0.12], [0.3, 1.52, 0.12], 0.045)]];
  const lower = (): Piece[] => [['pele', skinOver(melt(0.015, limb([0.27, 1.13, 0], [0.31, 0.9, 0.03], 0.04, 0.03), ball([0.318, 0.85, 0.035], [0.032, 0.045, 0.024])), [0.17, 0.74, -0.1], [0.42, 1.24, 0.14], 0.035)],
    ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.318, 0.83, 0.035 + i * 0.017], [0.322, 0.782, 0.04 + i * 0.021]], [0.012, 0.007], 4, 2)]), ['pele', strand([[0.304, 0.86, 0.055], [0.296, 0.81, 0.08]], [0.011, 0.007], 4, 2)], ['ouro', bare(new THREE.TorusGeometry(0.037, 0.01, 5, 12).rotateX(Math.PI / 2)).translate(0.307, 0.92, 0.028)]];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  return model;
}

/** A round hatch of the ship, in real metres: the rim with its rivets, the dark inside, and the lid with a wheel on top. */
export function buildHatch(radius: number) {
  const ring = (r: number, thick: number, y: number) => bare(new THREE.TorusGeometry(r, thick, 7, 28).rotateX(Math.PI / 2)).translate(0, y, 0);
  return {
    rim: mergeGeometries([ring(radius, 0.17, 0.13), ...Array.from({ length: 10 }, (_, i) => bare(new THREE.SphereGeometry(0.075, 6, 4)).translate(Math.sin(i * 0.628) * radius, 0.29, Math.cos(i * 0.628) * radius))])!,
    hole: new THREE.CircleGeometry(radius - 0.05, 28).rotateX(-Math.PI / 2).translate(0, 0.07, 0),
    lid: mergeGeometries([bare(new THREE.CylinderGeometry(radius - 0.12, radius - 0.06, 0.14, 26)).translate(0, 0.24, 0), ring(radius * 0.42, 0.06, 0.42), ...[0, 1, 2].map((i) => bare(new THREE.CylinderGeometry(0.045, 0.045, radius * 0.84, 5).rotateZ(Math.PI / 2).rotateY(i * 1.047)).translate(0, 0.42, 0)), bare(new THREE.CylinderGeometry(0.09, 0.12, 0.2, 7)).translate(0, 0.38, 0)])!,
  };
}
