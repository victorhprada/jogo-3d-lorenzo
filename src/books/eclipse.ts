// The pictures of the book of Baron Eclipse: the man who hates the light, and the eclipses of the real sun.
import * as THREE from 'three';
import { strand } from '../missions/bodies/sculpt.ts';
import type { Picture } from './engraving.ts';
import { cactus, PALE, palm, print, skyline, WALL } from './island.ts';
import { BLACK, flat, folk, GOLD, GREEN, RED, thing, WHITE } from './props.ts';
import { actor, DARK, ground, IRON, peaks, plain, rock, stage, STONE, WOOD, type Stage } from './studio.ts';
import type { Cut } from './woodcut.ts';

const soft = (color: number) => plain(color, { flatShading: false }), BLUE = soft(0x2f7fd0);
/** With the moon before the sun. */
const eclipsed = (s: Stage, sun: Cut['sun']): Picture => { const made = print(s, sun, true); return { ...made, cut: { ...made.cut!, dark: true } }; };
/** Eclipse glasses on a face of folk(). */
const glasses = (add: ReturnType<typeof folk>['add']) => { for (const x of [-0.075, 0.075]) add(new THREE.BoxGeometry(0.13, 0.085, 0.02), BLACK, [x, 1.6, 0.185]); add(new THREE.BoxGeometry(0.33, 0.025, 0.02), RED, [0, 1.65, 0.185]); };

export const ECLIPSE: Record<string, () => Promise<Picture>> = {
  /** The cover: the only sun he likes is black. */
  async 'eclipse-capa'() {
    const s = stage([0, 0.8, 7.6], [0, 1.65, 0], { fov: 34, sun: [-3, 5, 7] });
    rock(s, [0, -0.95, 0], [2.2, 1.0, 1.4], 4);
    await actor(s, 'eclipse', 1.5, [0, 0.12, 0], 0.15, 'aim', { steps: 40 });
    return eclipsed(s, [0, 0.36, 0.6]);
  },
  /** A house where no window opens. */
  async 'eclipse-castelo'() {
    const s = stage([0, 1.3, 9], [0, 2.0, 0], { fov: 36, sun: [-4, 5, 6] });
    rock(s, [0, -0.7, -1.5], [3.6, 1.2, 2], 5);
    const { add } = thing(s, [0, 0.3, -1.8]);
    add(new THREE.BoxGeometry(2.6, 1.9, 1.4), STONE, [0, 0.95, 0]);
    for (const [x, w, h] of [[-1.55, 0.52, 3.0], [1.55, 0.52, 2.6], [0.15, 0.62, 3.7]]) { add(new THREE.CylinderGeometry(w, w * 1.08, h, 20), STONE, [x, h / 2, 0.1]); add(new THREE.ConeGeometry(w * 1.3, w * 2.1, 20), DARK, [x, h + w * 1.05, 0.1]); add(new THREE.BoxGeometry(0.3, 0.55, 0.1), RED, [x, h * 0.78, w + 0.08]); for (const y of [-0.12, 0.12]) add(new THREE.BoxGeometry(0.34, 0.07, 0.06), DARK, [x, h * 0.78 + y, w + 0.16], [0, 0, y * 2]); }
    for (const x of [-0.85, 0.95]) add(new THREE.BoxGeometry(0.34, 0.6, 0.06), RED, [x, 1.2, 0.72]);
    add(new THREE.CircleGeometry(0.38, 26, 0, Math.PI), DARK, [0.05, 0.6, 0.86]); add(new THREE.PlaneGeometry(0.76, 0.6), DARK, [0.05, 0.3, 0.86]);
    for (const [x, y] of [[-1.7, 3.9], [-0.9, 4.35], [1.5, 4.15]]) for (const k of [-1, 1]) s.put(strand([[x, y, 0], [x + k * 0.14, y + 0.1, 0], [x + k * 0.32, y - 0.02, 0]], [0.04, 0.04, 0.005], 6, 10), WHITE); // bats
    await actor(s, 'eclipse', 0.85, [-0.65, 0.15, 1.6], 0.25, 'idle', { steps: 10 });
    return print(s, [0.5, 0.58, 0.24], true);
  },
  /** Over the city, with his arms open. */
  async 'eclipse-plano'() {
    const s = stage([0, 1.4, 8], [0, 1.6, 0], { fov: 36, sun: [-3, 5, 7] });
    skyline(s, -18, -13, 13, 4, 8, 23, -6, 0.5); skyline(s, -9, -9, 9, 2.5, 5, 33, -6, 0.5);
    await actor(s, 'eclipse', 1.4, [0, 0.35, 0], -0.2, 'fly', { steps: 40, speed: 6 });
    return eclipsed(s, [0.42, 0.5, 0.34]);
  },
  /** The tower of Nina, and what comes through the air. */
  async 'eclipse-radio'() {
    const s = stage([0, 1.2, 9], [0, 2.2, 0], { fov: 36, sun: [-4, 5, 6] });
    s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), PALE); skyline(s, -14, -11, 11, 2, 4.2, 9, 0, 0.5);
    const { add } = thing(s, [-0.75, 0, 0], { turn: 0.3 });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, foot: [number, number, number] = [Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95]; add(strand([foot, [Math.cos(a) * 0.45, 1.6, Math.sin(a) * 0.45], [Math.cos(a) * 0.12, 3.6, Math.sin(a) * 0.12]], [0.06, 0.05, 0.035], 6, 14), RED); }
    for (const [y, r] of [[0.5, 0.78], [1.1, 0.6], [2.6, 0.27], [3.1, 0.2]]) add(new THREE.TorusGeometry(r, 0.03, 6, 4).rotateX(Math.PI / 2).rotateY(Math.PI / 4), RED, [0, y, 0]);
    add(new THREE.BoxGeometry(1.35, 0.85, 1.35), WHITE, [0, 1.75, 0]); add(new THREE.BoxGeometry(1.6, 0.12, 1.6), RED, [0, 2.22, 0]); add(new THREE.PlaneGeometry(0.95, 0.5), flat(0xffb52e), [0, 1.8, 0.69]);
    add(new THREE.SphereGeometry(0.13, 16, 12), BLACK, [0.05, 1.8, 0.71]); add(new THREE.SphereGeometry(0.2, 16, 12).scale(1, 0.6, 0.4), BLACK, [0.05, 1.6, 0.71]); add(new THREE.TorusGeometry(0.15, 0.025, 8, 20, Math.PI), RED, [0.05, 1.82, 0.74]);
    add(new THREE.CylinderGeometry(0.025, 0.03, 0.9, 8), DARK, [0, 4.0, 0]); add(new THREE.SphereGeometry(0.1, 16, 12), RED, [0, 4.5, 0]);
    for (const r of [0.4, 0.75, 1.1, 1.45]) for (const k of [0, Math.PI]) s.put(new THREE.TorusGeometry(r, 0.03, 6, 30, 1.1).rotateZ(-0.55 + k), GOLD, [-0.75, 4.05, 0]).scale.y = 0.95;
    await actor(s, 'eclipse', 0.95, [1.45, 0.1, 1.2], -0.3, 'idle', { steps: 10 });
    return print(s, [0.6, 0.62, 0.17], true);
  },
  /** Sun, moon and earth in a row. */
  async 'eclipse-lua'() {
    const s = stage([0, 0, 9], [0, 0, 0], { fov: 34, sun: [-6, 5, 5], ambient: 0.6 });
    const globe = new THREE.SphereGeometry(1.15, 80, 60), land = new THREE.SphereGeometry(1.18, 80, 60), q = land.attributes.position;
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), here = Math.sin(x * 2.6 + 1.2) + Math.sin(y * 3.1 + z * 1.3) + Math.sin(z * 2.9 - x * 1.7 + 2) * 0.7 > 0.55; if (!here) q.setXYZ(i, x * 0.93, y * 0.93, z * 0.93); } land.computeVertexNormals();
    s.put(globe, BLUE, [1.0, -1.15, 0]); s.put(land, GREEN, [1.0, -1.15, 0]);
    // The spot of shadow, on the side of the sun.
    const spot = s.put(new THREE.CircleGeometry(0.2, 30), BLACK, [1.0 - 0.63, -1.15 + 0.62, 0.86]); spot.lookAt(1 - 0.63 * 3, -1.15 + 0.62 * 3, 0.86 * 3);
    const moon = new THREE.SphereGeometry(0.42, 50, 40), m = moon.attributes.position; for (let i = 0; i < m.count; i++) { const x = m.getX(i), y = m.getY(i), z = m.getZ(i), k = 1 - Math.max(0, Math.sin(x * 14) * Math.sin(y * 13 + 1) * Math.sin(z * 12 + 2) - 0.25) * 0.3; m.setXYZ(i, x * k, y * k, z * k); } moon.computeVertexNormals();
    s.put(moon, STONE, [-0.42, 0.22, 0.7]);
    for (const k of [-1, 1]) for (let i = 0; i < 6; i++) s.put(new THREE.BoxGeometry(0.1, 0.022, 0.022), WHITE, [-0.18 + i * 0.1 + k * (0.26 - i * 0.035), -0.02 - i * 0.1 + k * (0.26 - i * 0.035), 0.8]).rotation.z = -0.8;
    return { ...print(s, [-0.62, 0.66, 0.36], true), cut: { sun: [-0.62, 0.66, 0.36], night: true, rays: 26 } };
  },
  /** The wolf that runs after the sun. */
  async 'eclipse-lobo'() {
    const s = stage([0, 1.0, 9], [0, 2.0, 0], { fov: 36, sun: [-4, 5, 6] });
    rock(s, [-1.0, -0.9, 0], [2.6, 1.3, 1.6], 5); peaks(s, -30, 4, 8, 6); s.put(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), PALE, [0, -1.4, 0]);
    await actor(s, 'fenrir', 1.45, [-0.75, 0.35, 0], 1.25, 'aim', { steps: 40 });
    return print(s, [0.42, 0.56, 0.32]);
  },
  /** Sobral, 29 May 1919. */
  async 'eclipse-sobral'() {
    const s = stage([0, 1.4, 7.6], [0, 1.75, 0], { fov: 36, sun: [-3, 5, 6], ambient: 0.6 });
    ground(s, PALE, { flat: 5, rise: 0.4 });
    for (const [x, z, h, k] of [[-3.0, -4, 3.4, 1], [3.2, -5, 3.8, 2]]) palm(s, [x, 0, z], h, k);
    cactus(s, [2.15, 0, -0.8], 1.7, 3);
    const { add } = thing(s, [0.05, 0, 0.3]); // the telescope on its trestle
    for (const [x, z] of [[-0.6, 0.35], [0.6, 0.35], [0, -0.6]]) add(strand([[0, 1.15, 0], [x, 0, z]], [0.05, 0.05], 8, 4), WOOD);
    const tube = thing(s, [0.05, 1.25, 0.3], { lean: -0.62 }); tube.add(new THREE.CylinderGeometry(0.2, 0.2, 1.7, 26), WHITE, [0, 0.35, 0]); for (const y of [-0.45, 0.3, 1.15]) tube.add(new THREE.CylinderGeometry(0.225, 0.225, 0.1, 26), GOLD, [0, y, 0]); tube.add(new THREE.CylinderGeometry(0.07, 0.09, 0.32, 16), IRON, [0, -0.65, 0]);
    folk(s, [-0.95, 0, 0.75], { turn: 1.1, size: 0.95, cloth: WHITE, beard: DARK, hair: DARK, hands: [[0.3, 1.15, 0.4]] });
    folk(s, [1.35, 0, 0.8], { turn: -0.9, size: 0.95, cloth: BLUE, hair: DARK, hands: [[-0.35, 1.75, 0.15]] });
    const hat = thing(s, [1.35, 1.62, 0.8], { size: 0.95 }); hat.add(new THREE.CylinderGeometry(0.34, 0.36, 0.03, 26), GOLD, [0, 0.06, 0]); hat.add(new THREE.CylinderGeometry(0.15, 0.19, 0.17, 22), GOLD, [0, 0.15, 0]);
    return eclipsed(s, [0.36, 0.56, 0.3]);
  },
  /** With the right glasses and somebody grown up. */
  async 'eclipse-fim'() {
    const s = stage([0, 1.05, 5.8], [0, 1.4, 0], { fov: 35, sun: [-2, 5, 7], ambient: 0.7 });
    ground(s, PALE, { flat: 5, rise: 0.3 }); s.put(new THREE.BoxGeometry(14, 0.6, 0.2), WALL, [0, 0.3, -3]);
    for (const [x, k, cloth, hair, t] of [[-1.05, 1.0, RED, DARK, 0.25], [0.0, 0.68, GOLD, DARK, 0.05], [1.0, 1.05, BLUE, WOOD, -0.25]] as const) { const who = folk(s, [x, 0, 0.3], { turn: t, size: k, cloth, hair, tilt: -0.12, eyes: false, hands: x ? [[Math.sign(-x) * 0.32, 1.02, 0.25]] : [[-0.45, 1.5, 0.1], [0.45, 1.5, 0.1]] }); glasses(who.add); }
    return eclipsed(s, [0, 0.62, 0.3]);
  },
};
