// The Perna Cabeluda, made in code like thrym.ts until her sculpted model is ready: one big hairy leg in a ballroom shoe, a striped sock with a garter, and half of a velvet pair of shorts, tied at the top with a gold ribbon.
// Everything hangs from the knee: `quadril` is the thigh, `tronco` the shin, `cabeca` the foot. The two ends of the shoelace are the arms.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xb9794f, 0.7, 0], pelo: [0x2e1c14, 0.85, 0], meia: [0xf4ead8, 0.9, 0], listra: [0xc8324a, 0.9, 0], veludo: [0x5b2a86, 0.8, 0], ouro: [0xf0bd48, 0.3, 0.8],
  verniz: [0x17151d, 0.12, 0.1], branco: [0xf7f2e8, 0.25, 0], sola: [0xa3683a, 0.7, 0], cadarco: [0xfdf6e6, 0.8, 0], la: [0xd8262f, 0.95, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = { quadril: [0, 1.08, 0.02], tronco: [0, 1.08, 0.02], cabeca: [0, 0.24, -0.06], 'braco-e': [0.03, 0.31, 0.12], 'antebraco-e': [0.15, 0.36, 0.17] };

export function buildPerna() {
  const { model, part } = assemble('Perna', LOOKS, JOINTS), roll = dice(41);
  const ring = (stuff: Piece[0], y: number, z: number, rx: number, rz: number, thick: number): Piece => [stuff, bare(new THREE.TorusGeometry(1, thick / rx, 5, 26).rotateX(Math.PI / 2)).scale(rx, rx, rz).translate(0, y, z)];

  const knee = ball([0, 1.09, 0.05], [0.15, 0.15, 0.15]), thigh = melt(0.08, limb([0, 1.08, 0.02], [0, 1.72, -0.02], 0.15, 0.235), knee);
  const shin = melt(0.07, limb([0, 1.08, 0.02], [0, 0.3, -0.06], 0.135, 0.085), ball([0, 0.86, -0.075], [0.145, 0.22, 0.135]));
  /** A tuft of hair on the surface of a shape, combed down. */
  const hairs = (n: number, low: number, high: number, middle: (y: number) => number, shape: typeof thigh): Piece[] => Array.from({ length: n }, () => {
    const y = low + roll() * (high - low), a = roll() * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
    let r = 0.06;
    while (shape(s * r, y, middle(y) + c * r) < 0) r += 0.006;
    const long = 0.07 + roll() * 0.07, side = (roll() - 0.5) * 0.06, z = middle(y);
    return ['pelo', strand([[s * (r - 0.01), y, z + c * (r - 0.01)], [s * (r + 0.035) + c * side * 0.5, y - long * 0.35, z + c * (r + 0.035) - s * side * 0.5], [s * (r + 0.04) + c * side, y - long, z + c * (r + 0.04) - s * side]], [0.0085, 0.007, 0.001], 3, 3, false)];
  });

  const hem = (u: number, w: number): Point => { const a = u * Math.PI * 2, r = 0.285 + Math.sin(a * 9) * 0.012 * (1 - w) - w * w * 0.03; return [Math.sin(a) * r, 1.52 + w * 0.36, -0.01 + Math.cos(a) * r]; };
  part('quadril', [
    ['pele', skinOver(thigh, [-0.32, 0.88, -0.32], [0.32, 1.84, 0.32], 0.062)], ...hairs(95, 1.2, 1.5, (y) => 0.02 - (y - 1.08) * 0.06, thigh),
    ['veludo', sheet(hem, 40, 4, 0.02)], ['veludo', skinOver(melt(0.05, ball([0, 1.86, -0.01], [0.262, 0.15, 0.262]), limb([0, 1.95, -0.01], [0, 2.06, -0.01], 0.09, 0.07)), [-0.36, 1.64, -0.37], [0.36, 2.2, 0.35], 0.068)],
    ring('ouro', 1.535, -0.01, 0.292, 0.292, 0.016), ring('ouro', 2.02, -0.01, 0.09, 0.09, 0.022),
    // The bow at the top, and the frill over it.
    ...[1, -1].flatMap((s): Piece[] => [['ouro', strand([[0, 2.02, 0.08], [s * 0.12, 2.11, 0.11], [s * 0.2, 2.05, 0.11], [s * 0.13, 1.98, 0.11], [0, 2.02, 0.08]], [0.018, 0.03, 0.034, 0.026, 0.016], 5, 12)], ['ouro', strand([[s * 0.01, 2.01, 0.09], [s * 0.07, 1.9, 0.2], [s * 0.1, 1.77, 0.29]], [0.018, 0.024, 0.028], 5, 6)]]),
    ['veludo', sheet((u, w) => { const a = u * Math.PI * 2, r = 0.07 + w * (0.09 + Math.sin(a * 6) * 0.02); return [Math.sin(a) * r, 2.03 + w * 0.12, -0.01 + Math.cos(a) * r]; }, 30, 2, 0.014)],
    ...[0, 1, 2].map((i): Piece => ['ouro', bare(new THREE.SphereGeometry(0.02, 8, 6)).translate(0.288, 1.6 + i * 0.075, 0.03)]),
  ]);

  const sock = (y: number) => 0.112 + Math.max(0, y - 0.3) * 0.1;
  part('tronco', [
    ['pele', skinOver(shin, [-0.24, 0.16, -0.3], [0.24, 1.3, 0.25], 0.056)], ...hairs(125, 0.66, 1.04, (y) => -0.06 + (y - 0.3) * 0.102, shin),
    ...Array.from({ length: 6 }, (_, i): Piece => { const a = 0.24 + i * 0.058, b = a + 0.058; return [i % 2 ? 'listra' : 'meia', bare(new THREE.CylinderGeometry(sock(b), sock(a), 0.06, 20, 1, true)).translate(0, (a + b) / 2, -0.062 + (a - 0.24) * 0.06)]; }),
    ring('listra', 0.6, -0.045, 0.148, 0.148, 0.024), ring('ouro', 0.565, -0.047, 0.146, 0.146, 0.01), ['ouro', facets(new THREE.BoxGeometry(0.02, 0.06, 0.05)).translate(0.158, 0.57, -0.045)],
  ]);

  // --- The shoe: black patent leather with a white toe, as in the best ballrooms. ---
  const last = floorAt(0.045, melt(0.07, ball([0, 0.13, -0.1], [0.125, 0.14, 0.15]), ball([0, 0.1, 0.2], [0.135, 0.1, 0.22]), limb([0, 0.24, -0.05], [0, 0.16, 0.12], 0.1, 0.09)));
  const toe = floorAt(0.047, ball([0, 0.1, 0.27], [0.139, 0.104, 0.165]));
  part('cabeca', [
    ['verniz', skinOver(last, [-0.22, -0.02, -0.33], [0.22, 0.42, 0.5], 0.05)], ['branco', skinOver(toe, [-0.22, -0.02, 0.04], [0.22, 0.26, 0.52], 0.05)],
    ['sola', bare(new THREE.CylinderGeometry(1, 1, 0.03, 22)).scale(0.145, 1, 0.235).translate(0, 0.036, 0.2)], ['sola', bare(new THREE.CylinderGeometry(0.115, 0.12, 0.055, 16)).translate(0, 0.0275, -0.12)], ['sola', facets(new THREE.BoxGeometry(0.15, 0.03, 0.2)).translate(0, 0.045, 0)],
    ring('ouro', 0.3, -0.055, 0.118, 0.12, 0.013),
    ...[0, 1, 2].map((i): Piece => { const y = 0.29 - i * 0.034, z = 0.075 + i * 0.05; return ['cadarco', strand([[-0.06, y - 0.012, z], [0, y + 0.018, z + 0.016], [0.06, y - 0.012, z]], [0.013, 0.014, 0.013], 5, 5)]; }),
    ...Array.from({ length: 9 }, (_, i): Piece => { const a = (i / 8 - 0.5) * 2.2; return ['ouro', bare(new THREE.SphereGeometry(0.008, 5, 4)).translate(Math.sin(a) * 0.137, 0.13, 0.17 + Math.cos(a) * 0.02)]; }),
  ]);
  // The loops of the bow, each with its loose end; a thread of red wool is caught in one of them.
  const loop = (s: number): Piece[] => [['cadarco', strand([[s * 0.01, 0.31, 0.12], [s * 0.09, 0.39, 0.15], [s * 0.17, 0.38, 0.17], [s * 0.13, 0.31, 0.17], [s * 0.01, 0.31, 0.12]], [0.014, 0.018, 0.02, 0.018, 0.014], 5, 12)]];
  const end = (s: number): Piece[] => [['cadarco', strand([[s * 0.13, 0.33, 0.17], [s * 0.2, 0.29, 0.2], [s * 0.22, 0.2, 0.21]], [0.014, 0.015, 0.013], 5, 7)], ['ouro', bare(new THREE.CylinderGeometry(0.014, 0.011, 0.04, 6)).translate(s * 0.221, 0.18, 0.21)]];
  part('braco-e', loop(1)); part('braco-d', loop(-1));
  part('antebraco-e', [...end(1), ['la', strand([[0.12, 0.34, 0.17], [0.19, 0.36, 0.2], [0.24, 0.3, 0.19], [0.29, 0.31, 0.21], [0.3, 0.22, 0.2]], [0.008, 0.009, 0.009, 0.008, 0.003], 5, 10)], ['la', bare(new THREE.SphereGeometry(0.022, 7, 5)).translate(0.24, 0.3, 0.19)]]);
  part('antebraco-d', end(-1));
  return model;
}
