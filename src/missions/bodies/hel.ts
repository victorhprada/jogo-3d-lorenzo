// Hel, the lady of the world below, made in code until her sculpted model is ready. Half of her is a woman, the other half ice: her left side (-e, +X) is the warm one, and the duel depends on it.
// 2 m tall, with the joints of Loki, her father. She hovers. The gown is made of two halves, each hanging from a leg, so that it folds when she sits down.
// `cadeira` is her chair, hidden until the end of the duel; the game places it under her.
import * as THREE from 'three';
import { assemble, ball, bare, carve, crystal, dice, facets, hoop, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xc98f6c, 0.55, 0], neve: [0x86bfe0, 0.4, 0], cabelo: [0x4a1f16, 0.5, 0], geada: [0xe6f4fb, 0.35, 0], vestido: [0x7a1836, 0.7, 0], manto: [0x9fd2e8, 0.45, 0],
  ouro: [0xe0a63c, 0.28, 0.95], gelo: [0xb8ecfa, 0.1, 0], labio: [0xa83248, 0.45, 0], frio: [0x3f7fb0, 0.45, 0], branco: [0xf4efe8, 0.3, 0], iris: [0x4a2a18, 0.2, 0], olho: [0x8ff6ff, 0.3, 0, 4], madeira: [0x4a2c1c, 0.75, 0],
} satisfies Record<string, Look>;
type Stuff = keyof typeof LOOKS;
type Piece = [stuff: Stuff, geometry: THREE.BufferGeometry];
/** What each thing of the warm side turns into on the other. */
const FROZEN: Partial<Record<Stuff, Stuff>> = { pele: 'neve', cabelo: 'geada', vestido: 'manto', ouro: 'gelo', labio: 'frio', iris: 'olho', madeira: 'gelo' };

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.0, 0], tronco: [0, 1.08, 0], cabeca: [0, 1.6, 0.02], 'braco-e': [0.19, 1.47, 0], 'antebraco-e': [0.27, 1.2, 0.01],
  'coxa-e': [0.09, 0.98, 0], 'canela-e': [0.12, 0.54, 0.02], capa: [0, 1.5, -0.1], cadeira: [0, 0, 0],
};

export function buildHel() {
  const { model, part, other } = assemble('Hel', LOOKS, JOINTS), roll = dice(47);
  const frozen = (pieces: Piece[]) => other(pieces).map(([stuff, g]): Piece => [FROZEN[stuff] ?? stuff, g]);
  const pair = (pieces: Piece[]) => [...pieces, ...frozen(pieces)];
  const limbs = (name: string, pieces: Piece[]) => { part(`${name}-d`, frozen(pieces)); part(`${name}-e`, pieces); };
  /** A shape that crosses the middle, cut there: warm on the left, frozen on the right. */
  const halves = (stuff: Stuff, from: THREE.BufferGeometry): Piece[] => [1, -1].map((side) => {
    const g = from.clone(), { position } = g.attributes, index = from.index!, list: number[] = [];
    for (let i = 0; i < index.count; i += 3) { const three = [0, 1, 2].map((k) => index.getX(i + k)); if (three.some((v) => position.getX(v) * side > 0)) list.push(...three); }
    for (let i = 0; i < position.count; i++) if (position.getX(i) * side < 0) position.setX(i, 0); // what is over the line stops at it
    return [side > 0 ? stuff : FROZEN[stuff]!, g.setIndex(list)];
  });

  // --- The gown: a bodice, a belt that is half gold and half ice, and a skirt in two halves. ---
  const trunk = melt(0.08, ball([0, 1.38, 0], [0.165, 0.17, 0.125]), ball([0, 1.16, 0], [0.12, 0.17, 0.1]), ball([0.13, 1.47, 0], [0.085, 0.06, 0.075]), ball([-0.13, 1.47, 0], [0.085, 0.06, 0.075]), ball([0.065, 1.36, 0.085], [0.065, 0.065, 0.06]), ball([-0.065, 1.36, 0.085], [0.065, 0.065, 0.06]));
  part('quadril', [
    ...halves('vestido', skinOver(ball([0, 1.0, 0], [0.17, 0.15, 0.145]), [-0.26, 0.78, -0.24], [0.26, 1.22, 0.24], 0.06)),
    ...halves('ouro', bare(new THREE.TorusGeometry(0.145, 0.022, 5, 20).rotateX(Math.PI / 2).scale(1, 1.4, 0.86).translate(0, 1.08, 0))),
    ['ouro', facets(new THREE.OctahedronGeometry(0.045).scale(1, 1.5, 0.6).translate(0.014, 1.06, 0.13))], ['gelo', facets(new THREE.OctahedronGeometry(0.045).scale(1, 1.5, 0.6).translate(-0.02, 1.05, 0.125))],
  ]);
  /** A tube of cloth with folds, from one ellipse to another. */
  const cloth = (rings: [x: number, y: number, z: number, wide: number, deep: number, fold: number][], down: number, lining = false) => sheet((u, v) => {
    const t = v * (rings.length - 1), k = Math.min(Math.floor(t), rings.length - 2), [x, y, z, w, d, f] = rings[k].map((n, i) => THREE.MathUtils.lerp(n, rings[k + 1][i], t - k)), a = u * Math.PI * 2, r = 1 + Math.sin(a * 7 + 1) * f;
    return [Math.max(0, x + Math.sin(a) * w * r), y, z + Math.cos(a) * d * r];
  }, 22, down, lining ? 0.012 : 0.006);
  limbs('coxa', [['vestido', cloth([[0.07, 1.02, 0, 0.13, 0.14, 0], [0.095, 0.8, 0.005, 0.16, 0.175, 0.02], [0.115, 0.5, 0.015, 0.18, 0.2, 0.05]], 5)]]);
  limbs('canela', [
    ['vestido', cloth([[0.115, 0.58, 0.015, 0.172, 0.19, 0.045], [0.13, 0.3, 0.01, 0.21, 0.235, 0.08], [0.15, 0.03, -0.01, 0.26, 0.3, 0.12]], 6)],
    ['ouro', strand(Array.from({ length: 23 }, (_, i) => { const a = (i / 22) * Math.PI * 2, r = 1 + Math.sin(a * 7 + 1) * 0.115; return [0.149 + Math.sin(a) * 0.262 * r, 0.05, -0.01 + Math.cos(a) * 0.302 * r] as Point; }), [0.013, 0.013], 4, 26)],
  ]);
  const neck = (x: number, y: number) => { let z = 0.3; for (let k = 0; k < 24 && z > 0 && trunk(x, y, z) > 0.004; k++) z -= trunk(x, y, z) * 0.8; return Math.max(z, 0); };
  part('tronco', [
    ...halves('vestido', skinOver(trunk, [-0.28, 0.94, -0.2], [0.28, 1.6, 0.24], 0.047)),
    // A high collar that opens like a flower, and embroidery down the front.
    ...pair([
      ['vestido', sheet((u, v) => { const a = 0.55 + u * (Math.PI - 0.55), r = 0.075 + v * 0.11; return [Math.sin(a) * r * 1.15, 1.5 + v * (0.13 + Math.sin(u * Math.PI) * 0.05), Math.cos(a) * r - 0.01]; }, 9, 3, 0.01)],
      ['ouro', strand([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => { const x = 0.015 + Math.sin(t * Math.PI) * 0.07, y = 1.5 - t * 0.38; return [x, y, neck(x, y) + 0.006] as Point; }), [0.008, 0.01, 0.007], 4, 12)],
      ...[0, 1, 2].map((i): Piece => ['ouro', facets(new THREE.OctahedronGeometry(0.014).translate(0.02, 1.38 - i * 0.075, neck(0.02, 1.38 - i * 0.075) + 0.012))]),
    ]),
    ...halves('pele', skinOver(limb([0, 1.47, 0.0], [0, 1.64, 0.01], 0.06, 0.05), [-0.1, 1.4, -0.09], [0.1, 1.72, 0.1], 0.035)),
    ...[0.12, 0.16, 0.2].flatMap((x, i) => crystal([-x, 1.5 - i * 0.012, -0.01], [-0.5 - i * 0.25, 1, -0.15], 0.17 - i * 0.03, 0.022)).map((g): Piece => ['gelo', g]), // frost grows on her cold shoulder
  ]);

  // --- Head: the same calm face on both sides. ---
  const face = melt(0.04, ball([0, 1.8, 0.02], [0.1, 0.128, 0.118]), limb([0, 1.72, 0.055], [0, 1.675, 0.085], 0.062, 0.028), limb([0, 1.8, 0.128], [0, 1.755, 0.15], 0.012, 0.016), ball([0.055, 1.755, 0.082], [0.036, 0.03, 0.036]), ball([-0.055, 1.755, 0.082], [0.036, 0.03, 0.036]));
  const eyes = melt(0.01, ball([0.043, 1.802, 0.13], [0.026, 0.016, 0.026]), ball([-0.043, 1.802, 0.13], [0.026, 0.016, 0.026]));
  const hair: Piece[] = [];
  for (let i = 0; i < 9; i++) { // long and straight, from the parting over the ears and down the back
    const a = 1.3 + (i / 8) * (Math.PI - 1.4), x = Math.sin(a), z = Math.cos(a), low = i < 2 ? 1.36 : 1.02 + Math.abs(i - 6) * 0.04 + roll(-0.03, 0.03);
    hair.push(['cabelo', strand([[0.012, 1.925, 0.05 - i * 0.014], [x * 0.1 + 0.005, 1.885 - Math.max(0, z) * 0.05, 0.02 + z * 0.115], [x * 0.128 + 0.008, 1.72, z * 0.11 - 0.015], [x * 0.14 + 0.02, 1.45, Math.min(z * 0.1, 0.09) - (i < 2 ? -0.05 : 0.075)], [x * 0.12 + 0.02, low, Math.min(z * 0.1, 0.09) - (i < 2 ? -0.045 : 0.1)]], [0.03, 0.045, 0.042, 0.032, 0], 5, 9)]);
  }
  hair.push(['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.82, 0.0], [0.112, 0.128, 0.122])(x, y, z), 0.0 - x, z - 0.055 - (y - 1.86) * 1.2), [-0.03, 1.66, -0.16], [0.15, 1.98, 0.16], 0.036)]);
  part('cabeca', [
    ...halves('pele', skinOver(carve(0.01, face, eyes), [-0.18, 1.6, -0.14], [0.18, 1.98, 0.22], 0.023)),
    ...pair([
      ['branco', bare(new THREE.SphereGeometry(0.022, 8, 6).scale(1.1, 0.72, 0.6).translate(0.043, 1.802, 0.112))], ['iris', bare(new THREE.SphereGeometry(0.0115, 7, 5).scale(1, 1, 0.5).translate(0.042, 1.803, 0.126))],
      ['cabelo', strand([[0.018, 1.832, 0.132], [0.045, 1.846, 0.128], [0.078, 1.832, 0.098]], [0.005, 0.007, 0.003], 4, 5)], ['cabelo', strand([[0.018, 1.806, 0.13], [0.043, 1.8195, 0.133], [0.071, 1.806, 0.112]], [0.003, 0.0045, 0.003], 4, 5)],
      ['labio', strand([[0, 1.712, 0.139], [0.018, 1.7165, 0.135], [0.037, 1.713, 0.118]], [0.009, 0.0085, 0.002], 5, 5)],
      ...hair,
    ]),
    // The crown: gold on one side, ice on the other, taller as it goes back.
    ...halves('ouro', bare(new THREE.TorusGeometry(0.118, 0.013, 5, 24).rotateX(Math.PI / 2 + 0.16).translate(0, 1.9, 0.0))),
    ...[0.12, 0.6, 1.1, 1.65].flatMap((a, i): Piece[] => { const x = Math.sin(a) * 0.118, z = Math.cos(a) * 0.118, y = 1.905 - z * 0.16, tall = [0.24, 0.19, 0.15, 0.11][i]; return [
      ['ouro', strand([[x, y, z], [x * 1.15, y + tall * 0.55, z * 1.1], [x * 1.05, y + tall, z * 0.95]], [0.014, 0.012, 0], 5, 5)], ['ouro', facets(new THREE.OctahedronGeometry(0.017).translate(x * 1.08, y + 0.035, z * 1.08))],
      ...crystal([-x, y, z], [-x * 1.2, 1, z * 0.6], tall * 1.25, 0.022, i).map((g): Piece => ['gelo', g]),
    ]; }),
  ]);

  part('capa', pair([['vestido', sheet((u, v) => { const fold = Math.sin(u * 13) * 0.025 * v; return [u * (0.15 + v * 0.17), 1.5 - v * (0.86 - u * 0.1), -0.1 - v * 0.2 - fold + u * u * 0.05]; }, 9, 7, 0.01)]]));

  // --- Arms: long sleeves, open like bells, and calm hands. ---
  limbs('braco', [['vestido', skinOver(limb([0.19, 1.47, 0], [0.27, 1.2, 0.01], 0.062, 0.05), [0.06, 1.08, -0.13], [0.38, 1.58, 0.13], 0.05)]]);
  limbs('antebraco', [
    ['pele', skinOver(melt(0.02, limb([0.27, 1.2, 0.01], [0.305, 0.97, 0.02], 0.038, 0.025), ball([0.312, 0.925, 0.025], [0.02, 0.04, 0.034])), [0.2, 0.85, -0.05], [0.37, 1.26, 0.09], 0.03)],
    ...[0, 1, 2, 3].map((i): Piece => { const z = -0.002 + i * 0.018; return ['pele', strand([[0.314, 0.9, z], [0.32, 0.865, z + 0.004], [0.314, 0.825 + Math.abs(i - 1.5) * 0.008, z + 0.012]], [0.0095, 0.009, 0.004], 4, 3)]; }), ['pele', strand([[0.305, 0.94, 0.05], [0.297, 0.905, 0.072], [0.297, 0.88, 0.074]], [0.011, 0.01, 0.005], 4, 3)],
    ['vestido', sheet((u, v) => { const a = u * Math.PI * 2, r = 0.052 + v * 0.06; return [0.27 + v * 0.03 + Math.sin(a) * r, 1.22 - v * (0.2 + Math.max(0, -Math.cos(a)) * 0.13), 0.01 + Math.cos(a) * r * 1.15 - v * 0.02]; }, 12, 4, 0.008)],
    ['ouro', hoop([0.302, 0.985, 0.02], 0.031, 0.007, 0, 1, 10)],
  ]);

  // --- Her chair: carved wood on one side and ice on the other, with a straight back. ---
  const slab = (x: number, y: number, z: number, w: number, h: number, d: number): Piece => ['madeira', bare(new THREE.BoxGeometry(w, h, d).translate(x, y, z))];
  part('cadeira', pair([
    slab(0.15, 0.43, -0.02, 0.3, 0.07, 0.5), slab(0.27, 0.2, 0.19, 0.06, 0.4, 0.06), slab(0.27, 0.2, -0.24, 0.06, 0.4, 0.06), slab(0.27, 0.95, -0.26, 0.06, 1.1, 0.06), slab(0.12, 0.98, -0.26, 0.24, 0.85, 0.03), slab(0.29, 0.68, -0.03, 0.05, 0.05, 0.46), slab(0.29, 0.56, 0.18, 0.04, 0.2, 0.04),
    ['ouro', facets(new THREE.OctahedronGeometry(0.05).translate(0.27, 1.55, -0.26))], ['ouro', strand([[0, 1.52, -0.26], [0.1, 1.5, -0.26], [0.27, 1.4, -0.26]], [0.03, 0.03, 0.025], 5, 6)],
  ]));
  return model;
}
