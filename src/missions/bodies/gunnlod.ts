// Gunnlöð, made in code like thrym.ts until her sculpted model is ready: a tall giantess with golden braids down to her knees and a dress the colour of honey, who has kept a promise for a very long time.
// `saia` is the skirt, `trancas` the two braids and `capa` the shawl on her back. buildPots() makes the three pots that float around her, told apart by their shape.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { assemble, ball, bare, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  pele: [0xe6b48e, 0.6, 0], cabelo: [0xf0b83c, 0.5, 0.05], mecha: [0xffd876, 0.5, 0.05], mel: [0xd98a1e, 0.75, 0], claro: [0xffd48a, 0.8, 0], bordado: [0x8a3b2a, 0.8, 0], xale: [0x5d7f8f, 0.9, 0], ouro: [0xf2c558, 0.28, 0.9],
  olho: [0xfffdf6, 0.2, 0], iris: [0x4a86b8, 0.2, 0], pupila: [0x17171f, 0.1, 0], boca: [0xb8504a, 0.45, 0], sapato: [0x6b3a24, 0.6, 0], pedra: [0xff9a2e, 0.1, 0.1, 0.8],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 1.0, 0], tronco: [0, 1.06, 0], cabeca: [0, 1.6, 0.01], saia: [0, 1.04, 0], capa: [0, 1.46, -0.1], trancas: [0, 1.62, 0.03],
  'braco-e': [0.2, 1.43, 0], 'antebraco-e': [0.3, 1.15, 0], 'coxa-e': [0.1, 0.94, 0], 'canela-e': [0.11, 0.5, 0.01],
};

export function buildGunnlod() {
  const { model, part, other } = assemble('Gunnlod', LOOKS, JOINTS);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const ring = (r: number, thick: number, at: Point, flat = 0.8, sides = 5, steps = 22) => bare(new THREE.TorusGeometry(r, thick, sides, steps).rotateX(Math.PI / 2).scale(1, 1, flat)).translate(...at);

  part('quadril', [['mel', skinOver(ball([0, 1.0, 0], [0.2, 0.14, 0.16]), [-0.3, 0.78, -0.26], [0.3, 1.22, 0.26], 0.075)]]);
  const bust = melt(0.05, ball([0, 1.16, 0], [0.155, 0.16, 0.115]), ball([0, 1.35, 0.005], [0.19, 0.15, 0.125]));
  part('tronco', [
    ['mel', skinOver(bust, [-0.3, 0.92, -0.22], [0.3, 1.58, 0.22], 0.06)], ['pele', skinOver(melt(0.03, limb([0, 1.44, 0], [0, 1.6, 0.012], 0.075, 0.058), ball([0, 1.455, 0.02], [0.13, 0.055, 0.1])), [-0.2, 1.34, -0.14], [0.2, 1.7, 0.18], 0.05)],
    ['ouro', ring(0.163, 0.02, [0, 1.09, 0])], ['ouro', gem([0.05, 0.055, 0.025], [0, 1.085, 0.135], 10, 6)], ['pedra', gem([0.028, 0.032, 0.02], [0, 1.085, 0.155], 8, 6)],
    ['bordado', strand([[-0.13, 1.49, 0.07], [-0.07, 1.42, 0.125], [0, 1.395, 0.14], [0.07, 1.42, 0.125], [0.13, 1.49, 0.07]], [0.018, 0.018, 0.018, 0.018, 0.018], 5, 10)],
    ...[0, 1, 2].map((i): Piece => ['ouro', gem([0.014, 0.014, 0.01], [0, 1.33 - i * 0.065, 0.13 - i * 0.006], 6, 4)]),
    // The key to nothing: she never locked the pots, she only promised.
    ['ouro', strand([[-0.09, 1.47, 0.09], [-0.05, 1.3, 0.14], [-0.05, 1.2, 0.135]], [0.007, 0.007, 0.007], 4, 6)], ['ouro', bare(new THREE.TorusGeometry(0.026, 0.008, 5, 12)).translate(-0.05, 1.175, 0.137)], ['ouro', bare(new THREE.BoxGeometry(0.014, 0.075, 0.012)).translate(-0.05, 1.115, 0.139)],
  ]);
  // --- The dress: folds, two bands of embroidery and a pale apron. ---
  const wide = (w: number) => 0.165 + w * 0.2 + w ** 3 * 0.06, fold = (a: number, w: number) => 1 + Math.sin(a * 9) * 0.05 * w;
  const band = (from: number, to: number, out: number): THREE.BufferGeometry => sheet((u, w) => { const a = u * Math.PI * 2, k = from + (to - from) * w, r = (wide(k) + out) * fold(a, k); return [Math.sin(a) * r, 1.08 - k * 1.02, Math.cos(a) * r * 0.86]; }, 40, 1, 0.012);
  part('saia', [
    ['mel', sheet((u, w) => { const a = u * Math.PI * 2, r = wide(w) * fold(a, w); return [Math.sin(a) * r, 1.08 - w * 1.02, Math.cos(a) * r * 0.86]; }, 40, 9, 0.02)], ['bordado', band(0.9, 0.97, 0.008)], ['claro', band(0.8, 0.84, 0.008)],
    ['claro', sheet((u, w) => { const a = (u - 0.5) * 1.15, k = w * 0.76, r = (wide(k) + 0.014) * fold(a, k); return [Math.sin(a) * r, 1.08 - k * 1.02, Math.cos(a) * r * 0.86]; }, 9, 6, 0.012)], ['bordado', sheet((u, w) => { const a = (u - 0.5) * 1.15, k = 0.67 + w * 0.05, r = (wide(k) + 0.022) * fold(a, k); return [Math.sin(a) * r, 1.08 - k * 1.02, Math.cos(a) * r * 0.86]; }, 9, 1, 0.012)],
  ]);
  part('capa', [['xale', sheet((u, w) => { const a = (u - 0.5) * 2.7, r = 0.2 + w * 0.1; return [Math.sin(a) * r * (1.1 - w * 0.1), 1.51 - w * (0.5 - Math.abs(u - 0.5) * 0.5) - Math.abs(Math.sin(u * 40)) * 0.02 * w, -Math.cos(a) * r * 0.72 + 0.01]; }, 22, 5, 0.022)]]);

  const skull = melt(0.03, ball([0, 1.775, 0.02], [0.13, 0.145, 0.13]), ball([0, 1.68, 0.045], [0.088, 0.07, 0.085]));
  part('cabeca', [
    ['pele', skinOver(skull, [-0.2, 1.56, -0.18], [0.2, 1.98, 0.22], 0.045)], ['pele', strand([[0, 1.78, 0.15], [0, 1.74, 0.178], [0, 1.725, 0.15]], [0.011, 0.018, 0.013], 5, 4)],
    ['boca', gem([0.034, 0.016, 0.014], [0, 1.685, 0.133], 10, 5)], ['boca', gem([0.024, 0.013, 0.013], [0, 1.673, 0.132], 8, 5)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.034, 0.03, 0.014], [s * 0.055, 1.785, 0.135])], ['iris', gem([0.019, 0.022, 0.008], [s * 0.053, 1.783, 0.146], 9, 6)], ['pupila', gem([0.01, 0.012, 0.005], [s * 0.053, 1.783, 0.153], 7, 5)],
      ['pupila', strand([[s * 0.02, 1.806, 0.146], [s * 0.057, 1.82, 0.143], [s * 0.1, 1.8, 0.114]], [0.005, 0.009, 0.004], 4, 5)], ['mecha', strand([[s * 0.02, 1.848, 0.143], [s * 0.06, 1.862, 0.135], [s * 0.105, 1.84, 0.105]], [0.008, 0.011, 0.004], 4, 5)],
      ['pele', gem([0.02, 0.034, 0.022], [s * 0.135, 1.76, 0.01], 7, 5)], ['ouro', gem([0.013, 0.024, 0.013], [s * 0.142, 1.705, 0.02], 7, 5)],
      ['cabelo', strand([[s * 0.005, 1.925, 0.06], [s * 0.085, 1.88, 0.115], [s * 0.145, 1.79, 0.07], [s * 0.14, 1.68, 0.0]], [0.03, 0.045, 0.04, 0.035], 6, 9)],
    ]),
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.785, -0.005], [0.16, 0.172, 0.158])(x, y, z), z - 0.05 - (y - 1.83) * 0.8), [-0.23, 1.54, -0.23], [0.23, 2.02, 0.2], 0.055)],
    // A band across the forehead, with three small bells.
    ['ouro', strand([[-0.155, 1.86, 0.02], [-0.1, 1.875, 0.115], [0, 1.885, 0.155], [0.1, 1.875, 0.115], [0.155, 1.86, 0.02]], [0.012, 0.013, 0.014, 0.013, 0.012], 5, 12)], ...[-1, 0, 1].map((i): Piece => ['pedra', gem([0.018, 0.022, 0.014], [i * 0.075, 1.862 - Math.abs(i) * 0.008, 0.158 - Math.abs(i) * 0.024], 7, 5)]),
  ]);
  // --- The braids: knot over knot, to the knees. ---
  part('trancas', [1, -1].flatMap((s): Piece[] => {
    const at = (t: number): Point => [s * (0.15 + Math.sin(t * 2.4) * 0.05), 1.66 - t * 1.0, 0.03 + Math.sin(Math.min(1, t * 2.2) * Math.PI / 2) * 0.15 + t * 0.09];
    return [
      ...Array.from({ length: 11 }, (_, i): Piece => { const [x, y, z] = at(i / 11 + 0.03), k = 1 - i * 0.03; return [i % 2 ? 'mecha' : 'cabelo', bare(new THREE.SphereGeometry(1, 8, 5)).scale(0.056 * k, 0.062, 0.05 * k).rotateZ(i % 2 ? 0.5 : -0.5).translate(x, y, z)]; }),
      ['ouro', bare(new THREE.TorusGeometry(0.036, 0.014, 5, 12).rotateX(Math.PI / 2)).translate(...at(1.0))], ['cabelo', strand([at(1.0), at(1.08), at(1.16)], [0.036, 0.045, 0.004], 6, 4)],
    ];
  }));

  const upper = (): Piece[] => [['mel', skinOver(melt(0.03, ball([0.21, 1.41, 0], [0.085, 0.085, 0.08]), limb([0.21, 1.41, 0], [0.3, 1.16, 0], 0.066, 0.05)), [0.06, 1.02, -0.15], [0.42, 1.56, 0.15], 0.055)], ['bordado', bare(new THREE.TorusGeometry(0.056, 0.013, 5, 14).rotateX(Math.PI / 2).rotateZ(0.35)).translate(0.29, 1.19, 0)]];
  const lower = (): Piece[] => [
    ['claro', sheet((u, w) => { const a = u * Math.PI * 2, r = 0.05 + w * w * 0.06; return [0.302 + w * 0.045 + Math.cos(a) * r, 1.17 - w * 0.26 - (Math.cos(a) < 0 ? 0 : 0.03 * w), Math.sin(a) * r + w * 0.02]; }, 14, 4, 0.012)], // a bell sleeve
    ['pele', skinOver(melt(0.02, limb([0.302, 1.15, 0], [0.352, 0.89, 0.03], 0.046, 0.033), ball([0.362, 0.825, 0.035], [0.035, 0.055, 0.025])), [0.18, 0.7, -0.1], [0.46, 1.24, 0.14], 0.042)], ['ouro', bare(new THREE.TorusGeometry(0.04, 0.012, 5, 12).rotateX(Math.PI / 2)).translate(0.348, 0.905, 0.028)],
    ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.363, 0.8, 0.035 + i * 0.019], [0.368, 0.745, 0.042 + i * 0.024]], [0.014, 0.009], 4, 2)]),
  ];
  part('braco-e', upper()); part('braco-d', other(upper())); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  const thigh = (): Piece[] => [['mel', strand([[0.1, 0.94, 0], [0.11, 0.5, 0.01]], [0.09, 0.06], 6, 3)]];
  const shin = (): Piece[] => [['pele', strand([[0.11, 0.52, 0.01], [0.11, 0.1, 0]], [0.058, 0.04], 6, 3)], ['sapato', skinOver(floorAt(0, melt(0.02, ball([0.112, 0.045, 0.06], [0.06, 0.055, 0.12]), ball([0.11, 0.08, -0.01], [0.052, 0.06, 0.055]))), [-0.02, -0.09, -0.16], [0.25, 0.22, 0.28], 0.05)], ['ouro', gem([0.022, 0.014, 0.022], [0.112, 0.098, 0.1], 7, 4)]];
  part('coxa-e', thigh()); part('coxa-d', other(thigh())); part('canela-e', shin()); part('canela-d', other(shin()));
  return model;
}

/** The pots, in real metres around their middle: a tall one, a round one with two handles and a flat one with a lid. */
export function buildPots() {
  const paint = (geometry: THREE.BufferGeometry, hex: number, honey = Infinity) => {
    const at = geometry.getAttribute('position'), color = new Float32Array(at.count * 3), body = new THREE.Color(hex), drip = new THREE.Color(0xffa91f);
    for (let i = 0; i < at.count; i++) { const a = Math.atan2(at.getX(i), at.getZ(i)); (at.getY(i) > honey - Math.max(0, Math.sin(a * 5)) * 0.35 ? drip : body).toArray(color, i * 3); }
    return geometry.setAttribute('color', new THREE.BufferAttribute(color, 3));
  };
  const turned = (line: [number, number][]) => new THREE.LatheGeometry(new THREE.SplineCurve(line.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(26), 28);
  const hoop = (r: number, y: number, thick = 0.05) => new THREE.TorusGeometry(r, thick, 6, 28).rotateX(Math.PI / 2).translate(0, y, 0);
  const handle = (x: number, y: number, r: number) => new THREE.TorusGeometry(r, 0.09, 7, 16, Math.PI * 1.1).rotateZ(x > 0 ? -Math.PI * 0.55 : Math.PI * 0.45).translate(x, y, 0);
  return [
    mergeGeometries([paint(turned([[0.02, -1.25], [0.42, -1.25], [0.62, -0.5], [0.5, 0.35], [0.24, 0.85], [0.26, 1.1], [0.42, 1.3], [0.36, 1.26], [0.16, 0.9]]), 0xc4562e, 0.95), paint(hoop(0.61, -0.45), 0xffe2a4), paint(hoop(0.54, 0.15), 0xffe2a4), paint(handle(0.42, 0.72, 0.3), 0xc4562e)])!,
    mergeGeometries([paint(turned([[0.02, -0.92], [0.5, -0.9], [1.02, -0.2], [0.92, 0.4], [0.5, 0.76], [0.55, 0.95], [0.62, 1.0], [0.52, 0.95], [0.4, 0.7]]), 0x3b78a8, 0.68), paint(hoop(1.03, -0.12, 0.06), 0xf2ead6), paint(handle(0.95, 0.42, 0.3), 0x3b78a8), paint(handle(-0.95, 0.42, 0.3), 0x3b78a8)])!,
    mergeGeometries([paint(turned([[0.02, -0.42], [0.8, -0.42], [1.35, 0.0], [1.4, 0.2], [1.25, 0.28], [0.8, 0.4], [0.3, 0.5], [0.02, 0.52]]), 0x4d8f52, 0.27), paint(hoop(1.4, 0.16, 0.07), 0xf2ead6), paint(new THREE.SphereGeometry(0.2, 12, 8).translate(0, 0.66, 0), 0xf2ead6)])!,
  ];
}
