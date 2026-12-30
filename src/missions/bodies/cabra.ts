// The Cabra Cabriola, made in code like thrym.ts until her sculpted model is ready. A huge goat on her hind legs, with an apron, a well combed beard, sparks for eyes, a radio in her hand and somebody's party flags still hanging from her horns.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pelo: [0xd9cbb2, 0.95, 0], escuro: [0x6b4a34, 0.95, 0], chifre: [0x54463c, 0.6, 0], casco: [0x2c241f, 0.5, 0], barba: [0xf7f0e0, 0.9, 0], rosa: [0xd98a86, 0.75, 0], olho: [0xffb21a, 0.2, 0, 1], pupila: [0x120a06, 0.1, 0],
  boca: [0x6b2430, 0.6, 0], dente: [0xf6efd8, 0.35, 0], avental: [0xd8434a, 0.85, 0], renda: [0xfaf5ea, 0.9, 0], sino: [0xf2b83c, 0.25, 0.75], radio: [0x23303a, 0.5, 0.2], luz: [0x58ff8a, 0.3, 0, 1.6],
  azul: [0x2f7fd0, 0.85, 0], amarelo: [0xffcc33, 0.85, 0], verde: [0x35a85a, 0.85, 0], cordao: [0xefe6d2, 0.9, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.86, 0], tronco: [0, 0.94, 0], cabeca: [0, 1.46, 0.04], mandibula: [0, 1.53, 0.15], cauda: [0, 0.95, -0.24],
  'braco-e': [0.25, 1.32, 0.02], 'antebraco-e': [0.39, 1.05, 0.03], 'coxa-e': [0.14, 0.82, 0], 'canela-e': [0.155, 0.46, 0.04],
};

export function buildCabra() {
  const { model, part, other } = assemble('Cabra', LOOKS, JOINTS), roll = dice(71), v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const fur = (body: THREE.BufferGeometry, gap: number, wide: number, long: number, where: (p: THREE.Vector3) => boolean = () => true): Piece[] => tufts(body, gap, wide, roll, (p, n) => (where(p) ? { to: v(0, -1, 0).addScaledVector(n, 0.45), long: long * (0.7 + roll() * 0.6) } : null)).map((g): Piece => ['pelo', g]);

  const hips = skinOver(ball([0, 0.86, -0.02], [0.25, 0.17, 0.21]), [-0.34, 0.62, -0.3], [0.34, 1.1, 0.28], 0.075);
  part('quadril', [['pelo', hips], ...fur(hips, 2.4, 0.05, 0.12, (p) => p.z < 0.1)]);
  // --- The apron over the belly. ---
  const cloth = (u: number, w: number): Point => { const a = (u - 0.5) * 2.1, r = 0.262 + w * 0.05 + Math.cos(u * 34) * 0.008 * w; return [Math.sin(a) * r, 1.0 - w * 0.42, Math.cos(a) * r * 0.92 + 0.01]; };
  const chest = skinOver(melt(0.08, ball([0, 1.05, 0.02], [0.225, 0.18, 0.2]), ball([0, 1.27, 0], [0.22, 0.17, 0.17]), limb([0, 1.36, 0.01], [0, 1.52, 0.04], 0.11, 0.095)), [-0.34, 0.78, -0.26], [0.34, 1.66, 0.3], 0.072);
  part('tronco', [
    ['pelo', chest], ...fur(chest, 2.3, 0.045, 0.1, (p) => p.z < 0.05 && p.y < 1.45),
    ['avental', sheet(cloth, 26, 5, 0.018)], ['renda', strand(Array.from({ length: 9 }, (_, i) => cloth(i / 8, 1)), [0.02, 0.02], 4, 26)], ['avental', sheet((u, w) => { const a = (u - 0.5) * 1.25; return [Math.sin(a) * 0.245, 1.34 - w * 0.36, Math.cos(a) * (0.2 + Math.sin(w * Math.PI * 0.6) * 0.05)]; }, 12, 4, 0.016)],
    ['renda', bare(new THREE.TorusGeometry(0.247, 0.017, 5, 26).rotateX(Math.PI / 2)).scale(1, 1, 0.93).translate(0, 1.0, 0.01)], ...[1, -1].map((s): Piece => ['renda', strand([[s * 0.13, 1.33, 0.18], [s * 0.15, 1.45, 0.09], [s * 0.13, 1.45, -0.08], [s * 0.05, 1.3, -0.18]], [0.014, 0.014], 4, 10)]),
    ['escuro', bare(new THREE.TorusGeometry(0.118, 0.02, 6, 20).rotateX(Math.PI / 2 + 0.25)).translate(0, 1.42, 0.03)], ['sino', bare(new THREE.CylinderGeometry(0.022, 0.05, 0.07, 10)).translate(0, 1.36, 0.17)], ['sino', gem([0.018, 0.018, 0.018], [0, 1.32, 0.17], 7, 5)],
  ]);
  part('cauda', [['pelo', strand([[0, 0.95, -0.2], [0, 1.02, -0.29], [0, 1.12, -0.31]], [0.05, 0.055, 0], 6, 5, false)], ['barba', strand([[0, 0.95, -0.23], [0, 0.99, -0.315], [0, 1.08, -0.335]], [0.03, 0.035, 0], 5, 5, false)]]);

  // --- The head: long muzzle, floppy ears, horns that go round. ---
  const skull = melt(0.045, ball([0, 1.67, 0.05], [0.13, 0.135, 0.14]), limb([0, 1.65, 0.12], [0, 1.585, 0.31], 0.095, 0.068), ball([0, 1.6, 0.33], [0.075, 0.05, 0.055]));
  const spiral = (s: number): Point[] => Array.from({ length: 9 }, (_, i) => { const a = -0.5 + i * 0.52, r = 0.19 - i * 0.008; return [s * (0.07 + i * 0.026), 1.72 + Math.cos(a) * r - 0.02, -0.05 - Math.sin(a) * r]; });
  const line = (x: number): Point => [x, 1.905 - (1 - (x / 0.3) ** 2) * 0.035, 0.1 - Math.abs(x) * 0.25];
  part('cabeca', [
    ['pelo', skinOver(skull, [-0.2, 1.46, -0.14], [0.2, 1.86, 0.43], 0.05)], ['escuro', skinOver((x, y, z) => Math.max(skull(x, y, z) - 0.008, Math.abs(x) - 0.028 - Math.max(0, y - 1.66) * 0.5), [-0.1, 1.6, -0.02], [0.1, 1.86, 0.4], 0.04)],
    ['rosa', gem([0.036, 0.024, 0.02], [0, 1.622, 0.378], 9, 6)], ['boca', strand([[-0.06, 1.578, 0.29], [-0.035, 1.562, 0.355], [0, 1.557, 0.382], [0.035, 1.562, 0.355], [0.06, 1.578, 0.29]], [0.006, 0.006], 4, 8)],
    ['cordao', strand(Array.from({ length: 9 }, (_, i) => line((i / 8 - 0.5) * 0.56)), [0.006, 0.006], 4, 14)],
    ...(['azul', 'amarelo', 'avental', 'verde', 'amarelo', 'azul'] as const).map((c, i): Piece => { const [x, y, z] = line((i / 5 - 0.5) * 0.5); return [c, facets(new THREE.ConeGeometry(0.044, i === 3 ? 0.05 : 0.1, 4, 1).rotateX(Math.PI).scale(1, 1, 0.12)).rotateY(-x * 0.9).translate(x, y - (i === 3 ? 0.028 : 0.052), z)]; }), // one of them half eaten
    ...[1, -1].flatMap((s): Piece[] => [
      ['chifre', strand(spiral(s), [0.052, 0.054, 0.052, 0.05, 0.045, 0.038, 0.03, 0.02, 0.006], 6, 20)], ...spiral(s).slice(0, 7).map((at, i): Piece => ['casco', bare(new THREE.TorusGeometry(0.05 - i * 0.003, 0.007, 4, 7)).rotateY(s * 0.15).rotateX(-0.5 + i * 0.52 + Math.PI / 2).translate(...at)]),
      ['pelo', facets(new THREE.SphereGeometry(1, 8, 6)).scale(0.135, 0.05, 0.022).rotateZ(-s * 0.42).translate(s * 0.225, 1.655, 0.03)], ['rosa', facets(new THREE.SphereGeometry(1, 8, 6)).scale(0.1, 0.03, 0.02).rotateZ(-s * 0.42).translate(s * 0.23, 1.652, 0.043)],
      ['olho', gem([0.032, 0.034, 0.034], [s * 0.098, 1.7, 0.135])], ['pupila', gem([0.014, 0.0085, 0.026], [s * 0.118, 1.7, 0.148], 8, 6)], ['escuro', strand([[s * 0.06, 1.735, 0.175], [s * 0.115, 1.757, 0.15], [s * 0.138, 1.73, 0.095]], [0.008, 0.015, 0.004], 5, 5)],
      ...[-1, 0, 1].map((i): Piece => ['pupila', strand([[s * 0.122, 1.72 + i * 0.004, 0.13 + i * 0.022], [s * 0.15, 1.745, 0.135 + i * 0.034]], [0.005, 0.001], 3, 2)]), ['pupila', gem([0.007, 0.009, 0.006], [s * 0.02, 1.628, 0.393], 6, 4)],
    ]),
  ]);
  part('mandibula', [
    ['pelo', skinOver(limb([0, 1.545, 0.17], [0, 1.53, 0.32], 0.052, 0.04), [-0.1, 1.44, 0.08], [0.1, 1.63, 0.4], 0.036)], ...[-1, 1].map((s): Piece => ['dente', facets(new THREE.BoxGeometry(0.02, 0.03, 0.01)).translate(s * 0.012, 1.572, 0.35)]),
    // The beard, combed in three waves.
    ...[-1, 0, 1].map((i): Piece => ['barba', strand([[i * 0.028, 1.51, 0.3], [i * 0.045, 1.42, 0.335], [i * 0.035, 1.33, 0.31], [i * 0.05, 1.25, 0.335 - Math.abs(i) * 0.02], [i * 0.02, 1.17 + Math.abs(i) * 0.05, 0.36]], [0.03, 0.04, 0.034, 0.022, 0], 6, 12, false)]),
  ]);

  const upper = (): Piece[] => { const g = skinOver(melt(0.03, ball([0.26, 1.3, 0.02], [0.1, 0.1, 0.1]), limb([0.27, 1.3, 0.02], [0.39, 1.05, 0.03], 0.08, 0.06)), [0.12, 0.93, -0.14], [0.5, 1.44, 0.17], 0.056); return [['pelo', g], ...fur(g, 2.7, 0.045, 0.09, (p) => p.y < 1.25)]; };
  const lower = (): Piece[] => [['pelo', skinOver(limb([0.39, 1.05, 0.03], [0.445, 0.84, 0.08], 0.06, 0.044), [0.29, 0.74, -0.07], [0.54, 1.15, 0.17], 0.045)], ['barba', skinOver(limb([0.44, 0.88, 0.07], [0.45, 0.8, 0.085], 0.058, 0.05), [0.36, 0.71, -0.01], [0.54, 0.97, 0.17], 0.042)],
    ...[-1, 1].map((i): Piece => ['casco', facets(new THREE.CylinderGeometry(0.03, 0.036, 0.1, 6)).rotateX(-0.1).translate(0.455 + i * 0.004, 0.735, 0.093 + i * 0.034)])];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower());
  // The radio, tuned in to somebody else's station.
  part('antebraco-d', [...other(lower()), ['radio', facets(new THREE.BoxGeometry(0.075, 0.17, 0.05)).translate(-0.45, 0.74, 0.17)], ['radio', bare(new THREE.CylinderGeometry(0.007, 0.01, 0.16, 6)).translate(-0.476, 0.9, 0.165)], ['luz', gem([0.011, 0.011, 0.007], [-0.43, 0.8, 0.197], 7, 5)], ...[0, 1, 2].map((i): Piece => ['sino', facets(new THREE.BoxGeometry(0.05, 0.007, 0.006)).translate(-0.45, 0.76 - i * 0.02, 0.196)])]);
  const thigh = (): Piece[] => { const g = skinOver(melt(0.03, ball([0.14, 0.78, 0], [0.115, 0.13, 0.13]), limb([0.14, 0.78, 0.01], [0.155, 0.46, 0.04], 0.105, 0.07)), [-0.02, 0.36, -0.17], [0.3, 0.94, 0.18], 0.062); return [['pelo', g], ...fur(g, 2.4, 0.05, 0.11, (p) => p.y < 0.72)]; };
  const shin = (): Piece[] => { const g = skinOver(melt(0.02, limb([0.155, 0.46, 0.04], [0.16, 0.3, -0.055], 0.066, 0.05), limb([0.16, 0.3, -0.055], [0.16, 0.12, 0.0], 0.05, 0.044)), [0.06, 0.04, -0.14], [0.26, 0.56, 0.14], 0.045); return [['pelo', g],
    ...Array.from({ length: 8 }, (_, i): Piece => { const a = i * 0.785, x = Math.cos(a), z = Math.sin(a); return ['barba', strand([[0.16 + x * 0.036, 0.2, z * 0.036 - 0.01], [0.16 + x * 0.075, 0.12, z * 0.075], [0.16 + x * 0.09, 0.05, z * 0.09 + 0.005]], [0.022, 0.026, 0], 5, 4, false)]; }),
    ...[-1, 1].map((i): Piece => ['casco', skinOver(floorAt(0, ball([0.16 + i * 0.034, 0.04, 0.03], [0.036, 0.06, 0.08])), [0.16 + i * 0.034 - 0.06, -0.05, -0.08], [0.16 + i * 0.034 + 0.06, 0.13, 0.14], 0.036)])]; };
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}
