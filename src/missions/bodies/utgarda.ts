// Utgarda-Loki, made in code like thrym.ts until his sculpted model is ready. A king made of stage props: a crooked crown, a theatre curtain for a cloak, a moustache like whiskers and green eyes with slits.
// Also the grey cat who watches it all (`buildCat`), sitting, 1 m tall. The same eyes, and the same medal.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xc9a58c, 0.7, 0], cortina: [0xa3172c, 0.85, 0], franja: [0xf2c14a, 0.5, 0.3], tunica: [0x3b2c63, 0.85, 0], gola: [0xf6f1e6, 0.95, 0], ouro: [0xf6b93a, 0.25, 0.75], joia: [0x3fd98a, 0.15, 0.1, 0.45], barba: [0x8f97a6, 0.9, 0],
  olho: [0xc8f04a, 0.15, 0, 0.6], pupila: [0x0c0f12, 0.1, 0], boca: [0x5a1f2a, 0.6, 0], bota: [0x2c2436, 0.6, 0], luva: [0xf6f1e6, 0.8, 0],
  rosa: [0xe89aa6, 0.7, 0], bigode: [0xffffff, 0.6, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.92, 0], tronco: [0, 1.0, 0], cabeca: [0, 1.58, 0.02], juba: [0, 1.86, 0.0], capa: [0, 1.5, -0.12],
  'braco-e': [0.27, 1.44, 0], 'antebraco-e': [0.42, 1.15, 0.01], 'coxa-e': [0.12, 0.88, 0], 'canela-e': [0.135, 0.5, 0.01],
};
const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
const ring = (r: number, thick: number, at: Point, turn = Math.PI / 2, sides = 5, steps = 18) => bare(new THREE.TorusGeometry(r, thick, sides, steps).rotateX(turn)).translate(...at);
/** The medal both of them wear. */
const medal = (r: number, at: Point): Piece[] => [['ouro', facets(new THREE.CylinderGeometry(r, r, r * 0.3, 10).rotateX(Math.PI / 2)).translate(...at)], ['joia', facets(new THREE.OctahedronGeometry(r * 0.55, 0).scale(1, 1.2, 0.6)).translate(at[0], at[1], at[2] + r * 0.2)]];

export function buildUtgarda() {
  const { model, part, other } = assemble('Utgarda', LOOKS, JOINTS), roll = dice(61);

  // --- A tunic to the knees, a belt, and the medal on a chain. ---
  const flare = (u: number, w: number): Point => { const a = u * Math.PI * 2, r = 0.2 + w * 0.09 + Math.cos(a * 9) * 0.014 * w; return [Math.sin(a) * r, 0.98 - w * 0.43, Math.cos(a) * r * 0.82]; };
  part('quadril', [['tunica', sheet(flare, 40, 4, 0.02)], ['tunica', skinOver(ball([0, 0.92, 0], [0.21, 0.12, 0.17]), [-0.28, 0.74, -0.24], [0.28, 1.1, 0.24], 0.06)], ['franja', bare(new THREE.TorusGeometry(0.288, 0.014, 5, 40).rotateX(Math.PI / 2)).scale(1, 1, 0.82).translate(0, 0.552, 0)],
    ['bota', bare(new THREE.CylinderGeometry(0.218, 0.218, 0.07, 24)).scale(1, 1, 0.85).translate(0, 0.985, 0)], ['ouro', facets(new THREE.BoxGeometry(0.1, 0.085, 0.03)).translate(0, 0.985, 0.19)]]);
  const chest = melt(0.07, ball([0, 1.12, 0], [0.2, 0.16, 0.15]), ball([0, 1.36, 0], [0.26, 0.17, 0.165]));
  part('tronco', [
    ['tunica', skinOver(chest, [-0.34, 0.92, -0.24], [0.34, 1.6, 0.24], 0.06)], ['pele', skinOver(limb([0, 1.46, 0], [0, 1.64, 0.01], 0.08, 0.07), [-0.13, 1.38, -0.12], [0.13, 1.7, 0.13], 0.05)],
    // A ruff, like an actor's.
    ['gola', sheet((u, w) => { const a = u * Math.PI * 2, r = 0.09 + w * 0.15; return [Math.sin(a) * r, 1.535 + Math.sin(a * 13) * 0.03 * w - w * 0.02, Math.cos(a) * r]; }, 78, 2, 0.016)],
    ['ouro', strand([[-0.2, 1.47, 0.1], [-0.12, 1.33, 0.16], [0, 1.25, 0.175], [0.12, 1.33, 0.16], [0.2, 1.47, 0.1]], [0.012, 0.013, 0.013, 0.013, 0.012], 4, 12)], ...medal(0.06, [0, 1.235, 0.185]),
  ]);
  // The curtain, with its gold rope.
  const drape = (u: number, w: number): Point => { const a = (u - 0.5) * 3.5 + Math.PI, fold = Math.sin(u * Math.PI * 15) * 0.034 * (0.3 + w), r = 0.24 + w * 0.2 + fold; return [Math.sin(a) * r * 1.12, 1.52 - w * 1.36, Math.cos(a) * r * 0.78 + 0.02 - w * 0.08]; };
  part('capa', [
    ['cortina', sheet(drape, 60, 7, 0.026)], ['franja', bare(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 31 }, (_, i) => new THREE.Vector3(...drape(i / 30, 1)))), 60, 0.022, 5))],
    ...[1, -1].flatMap((s): Piece[] => [['franja', strand([[s * 0.24, 1.5, 0.04], [s * 0.2, 1.47, 0.13], [s * 0.1, 1.43, 0.18]], [0.018, 0.02, 0.018], 5, 6)], ['franja', gem([0.034, 0.044, 0.034], [s * 0.25, 1.52, 0.04], 8, 6)], ['franja', strand([[s * 0.25, 1.48, 0.06], [s * 0.255, 1.36, 0.1]], [0.018, 0.034], 6, 2)]]),
  ]);

  const skull = melt(0.035, ball([0, 1.77, 0.02], [0.148, 0.165, 0.15]), ball([0, 1.665, 0.055], [0.105, 0.08, 0.1]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.21, 1.55, -0.16], [0.21, 1.98, 0.21], 0.048)], ['pele', strand([[0, 1.79, 0.165], [0, 1.74, 0.21], [0, 1.715, 0.17]], [0.016, 0.03, 0.022], 6, 5)],
    ['barba', strand([[0, 1.66, 0.13], [0, 1.58, 0.165], [0.01, 1.5, 0.19], [0.03, 1.45, 0.215]], [0.065, 0.05, 0.028, 0], 7, 8, false)], ['boca', gem([0.045, 0.012, 0.012], [0, 1.672, 0.158], 9, 5)],
    ['barba', skinOver((x, y, z) => Math.max(ball([0, 1.775, -0.008], [0.178, 0.184, 0.182])(x, y, z), z - 0.045 - (y - 1.8) * 0.5), [-0.24, 1.53, -0.24], [0.24, 2.02, 0.17], 0.053)],
    ...[1, -1].flatMap((s): Piece[] => [
      // Whiskers rather than a moustache.
      ...[0, 1, 2].map((i): Piece => ['barba', strand([[s * 0.012, 1.7, 0.17], [s * 0.1, 1.705 - i * 0.016, 0.18], [s * (0.2 + (2 - i) * 0.02), 1.735 - i * 0.045, 0.13]], [0.014, 0.013, 0], 5, 6, false)]),
      ['olho', gem([0.036, 0.027, 0.014], [s * 0.062, 1.785, 0.15])], ['pupila', gem([0.0065, 0.022, 0.007], [s * 0.06, 1.785, 0.16], 7, 6)], ['barba', strand([[s * 0.022, 1.825, 0.165], [s * 0.07, 1.858, 0.15], [s * 0.125, 1.835, 0.105]], [0.01, 0.017, 0.004], 5, 5)],
      ['pele', facets(new THREE.ConeGeometry(0.035, 0.1, 6).scale(1, 1, 0.5).rotateZ(-s * 0.75)).translate(s * 0.17, 1.8, 0.0)],
    ]),
  ]);
  // A crown two sizes too big.
  const crown = (g: THREE.BufferGeometry) => g.rotateZ(-0.2).rotateX(-0.06).translate(0.02, 1.9, 0.0);
  part('juba', [
    ['ouro', crown(bare(new THREE.CylinderGeometry(0.165, 0.15, 0.075, 20, 1, true)))], ['ouro', crown(bare(new THREE.CylinderGeometry(0.15, 0.137, 0.075, 20)))], ['ouro', crown(ring(0.153, 0.013, [0, -0.035, 0]))],
    ...Array.from({ length: 7 }, (_, i): Piece[] => { const a = (i / 7) * Math.PI * 2, x = Math.sin(a) * 0.158, z = Math.cos(a) * 0.158, t = 0.11 + roll() * 0.03; return [['ouro', crown(facets(new THREE.ConeGeometry(0.045, t, 4).scale(1, 1, 0.45).rotateY(a)).translate(x, 0.03 + t / 2, z))], ['joia', crown(gem([0.018, 0.018, 0.018], [x * 1.03, 0.045 + t, z * 1.03], 6, 5))]]; }).flat(),
    ['cortina', crown(facets(new THREE.SphereGeometry(0.14, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2)))],
  ]);

  const upper = (): Piece[] => [['tunica', skinOver(melt(0.03, ball([0.28, 1.42, 0], [0.115, 0.11, 0.11]), limb([0.29, 1.42, 0], [0.42, 1.15, 0.01], 0.085, 0.07)), [0.12, 1.02, -0.15], [0.55, 1.57, 0.16], 0.058)], ['franja', strand([[0.24, 1.53, 0.05], [0.36, 1.47, 0.08], [0.42, 1.33, 0.06]], [0.01, 0.012, 0.008], 4, 6)]];
  const lower = (): Piece[] => [['tunica', skinOver(limb([0.42, 1.15, 0.01], [0.49, 0.93, 0.04], 0.072, 0.085), [0.28, 0.8, -0.1], [0.63, 1.26, 0.17], 0.05)], ['franja', ring(0.082, 0.016, [0.495, 0.895, 0.045], Math.PI / 2 - 0.12)],
    ['luva', skinOver(ball([0.51, 0.815, 0.06], [0.045, 0.062, 0.055]), [0.42, 0.72, -0.03], [0.6, 0.92, 0.15], 0.036)], ...[-1.5, -0.5, 0.5, 1.5].map((i): Piece => ['luva', strand([[0.515, 0.785, 0.06 + i * 0.025], [0.53, 0.725, 0.066 + i * 0.033], [0.518, 0.68, 0.07 + i * 0.034]], [0.016, 0.015, 0.008], 5, 3)]), ['luva', strand([[0.5, 0.82, 0.105], [0.49, 0.765, 0.14], [0.5, 0.735, 0.145]], [0.016, 0.016, 0.009], 5, 3)]];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['bota', skinOver(limb([0.12, 0.88, 0], [0.135, 0.5, 0.01], 0.09, 0.07), [0, 0.4, -0.13], [0.26, 1.0, 0.14], 0.055)]];
  const shin = (): Piece[] => [['bota', skinOver(floorAt(0, melt(0.03, limb([0.135, 0.5, 0.01], [0.14, 0.1, 0], 0.08, 0.055), ball([0.143, 0.05, 0.09], [0.06, 0.06, 0.14]))), [0.02, -0.05, -0.12], [0.26, 0.6, 0.27], 0.045)],
    ['bota', strand([[0.144, 0.05, 0.2], [0.146, 0.08, 0.27], [0.148, 0.15, 0.27]], [0.04, 0.026, 0.008], 6, 5)], ['ouro', gem([0.022, 0.022, 0.022], [0.148, 0.165, 0.265], 7, 5)], ['cortina', ring(0.086, 0.024, [0.137, 0.46, 0.008])]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}

/** Just a cat. It has always been just a cat. */
export function buildCat() {
  const { model, part } = assemble('Utgarda', LOOKS, { quadril: [0, 0, 0] });
  const body = floorAt(0, melt(0.08, ball([0, 0.2, -0.06], [0.2, 0.21, 0.24]), ball([0, 0.42, 0.04], [0.135, 0.2, 0.14]), ball([0.13, 0.12, 0.05], [0.09, 0.12, 0.16]), ball([-0.13, 0.12, 0.05], [0.09, 0.12, 0.16])));
  part('quadril', [
    ['barba', skinOver(body, [-0.32, -0.06, -0.38], [0.32, 0.7, 0.3], 0.065)], ['gola', skinOver(ball([0, 0.4, 0.105], [0.09, 0.14, 0.09]), [-0.14, 0.2, -0.02], [0.14, 0.6, 0.24], 0.05)],
    ['barba', skinOver(melt(0.03, ball([0, 0.74, 0.08], [0.165, 0.14, 0.14]), ball([0, 0.69, 0.17], [0.07, 0.05, 0.06])), [-0.23, 0.55, -0.1], [0.23, 0.94, 0.29], 0.05)], ['gola', gem([0.06, 0.036, 0.03], [0, 0.685, 0.215], 9, 6)], ['rosa', gem([0.018, 0.013, 0.012], [0, 0.712, 0.242], 7, 5)],
    ['boca', strand([[-0.035, 0.675, 0.232], [0, 0.668, 0.243], [0.035, 0.675, 0.232]], [0.003, 0.005, 0.003], 4, 4)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['barba', facets(new THREE.ConeGeometry(0.065, 0.13, 5).scale(1, 1, 0.5).rotateZ(-s * 0.28)).translate(s * 0.105, 0.905, 0.05)], ['rosa', facets(new THREE.ConeGeometry(0.036, 0.08, 5).scale(1, 1, 0.4).rotateZ(-s * 0.28)).translate(s * 0.103, 0.897, 0.072)],
      ['olho', gem([0.036, 0.034, 0.016], [s * 0.066, 0.765, 0.198])], ['pupila', gem([0.0065, 0.026, 0.007], [s * 0.065, 0.765, 0.211], 7, 6)],
      ...[0, 1, 2].map((i): Piece => ['bigode', strand([[s * 0.045, 0.69 - i * 0.012, 0.23], [s * 0.15, 0.7 - i * 0.024, 0.22], [s * 0.25, 0.69 - i * 0.04, 0.17]], [0.004, 0.0035, 0.001], 3, 5)]),
      ['barba', skinOver(floorAt(0, limb([s * 0.065, 0.36, 0.12], [s * 0.065, 0.04, 0.185], 0.05, 0.05)), [s * 0.065 - 0.09, -0.05, 0.02], [s * 0.065 + 0.09, 0.45, 0.28], 0.045)], ['gola', gem([0.05, 0.032, 0.06], [s * 0.066, 0.03, 0.215], 8, 5)],
    ]),
    ['cortina', ring(0.118, 0.022, [0, 0.585, 0.075], Math.PI / 2 + 0.25)], ...medal(0.04, [0, 0.535, 0.2]),
    ['barba', strand([[0.08, 0.06, -0.26], [0.27, 0.05, -0.22], [0.36, 0.05, 0.02], [0.27, 0.05, 0.24], [0.13, 0.06, 0.31]], [0.055, 0.055, 0.052, 0.048, 0.03], 7, 14)],
  ]);
  return model;
}
