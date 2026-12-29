// Mapinguari, made in code like thrym.ts until his sculpted model is ready. The giant of the forest: clay-red fur, a single eye, and a mouth in his belly, where he keeps every clock in town because somebody very polite asked him to. The hours shine around the mouth, and a hand goes round them.
import * as THREE from 'three';
import { assemble, ball, bare, carve, dice, floorAt, limb, melt, sheet, skinOver, strand, tufts, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pelo: [0x9a4722, 0.95, 0], claro: [0xd08a4c, 0.95, 0], couro: [0x4a2a22, 0.65, 0], garra: [0xe8d6b0, 0.4, 0], olho: [0xfff3d2, 0.12, 0, 0.6], iris: [0xf0a51e, 0.15, 0, 0.9], pupila: [0x140c0a, 0.08, 0],
  boca: [0x5a1420, 0.45, 0], lingua: [0xe0606e, 0.35, 0], dente: [0xfff0cc, 0.28, 0], hora: [0x5cff3a, 0.3, 0, 4], ponteiro: [0xff9a1a, 0.25, 0, 7], folha: [0x4f9a3c, 0.7, 0], flor: [0xf0476a, 0.6, 0],
  latao: [0xe0a83c, 0.28, 0.9], mostrador: [0xfff6dc, 0.4, 0, 1.1], vermelho: [0xd33a2c, 0.35, 0.2], azul: [0x2f86c8, 0.35, 0.2],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

/** Middle of the belly: the hand of the clock turns around it. */
const HUB: Point = [0, 0.98, 0.06], ROUND = 0.57, DEEP = 0.5;
const JOINTS: Record<string, Point> = {
  quadril: [0, 0.6, 0], tronco: [0, 0.66, 0], cabeca: [0, 1.52, 0.14], 'braco-e': [0.5, 1.4, 0.04], 'antebraco-e': [0.76, 1.0, 0.08], 'coxa-e': [0.25, 0.52, 0], 'canela-e': [0.28, 0.28, 0.01],
  tampa: HUB, goela: HUB, ponteiro: HUB,
};
/** A point on the belly, seen as a clock: turn 0..1 from the top, r from the hub. */
const onBelly = (turn: number, r: number, out = 0): Point => {
  const a = turn * Math.PI * 2;
  return [HUB[0] - Math.sin(a) * r, HUB[1] + Math.cos(a) * r, HUB[2] + DEEP * Math.sqrt(Math.max(0, 1 - (r / ROUND) ** 2)) + out];
};

export function buildMapinguari() {
  const { model, part, other } = assemble('Mapinguari', LOOKS, JOINTS), roll = dice(29);
  const gem = (r: Point, at: Point, wide = 11, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall).rotateX(Math.PI / 2)).scale(...r).translate(...at);
  const fur = (stuff: Piece[0], skin: THREE.BufferGeometry, every: number, thick: number, long: number, where: (p: THREE.Vector3, n: THREE.Vector3) => boolean = () => true): Piece[] =>
    tufts(skin, every, thick, roll, (p, n) => (where(p, n) ? { to: new THREE.Vector3(n.x * 0.65 + roll(-0.2, 0.2), -0.95 + n.y * 0.45, n.z * 0.65), long } : null)).map((g) => [stuff, g]);
  const fromHub = (p: THREE.Vector3) => (p.z > 0 ? Math.hypot(p.x - HUB[0], p.y - HUB[1]) : 9);

  const hips = skinOver(ball([0, 0.6, 0], [0.44, 0.22, 0.38]), [-0.6, 0.3, -0.52], [0.6, 0.94, 0.52], 0.15);
  part('quadril', [['pelo', hips], ...fur('pelo', hips, 3, 0.07, 0.24, (p) => p.y < 0.6)]);

  // --- One big belly, with shoulders and a hump, and a hole where the mouth goes. ---
  const belly = ball(HUB, [ROUND, ROUND, DEEP]);
  const mass = melt(0.16, belly, ball([0, 1.32, -0.1], [0.5, 0.26, 0.34]), limb([-0.42, 1.38, 0], [0.42, 1.38, 0], 0.17));
  const hole = ball([HUB[0], HUB[1] - 0.02, HUB[2] + DEEP], [0.36, 0.28, 0.46]);
  const trunk = skinOver(carve(0.04, mass, hole), [-0.76, 0.3, -0.62], [0.76, 1.72, 0.72], 0.105);
  const leaf = (at: Point, turn: number, long: number, lean: number): Piece => ['folha', sheet((u, v) => {
    const w = (u - 0.5) * 0.075 * Math.sin(Math.PI * (0.18 + v * 0.82)), out = Math.sin(v * lean) * long, up = Math.cos(v * lean * 0.8) * v * long * 0.75;
    return [at[0] + Math.cos(turn) * out - Math.sin(turn) * w, at[1] + up, at[2] + Math.sin(turn) * out + Math.cos(turn) * w];
  }, 2, 4)];
  const garden: Point = [0.36, 1.53, -0.06];
  part('tronco', [
    ['pelo', trunk], ...fur('pelo', trunk, 2.8, 0.085, 0.29, (p) => fromHub(p) > 0.6 && p.y < 1.42), ...fur('claro', trunk, 2.4, 0.075, 0.25, (p) => p.y >= 1.36 && p.z < 0.3),
    // Twelve hours around the mouth, the four big ones longer.
    ...Array.from({ length: 12 }, (_, i): Piece => { const big = i % 3 === 0; return ['hora', strand([onBelly(i / 12, big ? 0.4 : 0.43, 0.02), onBelly(i / 12, 0.485, 0.02)], [big ? 0.03 : 0.018, big ? 0.03 : 0.018], 5, 2)]; }),
    // Things grow on whoever stands still for long: a bromeliad on his shoulder.
    ...Array.from({ length: 9 }, (_, i): Piece => leaf(garden, i * 2.4, 0.2 + (i % 3) * 0.035, 1.5 - (i % 3) * 0.35)), ['flor', strand([garden, [0.37, 1.66, -0.05], [0.385, 1.77, -0.03]], [0.025, 0.04, 0], 6, 4)],
  ]);

  // --- The mouth. Shut: a furry lid with a smile that is holding something back. ---
  const lid = skinOver((x, y, z) => Math.max(belly(x, y, z) - 0.014, ball([HUB[0], HUB[1] - 0.02, HUB[2] + DEEP], [0.41, 0.33, 0.3])(x, y, z)), [-0.5, 0.58, 0.2], [0.5, 1.36, 0.68], 0.075);
  const grin = (t: number, up = 0, out = 0): Point => { const x = (t - 0.5) * 0.62, y = HUB[1] - 0.07 + (2 * t - 1) ** 2 * 0.1 + up; return [x, y, HUB[2] + DEEP * Math.sqrt(1 - (x * x + (y - HUB[1]) ** 2) / ROUND ** 2) + out]; };
  part('tampa', [
    ['claro', lid], ['boca', strand([0, 0.25, 0.5, 0.75, 1].map((t) => grin(t, 0, -0.005)), [0.012, 0.035, 0.04, 0.035, 0.012], 6, 12)],
    ...Array.from({ length: 8 }, (_, i): Piece => { const t = 0.13 + i * 0.106, s = i % 2 ? 1 : -1; return ['dente', strand([grin(t, s * 0.035, 0.012), grin(t, -s * 0.045, 0.038)], [0.036, 0.006], 5, 2)]; }),
  ]);
  // Open: lips, teeth, a tongue, and all the clocks of Porto Áureo.
  const cy = HUB[1] - 0.02, cz = HUB[2] + DEEP;
  const throat = bare(new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58).rotateX(Math.PI / 2)).scale(0.345, 0.265, 0.36);
  { const index = throat.index!, n = throat.attributes.normal; for (let i = 0; i < index.count; i += 3) { const a = index.getX(i); index.setX(i, index.getX(i + 1)); index.setX(i + 1, a); } for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
  const lip = (t: number, k = 1, out = 0): Point => { const a = t * Math.PI * 2, x = Math.cos(a) * 0.335 * k, y = Math.sin(a) * 0.255 * k; return [x, cy + y, HUB[2] + DEEP * Math.sqrt(1 - (x * x + (y - 0.02) ** 2) / ROUND ** 2) + out]; };
  const clock = (at: Point, r: number, body: 'vermelho' | 'azul' | 'latao', time: number, tilt: number, bells = true): Piece[] => {
    const lay = (g: THREE.BufferGeometry) => bare(g).rotateZ(tilt).translate(...at), hand = (turn: number, long: number) => lay(new THREE.BoxGeometry(r * 0.12, long, 0.01).translate(0, long / 2, r * 0.42).rotateZ(-turn));
    return [[body, lay(new THREE.CylinderGeometry(r, r, r * 0.6, 14).rotateX(Math.PI / 2))], ['mostrador', lay(new THREE.CylinderGeometry(r * 0.82, r * 0.82, r * 0.7, 14).rotateX(Math.PI / 2))], ['pupila', hand(time, r * 0.66)], ['pupila', hand(time * 0.4 + 1, r * 0.45)],
      ...(bells ? [1, -1].map((s): Piece => ['latao', lay(new THREE.SphereGeometry(r * 0.38, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-s * 0.6).translate(s * r * 0.62, r * 0.88, 0))]) : [['latao', lay(new THREE.TorusGeometry(r * 0.28, r * 0.08, 4, 8).translate(0, r * 1.25, 0))] as Piece])];
  };
  part('goela', [
    ['boca', throat.translate(0, cy, cz - 0.04)], ['couro', strand(Array.from({ length: 12 }, (_, i) => lip(i / 12, 1.02, -0.005)).concat([lip(0, 1.02, -0.005)]), Array(13).fill(0.034), 6, 26, false)],
    ...Array.from({ length: 7 }, (_, i): Piece => { const t = 0.09 + i * 0.0533; return ['dente', strand([lip(t, 1.0, 0.01), lip(t, 0.62, 0.05)], [0.038, 0], 5, 2)]; }),
    ...Array.from({ length: 6 }, (_, i): Piece => { const t = 0.6 + i * 0.06; return ['dente', strand([lip(t, 1.0, 0.01), lip(t, 0.7, 0.045)], [0.038, 0], 5, 2)]; }),
    ['lingua', strand([[0, cy - 0.16, cz - 0.28], [0.03, cy - 0.15, cz - 0.08], [0.07, cy - 0.23, cz + 0.06], [0.09, cy - 0.37, cz + 0.045]], [0.1, 0.1, 0.085, 0.04], 8, 8)],
    ...clock([-0.14, cy - 0.02, cz - 0.2], 0.1, 'vermelho', 2.2, 0.2), ...clock([0.13, cy + 0.03, cz - 0.24], 0.095, 'azul', 4.4, -0.25), ...clock([0.0, cy + 0.1, cz - 0.28], 0.075, 'latao', 1, 0.1, false), ...clock([-0.02, cy - 0.06, cz - 0.11], 0.06, 'latao', 5.4, 0.3, false),
  ]);
  // The hand of the clock: from the hub to the hours, clear of the teeth. Its joint turns it.
  part('ponteiro', [['ponteiro', strand([onBelly(0, 0, 0.075), onBelly(0, 0.2, 0.07), onBelly(0, 0.34, 0.06), onBelly(0, 0.45, 0.05)], [0.018, 0.022, 0.05, 0], 5, 6)], ['latao', gem([0.05, 0.05, 0.03], onBelly(0, 0, 0.08), 10, 5)]]);

  // --- A small head sunk between the shoulders, with one eye for everything. ---
  const muzzle: Point = [0, 1.55, 0.36];
  const skull = skinOver(melt(0.08, ball([0, 1.66, 0.14], [0.25, 0.25, 0.23]), ball(muzzle, [0.15, 0.095, 0.12])), [-0.38, 1.3, -0.2], [0.38, 2.02, 0.58], 0.075);
  part('cabeca', [
    ['pelo', skull], ...fur('pelo', skull, 3, 0.06, 0.2, (p) => (p.z < 0.2 || Math.abs(p.x) > 0.2) && p.y > 1.5), ...fur('claro', skull, 1.5, 0.045, 0.11, (p) => p.y < 1.53 && p.z > 0.1),
    ['olho', gem([0.135, 0.13, 0.08], [0, 1.735, 0.315], 14, 8)], ['iris', gem([0.07, 0.07, 0.025], [0, 1.73, 0.383], 12)], ['pupila', gem([0.04, 0.045, 0.015], [0, 1.73, 0.402], 10, 5)], ['olho', gem([0.014, 0.016, 0.008], [0.022, 1.755, 0.414], 6, 4)],
    ['pelo', strand([[-0.17, 1.83, 0.28], [0, 1.885, 0.36], [0.17, 1.83, 0.28]], [0.02, 0.04, 0.02], 6, 8)], // a single brow, raised
    ['couro', gem([0.06, 0.038, 0.035], [0, 1.6, 0.462], 9, 5)], ['couro', strand([[-0.08, 1.505, 0.445], [0, 1.52, 0.48], [0.08, 1.505, 0.445]], [0.006, 0.012, 0.006], 4, 6)],
    ...[1, -1].map((s): Piece => ['pelo', strand([[s * 0.2, 1.8, 0.1], [s * 0.3, 1.88, 0.08], [s * 0.33, 1.8, 0.1]], [0.05, 0.06, 0.01], 6, 5)]),
    ...[-1, 0, 1].map((i): Piece => ['claro', strand([[i * 0.05, 1.88, 0.12], [i * 0.1, 2.0, 0.08], [i * 0.16 + 0.03, 2.05, 0.15]], [0.045, 0.035, 0], 5, 4, false)]),
  ]);

  // --- Arms of a sloth: long, heavy, with three great claws each. ---
  const upper = (): Piece[] => { const g = skinOver(limb([0.5, 1.4, 0.04], [0.76, 1.0, 0.08], 0.17, 0.13), [0.24, 0.78, -0.2], [0.98, 1.64, 0.3], 0.12); return [['pelo', g], ...fur('claro', g, 3.4, 0.06, 0.2, (p) => p.y > 1.3 && p.x > 0.5), ...fur('pelo', g, 3, 0.06, 0.22, (p) => p.y <= 1.3)]; };
  const lower = (): Piece[] => {
    const g = skinOver(melt(0.06, limb([0.76, 1.0, 0.08], [0.82, 0.62, 0.16], 0.125, 0.14), ball([0.83, 0.52, 0.18], [0.13, 0.12, 0.13])), [0.56, 0.32, -0.12], [1.04, 1.2, 0.42], 0.11);
    return [['pelo', g], ...fur('pelo', g, 2.6, 0.06, 0.23, (p) => p.y > 0.56), ...[-1, 0, 1].map((i): Piece => ['garra', strand([[0.84, 0.48, 0.2 + i * 0.085], [0.88, 0.34, 0.23 + i * 0.095], [0.82, 0.2, 0.25 + i * 0.09]], [0.042, 0.036, 0], 6, 5, false)])];
  };
  part('braco-e', upper()); part('braco-d', other(upper()));
  part('antebraco-e', lower()); part('antebraco-d', other(lower()));

  const thigh = (): Piece[] => { const g = skinOver(limb([0.25, 0.54, 0], [0.28, 0.26, 0.01], 0.19, 0.15), [0, 0.04, -0.26], [0.52, 0.8, 0.28], 0.13); return [['pelo', g], ...fur('pelo', g, 3, 0.06, 0.18, (p) => p.y > 0.22)]; };
  const shin = (): Piece[] => [['couro', skinOver(floorAt(0.0, melt(0.05, limb([0.28, 0.28, 0.01], [0.28, 0.12, 0.02], 0.13, 0.13), ball([0.29, 0.07, 0.09], [0.165, 0.1, 0.22]))), [0.05, -0.1, -0.24], [0.54, 0.5, 0.42], 0.1)],
    ...[-1, 0, 1].map((i): Piece => ['garra', strand([[0.29 + i * 0.095, 0.075, 0.25], [0.295 + i * 0.105, 0.07, 0.34], [0.295 + i * 0.105, 0.015, 0.4]], [0.036, 0.03, 0], 5, 3, false)])];
  part('coxa-e', thigh()); part('coxa-d', other(thigh()));
  part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}
