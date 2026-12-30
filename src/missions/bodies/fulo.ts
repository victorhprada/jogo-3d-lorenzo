// The Comadre Fulozinha, made in code like thrym.ts until her sculpted model is ready: the owner of the woods, in a dress of leaves, with black hair down to the ground that moves by itself.
// `trancas` is the hair down her back; `asa-e`, `asa-d` and their `ponta` are two braids that work like arms. When she ties it all up, the game hides them and shows `coque`.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0x9a5a36, 0.6, 0], cabelo: [0x1b1412, 0.38, 0.05], mecha: [0x3b241a, 0.4, 0.05], folha: [0x2f8a3f, 0.75, 0], broto: [0x7cc04a, 0.7, 0], escura: [0x1d5a34, 0.8, 0], corda: [0xc9a063, 0.9, 0], fita: [0xe23b3b, 0.7, 0],
  olho: [0xfffaf0, 0.2, 0], iris: [0x5a3418, 0.2, 0], pupila: [0x0d0a09, 0.1, 0], boca: [0xa2463c, 0.45, 0], flor: [0xffc93c, 0.7, 0], petala: [0xfff4e2, 0.7, 0], miolo: [0xe2662a, 0.7, 0], semente: [0xb3261f, 0.25, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.98, 0], tronco: [0, 1.04, 0], cabeca: [0, 1.52, 0.01], saia: [0, 1.0, 0], trancas: [0, 1.66, -0.08], coque: [0, 1.76, -0.06], 'asa-e': [0.09, 1.52, -0.12], 'ponta-e': [0.33, 0.98, -0.14],
  'braco-e': [0.19, 1.38, 0], 'antebraco-e': [0.28, 1.12, 0], 'coxa-e': [0.09, 0.92, 0], 'canela-e': [0.1, 0.5, 0.01],
};

export function buildFulo() {
  const { model, part, other } = assemble('Fulo', LOOKS, JOINTS), roll = dice(61);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const flower = (at: Point, size: number, stuff: Piece[0] = 'flor', face = 0): Piece[] => { const c = Math.cos(face), s = Math.sin(face); return [...[0, 1, 2, 3, 4].map((i): Piece => { const a = i * 1.257, u = Math.cos(a) * size * 0.75; return [stuff, bare(new THREE.SphereGeometry(1, 5, 3)).scale(size * 0.55, size * 0.55, size * 0.25).rotateY(face).translate(at[0] + u * c, at[1] + Math.sin(a) * size * 0.75, at[2] - u * s)]; }), ['miolo', gem([size * 0.36, size * 0.36, size * 0.36], [at[0] + s * size * 0.15, at[1], at[2] + c * size * 0.15], 5, 3)]]; };
  /** A braid along a line: three strands round each other, tied at the end. */
  const braid = (line: Point[], thick: number[], turns: number, steps: number): Piece[] => {
    const curve = new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(...p))), p = new THREE.Vector3();
    const wide = (t: number) => { const k = Math.min(thick.length - 1.001, t * (thick.length - 1)), i = Math.floor(k); return thick[i] + (thick[i + 1] - thick[i]) * (k - i); };
    return [0, 1, 2].map((n): Piece => [n ? 'cabelo' : 'mecha', strand(Array.from({ length: steps }, (_, i): Point => { const t = i / (steps - 1), a = t * turns * Math.PI * 2 + n * 2.094, r = wide(t) * 0.62; curve.getPoint(t, p); return [p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r]; }), Array.from({ length: 6 }, (_, i) => wide(i / 5) * 0.72), 5, steps)]);
  };

  part('quadril', [['folha', skinOver(ball([0, 0.97, 0], [0.18, 0.13, 0.14]), [-0.28, 0.76, -0.22], [0.28, 1.16, 0.22], 0.07)]]);
  const bust = melt(0.05, ball([0, 1.13, 0], [0.135, 0.14, 0.105]), ball([0, 1.3, 0], [0.17, 0.14, 0.11]), limb([0, 1.4, 0], [0, 1.52, 0.01], 0.075, 0.054));
  part('tronco', [
    ['pele', skinOver(bust, [-0.26, 0.94, -0.19], [0.26, 1.62, 0.19], 0.052)], ['folha', skinOver((x, y, z) => Math.max(bust(x, y, z) - 0.016, y - 1.38 - Math.abs(x) * 0.3, 0.98 - y), [-0.3, 0.92, -0.21], [0.3, 1.5, 0.21], 0.05)],
    // Leaves over the shoulders, and seeds on a string.
    ...Array.from({ length: 12 }, (_, i): Piece => { const a = (i / 12) * Math.PI * 2 + 0.26, x = Math.sin(a), z = Math.cos(a); return [i % 2 ? 'broto' : 'folha', facets(new THREE.OctahedronGeometry(0.075, 0)).scale(0.62, 1.25, 0.18).rotateX(-0.6).rotateY(a).translate(x * 0.165, 1.385, z * 0.115)]; }),
    ...Array.from({ length: 15 }, (_, i): Piece => { const a = (i / 14 - 0.5) * 2.7; return [i % 3 ? 'semente' : 'petala', gem([0.013, 0.013, 0.013], [Math.sin(a) * 0.115, 1.455 - Math.cos(a) * 0.055, 0.035 + Math.cos(a) * 0.085], 5, 3)]; }),
    ['corda', bare(new THREE.TorusGeometry(0.152, 0.017, 5, 24).rotateX(Math.PI / 2).scale(1, 1, 0.82)).translate(0, 1.035, 0)], ['corda', strand([[0.07, 1.035, 0.115], [0.09, 0.93, 0.17], [0.08, 0.8, 0.2]], [0.012, 0.012, 0.016], 5, 5)],
  ]);
  part('saia', [
    ['escura', sheet((u, w) => { const a = u * Math.PI * 2, r = 0.155 + w * 0.15 + Math.sin(a * 7) * 0.012 * w; return [Math.sin(a) * r, 1.03 - w * 0.72, Math.cos(a) * r * 0.86]; }, 28, 4, 0.02)],
    // Four rows of leaves, one over the other.
    ...[0, 1, 2, 3].flatMap((row) => Array.from({ length: 13 }, (_, i): Piece => { const w = 0.16 + row * 0.235, a = ((i + (row % 2) * 0.5) / 13) * Math.PI * 2, r = 0.17 + w * 0.15, size = 0.1 + row * 0.012; return [roll() > 0.68 ? 'broto' : 'folha', facets(new THREE.OctahedronGeometry(size, 0)).scale(0.6, 1.2, 0.16).rotateX(-0.2).rotateZ((roll() - 0.5) * 0.3).rotateY(a).translate(Math.sin(a) * r, 1.03 - w * 0.72, Math.cos(a) * r * 0.88)]; })),
    ...[0.5, -0.9, 2.2].flatMap((a) => flower([Math.sin(a) * 0.3, 0.52, Math.cos(a) * 0.265], 0.04, 'flor', a)),
  ]);

  const skull = melt(0.03, ball([0, 1.69, 0.02], [0.122, 0.135, 0.124]), ball([0, 1.605, 0.045], [0.084, 0.064, 0.08]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.19, 1.49, -0.17], [0.19, 1.88, 0.21], 0.042)], ['pele', strand([[0, 1.69, 0.144], [0, 1.66, 0.164], [0, 1.648, 0.142]], [0.011, 0.018, 0.015], 5, 4)],
    ['boca', gem([0.036, 0.011, 0.012], [0, 1.608, 0.128], 10, 5)], ['boca', gem([0.024, 0.013, 0.012], [0, 1.599, 0.127], 8, 5)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.033, 0.026, 0.013], [s * 0.051, 1.697, 0.13])], ['iris', gem([0.02, 0.022, 0.008], [s * 0.05, 1.696, 0.14], 9, 6)], ['pupila', gem([0.011, 0.013, 0.005], [s * 0.05, 1.696, 0.147], 7, 5)], ['olho', gem([0.004, 0.005, 0.003], [s * 0.05 + 0.006, 1.704, 0.151], 5, 3)],
      ['pupila', strand([[s * 0.018, 1.712, 0.138], [s * 0.052, 1.727, 0.137], [s * 0.094, 1.712, 0.108]], [0.006, 0.009, 0.004], 4, 5)], ['cabelo', strand([[s * 0.018, 1.752, 0.142], [s * 0.056, 1.771, 0.134], [s * 0.1, 1.752, 0.102]], [0.009, 0.012, 0.004], 4, 5)],
      ['pele', gem([0.018, 0.033, 0.022], [s * 0.126, 1.68, 0.01], 7, 5)], ['semente', gem([0.013, 0.02, 0.013], [s * 0.134, 1.632, 0.015], 6, 5)],
      ['cabelo', strand([[s * 0.005, 1.835, 0.075], [s * 0.09, 1.82, 0.095], [s * 0.142, 1.74, 0.06], [s * 0.15, 1.66, -0.02]], [0.026, 0.038, 0.034, 0.012], 6, 8)],
      ['pele', gem([0.012, 0.007, 0.006], [s * 0.07, 1.652, 0.128], 6, 4)],
    ]),
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.705, -0.005], [0.147, 0.155, 0.147])(x, y, z), z - 0.045 - (y - 1.74) * 0.8), [-0.21, 1.49, -0.21], [0.21, 1.92, 0.17], 0.052)],
    ...flower([0.13, 1.79, 0.085], 0.036, 'flor', 0.8), ...flower([0.155, 1.735, 0.045], 0.024, 'petala', 1.1), ['folha', facets(new THREE.OctahedronGeometry(0.05, 0)).scale(0.5, 1.2, 0.2).rotateZ(-1).translate(0.17, 1.83, 0.04)],
  ]);
  part('trancas', [
    ['cabelo', sheet((u, w) => { const a = (u - 0.5) * 2, wide = 0.13 + w * 0.19; return [a * wide + Math.sin(w * 9 + u * 3) * 0.018, 1.74 - w * (1.68 - Math.abs(Math.sin(u * 14)) * 0.1), -0.09 - Math.sin(w * 2.7) * 0.13 - w * 0.07 + a * a * 0.07 + Math.sin(u * 21 + w * 4) * 0.016]; }, 18, 10, 0.035)],
    ...[-1, 0, 1].map((i): Piece => ['mecha', strand([[i * 0.08, 1.76, -0.13], [i * 0.15, 1.3, -0.24], [i * 0.22, 0.75, -0.27], [i * 0.26, 0.14, -0.2]], [0.028, 0.042, 0.042, 0.004], 5, 10, false)]),
  ]);
  part('coque', [
    ['cabelo', skinOver(ball([0, 1.86, -0.08], [0.125, 0.115, 0.12]), [-0.22, 1.65, -0.29], [0.22, 2.07, 0.13], 0.06)], ...braid([[0.1, 1.79, -0.04], [0.05, 1.8, 0.05], [-0.09, 1.8, 0.02], [-0.1, 1.79, -0.14], [0.06, 1.79, -0.2], [0.11, 1.79, -0.08]], [0.03, 0.034, 0.03], 5, 17),
    ['fita', bare(new THREE.TorusGeometry(0.1, 0.018, 5, 18).rotateX(Math.PI / 2)).translate(0, 1.83, -0.08)], ...[1, -1].map((s): Piece => ['fita', strand([[0, 1.83, -0.19], [s * 0.09, 1.9, -0.24], [s * 0.15, 1.83, -0.23], [s * 0.07, 1.79, -0.22], [s * 0.1, 1.64, -0.24]], [0.012, 0.022, 0.022, 0.014, 0.018], 4, 10)]), ...flower([0.06, 1.94, 0.02], 0.04),
  ]);

  // --- The two braids that work for her. ---
  const wing = (): Piece[] => [...braid([[0.06, 1.62, -0.12], [0.2, 1.46, -0.17], [0.31, 1.22, -0.17], [0.33, 0.98, -0.14]], [0.045, 0.068, 0.07, 0.066], 2.4, 12), ...flower([0.38, 1.22, -0.13], 0.028, 'petala', 0.9)];
  const tip = (): Piece[] => [...braid([[0.33, 1.0, -0.14], [0.32, 0.74, -0.08], [0.35, 0.46, -0.05], [0.4, 0.27, 0.0]], [0.066, 0.064, 0.056, 0.036], 2.4, 12), ['fita', bare(new THREE.TorusGeometry(0.04, 0.016, 5, 10).rotateX(1.3)).translate(0.4, 0.27, 0)], ...[-1, 0, 1].map((i): Piece => ['cabelo', strand([[0.4, 0.27, 0], [0.41 + i * 0.025, 0.18, 0.02 + i * 0.01], [0.42 + i * 0.045, 0.08, 0.05]], [0.026, 0.026, 0.002], 4, 4)])];
  part('asa-e', wing()); part('asa-d', other(wing())); part('ponta-e', tip()); part('ponta-d', other(tip()));

  const upper = (): Piece[] => [['pele', skinOver(melt(0.02, ball([0.185, 1.375, 0], [0.062, 0.062, 0.06]), limb([0.19, 1.38, 0], [0.28, 1.12, 0], 0.053, 0.042)), [0.06, 1.02, -0.11], [0.38, 1.49, 0.11], 0.042)], ['corda', bare(new THREE.TorusGeometry(0.052, 0.011, 5, 12).rotateX(1.25).rotateZ(0.33)).translate(0.237, 1.245, 0)]];
  const lower = (): Piece[] => [['pele', skinOver(melt(0.015, limb([0.28, 1.12, 0], [0.32, 0.89, 0.03], 0.041, 0.03), ball([0.327, 0.84, 0.035], [0.032, 0.047, 0.022])), [0.18, 0.74, -0.08], [0.43, 1.2, 0.13], 0.036)], ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.327 + i * 0.004, 0.82, 0.035 + i * 0.017], [0.331, 0.772, 0.04 + i * 0.021]], [0.012, 0.008], 4, 2)]), ...[0, 1].map((i): Piece => [i ? 'semente' : 'corda', bare(new THREE.TorusGeometry(0.036, 0.009, 5, 11).rotateX(Math.PI / 2)).translate(0.315, 0.905 + i * 0.022, 0.027)])];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['pele', strand([[0.09, 0.92, 0], [0.1, 0.5, 0.01]], [0.078, 0.056], 7, 3)]];
  const shin = (): Piece[] => [['pele', strand([[0.1, 0.52, 0.01], [0.1, 0.32, -0.005], [0.1, 0.08, 0]], [0.054, 0.056, 0.036], 8, 5)], ['pele', skinOver(floorAt(0.0, melt(0.02, ball([0.102, 0.035, 0.06], [0.05, 0.042, 0.105]), ball([0.1, 0.06, -0.01], [0.042, 0.055, 0.046]))), [-0.0, -0.1, -0.13], [0.21, 0.2, 0.25], 0.052)], ['corda', bare(new THREE.TorusGeometry(0.043, 0.01, 5, 12).rotateX(Math.PI / 2)).translate(0.1, 0.13, 0)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}

/** A pot of honey with a wooden spoon in it, about 1.5 m tall so that it is seen from the sky. */
export function buildHoney() {
  const { model, part } = assemble('Mel', { barro: [0xb5562c, 0.7, 0], mel: [0xffab1f, 0.12, 0, 0.35], pano: [0xf6ead0, 0.9, 0], fita: [0xe23b3b, 0.7, 0], pau: [0xa8743f, 0.8, 0] } satisfies Record<string, Look>, { quadril: [0, 0, 0] });
  const turned = (line: [number, number][]) => bare(new THREE.LatheGeometry(new THREE.SplineCurve(line.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(16), 20));
  part('quadril', [
    ['barro', turned([[0.02, 0], [0.3, 0], [0.5, 0.35], [0.46, 0.7], [0.3, 0.9], [0.34, 1.0], [0.36, 1.03]])], ['mel', turned([[0.37, 1.0], [0.4, 0.95], [0.3, 1.05], [0.02, 1.08]])],
    ...Array.from({ length: 7 }, (_, i): ['mel', THREE.BufferGeometry] => { const a = i * 0.9, long = 0.2 + (i % 3) * 0.13, s = Math.sin(a), c = Math.cos(a); return ['mel', strand([[s * 0.36, 1.03, c * 0.36], [s * 0.37, 0.9, c * 0.37], [s * (0.44 + long * 0.1), 0.9 - long, c * (0.44 + long * 0.1)]], [0.06, 0.055, 0.075], 6, 5)]; }),
    ['fita', bare(new THREE.TorusGeometry(0.325, 0.03, 5, 20).rotateX(Math.PI / 2)).translate(0, 0.9, 0)], ['pau', strand([[0.05, 1.0, 0], [0.22, 1.35, 0.05], [0.36, 1.62, 0.08]], [0.035, 0.032, 0.045], 6, 5)],
  ]);
  return model;
}
