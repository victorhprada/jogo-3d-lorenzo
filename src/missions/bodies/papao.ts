// Bicho-Papão, made in code like thrym.ts until his sculpted model is ready. The one who lives under the bed: a ball of dark fur with huge eyes, arms too long for him, slippers that are not a pair, and a teddy bear he would rather nobody mentioned.
import * as THREE from 'three';
import { assemble, ball, bare, carve, dice, floorAt, limb, melt, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pelo: [0x5f4a98, 0.95, 0], claro: [0xa793d0, 0.95, 0], chifre: [0xe6d2a6, 0.5, 0], couro: [0x2b2340, 0.6, 0], boca: [0x3a0f22, 0.35, 0], dente: [0xfff4da, 0.25, 0], lingua: [0xe0607a, 0.35, 0],
  olho: [0xfff7dc, 0.12, 0, 0.55], iris: [0x8fe03a, 0.15, 0, 0.9], pupila: [0x120c18, 0.08, 0], azul: [0x2f8fd0, 0.95, 0], laranja: [0xf08a2a, 0.95, 0], sola: [0xe9e0cf, 0.8, 0], urso: [0xb9834a, 0.95, 0], laco: [0xd8322b, 0.6, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.62, 0], tronco: [0, 0.66, 0], cabeca: [0, 1.22, 0.02], 'braco-e': [0.4, 1.12, 0.02], 'antebraco-e': [0.58, 0.8, 0.05], 'coxa-e': [0.2, 0.5, 0], 'canela-e': [0.22, 0.28, 0.01],
};

export function buildPapao() {
  const { model, part, other } = assemble('Papao', LOOKS, JOINTS), roll = dice(13);
  const gem = (r: Point, at: Point, tall = 7) => bare(new THREE.SphereGeometry(1, 11, tall).rotateX(Math.PI / 2)).scale(...r).translate(...at);
  /** Long hair that falls down and stands out a little. */
  const fur = (stuff: Piece[0], skin: THREE.BufferGeometry, every: number, thick: number, long: number, where: (p: THREE.Vector3, n: THREE.Vector3) => boolean = () => true, up = -1): Piece[] =>
    tufts(skin, every, thick, roll, (p, n) => (where(p, n) ? { to: new THREE.Vector3(n.x * 0.75 + roll(-0.2, 0.2), up * 0.8 + n.y * 0.5, n.z * 0.75), long } : null)).map((g) => [stuff, g]);

  const hips = skinOver(ball([0, 0.62, 0], [0.36, 0.2, 0.3]), [-0.48, 0.36, -0.42], [0.48, 0.92, 0.42], 0.13);
  part('quadril', [['pelo', hips], ...fur('pelo', hips, 3, 0.05, 0.2, (p) => p.y < 0.66)]);

  const belly = skinOver(ball([0, 0.92, 0], [0.48, 0.42, 0.4]), [-0.6, 0.42, -0.52], [0.6, 1.42, 0.52], 0.12);
  const front = (p: THREE.Vector3) => p.z > 0.12 && Math.abs(p.x) < 0.3;
  part('tronco', [['pelo', belly], ...fur('pelo', belly, 2, 0.055, 0.24, (p) => !front(p) && p.y < 1.2), ...fur('claro', belly, 1.6, 0.05, 0.2, (p) => front(p) && p.y < 1.15)]);

  // --- The head: half of him, and most of that is eyes. ---
  const dome = melt(0.14, ball([0, 1.42, 0], [0.44, 0.38, 0.38]), ball([0.17, 1.62, 0.16], [0.18, 0.18, 0.17]), ball([-0.17, 1.62, 0.16], [0.18, 0.18, 0.17]), ball([0, 1.3, 0.24], [0.28, 0.16, 0.16]));
  const mouth = melt(0.05, limb([-0.2, 1.33, 0.38], [0, 1.255, 0.43], 0.045, 0.06), limb([0, 1.255, 0.43], [0.2, 1.33, 0.38], 0.06, 0.045));
  const skull = skinOver(carve(0.03, dome, mouth), [-0.56, 0.94, -0.5], [0.56, 1.92, 0.54], 0.075);
  const face = (p: THREE.Vector3) => p.z > 0.2 && Math.abs(p.x) < 0.36 && p.y > 1.16 && p.y < 1.8;
  part('cabeca', [
    ['pelo', skull], ...fur('pelo', skull, 6, 0.055, 0.22, (p) => !face(p) && p.y > 1.2 && p.y < 1.72), ...fur('pelo', skull, 1.7, 0.055, 0.2, (p) => p.y < 1.2 && p.y > 1.06 && (p.z < 0.36 || p.y < 1.14)),
    ['boca', skinOver(mouth, [-0.34, 1.12, 0.26], [0.34, 1.46, 0.56], 0.06)], ['lingua', gem([0.09, 0.03, 0.05], [0.03, 1.235, 0.455], 5)],
    // An underbite, with one tooth missing.
    ...([[-0.13, 0.055], [-0.05, 0.05], [0.13, 0.05]] as const).map(([x, tall]): Piece => ['dente', strand([[x, 1.235 + Math.abs(x) * 0.35, 0.465 - Math.abs(x) * 0.15], [x, 1.25 + Math.abs(x) * 0.35 + tall, 0.475 - Math.abs(x) * 0.15]], [0.026, 0.012], 5, 2)]),
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.155, 0.165, 0.12], [s * 0.165, 1.64, 0.25], 9)], ['iris', gem([0.082, 0.088, 0.03], [s * 0.15, 1.635, 0.358])], ['pupila', gem([0.056, 0.062, 0.02], [s * 0.147, 1.635, 0.382])], ['olho', gem([0.018, 0.02, 0.01], [s * 0.147 + 0.026, 1.667, 0.398], 5)],
      // Worried brows, small horns and drooping ears.
      ['pelo', strand([[s * 0.04, 1.86, 0.28], [s * 0.16, 1.845, 0.33], [s * 0.3, 1.765, 0.26]], [0.018, 0.034, 0.01], 5, 5)],
      ['chifre', strand([[s * 0.2, 1.72, -0.02], [s * 0.27, 1.9, -0.04], [s * 0.25, 2.03, 0.0]], [0.062, 0.045, 0], 7, 6, false)],
      ['pelo', strand([[s * 0.36, 1.6, -0.02], [s * 0.54, 1.62, -0.02], [s * 0.62, 1.42, 0.02], [s * 0.6, 1.25, 0.04]], [0.05, 0.085, 0.095, 0.02], 6, 7, false)],
    ]),
    // A cowlick that no comb has ever beaten.
    ...[-2, -1, 0, 1, 2].map((i): Piece => ['pelo', strand([[i * 0.035, 1.76, 0.02], [i * 0.07, 1.94 - Math.abs(i) * 0.02, 0.0], [i * 0.12 + 0.05, 2.0 - Math.abs(i) * 0.04, 0.09]], [0.035, 0.03, 0], 4, 4, false)]),
  ]);

  // --- Arms down to the floor, with three soft fingers. ---
  const upper = (): Piece[] => { const g = skinOver(limb([0.4, 1.12, 0.02], [0.58, 0.8, 0.05], 0.105, 0.08), [0.24, 0.62, -0.14], [0.74, 1.28, 0.2], 0.085); return [['pelo', g], ...fur('pelo', g, 3, 0.042, 0.17)]; };
  const lower = (): Piece[] => {
    const g = skinOver(melt(0.05, limb([0.58, 0.8, 0.05], [0.63, 0.45, 0.1], 0.08, 0.085), ball([0.64, 0.38, 0.11], [0.085, 0.09, 0.08])), [0.44, 0.2, -0.06], [0.8, 0.94, 0.27], 0.08);
    return [['pelo', g], ...fur('pelo', g, 3, 0.042, 0.16, (p) => p.y > 0.46), ...[-1, 0, 1].flatMap((i): Piece[] => [
      ['couro', strand([[0.65, 0.35, 0.11 + i * 0.055], [0.67, 0.25, 0.115 + i * 0.08], [0.645, 0.17, 0.125 + i * 0.08]], [0.038, 0.036, 0.024], 6, 4)]]), ['couro', strand([[0.6, 0.38, 0.17], [0.55, 0.32, 0.22], [0.55, 0.25, 0.23]], [0.034, 0.032, 0.02], 6, 4)]];
  };
  part('braco-e', upper());
  part('braco-d', other(upper()));
  // The teddy bear hangs from his left hand by one paw, always.
  const bear: Piece[] = [
    ['urso', skinOver(melt(0.03, ball([0.7, 0.3, 0.27], [0.075, 0.09, 0.065]), ball([0.71, 0.425, 0.28], [0.068, 0.062, 0.06]), ball([0.655, 0.482, 0.275], [0.026, 0.026, 0.018]), ball([0.765, 0.478, 0.275], [0.026, 0.026, 0.018]), limb([0.645, 0.35, 0.27], [0.62, 0.3, 0.2], 0.028), limb([0.76, 0.34, 0.28], [0.815, 0.27, 0.3], 0.028), limb([0.67, 0.23, 0.28], [0.65, 0.16, 0.31], 0.034), limb([0.735, 0.23, 0.28], [0.755, 0.16, 0.31], 0.034)), [0.56, 0.08, 0.14], [0.88, 0.54, 0.4], 0.034)],
    ['sola', gem([0.03, 0.024, 0.02], [0.712, 0.41, 0.335], 5)], ['pupila', gem([0.009, 0.009, 0.006], [0.69, 0.442, 0.334], 4)], ['pupila', gem([0.009, 0.009, 0.006], [0.735, 0.442, 0.334], 4)], ['pupila', gem([0.009, 0.007, 0.006], [0.712, 0.42, 0.354], 4)],
    ...[1, -1].map((s): Piece => ['laco', gem([0.03, 0.02, 0.012], [0.71 + s * 0.028, 0.365, 0.335], 4)]),
  ];
  part('antebraco-e', [...lower(), ...bear]);
  part('antebraco-d', other(lower()));

  // --- Short legs, and slippers that are not a pair. ---
  const thigh = (): Piece[] => { const g = skinOver(limb([0.2, 0.52, 0], [0.22, 0.28, 0.01], 0.13, 0.095), [0.02, 0.12, -0.18], [0.4, 0.7, 0.2], 0.1); return [['pelo', g], ...fur('pelo', g, 4, 0.045, 0.13)]; };
  const shin = (slipper: 'azul' | 'laranja'): Piece[] => {
    const shoe = skinOver(floorAt(0.03, melt(0.05, ball([0.23, 0.09, 0.12], [0.125, 0.105, 0.19]), ball([0.23, 0.06, -0.02], [0.105, 0.07, 0.12]))), [-0.03, -0.09, -0.27], [0.47, 0.32, 0.43], 0.066);
    return [['pelo', strand([[0.22, 0.3, 0.01], [0.225, 0.1, 0]], [0.09, 0.085], 7, 2)], [slipper, shoe],
      ['sola', bare(new THREE.CylinderGeometry(0.115, 0.115, 0.035, 12).scale(1, 1, 1.62).translate(0.23, 0.018, 0.075))], ['sola', gem([0.045, 0.045, 0.04], [0.23, 0.2, 0.2], 5)]];
  };
  part('coxa-e', thigh());
  part('coxa-d', other(thigh()));
  part('canela-e', shin('azul'));
  part('canela-d', other(shin('laranja')));
  return model;
}
