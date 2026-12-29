// The pictures of the book of Estrondo: the guardian of Asgard, and the myths of Thor.
import * as THREE from 'three';
import type { Picture } from './engraving.ts';
import { hero, skyline } from './island.ts';
import { anvil, beast, cloud, flat, folk, GINGER, GOLD, lightning, mjolnir, RED, serpent, thing, wasp } from './props.ts';
import { DARK, done, ground, hall, IRON, peaks, pine, plain, rock, SNOW, stage, STONE, WOOD, type At, type Stage } from './studio.ts';

const lit = (s: Stage): Picture => ({ ...done(s), shine: 0.6 });

export const ESTRONDO: Record<string, () => Promise<Picture>> = {
  /** The cover: in the air, in the middle of his storm. */
  async 'estrondo-capa'() {
    const s = stage([0, 0.7, 6.4], [0, 1.45, 0], { fov: 30, sky: [0.75, 0.12], sun: [-4, 5, 6] });
    for (const [x, y, z, k, n] of [[-3.2, 3.1, -5, 2, 1], [3, 3.3, -5, 2, 2], [0, 3.9, -6, 2.3, 3], [-2.4, -1.2, -3, 1.4, 4], [2.4, -1.3, -3, 1.5, 5]]) cloud(s, [x, y, z], k, n);
    lightning(s, [-1.7, 3.4, -3], [-1.5, -0.4, -3], 0.12, 3); lightning(s, [1.9, 3.5, -3], [1.6, -0.2, -3], 0.12, 8);
    await hero(s, 'estrondo', [0, 0.1, 0], { act: 'hover', turn: 0.3, size: 1.2 });
    return lit(s);
  },
  /** A cradle, a cloud of its own and a laugh of lightning. */
  async 'estrondo-berco'() {
    const s = stage([0.3, 1.5, 6], [0, 1.35, 0], { sky: [0.8, 0.25], sun: [-4, 5, 5] });
    ground(s, SNOW, { flat: 4 });
    hall(s, [-3.6, 0, -9], 1.2, 0.5); hall(s, [3.8, 0, -10], 1.2, -0.5);
    peaks(s, -40, 8, 14, 4);
    const { add } = thing(s, [0, 0.1, 0], { turn: -0.45, lean: 0.08 }), side = new THREE.Shape([[-0.75, 0.1], [0.75, 0.1], [0.9, 0.65], [-0.9, 0.65]].map(([a, b]) => new THREE.Vector2(a, b)));
    for (const z of [-0.42, 0.42]) add(new THREE.ExtrudeGeometry(side, { depth: 0.06, bevelEnabled: false }), WOOD, [0, 0, z]);
    for (const x of [-1, 1]) { add(new THREE.BoxGeometry(0.07, x < 0 ? 1.05 : 0.7, 0.95), WOOD, [x * 0.83, x < 0 ? 0.55 : 0.4, 0.02], [0, 0, -x * 0.24]); add(new THREE.TorusGeometry(0.62, 0.05, 8, 30, 1.7).rotateZ(-Math.PI / 2 - 0.85), DARK, [x * 0.6, 0.55, 0.02], [0, Math.PI / 2, 0]); }
    add(new THREE.SphereGeometry(0.42, 20, 14).scale(1.55, 0.55, 1), plain(0x2f7f96, { flatShading: false }), [0.2, 0.62, 0.02]);
    add(new THREE.SphereGeometry(0.24, 22, 16).scale(1.2, 0.6, 1.2), SNOW, [-0.52, 0.72, 0.02]);
    add(new THREE.SphereGeometry(0.19, 22, 16), plain(0xe6d9cc, { flatShading: false }), [-0.45, 0.88, 0.1]);
    for (const x of [-0.07, 0.07]) add(new THREE.TorusGeometry(0.028, 0.008, 6, 12, Math.PI), DARK, [-0.42 + x, 0.92, 0.285]);
    add(new THREE.CircleGeometry(0.05, 16, Math.PI, Math.PI), DARK, [-0.42, 0.85, 0.29]);
    add(new THREE.SphereGeometry(0.2, 20, 12, 0, 6.283, 0, 1.1), plain(0xc4652a, { flatShading: false }), [-0.47, 0.91, 0.06], [-0.3, 0, 0.35]);
    for (const x of [-0.12, 0.3]) add(new THREE.SphereGeometry(0.055, 12, 10), plain(0xe6d9cc, { flatShading: false }), [x, 0.95, 0.24]);
    cloud(s, [0.1, 2.3, 0], 0.95, 6, plain(0xa7aebb, { flatShading: false }));
    lightning(s, [-0.75, 2.3, 0.1], [-1.25, 1.35, 0.1], 0.06, 2); lightning(s, [0.95, 2.3, 0.1], [1.3, 1.25, 0.1], 0.06, 5);
    return done(s);
  },
  /** At the edge of a cliff, with the axe. */
  async 'estrondo-machado'() {
    const s = stage([-0.5, 1.0, 5.2], [-0.15, 1.12, 0], { sky: [0.9, 0.3], sun: [-4, 5, 6] });
    rock(s, [0, -1.35, 0], [2.4, 1.4, 1.6], 4);
    peaks(s, -36, 8, 15, 7);
    s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), SNOW, [0, -3, 0]);
    for (const [x, z, h, k] of [[-3, -6, 4, 1], [3, -7, 4.6, 2]]) pine(s, [x, -2.4, z], h, k);
    await hero(s, 'estrondo', [0, 0.05, 0], { turn: -0.35 });
    lightning(s, [1.9, 3.2, -4], [1.4, 0.6, -4], 0.09, 4);
    return lit(s);
  },
  /** The gate over the island. */
  async 'estrondo-portal'() {
    const s = stage([0, 0.6, 9], [0, 1.9, 0], { fov: 36, sky: [0.8, 0.2], sun: [-4, 5, 6] });
    skyline(s, -16, -12, 12, 3, 7, 9, -5);
    skyline(s, -9, -8, 8, 1.5, 4, 21, -5.4);
    s.put(new THREE.TorusGeometry(2.15, 0.13, 12, 90), GOLD, [0, 2.3, -1]);
    s.put(new THREE.CircleGeometry(2.08, 80), flat(0xf6f0ff, 1.6), [0, 2.3, -1.2]);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, m = s.put(new THREE.ConeGeometry(0.07, i % 2 ? 0.6 : 0.34, 4), GOLD, [Math.cos(a) * 2.55, 2.3 + Math.sin(a) * 2.55, -1]); m.rotation.z = a - Math.PI / 2; }
    for (const [x, y, k, n] of [[-3.1, 0.7, 1.1, 1], [3.1, 0.9, 1.1, 2], [-2.7, 4.3, 1, 3], [2.8, 4.4, 1, 4]]) cloud(s, [x, y, -1.8], k, n);
    await hero(s, 'estrondo', [0, 0.75, 0.6], { act: 'hover', turn: -0.25, size: 1.65 });
    lightning(s, [-1.6, 3.6, -0.6], [-0.9, 1.2, -0.6], 0.05, 6); lightning(s, [1.6, 3.4, -0.6], [1.1, 1.1, -0.6], 0.05, 9);
    return lit(s);
  },
  /** The small hammer on its stone, with a light of its own. */
  async 'estrondo-trovoada'() {
    const s = stage([0.5, 1.45, 4.6], [0, 1.15, 0], { sky: [0.35, 0.04], sun: [-3, 5, 4], ambient: 0.4 });
    s.stars(40, 7);
    ground(s, STONE, { flat: 4 });
    for (const [w, h, y] of [[1.9, 0.25, 0.12], [1.4, 0.25, 0.37], [0.95, 0.55, 0.75]]) s.put(new THREE.BoxGeometry(w, h, w * 0.8), STONE, [0, y, 0]);
    for (const x of [-1.75, 1.75]) { s.put(new THREE.CylinderGeometry(0.22, 0.26, 3.6, 12), DARK, [x, 1.8, -1.2]); s.put(new THREE.BoxGeometry(0.7, 0.2, 0.7), STONE, [x, 0.1, -1.2]); s.put(new THREE.BoxGeometry(0.62, 0.2, 0.62), STONE, [x, 3.1, -1.2]); }
    const made = await hero({ ...s, scene: new THREE.Scene() } as Stage, 'estrondo', [0, 0, 0]), hammer = made.object.getObjectByName('weapon 1')!.clone();
    const holder = new THREE.Group(); hammer.position.set(0, 0, 0); hammer.rotation.set(0, 0, 0); hammer.visible = true; hammer.traverse((o) => { o.visible = true; });
    holder.add(hammer); holder.position.set(0, 1.12, 0.05); hammer.rotation.z = Math.PI / 2; holder.rotation.set(Math.PI / 2, 0, 0.35, 'ZXY'); holder.scale.setScalar(2);
    s.scene.add(holder);
    for (const [x, y, k] of [[-0.75, 2.35, 3], [0.75, 2.4, 7]]) lightning(s, [x * 1.5, y, -0.3], [x * 0.35, 1.3, -0.3], 0.04, k);
    return lit(s);
  },
  /** Thor on his way over the clouds. */
  async 'estrondo-thor'() {
    const s = stage([-1.2, 1.7, 10], [0.35, 1.7, 0], { fov: 40, sky: [0.8, 0.2], sun: [-5, 6, 5] });
    for (const [x, y, z, k, n] of [[-3, -0.95, 0.4, 1.5, 1], [-0.6, -1.05, 0.7, 1.5, 2], [1.8, -1, 0.4, 1.6, 3], [3.6, -0.7, -1, 1.5, 4], [-3.6, 3.5, -6, 1.8, 5], [3.4, 3.7, -6, 1.6, 6]]) cloud(s, [x, y, z], k, n);
    for (const [x, z, g] of [[1.55, 0.45, 0.8], [1.75, -0.5, 2.2]]) beast(s, [x, 0.2, z], { turn: Math.PI / 2, size: 1.25, horns: 'goat', gait: g, tail: 0.1, skin: SNOW });
    const { add } = thing(s, [-1.45, 0.25, 0]);
    for (const z of [-0.62, 0.62]) { add(new THREE.TorusGeometry(0.55, 0.07, 10, 40), WOOD, [0, 0.55, z]); add(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 14).rotateX(Math.PI / 2), GOLD, [0, 0.55, z]); for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(1.05, 0.06, 0.05), WOOD, [0, 0.55, z], [0, 0, i * Math.PI / 4]); }
    const side = new THREE.Shape([[-0.75, 0.55], [0.6, 0.55], [0.85, 1.45], [0.62, 1.4], [0.2, 1.0], [-0.7, 0.95]].map(([a, b]) => new THREE.Vector2(a, b)));
    for (const z of [-0.5, 0.44]) add(new THREE.ExtrudeGeometry(side, { depth: 0.06, bevelEnabled: false }), RED, [0, 0, z]);
    add(new THREE.BoxGeometry(1.4, 0.07, 1), WOOD, [0, 0.62, 0]);
    add(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 8).rotateZ(Math.PI / 2), WOOD, [1.8, 0.85, 0]);
    folk(s, [-1.6, 0.85, 0], { turn: 1.1, size: 1.15, beard: GINGER, hair: GINGER, hat: 'helmet', hands: [[0.35, 1.05, 0.5], [-0.42, 1.95, 0.1]] });
    mjolnir(s, [-1.6, 3.0, 0.42], { turn: 0.2, size: 0.72, lean: 0.25 });
    lightning(s, [-1.9, 3.1, -0.4], [-3.0, 1.0, -0.4], 0.06, 4, 0xffb520); lightning(s, [-1.2, 3.5, -0.4], [0.4, 4.4, -0.4], 0.05, 6, 0xffb520);
    return done(s);
  },
  /** The dwarves at work, and a fly that is not a fly. */
  async 'estrondo-cabo'() {
    const s = stage([0, 1.55, 5.6], [0.05, 1.3, 0], { fov: 39, sky: [0.6, 0.25], sun: [-3, 5, 5], ambient: 0.55 });
    ground(s, STONE, { flat: 5 });
    rock(s, [-3.1, 1.2, -2], [1.4, 3, 1.4], 2, DARK); rock(s, [3.1, 1.4, -2], [1.4, 3.2, 1.4], 5, DARK);
    s.put(new THREE.BoxGeometry(1.7, 1.5, 0.8), STONE, [1.25, 0.75, -1.9]); s.put(new THREE.CircleGeometry(0.52, 30, 0, Math.PI), flat(0xff7a10, 1.3), [1.25, 0.55, -1.48]); s.put(new THREE.PlaneGeometry(1.04, 0.35), flat(0xff7a10, 1.3), [1.25, 0.38, -1.48]);
    anvil(s, [0, 0, 0.3], { turn: 0.2 });
    mjolnir(s, [0, 1.0, 0.3], { turn: 0.2, size: 0.62 });
    folk(s, [-1.05, 0, 0.2], { turn: 0.9, size: 0.78, beard: DARK, hat: 'helmet', cloth: plain(0x8b5a3a, { flatShading: false }), hands: [[-0.36, 1.75, 0.35], [0.3, 1.2, 0.5]] });
    const { add } = thing(s, [-1.05, 1.42, 0.62], { turn: 0.9, tilt: 0.5 }); add(new THREE.CylinderGeometry(0.025, 0.03, 0.6, 8), WOOD, [0.28, 0.12, 0]); add(new THREE.BoxGeometry(0.16, 0.16, 0.34), IRON, [0.28, 0.42, 0]);
    folk(s, [1.15, 0, 0.1], { turn: -0.8, size: 0.78, beard: GINGER, hair: GINGER, hands: [[-0.35, 1.0, 0.5], [0.4, 1.3, 0.35]] });
    wasp(s, [0.35, 2.05, 0.75], { turn: -1.0, size: 0.62, tilt: 0.1, open: 0.9 });
    return done(s);
  },
  /** Fishing with the wrong bait. */
  async 'estrondo-pescaria'() {
    const s = stage([0, 1.8, 11], [0.4, 2.2, 0], { fov: 38, sky: [0.8, 0.25], sun: [-5, 6, 5] });
    const sea = new THREE.PlaneGeometry(120, 120, 180, 180).rotateX(-Math.PI / 2), p = sea.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 1.3 + Math.sin(p.getZ(i) * 0.7)) * 0.16 + Math.sin(p.getZ(i) * 1.7 + p.getX(i) * 0.5) * 0.12);
    sea.computeVertexNormals(); s.put(sea, plain(0x7f97ab, { flatShading: false }));
    cloud(s, [-2.6, 4.4, -5], 1.6, 2); cloud(s, [2.8, 4.9, -6], 1.8, 3);
    lightning(s, [-3, 4.4, -5], [-2.4, 1, -5], 0.08, 5, 0xffb520);
    const { add } = thing(s, [-1.35, 0.1, 1], { lean: -0.14 }), hull = new THREE.Shape([[-1.5, 0.95], [-1.15, 0.1], [0.95, 0.1], [1.45, 0.95], [1.0, 0.62], [-1.1, 0.62]].map(([a, b]) => new THREE.Vector2(a, b)));
    for (const z of [-0.42, 0.36]) add(new THREE.ExtrudeGeometry(hull, { depth: 0.07, bevelEnabled: false }), WOOD, [0, 0, z]);
    add(new THREE.BoxGeometry(2.1, 0.06, 0.8), WOOD, [-0.05, 0.3, 0]);
    folk(s, [-0.75, 0.35, 1], { turn: 1.2, size: 1.05, beard: GINGER, hair: GINGER, hat: 'helmet', hands: [[0.2, 1.3, 0.62], [-0.2, 1.15, 0.5]] });
    folk(s, [-2.05, 0.45, 1], { turn: 1.1, size: 1.2, beard: DARK, hair: DARK, cloth: STONE, hands: [[0.45, 1.75, 0.1], [-0.45, 1.75, 0.1]] });
    s.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.05, 1.72, 1.2], [0.7, 2.0, 1.2], [1.35, 2.5, 1.2]].map((q) => new THREE.Vector3(...q as At))), 30, 0.022, 6), DARK);
    serpent(s, [[4.4, -1.2, -3], [3.4, 0.9, -3], [2.2, -0.8, -2.6], [3.4, -0.6, -0.6], [3.5, 1.5, 0], [3.1, 3.0, 0.3], [2.1, 3.2, 0.9]], 0.48, [-3.5, 0.6, 2.4], { jaw: 0.42, skin: plain(0x5f8f6a, { flatShading: false }) });
    return done(s);
  },
  /** On watch over his own city. */
  async 'estrondo-fim'() {
    const s = stage([0, 1.3, 6], [0, 1.45, 0], { sky: [0.95, 0.35], sun: [-4, 5, 6] });
    rock(s, [0, -0.75, 0], [1.9, 0.8, 1.4], 6);
    ground(s, SNOW, { flat: 3, y: -0.9 });
    peaks(s, -42, 9, 16, 12);
    for (const [x, z, k, t] of [[-2.9, -4, 1, 0.5], [2.8, -5, 1.05, -0.5], [-1.4, -9, 1, 0.2], [1.6, -10, 1, -0.2]]) hall(s, [x, -0.9, z], k, t);
    await hero(s, 'estrondo', [-0.35, 0, 0], { turn: 0.25 });
    await hero(s, 'carcara', [1.35, 1.35, -1.8], { act: 'hover', turn: -0.3, size: 0.8 });
    return lit(s);
  },
};
