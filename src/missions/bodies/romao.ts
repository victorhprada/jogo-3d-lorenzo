// Two boys, made in code like thrym.ts until their sculpted models are ready.
// Romãozinho never grows up: barefoot, freckled, in a patched shirt, with a slingshot in his hand and a red cap far too big for him. `gorro` is the cap, which the game takes off his head.
// The Saci stands on his one leg, with a wide sieve in his hands and no cap at all. He comes in three dimensions for the first time: a bright and handsome boy, never a joke. `presente-d` is the red cap, once it is in his hand.
import * as THREE from 'three';
import { assemble, ball, bare, dice, facets, floorAt, limb, melt, sheet, skinOver, strand, type Look, type Point } from './sculpt.ts';

const SHARED = {
  olho: [0xfffdf6, 0.2, 0], pupila: [0x120d0c, 0.1, 0], dente: [0xfff8ea, 0.3, 0], gorro: [0xd8202c, 0.85, 0], dobra: [0xa8141f, 0.9, 0], pau: [0x8a5a30, 0.75, 0], palha: [0xe0bd74, 0.9, 0],
} satisfies Record<string, Look>;
const BOY = { ...SHARED, pele: [0xb9784c, 0.6, 0], cabelo: [0x4a2a18, 0.8, 0], iris: [0x4f7a34, 0.2, 0], boca: [0x8a3630, 0.5, 0], camisa: [0xf2b632, 0.9, 0], calca: [0x3f6fa8, 0.9, 0], remendo: [0xe0644a, 0.9, 0], elastico: [0x3a2f2c, 0.6, 0] } satisfies Record<string, Look>;
const SACI = { ...SHARED, pele: [0x5a3524, 0.5, 0], cabelo: [0x17100e, 0.95, 0], iris: [0x3a2114, 0.2, 0], boca: [0x7c3433, 0.5, 0], camisa: [0xf4ecd8, 0.9, 0], calca: [0xd8202c, 0.85, 0], remendo: [0x2f9a5c, 0.9, 0], elastico: [0x2f9a5c, 0.8, 0] } satisfies Record<string, Look>;
type Stuff = keyof typeof BOY;
type Piece = [stuff: Stuff, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.76, 0], tronco: [0, 0.8, 0], cabeca: [0, 1.32, 0.01], gorro: [0, 1.76, -0.02], peneira: [0, 1.0, 0.34],
  'braco-e': [0.2, 1.21, 0], 'antebraco-e': [0.3, 0.97, 0], 'presente-d': [-0.36, 0.72, 0.05], 'coxa-e': [0.09, 0.7, 0], 'canela-e': [0.1, 0.4, 0.01],
};
const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);

/** Their heads sit a little lower than they were drawn. */
const sunk = (pieces: Piece[]): Piece[] => pieces.map(([stuff, g]) => [stuff, g.translate(0, -0.065, 0)]);
/** The floppy cap: a band and a bag that falls to one side. big: how much too large it is. */
const cap = (big: number, [x, y, z]: Point): Piece[] => [
  ['gorro', skinOver(melt(0.09, ball([x, y + 0.05, z], [0.24 * big, 0.17, 0.24 * big]), limb([x, y + 0.13, z - 0.02], [x + 0.2, y + 0.3, z - 0.08], 0.15, 0.1), limb([x + 0.2, y + 0.3, z - 0.08], [x + 0.36, y + 0.12, z - 0.1], 0.1, 0.035)), [x - 0.36, y - 0.18, z - 0.38], [x + 0.5, y + 0.5, z + 0.36], 0.072)],
  ['dobra', bare(new THREE.TorusGeometry(0.232 * big, 0.044, 7, 22).rotateX(Math.PI / 2 - 0.06)).translate(x, y - 0.03, z)],
];
/** The face both boys share the shape of; what makes them different comes in `own`. */
const face = (own: { brow: number; smile: number; ears: number }): Piece[] => {
  const skull = melt(0.05, ball([0, 1.62, 0.0], [0.215, 0.22, 0.215]), ball([0, 1.52, 0.06], [0.165, 0.13, 0.15])), { smile: w } = own;
  return [
    ['pele', skinOver(skull, [-0.3, 1.34, -0.3], [0.3, 1.92, 0.3], 0.062)], ['pele', gem([0.034, 0.028, 0.034], [0, 1.578, 0.222], 9, 6)],
    // A wide smile, with the teeth in it.
    ['boca', sheet((u, v) => { const a = (u - 0.5) * 2; return [a * w, 1.505 + a * a * 0.035 - v * 0.055 * (1 - a * a), 0.212 - a * a * w * 0.42 - v * 0.004]; }, 12, 2, 0.01)],
    ['dente', sheet((u, v) => { const a = (u - 0.5) * 1.7; return [a * w, 1.503 + a * a * 0.035 - v * 0.024 * (1 - a * a), 0.22 - a * a * w * 0.42]; }, 10, 1, 0.008)],
    ...[1, -1].flatMap((s): Piece[] => [
      ['olho', gem([0.05, 0.058, 0.024], [s * 0.083, 1.638, 0.19], 12, 8)], ['iris', gem([0.03, 0.036, 0.012], [s * 0.08, 1.636, 0.209], 10, 7)], ['pupila', gem([0.017, 0.022, 0.007], [s * 0.08, 1.636, 0.219], 8, 6)], ['olho', gem([0.007, 0.008, 0.004], [s * 0.08 + 0.009, 1.65, 0.225], 6, 4)],
      ['pupila', strand([[s * 0.03, 1.688, 0.206], [s * 0.085, 1.703, 0.204], [s * 0.138, 1.675, 0.165]], [0.006, 0.01, 0.004], 4, 5)],
      ['cabelo', strand([[s * 0.035, 1.728 - own.brow * 0.02, 0.204], [s * 0.09, 1.75, 0.193], [s * 0.15, 1.725 + own.brow * 0.02, 0.145]], [0.012, 0.018, 0.006], 5, 5)],
      ['pele', gem([0.024, 0.052 * own.ears, 0.036 * own.ears], [s * 0.218, 1.6, -0.005], 9, 6)],
    ]),
  ];
};
const trunk = melt(0.05, ball([0, 0.92, 0], [0.15, 0.15, 0.125]), ball([0, 1.13, 0], [0.175, 0.15, 0.125]));
const shirt = (long: number): Piece[] => [
  ['pele', strand([[0, 1.2, 0], [0, 1.4, 0.01]], [0.075, 0.066], 9, 2)], ['camisa', skinOver(trunk, [-0.26, 0.7, -0.22], [0.26, 1.36, 0.22], 0.056)],
  ['camisa', sheet((u, w) => { const a = u * Math.PI * 2, r = 0.155 + w * 0.03 + Math.sin(a * 6) * 0.008 * w; return [Math.sin(a) * r, 0.9 - w * long, Math.cos(a) * r * 0.86]; }, 22, 2, 0.015)], ['camisa', bare(new THREE.TorusGeometry(0.083, 0.018, 5, 16).rotateX(Math.PI / 2)).translate(0, 1.268, 0)],
];
const hand = (): Piece[] => [['pele', gem([0.034, 0.05, 0.045], [0.356, 0.725, 0.045], 9, 6)], ...[-1, 0, 1].map((i): Piece => ['pele', strand([[0.358, 0.695, 0.045 + i * 0.024], [0.352, 0.64, 0.062 + i * 0.024]], [0.015, 0.011], 5, 2)]), ['pele', strand([[0.345, 0.73, 0.08], [0.325, 0.69, 0.105]], [0.015, 0.011], 5, 2)]];
const upper = (sleeve: boolean): Piece[] => [
  ['pele', skinOver(melt(0.02, ball([0.2, 1.205, 0], [0.062, 0.062, 0.06]), limb([0.21, 1.2, 0], [0.3, 0.97, 0], 0.052, 0.044)), [0.08, 0.86, -0.12], [0.42, 1.33, 0.12], 0.05)],
  ...(sleeve ? [['camisa', strand([[0.165, 1.235, 0], [0.215, 1.17, 0], [0.262, 1.075, 0]], [0.066, 0.082, 0.086], 11, 4)] as Piece] : [['camisa', gem([0.07, 0.045, 0.075], [0.178, 1.235, 0], 10, 6)] as Piece]),
];
const lower = (): Piece[] => [['pele', strand([[0.3, 0.98, 0], [0.33, 0.86, 0.02], [0.355, 0.75, 0.04]], [0.045, 0.043, 0.032], 9, 4)], ...hand()];
const shin = (x: number): Piece[] => [['pele', strand([[x, 0.42, 0.01], [x, 0.27, -0.005], [x, 0.08, 0]], [0.054, 0.056, 0.037], 9, 5)], ['pele', skinOver(floorAt(0, melt(0.02, ball([x, 0.036, 0.065], [0.055, 0.045, 0.105]), ball([x, 0.06, -0.01], [0.044, 0.055, 0.047]))), [x - 0.11, -0.1, -0.13], [x + 0.11, 0.2, 0.26], 0.047)], ...[-1.5, -0.5, 0.5, 1.5].map((i): Piece => ['pele', gem([0.016, 0.016, 0.02], [x + i * 0.027, 0.02, 0.163 - Math.abs(i) * 0.008], 6, 4)])];

export function buildRomao() {
  const { model, part, other } = assemble('Romao', BOY, JOINTS), roll = dice(17);
  part('quadril', [['calca', skinOver(ball([0, 0.75, 0], [0.165, 0.11, 0.135]), [-0.26, 0.56, -0.22], [0.26, 0.94, 0.22], 0.06)]]);
  part('tronco', [
    ...shirt(0.16),
    ...([[0.075, 1.0, 0.145, 0.2], [-0.09, 0.86, 0.145, -0.3]] as const).flatMap(([x, y, z, turn]): Piece[] => [['remendo', facets(new THREE.BoxGeometry(0.09, 0.085, 0.014)).rotateZ(turn).rotateY(x * 3).translate(x, y, z)], ...[-1, 0, 1].map((i): Piece => ['dente', facets(new THREE.BoxGeometry(0.006, 0.026, 0.008)).rotateZ(turn).translate(x + i * 0.026, y + 0.045 + i * turn * 0.026, z + 0.008)])]),
    // One strap, and the string he keeps for later.
    ['elastico', strand([[0.12, 0.82, 0.12], [0.1, 1.02, 0.145], [0.115, 1.2, 0.09], [0.11, 1.27, 0], [0.1, 1.1, -0.13], [0.09, 0.82, -0.12]], [0.014, 0.014], 4, 14)], ['remendo', gem([0.02, 0.02, 0.01], [0.118, 0.84, 0.138], 7, 5)],
  ]);
  part('cabeca', sunk([
    ...face({ brow: 1, smile: 0.105, ears: 1.25 }),
    ...[1, -1].flatMap((s) => [[0.075, 1.575], [0.105, 1.592], [0.1, 1.56]].map(([x, y]): Piece => ['boca', gem([0.0075, 0.0075, 0.004], [s * x, y, 0.213 - x * 0.35], 5, 3)])), ['boca', facets(new THREE.BoxGeometry(0.02, 0.026, 0.014)).translate(0.018, 1.489, 0.216)], // a tooth is missing
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.645, -0.02], [0.235, 0.228, 0.23])(x, y, z), z - 0.06 - (y - 1.72) * 0.9), [-0.31, 1.36, -0.32], [0.31, 1.95, 0.26], 0.068)],
    ...Array.from({ length: 15 }, (_, i): Piece => { const a = i < 6 ? (i - 2.5) * 0.3 : 1.35 + (i - 6) * 0.45, high = i < 6 ? 1.79 : 1.58, r = 0.215, s = Math.sin(a), c = Math.cos(a), out = 1.22 + roll() * 0.2; return ['cabelo', strand([[s * r * 0.92, high + 0.03, c * r * 0.92], [s * r * out, high - 0.02, c * r * out * 0.98], [s * r * out + (roll() - 0.5) * 0.05, high - 0.1, c * r * (i < 6 ? 1.08 : out)]], [0.036, 0.03, 0.002], 5, 4)]; }),
  ]));
  part('gorro', sunk(cap(1.12, [0, 1.79, -0.01])));
  part('braco-e', upper(true)); part('braco-d', other(upper(true))); part('antebraco-e', lower());
  // The slingshot: a fork of wood, two rubber bands and a bit of leather.
  part('antebraco-d', [...other(lower()), ['pau', strand([[-0.35, 0.67, 0.07], [-0.35, 0.73, 0.16], [-0.35, 0.76, 0.21]], [0.017, 0.018, 0.018], 6, 4)], ...[1, -1].flatMap((s): Piece[] => [['pau', strand([[-0.35, 0.75, 0.2], [-0.35 + s * 0.045, 0.79, 0.24], [-0.35 + s * 0.055, 0.86, 0.29]], [0.017, 0.016, 0.014], 6, 5)], ['elastico', strand([[-0.35 + s * 0.055, 0.85, 0.283], [-0.35 + s * 0.03, 0.75, 0.3], [-0.35, 0.68, 0.29]], [0.006, 0.006], 4, 5)]]), ['remendo', gem([0.02, 0.014, 0.012], [-0.35, 0.675, 0.29], 6, 4)]]);
  const thigh = (): Piece[] => [['calca', strand([[0.085, 0.75, 0], [0.095, 0.56, 0.005], [0.1, 0.43, 0.01]], [0.092, 0.088, 0.09], 11, 4)], ['calca', bare(new THREE.TorusGeometry(0.084, 0.016, 5, 16).rotateX(Math.PI / 2)).translate(0.1, 0.44, 0.01)], ['pele', strand([[0.1, 0.52, 0.01], [0.1, 0.39, 0.01]], [0.058, 0.054], 8, 2)]];
  part('coxa-e', thigh()); part('coxa-d', [...other(thigh()), ['remendo', facets(new THREE.BoxGeometry(0.07, 0.065, 0.014)).rotateZ(0.2).translate(-0.095, 0.55, 0.088)]]);
  part('canela-e', shin(0.1)); part('canela-d', other(shin(0.1)));
  return model;
}

export function buildSaci() {
  const { model, part, other } = assemble('Saci', SACI, { ...JOINTS, 'coxa-e': [0.035, 0.7, 0], 'canela-e': [0.03, 0.4, 0.01] });
  // The other leg of his shorts is sewn up, with a stitch in green.
  part('quadril', [['calca', skinOver(melt(0.05, ball([0, 0.75, 0], [0.165, 0.115, 0.135]), ball([-0.085, 0.68, 0], [0.07, 0.06, 0.08])), [-0.28, 0.5, -0.24], [0.28, 0.96, 0.24], 0.06)], ['remendo', strand([[-0.13, 0.655, 0.05], [-0.09, 0.625, 0.055], [-0.05, 0.64, 0.055]], [0.009, 0.009], 4, 4)]]);
  part('tronco', [...shirt(0.1), ['elastico', bare(new THREE.TorusGeometry(0.163, 0.022, 5, 22).rotateX(Math.PI / 2).scale(1, 1, 0.86)).translate(0, 0.8, 0)], ...[1, -1].map((s): Piece => ['elastico', strand([[s * 0.02, 0.8, 0.145], [s * 0.05, 0.73, 0.17], [s * 0.035, 0.67, 0.165]], [0.011, 0.014, 0.008], 5, 4)])]);
  part('cabeca', sunk([
    ...face({ brow: -0.6, smile: 0.12, ears: 1 }),
    // Short curls, close to each other.
    ['cabelo', skinOver((x, y, z) => Math.max(ball([0, 1.655, -0.02], [0.226, 0.218, 0.226])(x, y, z), z - 0.085 - (y - 1.76) * 1.3), [-0.3, 1.38, -0.31], [0.3, 1.94, 0.27], 0.068)],
    ...Array.from({ length: 58 }, (_, i): Piece[] => { const y = 1 - (i + 0.5) / 58 * 1.25, a = i * 2.4, r = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.cos(a) * r; return z > 0.28 + y * 0.52 || y < -0.05 && z > -0.1 ? [] : [['cabelo', facets(new THREE.IcosahedronGeometry(0.043, 0)).translate(Math.sin(a) * r * 0.212, 1.655 + y * 0.207, -0.02 + z * 0.212)]]; }).flat(),
  ]));
  part('braco-e', upper(false)); part('braco-d', other(upper(false))); part('antebraco-e', lower()); part('antebraco-d', other(lower()));
  part('presente-d', cap(1, [-0.36, 0.6, 0.12]));
  // The sieve: a hoop of wood and a net of straw, flat, held in front of him.
  part('peneira', [
    ['pau', bare(new THREE.TorusGeometry(0.36, 0.026, 6, 32).rotateX(Math.PI / 2).scale(1, 2, 1)).translate(0, 1.0, 0.36)],
    ...Array.from({ length: 9 }, (_, i) => { const u = (i - 4) * 0.078, w = Math.sqrt(0.345 ** 2 - u * u); return [['palha', facets(new THREE.BoxGeometry(0.03, 0.008, w * 2)).translate(u, 0.985, 0.36)], ['palha', facets(new THREE.BoxGeometry(w * 2, 0.008, 0.03)).translate(0, 0.991, 0.36 + u)]] as Piece[]; }).flat(),
  ]);
  part('coxa-e', [['calca', strand([[0.03, 0.76, 0], [0.035, 0.56, 0.005], [0.03, 0.44, 0.01]], [0.108, 0.098, 0.096], 12, 4)], ['calca', bare(new THREE.TorusGeometry(0.09, 0.016, 5, 16).rotateX(Math.PI / 2)).translate(0.03, 0.45, 0.01)], ['pele', strand([[0.03, 0.52, 0.01], [0.03, 0.39, 0.01]], [0.062, 0.057], 9, 2)]]);
  part('canela-e', shin(0.03));
  return model;
}

/** The whirlwind he runs in: five bands of dust round and round, wider at the top. 1 m wide at the ground, 5 m tall. */
export const buildWhirl = () => [0, 1, 2, 3, 4].map((n) => {
  const line = Array.from({ length: 22 }, (_, i): Point => { const t = i / 21, a = n * 1.257 + t * 7.5, r = 0.55 + t ** 1.4 * 2.1; return [Math.sin(a) * r, 0.15 + t * 5, Math.cos(a) * r]; });
  return strand(line, Array.from({ length: 8 }, (_, i) => 0.05 + Math.sin((i / 7) * Math.PI) * 0.2), 5, 34);
});
