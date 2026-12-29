// The Boto, made in code like thrym.ts until his sculpted model is ready. In the legend, a pink river dolphin who comes to the party as a man in white, and never takes off his hat.
// 2 m tall, hat included. Two bodies in one model: the dancer, and `boto` with its tail `rabo`, which the game shows instead of him while the hat is away.
import * as THREE from 'three';
import { assemble, ball, bare, carve, facets, limb, melt, sheet, skinOver, strand, type Look, type Point, type Shape } from './sculpt.ts';

const LOOKS = {
  pele: [0xc98d76, 0.55, 0], terno: [0xf1eee4, 0.7, 0], camisa: [0xe0568f, 0.6, 0], gravata: [0x18264f, 0.45, 0], sapato: [0x3a2016, 0.25, 0], fita: [0xd93b7d, 0.5, 0], cravo: [0xd21f3c, 0.6, 0],
  cabelo: [0x1c1418, 0.4, 0], ouro: [0xe0b04a, 0.25, 0.95], olho: [0xfaf6ea, 0.12, 0], pupila: [0x17121a, 0.08, 0], dente: [0xfdf8ec, 0.25, 0], couro: [0xe887a6, 0.3, 0], ventre: [0xf7c6cf, 0.3, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.98, 0], tronco: [0, 1.04, 0], cabeca: [0, 1.52, 0.01], chapeu: [0, 1.8, 0], 'braco-e': [0.215, 1.42, 0], 'antebraco-e': [0.27, 1.14, 0.01],
  'coxa-e': [0.09, 0.96, 0], 'canela-e': [0.105, 0.52, 0.015], boto: [0, 0.98, 0], rabo: [0, 0.98, -0.42],
};

export function buildBoto() {
  const { model, part, other } = assemble('Boto', LOOKS, JOINTS);
  const gem = (r: number, scale: Point, at: Point, detail = 1) => (detail ? bare(new THREE.SphereGeometry(r, 8, 6).rotateX(Math.PI / 2)) : facets(new THREE.OctahedronGeometry(r))).scale(...scale).translate(...at);
  const smooth = (rx: number, ry: number, rz: number, at: Point, turn: Point = [0, 0, 0]) => bare(new THREE.SphereGeometry(1, 10, 7).scale(rx, ry, rz).rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]).translate(...at));

  // --- The dancer: hips inside the body of the dolphin, so that they need no hiding. ---
  part('quadril', [['terno', skinOver(ball([0, 0.97, 0], [0.155, 0.13, 0.12]), [-0.24, 0.78, -0.2], [0.24, 1.16, 0.2], 0.065)]]);

  const trunk = melt(0.09, ball([0, 1.33, 0], [0.185, 0.17, 0.125]), ball([0, 1.11, 0], [0.15, 0.16, 0.112]), ball([0.16, 1.42, 0], [0.085, 0.07, 0.08]), ball([-0.16, 1.42, 0], [0.085, 0.07, 0.08]));
  /** Where the chest is, seen from the front; never behind the middle of the body. */
  const front = (x: number, y: number) => { let z = 0.3; for (let k = 0; k < 24 && z > 0 && trunk(x, y, z) > 0.004; k++) z -= trunk(x, y, z) * 0.8; return Math.max(z, 0); };
  const flap = (s: number, y0: number, y1: number, wide: (v: number) => number, inner: (v: number) => number, off: number) => sheet((u, v) => { const x = s * (inner(v) + u * wide(v)), y = y0 + (y1 - y0) * v; return [x, y, front(x, y) + off - u * 0.004]; }, 3, 6, s * 0.012);
  part('tronco', [
    ['terno', skinOver(trunk, [-0.31, 0.88, -0.24], [0.31, 1.6, 0.24], 0.052)],
    // Skirts of the jacket, one side buttoned over the other.
    ['terno', sheet((u, v) => { const a = -0.3 + u * (Math.PI * 2 + 0.55), r = 0.155 + v * 0.08 + Math.sin(u * 19) * 0.006 * v + (u > 0.9 ? 0.012 : 0); return [Math.sin(a) * r, 1.07 - v * 0.27, Math.cos(a) * r * 0.84]; }, 20, 3, -0.014)],
    ['camisa', sheet((u, v) => { const x = (u - 0.5) * 0.16 * (1 - v * 0.85), y = 1.5 - v * 0.26; return [x, y, front(x, y) + 0.008]; }, 4, 5, 0.006)],
    ...[1, -1].map((s): Piece => ['terno', flap(s, 1.5, 1.2, (v) => 0.095 * Math.sin(Math.PI * Math.min(1, 0.35 + v * 0.65)) + 0.006, (v) => 0.07 * (1 - v) + 0.006, 0.026)]),
    ...[1, -1].flatMap((s) => [1.17, 1.09].map((y): Piece => ['ouro', gem(0.015, [1, 1, 0.5], [s * 0.05, y, front(s * 0.05, y) + 0.016], 0)])),
    // Collar and bow tie.
    ['camisa', bare(new THREE.CylinderGeometry(0.066, 0.078, 0.07, 12, 1, true).translate(0, 1.515, 0.004))],
    ...[1, -1].map((s): Piece => ['gravata', facets(new THREE.CylinderGeometry(0.018, 0.043, 0.075, 5).rotateZ(s * Math.PI / 2).scale(1, 1, 0.55).translate(s * 0.046, 1.492, 0.095))]),
    ['gravata', gem(0.02, [0.9, 1, 0.8], [0, 1.492, 0.1], 0)],
    // A carnation on the lapel.
    ...[0, 1, 2, 3, 4].map((i): Piece => { const a = i * 1.257; return ['cravo', gem(0.02, [1, 1, 0.7], [0.115 + Math.cos(a) * 0.02, 1.41 + Math.sin(a) * 0.02, front(0.115, 1.41) + 0.034], 0)]; }), ['cravo', gem(0.019, [1, 1, 1], [0.115, 1.41, front(0.115, 1.41) + 0.044], 0)],
  ]);

  // --- Head: a strong chin, a thin moustache and the smile of somebody who knows he dances well. ---
  const face = melt(0.045, ball([0, 1.7, 0.01], [0.103, 0.125, 0.115]), limb([0, 1.63, 0.05], [0, 1.585, 0.075], 0.07, 0.042), limb([0, 1.48, 0], [0, 1.6, 0.005], 0.055), limb([0, 1.71, 0.12], [0, 1.665, 0.152], 0.016, 0.023),
    ball([0.06, 1.655, 0.075], [0.036, 0.028, 0.034]), ball([-0.06, 1.655, 0.075], [0.036, 0.028, 0.034]), ball([0.108, 1.69, -0.005], [0.018, 0.034, 0.024]), ball([-0.108, 1.69, -0.005], [0.018, 0.034, 0.024]));
  const line = (points: Point[], r: number): Shape => melt(0.01, ...points.slice(1).map((p, i) => limb(points[i], p, r)));
  const smile: Point[] = [[-0.055, 1.632, 0.112], [-0.03, 1.612, 0.132], [0, 1.606, 0.14], [0.034, 1.614, 0.132], [0.062, 1.641, 0.108]];
  const sockets = melt(0.01, ball([0.043, 1.715, 0.12], [0.027, 0.02, 0.028]), ball([-0.043, 1.715, 0.12], [0.027, 0.02, 0.028]));
  part('cabeca', [
    ['pele', skinOver(carve(0.012, carve(0.012, face, sockets), line(smile, 0.013)), [-0.18, 1.42, -0.15], [0.18, 1.88, 0.22], 0.0235)],
    ['dente', strand(smile.map(([x, y, z]): Point => [x * 0.9, y + 0.002, z - 0.006]), [0.006, 0.0125, 0.0125, 0.006], 5, 8)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem(0.025, [1.05, 0.8, 0.7], [s * 0.043, 1.715, 0.101])], ['pupila', gem(0.0125, [1, 1.1, 0.6], [s * 0.04, 1.712, 0.1175])],
      ['pele', facets(new THREE.SphereGeometry(0.029, 8, 3, 0, Math.PI * 2, 0, 1.15).scale(1.05, 0.85, 0.85).rotateX(0.35).rotateZ(-s * 0.12).translate(s * 0.043, 1.716, 0.1))], // a lazy eyelid
      ['cabelo', strand([[s * 0.018, 1.75, 0.119], [s * 0.05, 1.765, 0.112], [s * 0.083, 1.747, 0.08]], [0.007, 0.0095, 0.002], 4, 4)],
      ['cabelo', strand([[s * 0.003, 1.639, 0.15], [s * 0.032, 1.643, 0.142], [s * 0.064, 1.662, 0.112]], [0.006, 0.0075, 0], 4, 4)],
      ['cabelo', strand([[s * 0.1, 1.76, 0.03], [s * 0.107, 1.7, 0.032], [s * 0.1, 1.655, 0.045]], [0.018, 0.013, 0], 4, 4)],
    ]),
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.715, -0.008], [0.113, 0.128, 0.125])(x, y, z), z - 0.02, 1.6 - y), [-0.16, 1.55, -0.18], [0.16, 1.9, 0.18], 0.04)],
  ]);

  // The hat leans over one eye. The brim dips at the front and curls up at the sides.
  const lean = (g: THREE.BufferGeometry) => g.translate(0, -1.8, 0).rotateX(0.1).rotateZ(-0.14).translate(0, 1.8, 0);
  const crown = (r0: number, r1: number, y0: number, y1: number) => sheet((u, v) => { const a = Math.PI + u * Math.PI * 2.03, r = u * 0.003 + r0 + (r1 - r0) * v; return [Math.sin(a) * r * 0.94, y0 + (y1 - y0) * v - (v > 0.99 ? Math.max(0, Math.cos(a)) * 0.022 : 0), Math.cos(a) * r * 1.12 - 0.005]; }, 18, 3, 0.006);
  part('chapeu', ([
    ['terno', sheet((u, v) => { const a = Math.PI + u * Math.PI * 2, r = 0.1 + v * 0.125; return [Math.sin(a) * r, 1.785 + v * v * (Math.sin(a) ** 2 * 0.045 - Math.max(0, Math.cos(a)) * 0.03), Math.cos(a) * r * 1.12]; }, 24, 3, 0.012)],
    ['terno', crown(0.122, 0.1, 1.785, 1.935)],
    ['terno', sheet((u, v) => { const a = u * Math.PI * 2, r = 0.1 * v; return [Math.sin(a) * r * 0.94, 1.935 - (1 - v) * 0.045 - v * Math.max(0, Math.cos(a)) * 0.022, Math.cos(a) * r * 1.12 - 0.005]; }, 18, 3, -0.004)],
    ['fita', crown(0.1265, 0.1215, 1.79, 1.828)],
    ['fita', facets(new THREE.BoxGeometry(0.02, 0.045, 0.055).rotateX(0.2).translate(0.122, 1.815, -0.01))],
  ] satisfies Piece[]).map(([stuff, g]): Piece => [stuff, lean(g)]));

  // --- Limbs ---
  const upper = (): Piece[] => [['terno', skinOver(limb([0.215, 1.42, 0], [0.27, 1.14, 0.01], 0.072, 0.054), [0.06, 1.0, -0.14], [0.42, 1.56, 0.14], 0.052)]];
  const lower = (): Piece[] => [
    ['terno', skinOver(limb([0.27, 1.14, 0.01], [0.3, 0.93, 0.015], 0.055, 0.05), [0.15, 0.82, -0.1], [0.42, 1.26, 0.12], 0.047)],
    ['camisa', bare(new THREE.CylinderGeometry(0.045, 0.047, 0.035, 10).rotateZ(0.14).translate(0.304, 0.885, 0.016))], ['ouro', gem(0.012, [1, 1, 1], [0.352, 0.885, 0.018], 0)],
    ['pele', skinOver(melt(0.02, ball([0.31, 0.825, 0.022], [0.026, 0.045, 0.04]), limb([0.306, 0.86, 0.016], [0.302, 0.9, 0.014], 0.026)), [0.25, 0.75, -0.05], [0.37, 0.94, 0.09], 0.028)],
    ...[0, 1, 2, 3].map((i): Piece => { const z = -0.014 + i * 0.022; return ['pele', strand([[0.313, 0.8, z + 0.008], [0.322, 0.755, z + 0.012], [0.31, 0.712 + Math.abs(i - 1.5) * 0.008, z + 0.02]], [0.0125, 0.012, 0.006], 4, 3)]; }),
    ['pele', strand([[0.305, 0.84, 0.045], [0.29, 0.805, 0.072], [0.292, 0.77, 0.078]], [0.0135, 0.013, 0.007], 4, 3)],
  ];
  part('braco-e', upper());
  part('braco-d', other(upper()));
  part('antebraco-e', lower());
  part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['terno', skinOver(limb([0.09, 0.95, 0], [0.105, 0.53, 0.012], 0.094, 0.066), [-0.06, 0.4, -0.15], [0.26, 1.1, 0.16], 0.062)]];
  // Flared trousers over two-tone shoes.
  const shin = (): Piece[] => [
    ['terno', skinOver(limb([0.105, 0.52, 0.015], [0.11, 0.17, 0], 0.066, 0.083), [-0.05, 0.02, -0.19], [0.27, 0.66, 0.2], 0.055)],
    ['sapato', skinOver(melt(0.03, ball([0.112, 0.05, 0.12], [0.046, 0.042, 0.085]), ball([0.112, 0.055, -0.03], [0.042, 0.05, 0.05])), [0.03, -0.03, -0.12], [0.2, 0.15, 0.25], 0.036)],
    ['terno', smooth(0.045, 0.036, 0.055, [0.112, 0.07, 0.055])],
  ];
  part('coxa-e', thigh());
  part('coxa-d', other(thigh()));
  part('canela-e', shin());
  part('canela-d', other(shin()));

  // --- The dolphin, belly down and nose to +Z: long beak, round forehead, a low ridge for a fin. The bow tie stays. ---
  const Y = 0.98, beak = melt(0.05, limb([0, Y + 0.0, 0.66], [0, Y - 0.02, 1.08], 0.075, 0.042), limb([0, Y - 0.05, 0.6], [0, Y - 0.05, 1.02], 0.07, 0.036));
  const whole = melt(0.16, ball([0, Y, -0.02], [0.27, 0.265, 0.5]), ball([0, Y, 0.4], [0.225, 0.225, 0.26]), ball([0, Y + 0.105, 0.56], [0.155, 0.15, 0.15]), beak);
  /** The mouth, drawn along the side of the head: how far out the skin is at each height and depth. */
  const grin = (s: number): Point[] => ([[-0.03, 1.105], [-0.034, 1.0], [-0.032, 0.88], [-0.026, 0.76], [-0.004, 0.66], [0.045, 0.6]] as const).map(([y, z]) => { let x = 0.4; for (let k = 0; k < 30; k++) x -= whole(x, Y + y, z) * 0.7; return [s * (Math.max(0, x) + 0.001), Y + y, z]; });
  const blowhole = ball([0, Y + 0.262, 0.5], [0.03, 0.03, 0.018]), skin = carve(0.012, melt(0.07, whole, limb([0, Y + 0.245, -0.02], [0, Y + 0.275, -0.28], 0.04, 0.03)), blowhole);
  const hide = skinOver(skin, [-0.36, 0.6, -0.62], [0.36, 1.4, 1.2], 0.05), belly = hide.getAttribute('shade') as THREE.BufferAttribute, at = hide.attributes.position;
  for (let i = 0; i < belly.count; i++) belly.setX(i, belly.getX(i) * (0.88 + 0.4 * THREE.MathUtils.smoothstep(Y - at.getY(i), 0, 0.2))); // paler underneath
  /** Fins: flat ellipsoids that sweep backwards. */
  const flipper = (s: number): Piece => ['couro', smooth(0.21, 0.03, 0.095, [s * 0.34, Y - 0.15, 0.24], [0.1, s * 0.6, -s * 0.18])];
  part('boto', [
    ['couro', hide], flipper(1), flipper(-1),
    ...[1, -1].flatMap((s): Piece[] => [
      ['cabelo', strand(grin(s), [0.007, 0.009, 0.009, 0.01, 0.003], 4, 12)],
      ['olho', gem(0.05, [0.7, 1, 1], [s * 0.188, Y + 0.105, 0.575])], ['pupila', gem(0.031, [0.6, 1.1, 1], [s * 0.216, Y + 0.1, 0.592])], ['olho', gem(0.009, [1, 1, 1], [s * 0.234, Y + 0.118, 0.602], 0)],
      ['couro', facets(new THREE.SphereGeometry(0.06, 8, 3, 0, Math.PI * 2, 0, 1.1).scale(0.8, 0.95, 1).rotateZ(-s * 0.35).translate(s * 0.186, Y + 0.11, 0.575))],
      ['gravata', facets(new THREE.CylinderGeometry(0.03, 0.075, 0.13, 5).rotateZ(s * Math.PI / 2).scale(1, 1, 0.55).translate(s * 0.08, Y + 0.245, 0.3))],
    ]),
    ['camisa', bare(new THREE.TorusGeometry(0.236, 0.026, 6, 20).translate(0, Y, 0.3))], ['gravata', gem(0.036, [0.9, 1, 0.8], [0, Y + 0.25, 0.305], 0)],
  ]);
  const fluke = (s: number): Piece => ['couro', smooth(0.19, 0.026, 0.085, [s * 0.14, Y + 0.02, -1.06], [0, s * 0.5, 0])];
  part('rabo', [['couro', skinOver(melt(0.05, limb([0, Y, -0.38], [0, Y + 0.02, -1.0], 0.2, 0.05), limb([0, Y + 0.02, -0.85], [0, Y + 0.02, -1.02], 0.06, 0.045)), [-0.28, 0.72, -1.14], [0.28, 1.28, -0.1], 0.055)], fluke(1), fluke(-1)]);
  return model;
}
