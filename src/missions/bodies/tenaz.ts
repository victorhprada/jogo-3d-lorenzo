// Mestre Tenaz, the giant hermit crab, made in code like thrym.ts until his sculpted model is ready.
// 2 m tall with his shell, a shipping container: `casca1` to `casca3`, one of each colour, and the game shows one at a time or none.
// `trinca1` and `trinca2` are the cracks in it. Without it, his soft belly (`barriga`) is in sight. Six legs (`coxa`, `patab`, `patac`) and two claws.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, limb, melt, mirrored, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  carapaca: [0xb8371a, 0.42, 0], ponta: [0xd98f58, 0.45, 0], barriga: [0xe3a35a, 0.35, 0], cueca: [0xe9ecf2, 0.8, 0], olho: [0xf7f1de, 0.12, 0], pupila: [0x141018, 0.1, 0], bigode: [0xb9a98a, 0.6, 0], craca: [0x968c7a, 0.85, 0], alga: [0x24501f, 0.6, 0],
  caixa1: [0x1f5f9c, 0.55, 0.35], caixa2: [0xd99a17, 0.55, 0.35], caixa3: [0x2f8a5b, 0.55, 0.35], ferro: [0x4a4d54, 0.5, 0.8], buraco: [0x0c0b10, 1, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.68, 0.05], tronco: [0, 0.72, 0.25], barriga: [0, 0.74, -0.1], cabeca: [0, 0.92, 0.6], casca1: [0, 0.75, -0.1], casca2: [0, 0.75, -0.1], casca3: [0, 0.75, -0.1], trinca1: [0, 0.75, -0.1], trinca2: [0, 0.75, -0.1],
  'braco-e': [0.32, 0.68, 0.52], 'antebraco-e': [0.68, 0.6, 0.82], 'pinca-e': [0.66, 0.54, 1.2], 'coxa-e': [0.3, 0.66, 0.3], 'patab-e': [0.32, 0.66, 0.08], 'patac-e': [0.3, 0.66, -0.12],
};
/** How the container leans on his back, and its size: width, height and length. */
export const TILT = 0.13, BOX: Point = [1.14, 1.1, 1.85];
/** Its middle, in the body. */
export const PLACE: Point = [0, 1.36, -0.5];

export function buildTenaz() {
  const { model, part } = assemble('Tenaz', LOOKS, JOINTS), roll = dice(11);
  const [W, H, L] = BOX, onBack = (g: THREE.BufferGeometry) => g.rotateX(TILT).translate(...PLACE);
  const block = (w: number, h: number, l: number, x: number, y: number, z: number) => facets(new THREE.BoxGeometry(w, h, l).translate(x, y, z));

  /** Corrugated walls on a steel frame, with the doors folded back at the front, where he looks out. */
  function container(paint: 'caixa1' | 'caixa2' | 'caixa3'): Piece[] {
    const wave = (u: number) => [0, 0, 1, 1][Math.round(u * 32) % 4] * 0.04, y = H / 2 - 0.04, x = W / 2 - 0.05, z = L / 2 - 0.04;
    const walls = [
      facets(sheet((u, v) => [x + wave(u), y - v * 2 * y, z - u * 2 * z], 32, 1, 0.012)),
      facets(sheet((u, v) => [-x - wave(u), y - v * 2 * y, -z + u * 2 * z], 32, 1, 0.012)),
      facets(sheet((u, v) => [-x + v * 2 * x, y + wave(u) - 0.01, z - u * 2 * z], 32, 1, 0.012)),
    ];
    const posts = [1, -1].flatMap((s) => [block(0.075, H, 0.075, s * (W / 2 - 0.03), 0, L / 2 - 0.03), block(0.075, H, 0.075, s * (W / 2 - 0.03), 0, 0.03 - L / 2), block(0.07, 0.07, L, s * (W / 2 - 0.03), H / 2 - 0.02, 0), block(0.07, 0.09, L, s * (W / 2 - 0.03), 0.03 - H / 2, 0),
      block(W, 0.075, 0.07, 0, s * (H / 2 - 0.03), L / 2 - 0.03), block(W, 0.075, 0.07, 0, s * (H / 2 - 0.03), 0.03 - L / 2)]);
    const doors = [1, -1].flatMap((s): Piece[] => [
      [paint, block(W / 2 - 0.02, H - 0.12, 0.03, s * W * 0.245, 0, 0.05 - L / 2)], ['ferro', block(0.022, H - 0.1, 0.022, s * 0.13, 0, 0.022 - L / 2)], ['ferro', block(0.022, H - 0.1, 0.022, s * 0.4, 0, 0.022 - L / 2)], ['ferro', block(0.14, 0.03, 0.02, s * 0.17, -0.1, 0.01 - L / 2)],
      [paint, facets(new THREE.BoxGeometry(0.03, H - 0.12, 0.34).translate(0, 0, 0.17).rotateY(s * 0.75).translate(s * (W / 2 - 0.01), 0, L / 2 - 0.02))],
    ]);
    const corners = [1, -1].flatMap((s) => [1, -1].flatMap((t) => [1, -1].map((r): Piece => ['ferro', block(0.1, 0.1, 0.1, s * (W / 2 - 0.03), t * (H / 2 - 0.03), r * (L / 2 - 0.03))])));
    // Old tenants: barnacles low on the sides, and seaweed over the edge of the roof.
    const guests = Array.from({ length: paint === 'caixa1' ? 9 : 4 }, (_, i): Piece => { const s = i % 2 ? 1 : -1, r = roll(0.03, 0.06); return ['craca', facets(new THREE.CylinderGeometry(r * 0.45, r, r * 1.1, 6).rotateZ(-s * Math.PI / 2).translate(s * (W / 2 + 0.015), roll(-0.46, -0.1), roll(-0.8, 0.8)))]; });
    const weed = Array.from({ length: paint === 'caixa1' ? 5 : 3 }, (_, i): Piece => { const s = i % 2 ? 1 : -1, z0 = -0.7 + i * 0.33, long = roll(0.3, 0.6); return ['alga', strand([[s * (W / 2 - 0.12), H / 2 + 0.02, z0], [s * (W / 2 + 0.035), H / 2 - 0.02, z0 + 0.03], [s * (W / 2 + 0.05), H / 2 - long * 0.6, z0 - 0.03], [s * (W / 2 + 0.03), H / 2 - long, z0 + 0.04]], [0.03, 0.045, 0.035, 0], 4, 6, false)]; });
    return [...walls, block(W - 0.06, 0.05, L - 0.04, 0, 0.03 - H / 2, 0)].map((g): Piece => [paint, g]).concat(posts.map((g): Piece => [paint, g]), doors, corners, guests, weed).map(([stuff, g]) => [stuff, onBack(g)]);
  }
  for (const n of [1, 2, 3] as const) part(`casca${n}`, container(`caixa${n}`));
  /** A crack running over the wall on one side and the roof. */
  const crack = (s: number, z: number, reach: number): Piece[] => {
    const line: Point[] = Array.from({ length: 7 }, (_, i) => [s * (W / 2 + 0.012), H / 2 - 0.02 - (i / 6) * reach, z + (i % 2 ? 0.09 : -0.06) + roll(-0.04, 0.04)]);
    const top: Point[] = Array.from({ length: 6 }, (_, i) => [s * (W / 2 - 0.02 - (i / 5) * reach * 0.8), H / 2 + 0.02, z + (i % 2 ? -0.09 : 0.06) + roll(-0.04, 0.04)]);
    const branch: Point[] = [line[2], [s * (W / 2 + 0.012), line[2][1] - 0.1, line[2][2] - 0.18], [s * (W / 2 + 0.012), line[2][1] - 0.14, line[2][2] - 0.34]];
    return [line, top, branch].map((path): Piece => ['buraco', onBack(facets(strand(path, [0.035, 0.03, 0], 4, path.length, false)))]);
  };
  part('trinca1', [...crack(1, 0.15, 0.7), ...crack(-1, -0.3, 0.55)]);
  part('trinca2', [...crack(1, -0.45, 0.85), ...crack(-1, 0.35, 0.9), ...crack(-1, -0.65, 0.7)]);

  part('quadril', [['carapaca', skinOver(melt(0.08, ball([0, 0.72, 0.12], [0.38, 0.23, 0.3]), ball([0, 0.72, -0.1], [0.3, 0.22, 0.2])), [-0.5, 0.42, -0.4], [0.5, 1.04, 0.52], 0.075)]]);
  // What he does not want anybody to see: a soft round belly with a curl at the end, in spotted underpants.
  const belly = melt(0.12, ball([0, 1.0, -0.12], [0.24, 0.22, 0.24]), ball([0, 1.13, -0.42], [0.33, 0.29, 0.31]), ball([0.07, 1.16, -0.76], [0.2, 0.19, 0.17]), limb([0.12, 1.16, -0.86], [0.27, 1.24, -0.86], 0.11, 0.07), limb([0.27, 1.24, -0.86], [0.25, 1.33, -0.74], 0.07, 0.045));
  part('barriga', [['barriga', skinOver(belly, [-0.5, 0.7, -1.1], [0.5, 1.55, 0.2], 0.112)],
    ['cueca', skinOver((x, y, z) => Math.max(belly(x, y, z) - 0.022, z + 0.16 + y * 0.05 - 0.05, -z - 0.56), [-0.5, 0.7, -0.75], [0.5, 1.55, 0.05], 0.092)]]);

  const shield = skinOver(melt(0.07, ball([0, 0.76, 0.4], [0.4, 0.27, 0.32]), ball([0, 0.9, 0.3], [0.28, 0.17, 0.26]), limb([0, 0.93, 0.5], [0, 0.93, 0.76], 0.07, 0.02)), [-0.55, 0.42, -0.02], [0.55, 1.14, 0.88], 0.068);
  const spikes = [-1, 1].flatMap((s) => [0, 1, 2].map((i): Piece => ['ponta', facets(new THREE.ConeGeometry(0.035, 0.11, 5).rotateZ(-s * 1.2).translate(s * (0.4 - i * 0.03), 0.86 + i * 0.03, 0.5 - i * 0.14))]));
  // A moustache an old sea captain would be proud of.
  const moustache = [-1, 1].flatMap((s) => [0, 1, 2].map((i): Piece => ['bigode', strand([[s * 0.02, 0.74 - i * 0.035, 0.73], [s * (0.13 + i * 0.01), 0.71 - i * 0.05, 0.79], [s * (0.27 - i * 0.03), 0.66 - i * 0.055, 0.72], [s * (0.36 - i * 0.05), 0.73 - i * 0.07, 0.68]], [0.04, 0.055, 0.035, 0], 6, 6, false)]));
  part('tronco', [['carapaca', shield], ...spikes, ...moustache, ['buraco', bare(new THREE.SphereGeometry(0.09, 8, 6).scale(1.2, 0.5, 0.5).translate(0, 0.6, 0.69))],
    ...Array.from({ length: 5 }, (_, i): Piece => { const r = 0.03 + (i % 3) * 0.012; return ['craca', facets(new THREE.CylinderGeometry(r * 0.45, r, r, 6).translate(-0.2 + i * 0.09, 1.045 - Math.abs(i - 2) * 0.018, 0.25 + (i % 2) * 0.09))]; })]);

  const eye = (s: number): Piece[] => [
    ['carapaca', strand([[s * 0.1, 0.9, 0.6], [s * 0.15, 1.08, 0.68], [s * 0.17, 1.27, 0.72]], [0.055, 0.045, 0.06], 8, 6)],
    ['olho', bare(new THREE.SphereGeometry(0.105, 12, 8).translate(s * 0.17, 1.34, 0.73))],
    ['pupila', bare(new THREE.SphereGeometry(0.05, 9, 6).scale(1, 1.1, 0.5).translate(s * 0.155, 1.315, 0.825))],
    // Half-closed lids, lower on the inside: he is always in a bad mood.
    ['carapaca', bare(new THREE.SphereGeometry(0.115, 14, 6, 0, Math.PI * 2, 0, 1.25).rotateX(0.35).rotateZ(s * 0.42).translate(s * 0.17, 1.345, 0.73))],
    ['ponta', strand([[s * 0.19, 0.88, 0.68], [s * 0.42, 1.2, 0.92], [s * 0.72, 1.34, 0.86], [s * 0.95, 1.2, 0.62]], [0.025, 0.018, 0.012, 0], 5, 12, false)],
    ['ponta', strand([[s * 0.13, 0.86, 0.72], [s * 0.2, 1.0, 0.92], [s * 0.3, 1.02, 1.04]], [0.018, 0.012, 0], 4, 6, false)],
  ];
  part('cabeca', [...eye(1), ...eye(-1)]);

  /** One side of the body; the right claw is a smaller copy of the left one. */
  const arm = (): Piece[] => [['carapaca', skinOver(melt(0.05, limb([0.32, 0.68, 0.52], [0.56, 0.72, 0.72], 0.1, 0.12), ball([0.62, 0.65, 0.78], [0.14, 0.13, 0.14])), [0.14, 0.44, 0.32], [0.84, 0.92, 1.0], 0.062)], ['ponta', facets(new THREE.ConeGeometry(0.035, 0.12, 5).translate(0.55, 0.88, 0.7))]];
  const palm = (): Piece[] => [
    ['carapaca', skinOver(melt(0.09, ball([0.72, 0.68, 1.02], [0.2, 0.24, 0.27]), limb([0.74, 0.8, 1.2], [0.68, 0.86, 1.42], 0.13, 0.09)), [0.42, 0.36, 0.66], [1.02, 1.08, 1.56], 0.066)],
    ['ponta', strand([[0.69, 0.86, 1.36], [0.66, 0.86, 1.52], [0.62, 0.75, 1.68]], [0.1, 0.08, 0], 8, 6, false)],
    ...[0, 1, 2].map((i): Piece => ['ponta', facets(new THREE.ConeGeometry(0.03, 0.08, 5).rotateX(Math.PI).translate(0.68 - i * 0.012, 0.74 + i * 0.005, 1.32 + i * 0.09))]),
    ...[0, 1, 2, 3].map((i): Piece => ['ponta', facets(new THREE.ConeGeometry(0.035, 0.09, 5).rotateX(-0.5 + i * 0.3).translate(0.74, 0.94 - (i === 0 ? 0.04 : 0), 0.95 + i * 0.13))]),
  ];
  const finger = (): Piece[] => [['carapaca', strand([[0.67, 0.54, 1.16], [0.66, 0.56, 1.3], [0.64, 0.6, 1.44]], [0.095, 0.1, 0.075], 8, 5)], ['ponta', strand([[0.645, 0.6, 1.4], [0.63, 0.64, 1.54], [0.61, 0.72, 1.64]], [0.082, 0.06, 0], 8, 5, false)]];
  const small = (pieces: Piece[], [x, y, z]: Point): Piece[] => pieces.map(([stuff, g]) => [stuff, mirrored(g.translate(-x, -y, -z).scale(0.78, 0.78, 0.78).translate(x, y, z))]);
  const large = (pieces: Piece[], [x, y, z]: Point): Piece[] => pieces.map(([stuff, g]) => [stuff, g.translate(-x, -y, -z).scale(1.18, 1.18, 1.18).translate(x, y, z)]);
  part('braco-e', arm());
  part('braco-d', arm().map(([stuff, g]) => [stuff, mirrored(g)]));
  part('antebraco-e', large(palm(), JOINTS['antebraco-e']));
  part('antebraco-d', small(palm(), JOINTS['antebraco-e']));
  part('pinca-e', large(finger(), JOINTS['antebraco-e']));
  part('pinca-d', small(finger(), JOINTS['antebraco-e']));

  /** A leg in one piece: up to the knee, then down to a sharp point on the ground. It swings around its joint. */
  const leg = (z: number, ahead: number, wide: number): Piece[] => {
    const knee: Point = [wide * 0.72, 0.92, z + ahead * 0.6], ankle: Point = [wide * 0.96, 0.4, z + ahead * 0.92];
    return [['carapaca', strand([[0.24, 0.66, z], [wide * 0.5, 0.86, z + ahead * 0.35], knee, [wide * 0.87, 0.68, z + ahead * 0.78], ankle], [0.085, 0.09, 0.075, 0.075, 0.055], 7, 7)], ['ponta', strand([ankle, [wide * 1.0, 0.2, z + ahead], [wide * 0.98, 0.0, z + ahead * 1.02]], [0.058, 0.045, 0.006], 6, 4, false)],
      ['ponta', facets(new THREE.ConeGeometry(0.028, 0.1, 5).rotateZ(-0.5).translate(knee[0] + 0.03, knee[1] + 0.08, knee[2]))]];
  };
  for (const [name, z, ahead, wide] of [['coxa', 0.3, 0.34, 1.12], ['patab', 0.08, 0.02, 1.2], ['patac', -0.12, -0.36, 1.12]] as const) {
    part(`${name}-e`, leg(z, ahead, wide));
    part(`${name}-d`, leg(z, ahead, wide).map(([stuff, g]) => [stuff, mirrored(g)]));
  }
  // The joints of the right side: the same as the left, on the other side.
  return model;
}
