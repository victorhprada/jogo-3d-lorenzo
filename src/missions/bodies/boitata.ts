// The Boitatá, the snake of fire of Brazilian legend, made in code like thrym.ts until its sculpted model is ready.
// 2 m tall when it rises from its coil (`rolo`). In the duel the coil opens: the game hides it and trails copies of `gomo`, a piece of body along Z, behind `quadril`.
// The legend says it ate the eyes of animals and still shines with their light: hence the spots along the body, in skins/boitata.ts.
// `juba`, `chama`, `fogueira` and `labareda` are the flames of the head, the neck, the coil and each piece of body; they go when the fire goes out.
import * as THREE from 'three';
import { assemble, ball, bare, carve, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  escama: [0x2b2a1e, 0.45, 0], ventre: [0x8a3a16, 0.5, 0], boca: [0x5a1410, 0.5, 0], dente: [0xf2e6c4, 0.3, 0], olho: [0xc8ff5a, 0.1, 0, 3.2], pupila: [0x0b0d06, 0.1, 0],
  fogo: [0xf03404, 1, 0, 1.6], miolo: [0xff9a14, 1, 0, 2.2], lingua: [0xff8a2a, 0.4, 0, 1.8],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const BASE: Point = [0, 0.42, -0.27], HEAD: Point = [0, 1.8, 0.1];
const JOINTS: Record<string, Point> = { quadril: BASE, rolo: BASE, fogueira: BASE, gomo: BASE, labareda: BASE, tronco: BASE, chama: BASE, cabeca: HEAD, juba: HEAD, mandibula: [0, 1.8, 0.2] };
/** How far apart the copies of `gomo` go, and how thick it is, in metres of the model. */
export const LINK = 0.3, GIRTH = 0.2;

export function buildBoitata() {
  const { model, part } = assemble('Boitata', LOOKS, JOINTS);
  const line: Point[] = [[0, 0.3, -0.2], [0, 0.62, -0.3], [0, 1.02, -0.22], [0, 1.4, -0.03], [0, 1.68, 0.03], [0, 1.84, 0.12]], thick = [0.2, 0.2, 0.19, 0.172, 0.15, 0.135];
  const spine = new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(...p))), c = new THREE.Vector3(), d = new THREE.Vector3();
  /** A point around the neck: t from its base to the head, angle from the throat, out from the skin. */
  const around = (t: number, angle: number, out: number): Point => {
    const k = Math.min(t * (thick.length - 1), thick.length - 1.001), i = Math.floor(k), r = THREE.MathUtils.lerp(thick[i], thick[i + 1], k - i) + out;
    spine.getPoint(t, c);
    spine.getTangent(t, d);
    return [c.x + Math.sin(angle) * r, c.y - d.z * Math.cos(angle) * r, c.z + d.y * Math.cos(angle) * r];
  };
  /** A tongue of fire: two crossed blades with a wave in them, and a bright heart. */
  const flame = (root: Point, along: Point, long: number, wide: number, bend = 0.2): Piece[] => {
    const y = new THREE.Vector3(...along).normalize(), x = new THREE.Vector3().crossVectors(y, Math.abs(y.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)).normalize(), z = new THREE.Vector3().crossVectors(x, y), p = new THREE.Vector3();
    const blade = (across: THREE.Vector3, sway: THREE.Vector3, size: number) => sheet((u, v) => {
      const w = wide * size * (1 - v) ** 0.75 * (1 + 0.45 * Math.sin(v * 9 + 0.6)); // broad at the root, licked thin at the tip
      p.set(...root).addScaledVector(y, long * size * v).addScaledVector(across, (u * 2 - 1) * w).addScaledVector(sway, (Math.sin(v * 5.2) * 0.5 + v * 0.35) * bend * long);
      return [p.x, p.y, p.z];
    }, 2, 6);
    return [['fogo', blade(x, z, 1)], ['fogo', blade(z, x, 0.9)], ['miolo', blade(x.clone().add(z).normalize(), z, 0.55)]];
  };

  part('quadril', [['escama', skinOver(ball([0, 0.36, -0.24], [0.21, 0.2, 0.21]), [-0.3, 0.1, -0.52], [0.3, 0.62, 0.04], 0.06)]]);

  // --- The coil: two turns on the ground, thinner towards the tip of the tail. ---
  const turns = Array.from({ length: 23 }, (_, i): Point => { const t = i / 22, a = -Math.PI / 2 - t * Math.PI * 4.3, r = 0.3 + 0.42 * Math.min(1, t * 1.25), thin = 0.2 * (1 - t ** 3 * 0.85); return [Math.cos(a) * r, Math.max(thin, 0.36 - t * 0.6), Math.sin(a) * r]; });
  part('rolo', [['escama', strand(turns, [0.19, 0.2, 0.2, 0.195, 0.18, 0.15, 0.1, 0.03], 12, 66)]]);
  part('fogueira', [4, 7, 10, 13, 16].flatMap((i): Piece[] => { const [x, y, z] = turns[i]; return flame([x, y + 0.13, z], [x * 0.5, 1, z * 0.5], 0.26, 0.07); }));

  // --- The neck, with the broad plates of the throat. ---
  part('tronco', [
    ['escama', strand(line, thick, 14, 26)],
    ['ventre', sheet((u, v) => around(0.02 + v * 0.93, (u - 0.5) * 1.75, 0.004 + (1 - ((v * 17) % 1)) * 0.016 * Math.sin(u * Math.PI)), 5, 51, 0.012)],
  ]);
  part('chama', [0.16, 0.32, 0.48, 0.64, 0.8].flatMap((t, i) => [0, 1, -1].flatMap((s) => {
    const angle = Math.PI + s * 0.75, root = around(t + (s ? 0.06 : 0), angle, -0.02), tip = around(t + (s ? 0.06 : 0), angle, 0.2);
    return flame(root, [tip[0] - root[0], tip[1] - root[1] + 0.16, tip[2] - root[2]], (s ? 0.2 : 0.32) + i * 0.02, s ? 0.05 : 0.075, 0.25);
  })));

  // --- The head: broad and flat, with heavy brows over eyes as big as lamps. ---
  const skull = melt(0.09, ball([0, 1.9, 0.17], [0.19, 0.125, 0.21]), ball([0, 1.875, 0.42], [0.14, 0.085, 0.2]), ...[1, -1].flatMap((s) => [ball([s * 0.115, 1.985, 0.27], [0.055, 0.035, 0.12]), ball([s * 0.15, 1.85, 0.12], [0.075, 0.08, 0.13]), ball([s * 0.05, 1.905, 0.56], [0.045, 0.035, 0.05])]));
  const mouth = ball([0, 1.785, 0.42], [0.12, 0.05, 0.24]), sockets = [1, -1].map((s) => ball([s * 0.155, 1.935, 0.31], [0.05, 0.05, 0.055])), nostrils = [1, -1].map((s) => ball([s * 0.055, 1.92, 0.605], [0.012, 0.012, 0.016]));
  const upper = [mouth, ...sockets, ...nostrils].reduce((from, out) => carve(0.015, from, out), skull);
  const gem = (r: number, scale: Point, at: Point) => bare(new THREE.SphereGeometry(r, 11, 7).scale(...scale).translate(...at));
  part('cabeca', [
    ['escama', skinOver(upper, [-0.3, 1.68, -0.1], [0.3, 2.1, 0.7], 0.037)], ['boca', gem(0.1, [1, 0.3, 1.9], [0, 1.835, 0.4])],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem(0.056, [0.8, 1, 1], [s * 0.152, 1.935, 0.315])], ['pupila', gem(0.03, [0.5, 1.45, 0.6], [s * 0.183, 1.937, 0.342])],
      ['dente', strand([[s * 0.075, 1.83, 0.53], [s * 0.078, 1.77, 0.545], [s * 0.072, 1.72, 0.525]], [0.016, 0.011, 0], 5, 4)],
      ['dente', strand([[s * 0.108, 1.83, 0.42], [s * 0.11, 1.785, 0.425]], [0.011, 0], 4, 2)],
    ]),
  ]);
  part('juba', [
    ...flame([0, 1.98, 0.14], [0, 0.75, -0.65], 0.36, 0.09), ...flame([0, 1.95, 0.0], [0, 0.35, -1], 0.4, 0.1, 0.3),
    ...[1, -1].flatMap((s) => [...flame([s * 0.12, 1.99, 0.16], [s * 0.4, 0.7, -0.7], 0.32, 0.07), ...flame([s * 0.17, 1.91, 0.06], [s * 0.9, 0.35, -0.8], 0.34, 0.075, 0.3), ...flame([s * 0.16, 1.83, 0.02], [s * 0.9, -0.15, -0.8], 0.24, 0.06)]),
  ]);
  const jaw = carve(0.02, melt(0.06, ball([0, 1.79, 0.38], [0.13, 0.055, 0.23]), limb([0.1, 1.8, 0.18], [0.05, 1.78, 0.5], 0.05, 0.035), limb([-0.1, 1.8, 0.18], [-0.05, 1.78, 0.5], 0.05, 0.035)), ball([0, 1.835, 0.4], [0.105, 0.05, 0.21]));
  part('mandibula', [
    ['escama', skinOver(jaw, [-0.24, 1.66, 0.06], [0.24, 1.9, 0.68], 0.04)], ['boca', gem(0.09, [1, 0.25, 2], [0, 1.785, 0.38])],
    ...[1, -1].flatMap((s): Piece[] => [['dente', strand([[s * 0.075, 1.79, 0.5], [s * 0.078, 1.86, 0.505]], [0.012, 0], 4, 2)], ['lingua', strand([[0, 1.8, 0.4], [0, 1.812, 0.6], [s * 0.012, 1.805, 0.68], [s * 0.05, 1.82, 0.77]], [0.02, 0.016, 0.011, 0], 4, 6)]]),
  ]);

  // --- One piece of the body, along Z, and its flame. ---
  const [, y, z] = BASE;
  part('gomo', [
    ['escama', bare(new THREE.CapsuleGeometry(GIRTH, LINK * 0.9, 4, 14).rotateX(Math.PI / 2).translate(0, y, z))],
    ['ventre', sheet((u, v) => { const a = (u - 0.5) * 1.7, r = GIRTH + 0.004 + (1 - ((v * 3) % 1)) * 0.014 * Math.sin(u * Math.PI); return [Math.sin(a) * r, y - Math.cos(a) * r, z + (v - 0.5) * LINK * 1.1]; }, 6, 6, 0.012)],
  ]);
  part('labareda', [...flame([0, y + 0.17, z], [0, 1, -0.55], 0.34, 0.085, 0.3), ...[1, -1].flatMap((s) => flame([s * 0.13, y + 0.12, z + 0.08], [s * 0.8, 0.8, -0.6], 0.2, 0.055))]);
  return model;
}
