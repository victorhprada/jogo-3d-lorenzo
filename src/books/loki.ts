// The pictures of the book of Loki: the man of a thousand faces, and his tricks in the myths.
import * as THREE from 'three';
import { dice, strand } from '../missions/bodies/sculpt.ts';
import type { Picture } from './engraving.ts';
import { beast, BLACK, COAT, fire, folk, GINGER, GOLD, GREEN, GREY, mjolnir, sailer, salmon, serpent, SKIN, thing, WHITE } from './props.ts';
import { actor, chain, DARK, done, ground, hall, IRON, peaks, pine, plain, rock, SNOW, stage, STONE, WOOD, type At, type Stage } from './studio.ts';

const soft = (color: number) => plain(color, { flatShading: false });
/** A mask on the air. kind: how it looks. */
function mask(s: Stage, at: At, size: number, kind: 'old' | 'cat' | 'bear' | 'sad' | 'king', lean = 0) {
  const { add } = thing(s, at, { size, lean, turn: -at[0] * 0.12 }), face = { old: SKIN, cat: GREY, bear: soft(0xc07a3a), sad: WHITE, king: SKIN }[kind];
  add(new THREE.SphereGeometry(0.5, 30, 24, 0, Math.PI).scale(0.82, 1.05, 0.45), face);
  for (const x of [-0.17, 0.17]) add(new THREE.SphereGeometry(0.085, 14, 10).scale(1.2, kind === 'old' ? 0.5 : 0.8, 0.4), BLACK, [x, 0.1, 0.19]);
  add(new THREE.TorusGeometry(0.15, 0.025, 8, 20, Math.PI).rotateZ(kind === 'sad' ? 0 : Math.PI), BLACK, [0, kind === 'sad' ? -0.32 : -0.17, 0.19]);
  if (kind === 'cat' || kind === 'bear') for (const x of [-1, 1]) add(kind === 'cat' ? new THREE.ConeGeometry(0.14, 0.32, 4) : new THREE.SphereGeometry(0.15, 14, 10), face, [x * 0.28, 0.5, 0.02], [0, 0, -x * 0.3]);
  if (kind === 'cat') for (const x of [-1, 1]) for (const a of [-0.2, 0.1]) add(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 5), BLACK, [x * 0.3, -0.06 + a * 0.3, 0.2], [0, 0, Math.PI / 2 + x * a]);
  if (kind === 'old') { for (const y of [0.24, 0.3]) add(new THREE.TorusGeometry(0.2, 0.01, 6, 20, 1.6).rotateZ(0.77), BLACK, [0, y - 0.12, 0.17]); add(new THREE.SphereGeometry(0.44, 24, 12, 0, 6.283, 0, 1).scale(0.95, 0.7, 0.6), WHITE, [0, 0.27, -0.03]); add(new THREE.SphereGeometry(0.15, 14, 10), WHITE, [0, 0.66, 0]); }
  if (kind === 'king') { add(new THREE.CylinderGeometry(0.4, 0.36, 0.16, 24), GOLD, [0, 0.43, 0]); for (const x of [-0.28, 0, 0.28]) add(new THREE.ConeGeometry(0.08, 0.22, 6), GOLD, [x, 0.6, 0.2 - Math.abs(x) * 0.5]); add(new THREE.ConeGeometry(0.26, 0.5, 14).rotateX(Math.PI).scale(1, 1, 0.5), WHITE, [0, -0.52, 0.12]); }
  add(new THREE.ConeGeometry(0.06, 0.18, 8), face, [0, -0.04, 0.24], [-0.35, 0, 0]);
}
/** A squirrel sitting up, one metre tall. */
function squirrel(s: Stage, at: At, turn: number, size: number, skin: THREE.Material) {
  const { add } = thing(s, at, { turn, size });
  add(new THREE.SphereGeometry(0.27, 22, 16).scale(0.85, 1.2, 0.9), skin, [0, 0.32, 0]); add(new THREE.SphereGeometry(0.19, 18, 14).scale(0.8, 1.2, 0.6), WHITE, [0, 0.33, 0.13]);
  add(new THREE.SphereGeometry(0.2, 22, 16).scale(0.9, 0.95, 1.05), skin, [0, 0.76, 0.08]); add(new THREE.SphereGeometry(0.1, 14, 10), skin, [0, 0.71, 0.24]); add(new THREE.SphereGeometry(0.03, 10, 8), BLACK, [0, 0.74, 0.34]);
  for (const x of [-1, 1]) { add(new THREE.ConeGeometry(0.06, 0.24, 8), skin, [x * 0.11, 0.99, 0.03], [0, 0, -x * 0.15]); add(new THREE.SphereGeometry(0.035, 10, 8), BLACK, [x * 0.13, 0.8, 0.22]); add(strand([[x * 0.18, 0.5, 0.1], [x * 0.2, 0.42, 0.24], [x * 0.05, 0.5, 0.33]], [0.065, 0.055, 0.05], 10, 10), skin); add(new THREE.SphereGeometry(0.1, 14, 10).scale(0.8, 0.55, 1.6), skin, [x * 0.16, 0.05, 0.12]); }
  add(strand([[0, 0.15, -0.2], [0, 0.2, -0.5], [0, 0.7, -0.62], [0, 1.12, -0.5], [0, 1.2, -0.26]], [0.09, 0.19, 0.23, 0.2, 0.06], 16, 26), skin);
  add(new THREE.SphereGeometry(0.075, 12, 10), soft(0xb06a26), [0, 0.53, 0.37]);
}

export const LOKI: Record<string, () => Promise<Picture>> = {
  /** The cover: himself, or so he says. */
  async 'loki-capa'() {
    const s = stage([0, 1.5, 6], [0, 1.55, 0], { fov: 34, sky: [0.55, 0.08], sun: [-4, 5, 6] });
    s.stars(50, 2); s.moon(0, 0.35, 0.62);
    ground(s, STONE, { flat: 4 });
    await actor(s, 'loki', 1.25, [0, 0.2, 0], 0.15, 'idle', { steps: 90 });
    mask(s, [-1.1, 2.15, 0.2], 0.62, 'cat', 0.2); mask(s, [1.1, 2.2, 0.2], 0.62, 'king', -0.15); mask(s, [-1.15, 1.0, 0.4], 0.62, 'sad', -0.15); mask(s, [1.15, 1.0, 0.4], 0.62, 'bear', 0.2);
    return done(s);
  },
  /** A shop of faces. */
  async 'loki-caras'() {
    const s = stage([0, 1.4, 5.8], [0, 1.4, 0], { sky: [0.9, 0.45], sun: [-4, 5, 6] });
    s.put(new THREE.PlaneGeometry(20, 20), soft(0x9a9fa8), [0, 3, -1.4]); s.put(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), WOOD);
    for (const y of [1.05, 2.0]) s.put(new THREE.BoxGeometry(5, 0.07, 0.4), WOOD, [0, y - 0.38, -1.15]);
    for (const [x, y, k] of [[-1.35, 2.05, 'old'], [-0.6, 2.05, 'cat'], [1.4, 2.05, 'bear'], [-1.35, 1.1, 'king'], [1.4, 1.1, 'sad'], [0.7, 2.05, 'king']] as const) mask(s, [x, y, -1.0], 0.62, k);
    await actor(s, 'loki', 1.12, [0.1, 0.12, 0], -0.2, 'idle', { steps: 30 });
    mask(s, [-0.75, 0.72, 0.85], 0.6, 'old', 0.5);
    return done(s);
  },
  /** One squirrel, and the shadow of somebody else. */
  async 'loki-esquilo'() {
    const s = stage([0, 1.5, 6.2], [0, 1.5, 0], { sky: [0.9, 0.5], sun: [4, 4, 7] });
    s.put(new THREE.CylinderGeometry(2.6, 3.0, 9, 40, 1, true, -Math.PI / 2, Math.PI), soft(0x9a8f84), [0, 3, -3.4]);
    for (let i = 0; i < 9; i++) s.put(strand([[-2 + i * 0.5, -1, -0.95 - Math.abs(i - 4) * 0.12], [-2.1 + i * 0.52, 2, -0.95 - Math.abs(i - 4) * 0.12], [-2 + i * 0.5, 6, -0.95 - Math.abs(i - 4) * 0.12]], [0.03, 0.05, 0.03], 6, 14), DARK);
    s.put(strand([[-3.2, 0.25, 0.3], [-1, 0.35, 0.4], [1, 0.3, 0.4], [3.2, 0.6, 0.2]], [0.28, 0.24, 0.2, 0.15], 14, 24), DARK);
    // The shadow on the trunk is his own, flat against the bark.
    const shadow = await actor(s, 'loki', 1.12, [-0.85, 0.55, -0.55], 0, 'idle', { steps: 90 }), black = new THREE.MeshBasicMaterial({ color: 0x0b1016 });
    shadow.object.scale.z *= 0.03; shadow.object.traverse((o) => { if (o instanceof THREE.Mesh) { o.material = black; o.castShadow = false; } });
    squirrel(s, [0.75, 0.52, 0.45], -0.35, 1.05, soft(0xc4652a));
    return done(s);
  },
  /** An empty room and a chain in two. */
  async 'loki-elo'() {
    const s = stage([0, 1.7, 7.4], [0, 1.5, 0], { sky: [0.3, 0.03], sun: [2, 6, 5], ambient: 0.45 });
    s.put(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), STONE); s.put(new THREE.PlaneGeometry(30, 12), BLACK, [0, 5, -3]);
    for (const x of [-2.6, 2.6]) s.put(new THREE.CylinderGeometry(0.34, 0.42, 7, 12), STONE, [x, 3, -2]);
    chain(s, [[-4, 0.25, 0.3], [-2.6, 0.18, 1.2], [-1.5, 0.18, 1.6], [-0.75, 0.2, 1.5]], 0.42); chain(s, [[4, 0.25, 0.3], [2.8, 0.18, 1.4], [1.8, 0.18, 1.7], [1.15, 0.2, 1.4]], 0.42);
    for (const [x, t] of [[-0.25, 0.3], [0.62, 2.9]]) { const m = s.put(new THREE.TorusGeometry(0.23, 0.075, 10, 24, 4.1).scale(1.4, 1, 1), IRON, [x, 0.12, 1.75]); m.rotation.set(-1.35, 0, t); }
    await actor(s, 'loki', 1.35, [0.1, 0.1, -0.3], 0.1, 'stun', { steps: 40 });
    return done(s);
  },
  /** The gifts of the dwarves. */
  async 'loki-tesouros'() {
    const s = stage([0, 1.7, 5.6], [0, 1.4, 0], { fov: 36, sky: [0.85, 0.35], sun: [-4, 6, 5] });
    ground(s, STONE, { flat: 5 });
    s.put(new THREE.BoxGeometry(4.2, 0.14, 1.7), WOOD, [0, 0.62, 0.35]); for (const x of [-1.6, 1.6]) s.put(new THREE.BoxGeometry(0.2, 0.6, 1.3), WOOD, [x, 0.3, 0.35]);
    mjolnir(s, [0.15, 0.7, 0.65], { size: 0.72, turn: 0.25 });
    // Hair of gold, on a stand.
    const { add } = thing(s, [-1.3, 0.7, 0.3], { size: 0.9 }); add(new THREE.CylinderGeometry(0.05, 0.16, 0.5, 12), WOOD, [0, 0.25, 0]); add(new THREE.SphereGeometry(0.2, 20, 16).scale(0.9, 1.1, 0.95), WOOD, [0, 0.68, 0]);
    const roll = dice(4); for (let i = 0; i < 46; i++) { const a = roll(-2.5, 2.5) + Math.PI, x = Math.sin(a) * 0.21, z = Math.cos(a) * 0.21; add(strand([[0, 0.93, 0], [x, 0.78, z], [x * 1.25, 0.4, z * 1.25], [x * 1.5 + roll(-0.04, 0.04), 0.04, z * 1.4]], [0.03, 0.035, 0.03, 0.01], 6, 14), GOLD); }
    sailer(s, [1.25, 0.72, 0.15], WOOD, { size: 0.55, turn: -0.3 });
    s.put(new THREE.TorusGeometry(0.16, 0.035, 12, 36), GOLD, [-0.55, 0.88, 0.95]); for (const [x, z] of [[-0.75, 1.0], [-0.42, 1.08]]) s.put(new THREE.TorusGeometry(0.09, 0.02, 10, 28).rotateX(-1.3), GOLD, [x, 0.72, z]);
    const spear = thing(s, [0.75, 0, -0.6], { lean: -0.13 }); spear.add(new THREE.CylinderGeometry(0.028, 0.028, 2.4, 8), WOOD, [0, 1.2, 0]); spear.add(new THREE.ConeGeometry(0.1, 0.42, 4), IRON, [0, 2.6, 0]); spear.add(new THREE.TorusGeometry(0.05, 0.02, 8, 18).rotateX(Math.PI / 2), GOLD, [0, 2.38, 0]);
    // The golden boar.
    beast(s, [-0.75, 0, -1.2], { turn: 0.9, size: 1.35, leg: 0.4, fat: 0.3, neck: [0.02, 0.18], head: 0.32, tail: 0.1, skin: GOLD });
    return done(s);
  },
  /** Mother and child: count the legs. */
  async 'loki-sleipnir'() {
    const s = stage([0, 1.35, 7.4], [0.2, 1.2, 0], { fov: 37, sky: [0.95, 0.45], sun: [-4, 5, 6] });
    ground(s, SNOW, { flat: 5 });
    peaks(s, -40, 7, 13, 21);
    for (let i = 0; i < 6; i++) s.put(new THREE.BoxGeometry(0.95, 0.5 + (i % 3) * 0.35, 0.6), STONE, [-3.4 + i * 1.0, 0.3 + (i % 3) * 0.17, -4]);
    pine(s, [3.2, 0, -5], 3.6, 2);
    beast(s, [-0.75, 0, -0.7], { turn: 1.25, size: 1.55, leg: 0.8, neck: [0.62, 0.34], head: 0.34, mane: DARK, tail: 0.55, skin: WHITE });
    beast(s, [0.95, 0, 1.1], { turn: 1.05, size: 0.98, pairs: 4, leg: 0.82, fat: 0.17, neck: [0.5, 0.26], head: 0.27, mane: DARK, tail: 0.4, skin: soft(0x59616e) });
    return done(s);
  },
  /** Over the net and up the waterfall. */
  async 'loki-salmao'() {
    const s = stage([0, 1.6, 8], [0, 1.7, 0], { fov: 38, sky: [0.9, 0.4], sun: [-4, 5, 6] });
    for (const [x, y, k] of [[-3.1, 1.4, 1], [3.1, 1.6, 2]]) rock(s, [x, y, -1.4], [1.7, 3.2, 1.6], k);
    const fall = new THREE.PlaneGeometry(3.6, 5.4, 160, 10), p = fall.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 11) * 0.1 + Math.sin(p.getX(i) * 27) * 0.05); fall.computeVertexNormals(); s.put(fall, WHITE, [0, 2.6, -1.8]);
    const pool = new THREE.PlaneGeometry(30, 14, 150, 80).rotateX(-Math.PI / 2), q = pool.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, Math.sin(Math.hypot(q.getX(i), q.getZ(i) + 1) * 4) * 0.07); pool.computeVertexNormals(); s.put(pool, soft(0x7f97ab), [0, 0, 2]);
    // The net, with a sag, held by a hand on each side.
    const at = (u: number, v: number): At => [(u - 0.5) * 4.2, 1.35 - v * 1.25 - Math.sin(u * Math.PI) * 0.35 * (1 - v * 0.4), 1.5 + Math.sin(v * 3) * 0.12];
    for (let i = 0; i <= 14; i++) s.put(strand([0, 0.25, 0.5, 0.75, 1].map((v) => at(i / 14, v)), [0.016, 0.016], 5, 10), DARK); for (let j = 0; j <= 5; j++) s.put(strand([0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => at(u, j / 5)), [j ? 0.016 : 0.035, j ? 0.016 : 0.035], 6, 24), j ? DARK : WOOD);
    salmon(s, [0.1, 2.35, 1.2], { turn: 1.45, tilt: -0.65, size: 2.1, skin: soft(0x7fb08a) });
    folk(s, [2.15, 0.1, 1.2], { turn: -1.0, size: 1.0, beard: GINGER, hair: GINGER, hat: 'helmet', hands: [[-0.2, 1.2, 0.42]] }); folk(s, [-2.15, 0.1, 1.2], { turn: 1.0, size: 1.0, beard: WHITE, hair: WHITE, hands: [[0.2, 1.2, 0.42]] });
    const roll = dice(8); for (let i = 0; i < 30; i++) s.put(new THREE.SphereGeometry(roll(0.02, 0.06), 8, 6), WHITE, [roll(-1.2, 1.1), roll(0.9, 2.2), roll(1, 1.8)]);
    return done(s);
  },
  /** Sigyn and the bowl. */
  async 'loki-tigela'() {
    const s = stage([0, 1.7, 7.4], [0, 1.75, 0], { fov: 38, sky: [0.25, 0.02], sun: [-2, 6, 5], ambient: 0.45 });
    ground(s, STONE, { flat: 5 });
    s.put(new THREE.PlaneGeometry(30, 20), BLACK, [0, 5, -4]);
    for (const [x, y, z, a, b, c, k] of [[-3.3, 1.6, -0.6, 1.2, 3.6, 1.6, 1], [3.4, 1.6, -0.6, 1.2, 3.6, 1.6, 2], [-1.4, 4.4, -0.8, 2.2, 0.9, 1.5, 3], [1.8, 4.5, -0.8, 2.2, 0.9, 1.5, 4]]) rock(s, [x, y, z], [a, b, c], k);
    rock(s, [0.5, 0.1, 0.2], [1.8, 0.55, 0.8], 7);
    const him = await actor(s, 'loki', 0.98, [1.35, 0.72, 0.35], 0, 'idle', { steps: 90 });
    him.object.rotation.set(-Math.PI / 2 + 0.1, 0, Math.PI / 2, 'XYZ');
    folk(s, [-0.85, 0, 1.15], { turn: 0.75, size: 1.05, cloth: COAT, hair: GOLD, hands: [[0.3, 1.52, 0.45], [0.02, 1.52, 0.5]] });
    s.put(new THREE.SphereGeometry(0.27, 26, 14, 0, 6.283, Math.PI / 2, Math.PI / 2).scale(1, 0.75, 1), GOLD, [-0.36, 1.82, 1.4]); s.put(new THREE.CircleGeometry(0.26, 26).rotateX(-Math.PI / 2), GREEN, [-0.36, 1.81, 1.4]);
    serpent(s, [[2.9, 4.6, -0.6], [2.2, 3.9, 0.2], [1.3, 4.0, 0.4], [0.6, 3.6, 0.6], [0.1, 3.3, 0.9]], 0.17, [-0.7, 1.6, 1.6], { jaw: 0.4, skin: soft(0x5f8f6a) });
    for (const y of [2.75, 2.4, 2.1]) s.put(new THREE.SphereGeometry(0.05, 12, 10).scale(0.8, 1.4, 0.8), GREEN, [-0.32, y, 1.35]);
    chain(s, [[0.1, 0.55, 1.05], [0.7, 0.95, 0.95], [1.3, 0.55, 1.05]], 0.13);
    return done(s);
  },
  /** Father and son. */
  async 'loki-fim'() {
    const s = stage([0, 1.15, 5.8], [0, 1.15, 0], { sky: [0.6, 0.1], sun: [-4, 5, 6] });
    s.stars(70, 11); s.moon(-0.5, 0.6, 0.22);
    ground(s, SNOW, { flat: 4 });
    hall(s, [2.6, 0, -5], 1.2, -0.4); for (const [x, z, h, k] of [[-2.4, -4, 3.4, 1], [-3.2, -6, 4, 2]]) pine(s, [x, 0, z], h, k);
    await actor(s, 'loki', 1.05, [-0.6, 0.12, -0.2], 0.4, 'idle', { steps: 90 });
    await actor(s, 'fenrir', 1.35, [0.85, 0, 0.35], -0.35, 'idle', { pup: 'awake', steps: 30 });
    fire(s, [-1.75, 0, 0.5], 0.55, 2);
    return done(s);
  },
};
