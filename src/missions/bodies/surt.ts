// Surt, the watchman of the fire, made in code until his sculpted model is ready: a giant of old coal with drooping shoulders, a beard of ash and very tired eyes, both hands on a sword that went out.
// `espada` is the sword as he keeps it, cold, and `espadaf` the same one burning, which only shows at the end. buildPost() makes the worn circle where he has always stood.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  carvao: [0x2d2628, 0.85, 0.05], pedra: [0x4b3f40, 0.9, 0], cinza: [0xa39a96, 0.95, 0], brasa: [0xff5a1c, 0.6, 0, 1.1], olho: [0xffb45a, 0.4, 0, 1.3], palpebra: [0x3a3032, 0.8, 0], couro: [0x5b3a26, 0.8, 0],
  ferro: [0x5a5558, 0.45, 0.75], cabo: [0x8a5a2c, 0.6, 0.2], fogo: [0xff7a1a, 0.4, 0, 2.6], miolo: [0xffe08a, 0.4, 0, 3],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.94, 0], tronco: [0, 1.04, 0], cabeca: [0, 1.66, 0.16], espada: [0, 1.16, 0.56], espadaf: [0, 1.16, 0.56],
  'braco-e': [0.42, 1.58, 0.04], 'antebraco-e': [0.55, 1.18, 0.06], 'coxa-e': [0.17, 0.86, 0], 'canela-e': [0.2, 0.46, 0.02],
};

export function buildSurt() {
  const { model, part, other } = assemble('Surt', LOOKS, JOINTS), roll = dice(23);
  const gem = (r: Point, at: Point, wide = 9, tall = 6) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  /** A lump of coal, cut flat. */
  const lump = (r: number, at: Point, flat = 0.7): Piece => [roll() < 0.6 ? 'carvao' : 'pedra', facets(new THREE.IcosahedronGeometry(r, 0).scale(1, flat, 1).rotateX(roll() * 3).rotateY(roll() * 3).translate(...at))];
  const crack = (line: Point[], thick = 0.013): Piece => ['brasa', strand(line, [0.002, thick, thick, 0.002], 4, line.length * 2, false)];

  part('quadril', [
    ['carvao', skinOver(ball([0, 0.94, 0], [0.3, 0.2, 0.24]), [-0.44, 0.64, -0.36], [0.44, 1.24, 0.36], 0.1)], ['couro', bare(new THREE.TorusGeometry(0.285, 0.045, 5, 18).rotateX(Math.PI / 2).scale(1, 1, 0.84)).translate(0, 1.0, 0)], ['ferro', bare(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 6).rotateX(Math.PI / 2)).translate(0, 1.0, 0.262)],
    ...[-2, -1, 0, 1, 2].map((i): Piece => ['couro', strand([[i * 0.085, 0.98, 0.24 - Math.abs(i) * 0.02], [i * 0.095, 0.8, 0.29 - Math.abs(i) * 0.02], [i * 0.1, 0.66, 0.28 - Math.abs(i) * 0.02]], [0.045, 0.05, 0.03], 4, 4)]),
  ]);

  // Shoulders that have carried the same sword for ever.
  const trunk = skinOver(melt(0.1, ball([0, 1.18, 0], [0.3, 0.26, 0.23]), ball([0, 1.44, 0.03], [0.42, 0.26, 0.26]), ball([0, 1.6, 0.0], [0.34, 0.14, 0.2]), ball([0, 1.55, -0.12], [0.3, 0.2, 0.17])), [-0.6, 0.84, -0.42], [0.6, 1.86, 0.42], 0.105);
  part('tronco', [
    ['carvao', trunk],
    crack([[-0.05, 1.62, 0.24], [0.02, 1.5, 0.295], [-0.03, 1.38, 0.29], [0.03, 1.24, 0.24]], 0.02), crack([[0.02, 1.5, 0.295], [0.14, 1.46, 0.285], [0.22, 1.52, 0.25], [0.31, 1.5, 0.2]]), crack([[-0.03, 1.38, 0.29], [-0.15, 1.36, 0.275], [-0.22, 1.42, 0.25], [-0.33, 1.38, 0.17]]),
    crack([[0.1, 1.6, -0.27], [0.04, 1.46, -0.29], [0.1, 1.32, -0.25], [0.05, 1.16, -0.22]]), crack([[0.04, 1.46, -0.29], [-0.1, 1.44, -0.28], [-0.2, 1.5, -0.25], [-0.28, 1.46, -0.18]]),
    ...Array.from({ length: 11 }, (_, i): Piece => { const a = -1.9 + (i / 10) * 3.8; return lump(0.085 + roll() * 0.05, [Math.sin(a) * 0.36, 1.69 - Math.abs(Math.sin(a)) * 0.05, -0.05 - Math.cos(a) * 0.13]); }), // moss grows on others; on him, coal
  ]);

  const skull = melt(0.04, ball([0, 1.84, 0.2], [0.19, 0.2, 0.19]), ball([0, 1.72, 0.27], [0.15, 0.11, 0.14]), limb([-0.13, 1.905, 0.33], [0.13, 1.905, 0.33], 0.05));
  const beard: Piece[] = [];
  for (let i = -3; i <= 3; i++) for (const k of [0, 1]) { const x = i * 0.047, n = Math.abs(i); beard.push(['cinza', strand([[x, 1.735 + n * 0.02 - k * 0.02, 0.37 - n * 0.025 - k * 0.04], [x * 1.25, 1.6 - k * 0.05, 0.42 - n * 0.02 - k * 0.05], [x * 1.1 + (roll() - 0.5) * 0.04, 1.4 + n * 0.05 - k * 0.06, 0.4 - k * 0.05]], [0.036, 0.048, 0.004], 5, 6)]); }
  part('cabeca', [
    ['carvao', skinOver(skull, [-0.3, 1.54, -0.06], [0.3, 2.12, 0.5], 0.068)], ['pedra', gem([0.045, 0.06, 0.055], [0, 1.795, 0.41])], ...beard,
    ['cinza', strand([[0, 1.765, 0.42], [0.06, 1.75, 0.42], [0.13, 1.69, 0.37]], [0.02, 0.032, 0.004], 5, 5)], ['cinza', strand([[0, 1.765, 0.42], [-0.06, 1.75, 0.42], [-0.13, 1.69, 0.37]], [0.02, 0.032, 0.004], 5, 5)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.04, 0.032, 0.02], [s * 0.082, 1.85, 0.385])], ['palpebra', gem([0.05, 0.026, 0.028], [s * 0.084, 1.874, 0.383])], ['palpebra', gem([0.045, 0.014, 0.022], [s * 0.084, 1.815, 0.388])], // heavy lids, and bags under them
      ['cinza', strand([[s * 0.03, 1.955, 0.385], [s * 0.09, 1.935, 0.385], [s * 0.165, 1.88, 0.335]], [0.02, 0.03, 0.006], 5, 5)],
      // Horns worn short, with a little warmth left at the tips.
      ['pedra', strand([[s * 0.14, 1.96, 0.17], [s * 0.25, 2.03, 0.14], [s * 0.3, 2.15, 0.15]], [0.06, 0.047, 0.026], 6, 6)], ['brasa', strand([[s * 0.299, 2.145, 0.15], [s * 0.3, 2.19, 0.16]], [0.024, 0.004], 5, 2)],
    ]),
    ...Array.from({ length: 7 }, (_, i) => lump(0.055 + roll() * 0.025, [(i - 3) * 0.05, 2.02 - Math.abs(i - 3) * 0.012, 0.13 + (roll() - 0.5) * 0.08])),
  ]);

  // --- The sword, with its point on the ground in front of him. ---
  const sword = (lit: boolean): Piece[] => {
    const blade = (w: number, t: number, low: number, high: number) => { const g = new THREE.CylinderGeometry(1, 1, 1, 4, 1).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const up = p.getY(i) > 0; p.setXYZ(i, p.getX(i) * (up ? w : w * 0.72), up ? high : low, p.getZ(i) * t); } g.computeVertexNormals(); return facets(g); };
    const tip = (w: number, t: number, low: number, high: number) => facets(new THREE.ConeGeometry(1, high - low, 4).rotateX(Math.PI).scale(w * 0.72, 1, t).translate(0, (low + high) / 2, 0));
    const at = (g: THREE.BufferGeometry) => g.translate(0, 0, 0.56), pieces: Piece[] = [
      [lit ? 'fogo' : 'ferro', at(blade(0.115, 0.032, 0.2, 1.0))], [lit ? 'fogo' : 'ferro', at(tip(0.115, 0.032, 0.02, 0.2))],
      ['cabo', at(bare(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 7)).translate(0, 1.2, 0))], ['ferro', at(facets(new THREE.BoxGeometry(0.42, 0.06, 0.08).translate(0, 1.02, 0)))], ['ferro', at(facets(new THREE.IcosahedronGeometry(0.06, 0).translate(0, 1.4, 0)))],
    ];
    if (lit) {
      pieces.push(['miolo', at(blade(0.05, 0.045, 0.24, 0.98))]);
      // Tongues of fire that run towards the point.
      for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, y = 0.98 - (i / 14) * 0.78, long = 0.2 + roll() * 0.12; pieces.push(['fogo', strand([[s * 0.05, y, 0.56], [s * 0.115, y - long * 0.4, 0.56 + (roll() - 0.5) * 0.07], [s * (0.13 + roll() * 0.07), y - long, 0.56 + (roll() - 0.5) * 0.08]], [0.05, 0.05, 0.002], 5, 5)]); }
    } else pieces.push(['brasa', strand([[0.0, 0.9, 0.595], [0.012, 0.8, 0.594], [-0.008, 0.7, 0.592]], [0.001, 0.007, 0.001], 4, 4, false)]);
    return pieces;
  };
  part('espada', sword(false)); part('espadaf', sword(true));

  const upper = (): Piece[] => [['carvao', skinOver(melt(0.06, ball([0.44, 1.55, 0.04], [0.17, 0.17, 0.17]), limb([0.45, 1.5, 0.04], [0.55, 1.19, 0.06], 0.12, 0.1)), [0.12, 0.92, -0.28], [0.84, 1.88, 0.36], 0.088)], lump(0.12, [0.47, 1.68, 0.02]), lump(0.09, [0.57, 1.6, 0.05]), lump(0.08, [0.4, 1.7, -0.08]), crack([[0.5, 1.45, 0.17], [0.55, 1.38, 0.17], [0.53, 1.3, 0.17], [0.58, 1.24, 0.15]])];
  const lower = (): Piece[] => [
    ['carvao', skinOver(melt(0.05, limb([0.55, 1.19, 0.06], [0.58, 0.88, 0.1], 0.105, 0.115), ball([0.585, 0.76, 0.12], [0.1, 0.13, 0.095])), [0.28, 0.46, -0.2], [0.88, 1.44, 0.4], 0.084)], ['couro', bare(new THREE.TorusGeometry(0.115, 0.03, 5, 12).rotateX(Math.PI / 2)).translate(0.575, 0.93, 0.095)],
    ...[-1, 0, 1].map((i): Piece => ['pedra', strand([[0.6, 0.7, 0.12 + i * 0.062], [0.6, 0.6, 0.15 + i * 0.064], [0.56, 0.545, 0.16 + i * 0.06]], [0.042, 0.042, 0.022], 5, 4)]), ['pedra', strand([[0.53, 0.76, 0.19], [0.49, 0.67, 0.23]], [0.04, 0.026], 5, 3)],
  ];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['carvao', skinOver(limb([0.17, 0.86, 0], [0.2, 0.47, 0.02], 0.15, 0.115), [-0.12, 0.2, -0.3], [0.48, 1.16, 0.32], 0.088)]];
  const shin = (): Piece[] => [['carvao', skinOver(floorAt(0.005, melt(0.05, limb([0.2, 0.47, 0.02], [0.21, 0.12, 0], 0.115, 0.105), ball([0.215, 0.07, 0.08], [0.13, 0.09, 0.2]))), [-0.06, -0.12, -0.3], [0.5, 0.74, 0.44], 0.084)], lump(0.07, [0.2, 0.5, 0.13]), crack([[0.2, 0.4, 0.14], [0.23, 0.32, 0.13], [0.19, 0.25, 0.12], [0.22, 0.18, 0.12]])];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}

/** The post: a ring of stones worn smooth, `r` metres in radius, and the disc that fills with light inside it (one metre in radius). */
export function buildPost(r: number) {
  const roll = dice(9), stones = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return facets(new THREE.IcosahedronGeometry(0.3 + roll() * 0.12, 0).scale(1, 0.42, 1).rotateY(roll() * 6).translate(Math.sin(a) * r, 0.06, Math.cos(a) * r)); });
  // Two footprints, side by side.
  const steps = [1, -1].map((s) => bare(new THREE.CircleGeometry(0.3, 14).scale(0.75, 1.5, 1).rotateX(-Math.PI / 2)).translate(s * 0.42, 0.07, 0));
  return { stones: mergeGeometries(stones)!, floor: new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2).translate(0, 0.05, 0), steps: mergeGeometries(steps)!, disc: new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2).translate(0, 0.09, 0), rim: new THREE.TorusGeometry(r, 0.07, 5, 48).rotateX(Math.PI / 2).translate(0, 0.14, 0) };
}
