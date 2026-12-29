// Alvíss, made in code like thrym.ts until his sculpted model is ready. The dwarf who knows everything: a braided beard, round glasses, a pile of books on his back with a lantern of lead on top, and an umbrella of stone. Daylight turns dwarfs into stone too, which is what the umbrella is for.
import * as THREE from 'three';
import { assemble, ball, bare, carve, dice, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xd99a74, 0.7, 0], barba: [0xb9bcc4, 0.9, 0], roupa: [0x4a2f6e, 0.9, 0], forro: [0xd9a441, 0.7, 0.1], couro: [0x5a3521, 0.75, 0], papel: [0xf4e6c4, 0.9, 0], rubro: [0xa82a2a, 0.7, 0], anil: [0x2a5aa8, 0.7, 0], verde: [0x2f7a4a, 0.7, 0],
  latao: [0xe0a83c, 0.28, 0.9], pedra: [0x737b88, 0.9, 0], veio: [0x59616d, 0.9, 0], olho: [0xfffbee, 0.12, 0, 0.7], pupila: [0x15100c, 0.1, 0], boca: [0x4a1618, 0.6, 0], chumbo: [0x4d525c, 0.55, 0.6], sol: [0xffa01e, 0.4, 0, 3.4],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

/** Where the umbrella turns: in his hands, before his belly. It is built pointing forwards. */
const GRIP: Point = [0, 0.78, 0.42];
const JOINTS: Record<string, Point> = {
  quadril: [0, 0.4, 0], tronco: [0, 0.46, 0], cabeca: [0, 1.06, 0.03], pilha: [0, 0.62, -0.3], escudo: GRIP,
  'braco-e': [0.35, 0.93, 0], 'antebraco-e': [0.5, 0.68, 0.06], 'coxa-e': [0.16, 0.36, 0], 'canela-e': [0.17, 0.2, 0],
};

export function buildAlviss() {
  const { model, part, other } = assemble('Alviss', LOOKS, JOINTS), roll = dice(17);
  const gem = (r: Point, at: Point, wide = 12, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const box = (r: Point, at: Point, turn = 0, tilt = 0) => bare(new THREE.BoxGeometry(...r)).rotateY(turn).rotateZ(tilt).translate(...at);

  // --- A long coat over a round belly. ---
  part('quadril', [
    ['roupa', skinOver(floorAt(0.2, melt(0.08, ball([0, 0.42, 0], [0.34, 0.2, 0.3]), ball([0, 0.26, 0], [0.39, 0.12, 0.34]))), [-0.5, 0.1, -0.46], [0.5, 0.7, 0.46], 0.085)],
    ['forro', bare(new THREE.TorusGeometry(0.375, 0.025, 5, 22).rotateX(Math.PI / 2).scale(1, 1, 0.87)).translate(0, 0.225, 0)],
  ]);
  part('tronco', [
    ['roupa', skinOver(melt(0.1, ball([0, 0.7, 0.02], [0.37, 0.31, 0.33]), limb([-0.26, 0.93, 0], [0.26, 0.93, 0], 0.13)), [-0.52, 0.32, -0.42], [0.52, 1.16, 0.44], 0.08)],
    ['couro', bare(new THREE.TorusGeometry(0.362, 0.034, 5, 22).rotateX(Math.PI / 2).scale(1, 1.25, 0.9)).translate(0, 0.55, 0.018)], ['latao', box([0.12, 0.09, 0.03], [0, 0.55, 0.365])],
    ...[1, -1].map((s): Piece => ['couro', strand([[s * 0.2, 1.03, -0.12], [s * 0.225, 0.98, 0.14], [s * 0.21, 0.78, 0.28], [s * 0.24, 0.6, 0.22]], [0.03, 0.034, 0.034, 0.03], 5, 8)]),
    ['forro', strand([[-0.24, 1.05, 0.02], [0, 1.06, 0.18], [0.24, 1.05, 0.02], [0, 1.05, -0.17], [-0.24, 1.05, 0.02]], [0.05, 0.05, 0.05, 0.05, 0.05], 6, 16)],
  ]);

  // --- Everything he has read this week, tied with a strap, and what he is not telling anybody about. ---
  const book = (cover: 'rubro' | 'anil' | 'verde' | 'couro', at: Point, w: number, tall: number, turn: number): Piece[] => [
    [cover, box([w, tall, 0.3], at, turn)], ['papel', box([w * 0.94, tall * 0.7, 0.32], at, turn)], [cover, box([w * 1.02, tall * 1.02, 0.03], [at[0] - Math.sin(turn) * 0.15, at[1], at[2] - Math.cos(turn) * 0.15], turn)],
  ];
  const covers = ['rubro', 'anil', 'couro', 'verde', 'rubro', 'anil', 'verde'] as const;
  let top = 0.6;
  const pile = covers.flatMap((cover, i): Piece[] => { const tall = [0.15, 0.11, 0.13, 0.09, 0.12, 0.1, 0.08][i], x = roll(-0.035, 0.035); top += tall; return book(cover, [x, top - tall / 2, -0.47], 0.44 - i * 0.02, tall * 0.96, roll(-0.16, 0.16)); });
  part('pilha', [
    ...pile, ['couro', box([0.5, 0.05, 0.36], [0, 0.57, -0.47])],
    ...[-0.1, 0.12].map((x): Piece => ['couro', strand([[x, 0.52, -0.66], [x, 0.95, -0.665], [x, top + 0.015, -0.63], [x, top + 0.015, -0.3], [x, 0.9, -0.29]], [0.018, 0.018, 0.018, 0.018, 0.018], 4, 12)]),
    ...([[0.12, 0.78, 'rubro'], [-0.14, 1.08, 'latao'], [0.05, 1.24, 'papel']] as const).map(([x, y, stuff]): Piece => [stuff, box([0.04, 0.15, 0.006], [x, y - 0.03, -0.645])]),
    // The lantern: lead all round, and four seams through which the sun gets out.
    ['chumbo', bare(new THREE.CylinderGeometry(0.115, 0.13, 0.05, 8)).translate(0, top + 0.05, -0.47)], ['sol', bare(new THREE.CylinderGeometry(0.084, 0.09, 0.2, 8)).translate(0, top + 0.17, -0.47)],
    ...Array.from({ length: 6 }, (_, i): Piece => { const a = (i / 6) * Math.PI * 2; return ['chumbo', box([0.072, 0.21, 0.03], [0, 0, 0]).translate(0, 0, 0.09).rotateY(a).translate(0, top + 0.17, -0.47)]; }),
    ['chumbo', bare(new THREE.ConeGeometry(0.14, 0.1, 8)).translate(0, top + 0.32, -0.47)], ['chumbo', bare(new THREE.TorusGeometry(0.04, 0.012, 5, 10)).translate(0, top + 0.4, -0.47)],
  ]);

  // --- A big head: nose, glasses, eyebrows, and a beard with opinions of its own. ---
  const grin = limb([-0.075, 1.17, 0.33], [0.075, 1.17, 0.33], 0.034);
  const skull = melt(0.06, ball([0, 1.33, 0.02], [0.29, 0.27, 0.26]), ball([0, 1.17, 0.08], [0.24, 0.13, 0.2]));
  const cheek = (s: number): Piece => ['pele', gem([0.075, 0.06, 0.06], [s * 0.155, 1.245, 0.235], 9, 6)];
  const braid = (from: Point, to: Point, thick: number, knots: number): Piece[] => Array.from({ length: knots }, (_, i): Piece => {
    const t = i / (knots - 1), at = from.map((v, k) => v + (to[k] - v) * t) as Point; return ['barba', gem([thick * (1 - t * 0.35), thick * 0.95, thick * 0.8], [at[0] + (i % 2 ? 1 : -1) * thick * 0.22, at[1], at[2]], 8, 6)];
  });
  part('cabeca', [
    ['pele', skinOver(carve(0.02, skull, grin), [-0.42, 0.94, -0.34], [0.42, 1.68, 0.4], 0.068)], ['boca', gem([0.09, 0.04, 0.05], [0, 1.17, 0.265], 10, 5)],
    ['pele', gem([0.075, 0.07, 0.085], [0, 1.29, 0.31], 10, 7)], cheek(1), cheek(-1),
    ...[1, -1].flatMap((s): Piece[] => [
      ['pele', gem([0.035, 0.085, 0.06], [s * 0.3, 1.32, 0.0], 8, 6)],
      ['olho', gem([0.082, 0.088, 0.03], [s * 0.115, 1.385, 0.262])], ['pupila', gem([0.036, 0.042, 0.014], [s * 0.1, 1.38, 0.291], 9, 5)], ['olho', gem([0.012, 0.014, 0.006], [s * 0.1 + 0.014, 1.396, 0.303], 6, 4)],
      ['latao', bare(new THREE.TorusGeometry(0.098, 0.014, 6, 20)).translate(s * 0.115, 1.385, 0.29)], ['latao', strand([[s * 0.21, 1.4, 0.28], [s * 0.3, 1.4, 0.1], [s * 0.31, 1.37, 0]], [0.01, 0.01, 0.01], 4, 5)],
      ['barba', strand([[s * 0.03, 1.5, 0.29], [s * 0.13, 1.56, 0.27], [s * 0.25, 1.5, 0.2]], [0.024, 0.042, 0.006], 6, 6)], // eyebrows, both raised
      ['barba', strand([[s * 0.02, 1.225, 0.34], [s * 0.13, 1.21, 0.33], [s * 0.25, 1.17, 0.26], [s * 0.31, 1.25, 0.2]], [0.045, 0.05, 0.035, 0], 7, 8)], // moustache
      ...Array.from({ length: 5 }, (_, i): Piece => ['barba', strand([[s * 0.25, 1.42 - i * 0.07, -0.06 - (i % 2) * 0.08], [s * (0.36 + (i % 2) * 0.03), 1.45 - i * 0.075, -0.1], [s * 0.43, 1.5 - i * 0.09, -0.08]], [0.05, 0.048, 0], 5, 4, false)]),
    ]),
    ['latao', strand([[-0.025, 1.4, 0.3], [0, 1.415, 0.315], [0.025, 1.4, 0.3]], [0.011, 0.011, 0.011], 4, 4)],
    // The beard: a full bib and three braids with rings.
    ['barba', skinOver(carve(0.03, melt(0.07, ball([0, 1.04, 0.2], [0.24, 0.15, 0.13]), limb([-0.23, 1.2, 0.12], [-0.12, 1.02, 0.22], 0.07), limb([0.23, 1.2, 0.12], [0.12, 1.02, 0.22], 0.07)), ball([0, 1.18, 0.32], [0.1, 0.05, 0.1])), [-0.38, 0.82, 0], [0.38, 1.34, 0.42], 0.06)],
    ...braid([0, 0.94, 0.32], [0, 0.6, 0.44], 0.078, 6), ...[1, -1].flatMap((s) => braid([s * 0.15, 0.96, 0.27], [s * 0.22, 0.72, 0.37], 0.055, 5)),
    ['latao', bare(new THREE.CylinderGeometry(0.052, 0.052, 0.05, 9)).translate(0, 0.565, 0.445)], ['barba', strand([[0, 0.56, 0.445], [0.01, 0.48, 0.46]], [0.04, 0], 5, 3)],
    ...[1, -1].map((s): Piece => ['latao', bare(new THREE.CylinderGeometry(0.04, 0.04, 0.045, 8)).translate(s * 0.225, 0.685, 0.38)]),
    ['pele', gem([0.05, 0.02, 0.05], [0, 1.6, 0.02], 8, 4)],
  ]);

  // --- The umbrella: eight slabs of stone on a shaft of brass, seen here from behind as he sees it. ---
  const [gx, gy, gz] = GRIP, RIBS = 8, WIDE = 0.64, HUB = gz + 0.56;
  const slab = (i: number, out: number, w = 1): Piece => ['pedra', sheet((u, v) => {
    const a = ((i + 0.5 + (u - 0.5) * 0.97 * w) / RIBS) * Math.PI * 2, r = 0.04 + v * (WIDE - 0.04) * (1 - Math.sin(u * Math.PI) * 0.09 * v);
    return [gx + Math.cos(a) * r, gy + Math.sin(a) * r, HUB - (r / WIDE) ** 2 * 0.27 + out];
  }, 3, 5, 0.05)];
  part('escudo', [
    ...Array.from({ length: RIBS }, (_, i) => slab(i, 0)),
    ...Array.from({ length: RIBS }, (_, i): Piece => { const a = (i / RIBS) * Math.PI * 2, at = (r: number): Point => [gx + Math.cos(a) * r, gy + Math.sin(a) * r, HUB + 0.02 - (r / WIDE) ** 2 * 0.27]; return ['veio', strand([at(0.03), at(0.3), at(0.5), at(0.7)], [0.036, 0.034, 0.03, 0.012], 5, 5)]; }),
    ['veio', bare(new THREE.ConeGeometry(0.07, 0.22, 8).rotateX(Math.PI / 2)).translate(gx, gy, HUB + 0.1)],
    ['latao', strand([[gx, gy, gz - 0.26], [gx, gy, gz], [gx, gy, HUB]], [0.022, 0.022, 0.022], 6, 4)],
    ['couro', strand([[gx, gy, gz - 0.2], [gx, gy, gz - 0.32], [gx, gy - 0.05, gz - 0.38], [gx, gy - 0.11, gz - 0.34]], [0.03, 0.03, 0.03, 0.026], 6, 8)],
  ]);

  // --- Short arms, short legs, buckled shoes. ---
  const upper = (): Piece[] => [['roupa', skinOver(limb([0.33, 0.94, 0], [0.5, 0.68, 0.06], 0.115, 0.095), [0.16, 0.52, -0.16], [0.66, 1.1, 0.22], 0.08)]];
  const lower = (): Piece[] => [
    ['roupa', skinOver(limb([0.5, 0.68, 0.06], [0.5, 0.52, 0.2], 0.09, 0.1), [0.34, 0.36, -0.08], [0.66, 0.82, 0.34], 0.075)], ['forro', bare(new THREE.TorusGeometry(0.092, 0.022, 5, 12).rotateX(0.75)).translate(0.5, 0.505, 0.215)],
    ['pele', skinOver(melt(0.03, ball([0.5, 0.45, 0.27], [0.08, 0.075, 0.08]), limb([0.45, 0.45, 0.31], [0.42, 0.42, 0.36], 0.032), limb([0.52, 0.42, 0.33], [0.51, 0.37, 0.36], 0.034)), [0.32, 0.3, 0.14], [0.62, 0.58, 0.44], 0.055)],
  ];
  part('braco-e', upper()); part('braco-d', other(upper()));
  part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['couro', skinOver(limb([0.16, 0.36, 0], [0.17, 0.2, 0], 0.115, 0.1), [0, 0.04, -0.17], [0.34, 0.54, 0.17], 0.09)]];
  const shin = (): Piece[] => [['couro', skinOver(floorAt(0.0, melt(0.04, limb([0.17, 0.2, 0], [0.17, 0.1, 0.01], 0.095, 0.095), ball([0.18, 0.055, 0.08], [0.115, 0.085, 0.19]))), [0, -0.08, -0.17], [0.36, 0.36, 0.34], 0.075)], ['latao', box([0.1, 0.075, 0.03], [0.18, 0.115, 0.19])]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh()));
  part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}
