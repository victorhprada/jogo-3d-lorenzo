// Senhor Treze, made in code until his sculpted model is ready: thirteen small trolls standing on one another inside a single coat, pretending to be a very tall man.
// `saia` is the lower half of the coat, `tronco` the upper one, with noses and eyes between the buttons. `monte` is what is left when the tower falls: the thirteen of them in a heap, over the empty coat.
import * as THREE from 'three';
import { assemble, ball, bare, dice, hoop, limb, melt, skinOver, strand, type Look, type Point, type Shape } from './sculpt.ts';

const LOOKS = {
  casaco: [0x7a4f33, 0.9, 0], gola: [0x4a2d20, 0.9, 0], ouro: [0xe8b64a, 0.3, 0.7], pele: [0xe9b48e, 0.6, 0], nariz: [0xe0745a, 0.5, 0], pelo: [0xe9e4da, 0.9, 0], sombra: [0x140c0a, 1, 0], olho: [0xffffff, 0.2, 0, 0.25], pupila: [0x10151c, 0.1, 0],
  vermelho: [0xd6322c, 0.85, 0], verde: [0x3f9a56, 0.85, 0], azul: [0x3a72c4, 0.85, 0], amarelo: [0xf0b429, 0.85, 0], bota: [0x2c2422, 0.55, 0.1], chapeu: [0x2a2630, 0.8, 0], prata: [0xdfe6ee, 0.18, 0.9, 0.08], papel: [0xfff6df, 0.9, 0, 0.1],
} satisfies Record<string, Look>;
type Stuff = keyof typeof LOOKS;
type Piece = [stuff: Stuff, geometry: THREE.BufferGeometry];
const WOOL: Stuff[] = ['vermelho', 'verde', 'azul', 'amarelo'];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.36, 0], saia: [0, 0.4, 0], tronco: [0, 1.04, 0], cabeca: [0, 1.86, 0.02], monte: [0, 0, 0],
  'braco-e': [0.24, 1.58, 0], 'antebraco-e': [0.43, 1.32, 0.04], 'coxa-e': [0.1, 0.34, 0], 'canela-e': [0.11, 0.2, 0.01],
};

export function buildTreze() {
  const { model, part, other } = assemble('Treze', LOOKS, JOINTS), roll = dice(13);
  const gem = (r: Point, at: Point, wide = 8, tall = 6) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const eyes = (x: number, y: number, z: number, k = 1, look = 0): Piece[] => [1, -1].flatMap((s): Piece[] => [['olho', gem([0.026 * k, 0.03 * k, 0.014 * k], [x + s * 0.032 * k, y, z], k > 1 ? 9 : 5, k > 1 ? 6 : 4)], ['pupila', gem([0.012 * k, 0.015 * k, 0.008 * k], [x + (s * 0.031 + look * 0.008) * k, y, z + 0.011 * k], k > 1 ? 7 : 4, k > 1 ? 5 : 3)]]);

  // --- One brother, about 45 cm tall, and where to put him. ---
  const brother = (i: number, at: Point, turn: number, tip = 0, roll2 = 0): Piece[] => {
    const wool = WOOL[i % 4], other = WOOL[(i + 1 + (i >> 2)) % 4], up = i % 3 === 0 ? 1 : 0;
    const pieces: Piece[] = [
      [wool, gem([0.115, 0.12, 0.1], [0, 0.14, 0], 6, 4)], ['pele', gem([0.085, 0.08, 0.08], [0, 0.29, 0.01], 6, 5)], ['nariz', gem([0.03, 0.027, 0.034], [0, 0.28, 0.095], 5, 4)], ['pelo', gem([0.068, 0.065, 0.045], [0, 0.23, 0.062], 6, 4)], ...eyes(0, 0.312, 0.078, 0.9, i % 2 ? 1 : -1),
      [other, strand([[0, 0.33, 0], [0.005, 0.41, -0.015], [0.05, 0.47, -0.04], [0.1, 0.44, -0.05]], [0.088, 0.06, 0.032, 0.012], 6, 3)], ['pelo', gem([0.022, 0.022, 0.022], [0.105, 0.435, -0.05], 4, 3)],
      ...[1, -1].flatMap((s): Piece[] => [['bota', gem([0.042, 0.032, 0.062], [s * 0.06, 0.032, 0.05], 5, 3)], [wool, strand([[s * 0.09, 0.2, 0.01], [s * 0.16, up ? 0.27 : 0.15, 0.03], [s * 0.17, up ? 0.37 : 0.1, 0.06]], [0.034, 0.032, 0.028], 4, 1)]]),
    ];
    if (i % 4 === 1) pieces.push(['prata', gem([0.034, 0.045, 0.012], [0.19, 0.24, 0.09], 7, 5)], ['prata', strand([[0.175, 0.07, 0.075], [0.188, 0.2, 0.088]], [0.008, 0.008], 4, 1)]);
    const place = new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(tip, turn, roll2, 'YXZ')), new THREE.Vector3(1.15, 1.15, 1.15));
    return pieces.map(([stuff, g]) => [stuff, g.applyMatrix4(place)]);
  };

  // --- The coat: straight only from far away. ---
  const lumps = (list: [number, number, number, number][]): Shape => melt(0.09, ...list.map(([x, y, z, r]) => ball([x, y, z], [r, 0.2, r * 0.92])));
  const lower = melt(0.08, lumps([[0.05, 0.46, 0.01, 0.27], [-0.06, 0.72, 0.03, 0.25], [0.06, 0.98, -0.01, 0.235]]), limb([0, 0.34, 0], [0, 1.05, 0], 0.25, 0.2));
  const upper = melt(0.08, lumps([[-0.05, 1.18, 0.03, 0.235], [0.05, 1.42, 0, 0.23], [-0.01, 1.62, 0, 0.2]]), limb([0, 1.05, 0], [0, 1.68, 0], 0.21, 0.13), limb([-0.17, 1.6, 0], [0.17, 1.6, 0], 0.1));
  const front = (shape: Shape, x: number, y: number) => { let z = 0.5; while (z > 0 && shape(x, y, z) > 0) z -= 0.004; return z; };
  const peek = (shape: Shape, x: number, y: number, look: number, wool: Stuff): Piece[] => { const z = front(shape, x, y); return [
    ['sombra', gem([0.085, 0.06, 0.02], [x, y, z - 0.006], 10, 4)], ['pele', gem([0.07, 0.05, 0.026], [x, y - 0.004, z - 0.002], 8, 4)], ['nariz', gem([0.033, 0.03, 0.04], [x, y - 0.02, z + 0.034], 6, 5)], ...eyes(x, y + 0.016, z + 0.022, 0.9, look), [wool, strand([[x - 0.075, y + 0.04, z + 0.006], [x, y + 0.064, z + 0.016], [x + 0.075, y + 0.04, z + 0.006]], [0.012, 0.022, 0.012], 5, 3)],
  ]; };
  const buttons = (shape: Shape, ys: number[]): Piece[] => ys.map((y) => ['ouro', bare(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 8).rotateX(Math.PI / 2)).translate(0, y, front(shape, 0, y) + 0.006)]);
  part('quadril', [['gola', gem([0.17, 0.12, 0.16], [0, 0.42, 0])]]);
  part('saia', [
    ['casaco', skinOver((x, y, z) => Math.max(lower(x, y, z), 0.24 - y, y - 1.07), [-0.54, 0.06, -0.52], [0.54, 1.24, 0.52], 0.088)], ['gola', hoop([0.01, 0.25, 0], 0.235, 0.02, 0, 0.94, 16)], ['gola', hoop([0.05, 1.05, -0.01], 0.225, 0.024, 0, 0.92, 16)],
    ...peek(lower, 0.07, 0.6, -1, 'verde'), ...peek(lower, -0.06, 0.86, 1, 'amarelo'), ...buttons(lower, [0.46, 0.73, 1.0]),
    // Two hands that should not be there.
    ...[[0.3, 0.74, 0.08], [-0.31, 0.95, 0.06]].flatMap(([x, y, z]): Piece[] => [['sombra', gem([0.03, 0.045, 0.045], [x * 0.93, y, z], 6, 4)], ['pele', gem([0.034, 0.03, 0.034], [x, y, z], 6, 4)], ...[-1, 0, 1].map((k): Piece => ['pele', gem([0.011, 0.01, 0.026], [x + Math.sign(x) * 0.012, y + k * 0.02, z + 0.034], 4, 3)])]),
  ]);
  part('tronco', [
    ['casaco', skinOver((x, y, z) => Math.max(upper(x, y, z), 1.02 - y), [-0.52, 0.8, -0.48], [0.52, 2.0, 0.5], 0.086)],
    ...peek(upper, 0.05, 1.14, -1, 'azul'), ...peek(upper, -0.05, 1.38, 1, 'vermelho'), ...buttons(upper, [1.26, 1.51]),
    ['gola', strand([[0.02, 1.48, front(upper, 0.02, 1.48)], [0.12, 1.62, 0.16], [0.13, 1.74, 0.04], [0, 1.77, -0.12], [-0.13, 1.74, 0.04], [-0.12, 1.62, 0.16], [-0.02, 1.48, front(upper, -0.02, 1.48)]], [0.02, 0.05, 0.05, 0.05, 0.05, 0.05, 0.02], 5, 11)],
    ['vermelho', gem([0.05, 0.03, 0.022], [0.045, 1.64, 0.19])], ['vermelho', gem([0.05, 0.03, 0.022], [-0.045, 1.64, 0.19])], ['ouro', gem([0.018, 0.02, 0.02], [0, 1.64, 0.2], 6, 5)],
  ]);

  // --- The one on top does the talking. ---
  part('cabeca', [
    ['pele', skinOver(melt(0.04, ball([0, 1.94, 0.02], [0.15, 0.15, 0.14]), ball([0, 1.85, 0.05], [0.125, 0.08, 0.11])), [-0.3, 1.62, -0.28], [0.3, 2.24, 0.32], 0.088)], ['nariz', gem([0.05, 0.045, 0.06], [0, 1.92, 0.18], 8, 6)],
    ...eyes(0, 1.985, 0.142, 1.55), ...[1, -1].flatMap((s): Piece[] => [['pele', gem([0.028, 0.05, 0.035], [s * 0.158, 1.93, 0.02], 6, 5)], ['pelo', strand([[s * 0.02, 2.045, 0.155], [s * 0.06, 2.06, 0.148], [s * 0.105, 2.035, 0.12]], [0.01, 0.016, 0.006], 5, 4)],
      // The moustache is not his: it is tied behind the ears, and it is crooked.
      ['sombra', strand([[0, 1.868 - s * 0.006, 0.182], [s * 0.07, 1.86 - s * 0.012, 0.172], [s * 0.13, 1.885 - s * 0.018, 0.13], [s * 0.155, 1.925 - s * 0.02, 0.12]], [0.022, 0.032, 0.018, 0.003], 6, 6)], ['pelo', strand([[s * 0.12, 1.885, 0.13], [s * 0.165, 1.92, 0.03]], [0.004, 0.004], 4, 2)]]),
    ['nariz', strand([[-0.035, 1.815, 0.152], [0, 1.806, 0.16], [0.04, 1.818, 0.15]], [0.006, 0.01, 0.006], 5, 4)],
    ['chapeu', bare(new THREE.CylinderGeometry(0.25, 0.25, 0.022, 16)).translate(0, 2.07, 0)], ['chapeu', gem([0.165, 0.15, 0.16], [0, 2.09, 0], 11, 5)], ['vermelho', hoop([0, 2.1, 0], 0.158, 0.018, 0, 0.97, 16)],
    // The end of a red cap comes out from under the hat.
    ['vermelho', strand([[-0.1, 2.07, -0.11], [-0.2, 2.03, -0.16], [-0.25, 1.93, -0.17]], [0.05, 0.035, 0.014], 6, 5)], ['pelo', gem([0.034, 0.034, 0.034], [-0.255, 1.905, -0.17], 6, 4)],
  ]);

  const sleeve = (): Piece[] => [['casaco', skinOver(limb([0.22, 1.59, 0], [0.43, 1.32, 0.04], 0.095, 0.085), [-0.02, 1.04, -0.26], [0.7, 1.86, 0.3], 0.08)]];
  const cuff = (): Piece[] => [
    ['casaco', skinOver(limb([0.43, 1.32, 0.04], [0.52, 1.1, 0.1], 0.08, 0.085), [0.18, 0.84, -0.18], [0.78, 1.56, 0.38], 0.08)], ['gola', bare(new THREE.TorusGeometry(0.085, 0.02, 4, 9).rotateX(Math.PI / 2 - 0.3).rotateZ(0.35)).translate(0.525, 1.09, 0.103)],
    ['pele', gem([0.05, 0.055, 0.055], [0.545, 1.025, 0.125], 7, 5)], ...[-1, 0, 1].map((k): Piece => ['pele', strand([[0.555, 1.0, 0.125 + k * 0.03], [0.56, 0.955, 0.14 + k * 0.032]], [0.018, 0.013], 4, 1)]),
  ];
  // His badge is a ladle; his papers are blank.
  const ladle: Piece[] = [['prata', strand([[0.55, 0.86, 0.15], [0.55, 1.1, 0.16], [0.55, 1.5, 0.17], [0.55, 1.57, 0.13]], [0.014, 0.014, 0.012, 0.008], 5, 5)], ['prata', bare(new THREE.SphereGeometry(0.1, 10, 4, 0, 6.3, 1.5, 1.7)).translate(0.55, 0.85, 0.21)], ['prata', hoop([0.55, 0.855, 0.21], 0.1, 0.009, 0, 1, 10)]];
  const board: Piece[] = [['gola', bare(new THREE.BoxGeometry(0.2, 0.27, 0.014)).rotateX(-0.25).translate(0.56, 0.99, 0.205)], ['papel', bare(new THREE.BoxGeometry(0.17, 0.225, 0.012)).rotateX(-0.25).translate(0.56, 0.985, 0.217)], ['ouro', bare(new THREE.BoxGeometry(0.07, 0.024, 0.024)).translate(0.56, 1.115, 0.185)]];
  part('braco-e', sleeve()); part('braco-d', other(sleeve())); part('antebraco-e', [...cuff(), ...board]); part('antebraco-d', other([...cuff(), ...ladle]));
  const thigh = (): Piece[] => [['verde', strand([[0.1, 0.38, 0], [0.11, 0.19, 0.01]], [0.075, 0.065], 8, 2)]];
  const boot = (): Piece[] => [['bota', strand([[0.11, 0.22, 0.01], [0.11, 0.07, 0.0]], [0.075, 0.07], 7, 1)], ['bota', gem([0.075, 0.055, 0.13], [0.115, 0.055, 0.065], 7, 5)], ['pelo', hoop([0.11, 0.215, 0.01], 0.07, 0.02, 0, 1, 8)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', boot()); part('canela-d', other(boot()));

  // --- The heap. ---
  const heap: Piece[] = [], ring = (n: number, r: number, y: number, first: number, tip: number) => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + first; heap.push(...brother(heapOf++, [Math.sin(a) * r, y, Math.cos(a) * r], a + roll(-0.4, 0.4), tip * roll(0.5, 1.2), roll(-0.35, 0.35))); } };
  let heapOf = 0;
  ring(7, 0.42, 0.0, 0.2, -0.25); ring(4, 0.24, 0.34, 0.5, -0.3); ring(1, 0.05, 0.62, 0.1, 0); heap.push(...brother(heapOf, [0.62, 0.02, 0.5], 0.7, 0, 0));
  part('monte', [...heap,
    ['casaco', skinOver((x, y, z) => Math.max(Math.hypot(x, z) - 0.72 - Math.sin(Math.atan2(x, z) * 5) * 0.09, Math.abs(y - 0.02 - Math.sin(x * 9) * Math.cos(z * 8) * 0.02) - 0.035), [-0.96, -0.2, -0.96], [0.96, 0.24, 0.96], 0.125)],
    ['chapeu', bare(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 10)).rotateZ(0.3).translate(-0.66, 0.12, 0.46)], ['chapeu', gem([0.15, 0.14, 0.15], [-0.69, 0.16, 0.46], 8, 5)], ['prata', strand([[0.2, 0.06, 0.78], [0.55, 0.07, 0.86]], [0.014, 0.014], 5, 2)], ['prata', gem([0.09, 0.05, 0.09], [0.14, 0.06, 0.76], 7, 5)],
  ]);
  return model;
}
