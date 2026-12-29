// The Boi, made in code like thrym.ts until his sculpted model is ready. The ox of the bumba meu boi: black velvet embroidered with stars, a skirt of every colour down to his hooves, ribbons, and horns of tin painted gold.
// On four legs: `braco` and `antebraco` are the front ones, mostly hidden by the skirt (`saia`). `capa` holds the ribbons of the back.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  veludo: [0x17131f, 0.85, 0], casco: [0x35302e, 0.4, 0.1], chifre: [0xe9b93a, 0.35, 0.8], lata: [0xb9c0c6, 0.4, 0.9], focinho: [0x4b3a3e, 0.6, 0], branco: [0xfffaf0, 0.3, 0], olho: [0x1a0d08, 0.08, 0], brilho: [0xfff6d8, 0.2, 0, 1.3], ouro: [0xffcf4a, 0.25, 0.8],
  vermelho: [0xe0263a, 0.8, 0], azul: [0x1f74d8, 0.8, 0], amarelo: [0xffc928, 0.8, 0], verde: [0x1fa552, 0.8, 0], rosa: [0xf25aa0, 0.8, 0], laranja: [0xf57f20, 0.8, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];
const GAY = ['vermelho', 'amarelo', 'azul', 'rosa', 'verde', 'laranja'] as const;

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.08, -0.35], tronco: [0, 1.12, -0.1], saia: [0, 1.0, -0.05], capa: [0, 1.5, -0.1], cabeca: [0, 1.32, 0.58], cauda: [0, 1.32, -0.86],
  'braco-e': [0.2, 0.92, 0.36], 'antebraco-e': [0.21, 0.5, 0.36], 'coxa-e': [0.2, 0.92, -0.52], 'canela-e': [0.21, 0.5, -0.56],
};

export function buildBoi() {
  const { model, part, other } = assemble('Boi', LOOKS, JOINTS), roll = dice(61);
  const gem = (r: Point, at: Point, wide = 9, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  /** A star lying on the velvet: at, which way it looks, how big. */
  const star = (stuff: Piece[0], at: Point, face: Point, r: number, tips = 5): Piece => {
    const g = bare(new THREE.CylinderGeometry(1, 1, 0.24, tips * 2)), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = Math.round((Math.atan2(x, z) / Math.PI) * tips); if (Math.hypot(x, z) > 0.5 && k % 2) { p.setX(i, x * 0.44); p.setZ(i, z * 0.44); } }
    return [stuff, facets(g.scale(r, r, r).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...face).normalize())).translate(...at))];
  };
  const flower = (stuff: Piece[0], at: Point, r: number): Piece[] => [...[0, 1, 2, 3, 4].map((i): Piece => { const a = i * 1.257; return [stuff, gem([r * 0.55, r * 0.55, r * 0.35], [at[0] + Math.sin(a) * r * 0.62, at[1] + Math.cos(a) * r * 0.62, at[2]], 6, 4)]; }), ['ouro', gem([r * 0.36, r * 0.36, r * 0.36], [at[0], at[1], at[2] + r * 0.12], 6, 4)]];

  part('quadril', [['veludo', skinOver(ball([0, 1.16, -0.45], [0.33, 0.32, 0.44]), [-0.46, 0.76, -1.02], [0.46, 1.58, 0.12], 0.095)], star('ouro', [0.27, 1.32, -0.55], [0.85, 0.55, -0.15], 0.09), star('ouro', [-0.27, 1.32, -0.55], [-0.85, 0.55, -0.15], 0.09), star('rosa', [0, 1.38, -0.78], [0, 0.7, -0.75], 0.075)]);
  const barrel = melt(0.12, ball([0, 1.17, -0.15], [0.34, 0.33, 0.52]), ball([0, 1.24, 0.3], [0.3, 0.32, 0.3]), ball([0, 1.5, 0.2], [0.13, 0.12, 0.2]));
  part('tronco', [
    ['veludo', skinOver(barrel, [-0.48, 0.76, -0.76], [0.48, 1.72, 0.74], 0.095)],
    // Embroidery: a big star on each side, with smaller ones and flowers around it.
    ...[1, -1].flatMap((s): Piece[] => [star('ouro', [s * 0.325, 1.27, -0.12], [s, 0.3, 0], 0.15), star('vermelho', [s * 0.342, 1.275, -0.12], [s, 0.3, 0], 0.085), star('lata', [s * 0.3, 1.32, 0.2], [s, 0.35, 0.15], 0.07), star('azul', [s * 0.28, 1.4, 0.0], [s, 0.8, 0], 0.055), star('verde', [s * 0.3, 1.36, -0.36], [s, 0.6, 0], 0.06), star('amarelo', [s * 0.265, 1.15, 0.46], [s, 0.1, 0.75], 0.06)]),
    ...flower('vermelho', [0, 1.2, 0.585], 0.085), ...flower('rosa', [0.12, 1.1, 0.56], 0.06), ...flower('amarelo', [-0.12, 1.1, 0.56], 0.06),
    ['ouro', bare(new THREE.TorusGeometry(1, 0.05, 5, 36).rotateX(Math.PI / 2)).scale(0.41, 0.45, 0.73).translate(0, 1.03, -0.06)],
  ]);
  // --- The skirt: twelve panels, each of its own colour, with a white hem. ---
  const hem = (a: number, w: number, out = 0): Point => { const k = 1 + w * 0.2 + Math.sin(a * 24) * 0.018 * w; return [Math.sin(a) * (0.4 * k + out), 1.03 - w * 0.83, Math.cos(a) * (0.71 * k + out) - 0.06]; };
  part('saia', [
    ...Array.from({ length: 12 }, (_, i): Piece => [GAY[i % 6], sheet((u, w) => hem(((i + u) / 12) * Math.PI * 2, w), 5, 3, 0.016)]),
    ['branco', strand(Array.from({ length: 49 }, (_, i) => hem((i / 48) * Math.PI * 2, 0.985)), Array.from({ length: 49 }, () => 0.018), 4, 48)],
    ...Array.from({ length: 12 }, (_, i): Piece => star(i % 2 ? 'branco' : 'ouro', hem(((i + 0.5) / 12) * Math.PI * 2, 0.42, 0.012), [Math.sin(((i + 0.5) / 12) * Math.PI * 2), 0.1, Math.cos(((i + 0.5) / 12) * Math.PI * 2) * 0.6], 0.052)),
  ]);
  // --- Ribbons down the back and off the horns. ---
  const ribbon = (stuff: Piece[0], from: Point, to: Point, wave: number, wide = 0.026): Piece => [stuff, sheet((u, w) => [from[0] + (to[0] - from[0]) * w + Math.sin(w * 7 + wave) * 0.025 * w, from[1] + (to[1] - from[1]) * w ** 1.25, from[2] + (to[2] - from[2]) * w + (u - 0.5) * wide * 2], 1, 5, 0.007)];
  part('capa', [...Array.from({ length: 14 }, (_, i): Piece => { const s = i % 2 ? 1 : -1, z = -0.62 + Math.floor(i / 2) * 0.13; return ribbon(GAY[(i * 5 + (i >> 1)) % 6], [s * 0.05, 1.545 - Math.abs(z + 0.1) * 0.12, z], [s * (0.43 + roll() * 0.05), 0.72 + roll() * 0.18, z + (roll() - 0.5) * 0.1], i * 1.7); }), ...flower('laranja', [0, 1.57, 0.02], 0.07), star('ouro', [0, 1.5, -0.32], [0, 1, 0], 0.085)]);

  const skull = melt(0.05, limb([0, 1.34, 0.5], [0, 1.44, 0.68], 0.2, 0.17), ball([0, 1.47, 0.76], [0.165, 0.165, 0.16]), limb([0, 1.42, 0.82], [0, 1.27, 1.04], 0.125, 0.098));
  const horn = (s: number): Point[] => [[s * 0.11, 1.57, 0.7], [s * 0.26, 1.63, 0.71], [s * 0.36, 1.77, 0.73], [s * 0.345, 1.95, 0.76], [s * 0.29, 2.07, 0.77]];
  part('cabeca', [
    ['veludo', skinOver(skull, [-0.28, 1.08, 0.28], [0.28, 1.72, 1.2], 0.066)], ['focinho', skinOver(melt(0.03, ball([0, 1.27, 1.06], [0.125, 0.09, 0.085]), ball([0, 1.2, 1.02], [0.095, 0.055, 0.08])), [-0.19, 1.1, 0.9], [0.19, 1.41, 1.2], 0.05)],
    star('branco', [0, 1.565, 0.885], [0, 0.55, 0.85], 0.095), star('vermelho', [0, 1.572, 0.9], [0, 0.55, 0.85], 0.05), ['ouro', bare(new THREE.TorusGeometry(0.052, 0.012, 6, 16)).translate(0, 1.205, 1.14)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['chifre', strand(horn(s), [0.058, 0.056, 0.047, 0.03, 0.006], 7, 14)], ['lata', bare(new THREE.CylinderGeometry(0.066, 0.07, 0.05, 9).rotateZ(-s * 1.25)).translate(s * 0.135, 1.58, 0.7)], ['lata', bare(new THREE.CylinderGeometry(0.034, 0.045, 0.06, 7)).translate(s * 0.352, 1.86, 0.746)], // where the paint is gone
      ['branco', gem([0.044, 0.05, 0.036], [s * 0.128, 1.5, 0.855])], ['olho', gem([0.03, 0.037, 0.026], [s * 0.14, 1.497, 0.878])], ['brilho', gem([0.009, 0.01, 0.008], [s * 0.144, 1.512, 0.9], 6, 4)],
      ['veludo', strand([[s * 0.075, 1.555, 0.875], [s * 0.13, 1.56, 0.885], [s * 0.178, 1.52, 0.84]], [0.012, 0.022, 0.01], 5, 6)], ...[0, 1, 2].map((i): Piece => ['olho', strand([[s * (0.135 + i * 0.017), 1.535 - i * 0.008, 0.892 - i * 0.012], [s * (0.155 + i * 0.026), 1.572 - i * 0.012, 0.918 - i * 0.012]], [0.006, 0.0015], 3, 2)]),
      ['veludo', facets(new THREE.SphereGeometry(1, 8, 6)).scale(0.125, 0.055, 0.026).rotateZ(-s * 0.2).translate(s * 0.265, 1.475, 0.66)], ['rosa', facets(new THREE.SphereGeometry(1, 8, 6)).scale(0.09, 0.034, 0.02).rotateZ(-s * 0.2).translate(s * 0.268, 1.472, 0.678)],
      ['olho', gem([0.018, 0.015, 0.012], [s * 0.05, 1.285, 1.138], 6, 4)],
      ...[0, 1, 2].map((i): Piece => ribbon(GAY[(i * 2 + (s > 0 ? 0 : 1)) % 6], [s * (0.27 + i * 0.03), 1.64 + i * 0.05, 0.71], [s * (0.36 + i * 0.05), 1.18 + i * 0.07, 0.66], i * 2 + s, 0.019)), ...flower(s > 0 ? 'rosa' : 'amarelo', [s * 0.15, 1.6, 0.775], 0.05),
    ]), ['focinho', strand([[-0.075, 1.215, 1.075], [0, 1.2, 1.11], [0.075, 1.215, 1.075]], [0.008, 0.009, 0.008], 4, 6)],
  ]);
  part('cauda', [['veludo', strand([[0, 1.32, -0.84], [0, 1.24, -0.99], [0, 1.0, -1.04], [0, 0.82, -1.03]], [0.032, 0.026, 0.022, 0.018], 6, 8)], ...[0, 1, 2, 3, 4, 5].map((i): Piece => { const a = i * 1.05, x = Math.cos(a), z = Math.sin(a); return [GAY[i], strand([[x * 0.012, 0.84, -1.03 + z * 0.012], [x * 0.06, 0.7, -1.04 + z * 0.06], [x * 0.045, 0.5 + (i % 3) * 0.04, -1.04 + z * 0.045]], [0.018, 0.03, 0], 4, 4, false)]; })]);
  const hoof = (x: number, z: number): Piece[] => [['casco', facets(new THREE.CylinderGeometry(0.075, 0.1, 0.12, 9).translate(x, 0.06, z))], ['ouro', bare(new THREE.CylinderGeometry(0.076, 0.082, 0.035, 9)).translate(x, 0.137, z)]];
  const upper = (z: number): Piece[] => [['veludo', skinOver(limb([0.17, 0.92, z], [0.2, 0.5, z], 0.1, 0.075), [0.02, 0.38, z - 0.2], [0.38, 1.1, z + 0.2], 0.09)]];
  const lower = (z: number): Piece[] => [['veludo', skinOver(floorAt(0.08, limb([0.21, 0.5, z], [0.21, 0.12, z], 0.078, 0.066)), [0.09, 0.02, z - 0.13], [0.33, 0.62, z + 0.13], 0.06)], ...hoof(0.21, z + 0.02)];
  part('braco-e', upper(0.36)); part('braco-d', other(upper(0.36))); part('antebraco-e', lower(0.36)); part('antebraco-d', other(lower(0.36)));
  part('coxa-e', upper(-0.5)); part('coxa-d', other(upper(-0.5))); part('canela-e', lower(-0.56)); part('canela-d', other(lower(-0.56)));
  return model;
}
