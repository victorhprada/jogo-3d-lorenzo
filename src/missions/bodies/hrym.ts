// Hrym, captain of the Naglfar, made in code until his sculpted model is ready. The ship and he are one body: `quadril` is the whole hull, `tronco` the captain at the helm, in a coat down to the deck.
// 2.4 m tall and 3.8 m long in the model, with the bow to +Z; the left side (-e) is +X. The keel is at 0.
// The hull is shingled with nails, as in the myths: every nail that is not cut goes into the ship. Some still have varnish on.
// `remo1` to `remo3`, on both sides, are the oars, each turning at the gunwale: the duel breaks them and lets them grow again.
import * as THREE from 'three';
import { assemble, ball, bare, crystal, dice, facets, hoop, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  unha: [0xd9b48c, 0.4, 0], esmalte: [0xc2264e, 0.15, 0.1], azul: [0x2a9aa8, 0.15, 0.1], casco: [0x3a2c26, 0.9, 0], vela: [0x7f97a8, 0.95, 0], corda: [0x8a7250, 0.95, 0],
  casaco: [0x24405c, 0.85, 0], pelo: [0xcfd8de, 1, 0], pele: [0x7fb0c4, 0.7, 0], gelo: [0xb4e6f6, 0.12, 0], ouro: [0xd9a43a, 0.3, 0.9], couro: [0x3a2820, 0.8, 0], olho: [0x9ff4ff, 0.3, 0, 4], brasa: [0xffb44a, 0.3, 0, 4],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

/** Where the oars turn, along the hull, and how far their blades are from its middle. The duel aims at the blades. */
export const OARS = [0.8, 0.1, -0.6], BLADE = 1.12;
/** The chest of the captain. */
export const HELM: Point = [0, 1.15, -1.02];
const LOCK = 0.62;
const JOINTS: Record<string, Point> = {
  quadril: [0, 0.4, 0], tronco: [0, 0.5, -1.02], cabeca: [0, 1.42, -0.98], 'braco-e': [0.27, 1.27, -1.0], 'antebraco-e': [0.4, 0.98, -0.98],
  'remo1-e': [0.42, LOCK, OARS[0]], 'remo2-e': [0.45, LOCK, OARS[1]], 'remo3-e': [0.43, LOCK, OARS[2]],
};

/** A point of the hull: s from -1 at the stern to 1 at the bow, v from 0 at the keel to 1 at the gunwale, on the left side. */
const hull = (s: number, v: number): Point => {
  const end = Math.abs(s) ** 3, wide = 0.45 * (1 - Math.abs(s) ** 2.8), keel = 0.03 + end * 0.55, rail = 0.62 + end * 0.45;
  return [Math.max(0.012, wide * Math.sin(v * Math.PI / 2) ** 0.75), THREE.MathUtils.lerp(keel, rail, v ** 1.15), s * 1.66];
};

export function buildHrym() {
  const { model, part, other } = assemble('Hrym', LOOKS, JOINTS), roll = dice(31);
  const both = (pieces: Piece[]) => [...pieces, ...other(pieces)];
  /** A finger nail: a curved plate from its root to its rounded tip. */
  const nail = (root: Point, along: Point, out: Point, long: number, wide: number, shade = 1) => {
    const y = new THREE.Vector3(...along).normalize(), n = new THREE.Vector3(...out), x = new THREE.Vector3().crossVectors(y, n).normalize(), z = new THREE.Vector3().crossVectors(x, y).normalize(), p = new THREE.Vector3();
    const g = sheet((u, v) => {
      const a = (u * 2 - 1), w = wide * (v < 0.6 ? 1 : Math.sqrt(Math.max(0.05, 1 - ((v - 0.6) / 0.42) ** 2)));
      p.set(...root).addScaledVector(y, long * v).addScaledVector(x, a * w * 0.5).addScaledVector(z, 0.012 + (1 - a * a) * wide * 0.17 + v * 0.018);
      return [p.x, p.y, p.z];
    }, 3, 2, 0.012);
    const { count } = g.attributes.position;
    g.setAttribute('shade', new THREE.BufferAttribute(Float32Array.from({ length: count }, (_, i) => { const v = Math.floor((i % (count / 2)) / 4) / 2; return shade * (v < 0.1 ? 0.6 : v > 0.9 ? 1.35 : 1); }), 1));
    return g;
  };

  // --- The hull: dark planks, and over them the nails, row upon row, with their tips up. ---
  const side: Piece[] = [['casco', sheet((u, v) => hull(1 - u * 2, v), 22, 6, 0.02)]];
  for (let row = 0; row < 4; row++) {
    const n = 14 - (row === 0 ? 2 : 0);
    for (let i = 0; i < n; i++) {
      const s = ((i + (row % 2 ? 0.75 : 0.25)) / n) * 1.9 - 0.95, v = 0.1 + row * 0.235, a = hull(s, v), b = hull(s, Math.min(1, v + 0.2)), c = hull(s + 0.02, v);
      const up: Point = [b[0] - a[0], b[1] - a[1], 0], out = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).cross(new THREE.Vector3(...up)).normalize();
      if (out.x < 0) out.negate();
      const paint = roll();
      side.push([paint < 0.09 ? 'esmalte' : paint < 0.15 ? 'azul' : 'unha', nail(a, up, out.toArray(), (row === 3 ? 0.3 : 0.25) * roll(0.85, 1.2), 0.25 * roll(0.9, 1.05), roll(0.72, 1.08))]);
    }
  }
  side.push(['corda', strand([-0.98, -0.7, -0.35, 0, 0.35, 0.7, 0.98].map((s) => { const [x, y, z] = hull(s, 1); return [x + 0.01, y - 0.02, z] as Point; }), [0.03, 0.035, 0.035, 0.03], 5, 18)]);
  for (const s of [-0.62, -0.3, -0.12, 0.2, 0.32, 0.62, 0.74]) { const [x, y, z] = hull(s, 0.93); side.push(...crystal([x + 0.05, y, z], [0.05, -1, 0], roll(0.12, 0.24), 0.028, roll()).map((g): Piece => ['gelo', g])); }
  const ship: Piece[] = [
    ...both(side),
    ['casco', sheet((u, v) => { const s = 0.93 - v * 1.86; return [(1 - 2 * u) * hull(s, 0.8)[0], 0.46 + Math.abs(s) ** 3 * 0.25, s * 1.66]; }, 4, 12, 0.02)],
    // The stem curls up into the longest nail of all; the stern does the same, lower.
    ['casco', strand([[0, 0.3, 1.34], [0, 0.62, 1.64], [0, 1.15, 1.74], [0, 1.6, 1.62]], [0.06, 0.09, 0.075, 0.06], 7, 10)],
    ['unha', nail([0, 1.36, 1.71], [0, 1, -0.1], [0, 0.1, 1], 0.62, 0.27)],
    ['casco', strand([[0, 0.3, -1.34], [0, 0.62, -1.64], [0, 1.0, -1.72], [0, 1.3, -1.62]], [0.06, 0.08, 0.06, 0.04], 6, 9)],
    ['esmalte', nail([0, 1.12, -1.69], [0, 1, 0.12], [0, 0.1, -1], 0.36, 0.2)],
    // Rudder and tiller.
    ['casco', bare(new THREE.BoxGeometry(0.05, 0.72, 0.24).translate(0.09, 0.42, -1.72))], ['casco', strand([[0.09, 0.8, -1.7], [0.12, 0.96, -1.5], [0.16, 0.98, -1.28]], [0.03, 0.025, 0.02], 5, 6)],
    // Mast, yard, ropes and a sail that has seen the end of the world twice.
    ['casco', strand([[0, 0.42, 0.25], [0, 1.4, 0.25], [0, 2.36, 0.22]], [0.055, 0.045, 0.03], 7, 6)], ['casco', strand([[-0.82, 2.2, 0.27], [0, 2.24, 0.28], [0.82, 2.2, 0.27]], [0.02, 0.035, 0.02], 6, 6)],
    ['vela', sheet((u, v) => { const x = (u * 2 - 1), rag = v > 0.99 ? (Math.round(u * 14) % 2 ? 0.16 : -0.02) + Math.sin(u * 23) * 0.04 : 0; return [-x * (0.78 - v * 0.06), 2.19 - v * (0.88 - rag), 0.3 + Math.sin(v * Math.PI * 0.8) * 0.24 * (1 - x * x * 0.5)]; }, 14, 6, 0.012)],
    ...[-1, 1].flatMap((k): Piece[] => [['corda', strand([[k * 0.78, 2.2, 0.27], [k * 0.4, 0.66, -0.3]], [0.008, 0.008], 3, 2)], ['corda', strand([[0, 2.3, 0.22], [k * 0.38, 0.66, 0.75]], [0.008, 0.008], 3, 2)]]),
    // A lantern at the bow, for whoever is lost in the mist.
    ['ouro', hoop([0, 1.62, 1.45], 0.05, 0.01)], ['brasa', facets(new THREE.OctahedronGeometry(0.055).translate(0, 1.54, 1.45))], ['corda', strand([[0, 1.8, 1.6], [0, 1.74, 1.45], [0, 1.6, 1.45]], [0.008, 0.008], 3, 4)],
  ];
  part('quadril', ship);

  // --- The captain. A coat like a bell, with a collar of fur and gold buttons. ---
  const coat = melt(0.08, limb([0, 0.62, -1.02], [0, 1.1, -1.02], 0.27, 0.25), ball([0, 1.2, -1.02], [0.29, 0.17, 0.21]), ball([0, 0.9, -0.88], [0.22, 0.2, 0.16]));
  const fur = (centre: Point, r: number, count: number, long: number): Piece[] => Array.from({ length: count }, (_, i): Piece => { const a = (i / count) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); return ['pelo', strand([[centre[0] + x * r * 0.7, centre[1] + 0.05, centre[2] + z * r * 0.7], [centre[0] + x * r * 1.1, centre[1] + 0.03, centre[2] + z * r], [centre[0] + x * r * 1.35, centre[1] - long * roll(0.7, 1.2), centre[2] + z * r * 1.2]], [0.05, 0.06, 0], 4, 2)]; });
  part('tronco', [
    ['casaco', skinOver((x, y, z) => Math.max(coat(x, y, z), 0.47 - y), [-0.36, 0.42, -1.4], [0.36, 1.42, -0.62], 0.064)],
    ...fur([0, 1.34, -1.02], 0.21, 13, 0.16), ...fur([0, 0.55, -1.02], 0.26, 14, 0.09),
    ['couro', strand(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [Math.sin(a) * 0.285, 0.83, -0.98 + Math.cos(a) * 0.285] as Point; }), [0.035, 0.035], 5, 12)],
    ['ouro', facets(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 8).rotateX(Math.PI / 2).translate(0, 0.83, -0.68))],
    ...[1.0, 1.12].flatMap((y) => [-0.07, 0.07].map((x): Piece => ['ouro', facets(new THREE.IcosahedronGeometry(0.024, 0).translate(x, y, -0.72 - (y - 1) * 0.35))])),
  ]);
  const skull = melt(0.05, ball([0, 1.54, -0.98], [0.16, 0.17, 0.16]), limb([0, 1.55, -0.84], [0, 1.5, -0.76], 0.035, 0.052), ball([0.075, 1.605, -0.85], [0.06, 0.026, 0.035]), ball([-0.075, 1.605, -0.85], [0.06, 0.026, 0.035]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.22, 1.33, -1.18], [0.22, 1.75, -0.66], 0.037)],
    ...both([['olho', bare(new THREE.SphereGeometry(0.022, 8, 6).translate(0.066, 1.57, -0.825))], ['pele', bare(new THREE.SphereGeometry(0.04, 6, 5).scale(0.6, 1, 0.8).translate(0.165, 1.53, -0.98))]]),
    // A beard of icicles, longest in the middle, and a moustache of the same.
    ...Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 0.33; return crystal([Math.sin(a) * 0.13, 1.47 - Math.abs(i - 4) * -0.012, -0.98 + Math.cos(a) * 0.135], [Math.sin(a) * 0.35, -1, 0.35 * Math.cos(a)], 0.42 - Math.abs(i - 4) * 0.055 + roll(-0.03, 0.03), 0.038, a); }).flat().map((g): Piece => ['gelo', g]),
    ...both(crystal([0.02, 1.485, -0.79], [1, -0.45, 0.1], 0.19, 0.027).map((g): Piece => ['gelo', g])),
    // The hat of a captain, frozen stiff.
    ['casaco', facets(new THREE.CylinderGeometry(0.19, 0.17, 0.13, 10).translate(0, 1.71, -0.99))], ['pelo', bare(new THREE.TorusGeometry(0.17, 0.04, 5, 14).rotateX(Math.PI / 2).translate(0, 1.655, -0.99))],
    ['casaco', facets(new THREE.CylinderGeometry(0.03, 0.2, 0.05, 10).translate(0, 1.79, -0.99))], ['unha', nail([0, 1.67, -0.805], [0, 1, -0.05], [0, 0, 1], 0.13, 0.09)],
    ...[-0.6, 0, 0.6].flatMap((a) => crystal([Math.sin(a) * 0.12, 1.78, -1.0 + Math.cos(a) * 0.04], [Math.sin(a) * 0.5, 1, 0], a ? 0.12 : 0.17, 0.025)).map((g): Piece => ['gelo', g]),
  ]);
  const arm: Piece[] = [['casaco', skinOver(limb([0.27, 1.27, -1.0], [0.4, 0.98, -0.98], 0.115, 0.09), [0.1, 0.84, -1.16], [0.54, 1.42, -0.84], 0.06)]];
  const hand: Piece[] = [
    ['casaco', skinOver(limb([0.4, 0.98, -0.98], [0.44, 0.8, -0.95], 0.088, 0.095), [0.28, 0.66, -1.1], [0.58, 1.1, -0.82], 0.06)],
    ...fur([0.45, 0.76, -0.95], 0.08, 8, 0.05), ['pele', skinOver(melt(0.03, ball([0.455, 0.67, -0.94], [0.07, 0.085, 0.075]), limb([0.43, 0.7, -0.89], [0.4, 0.65, -0.85], 0.03)), [0.34, 0.54, -1.06], [0.56, 0.8, -0.78], 0.042)],
  ];
  // The right side first: `part` moves the pieces it is given.
  part('braco-d', other(arm)); part('braco-e', arm);
  part('antebraco-d', other(hand)); part('antebraco-e', hand);

  // --- The oars: long bones of driftwood with a nail for a blade. ---
  OARS.forEach((z, i) => {
    const x = JOINTS[`remo${i + 1}-e`][0], oar: Piece[] = [
      ['casco', strand([[x - 0.16, LOCK + 0.06, z], [x + 0.3, LOCK - 0.12, z], [BLADE, LOCK - 0.42, z]], [0.028, 0.032, 0.028], 6, 5)],
      [i === 1 ? 'azul' : 'unha', nail([BLADE - 0.16, LOCK - 0.34, z], [1, -0.55, 0], [0.55, 1, 0], 0.36, 0.3)],
    ];
    part(`remo${i + 1}-d`, other(oar)); part(`remo${i + 1}-e`, oar);
  });
  return model;
}
