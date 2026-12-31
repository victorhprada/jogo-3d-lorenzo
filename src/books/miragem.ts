// The pictures of the book of the Miragem: the stage he lost, and the tricks that light plays on its own.
import * as THREE from 'three';
import { dice, strand } from '../missions/bodies/sculpt.ts';
import type { Picture } from './engraving.ts';
import { NOWHERE, PALE, palm, print, skyline, tower, WALL } from './island.ts';
import { BLACK, car, curtains, flat, folk, GOLD, RED, sailer, thing, WHITE } from './props.ts';
import { actor, DARK, plain, stage, WOOD, type At, type Stage } from './studio.ts';

const soft = (color: number) => plain(color, { flatShading: false }), TEAL = soft(0x1fb8a8), BLUE = soft(0x3f8fd0);
/** The backs of the heads of those who came to see. */
const audience = (s: Stage, y: number, z: number, wide: number, seed = 2) => { const roll = dice(seed); for (let i = 0; i < 7; i++) { const x = (i / 6 - 0.5) * wide + roll(-0.08, 0.08), r = roll(0.2, 0.25), up = y + roll(-0.06, 0.08); s.put(new THREE.SphereGeometry(r, 18, 14).scale(0.9, 1.1, 1), BLACK, [x, up, z]); s.put(new THREE.SphereGeometry(r * 1.75, 18, 14).scale(1, 0.75, 0.6), BLACK, [x, up - r * 2.1, z]); if (i % 3 === 1) s.put(new THREE.SphereGeometry(r * 0.5, 12, 10), BLACK, [x, up + r * 1.35, z]); } };
/** A mirror on feet, two metres tall. */
function mirror(s: Stage, at: At, turn: number, size = 1, lean = 0) { const { add } = thing(s, at, { turn, size, lean }); add(new THREE.CylinderGeometry(0.62, 0.62, 0.09, 48).rotateX(Math.PI / 2).scale(1, 1.6, 1), GOLD, [0, 1.12, 0]); add(new THREE.CylinderGeometry(0.53, 0.53, 0.1, 48).rotateX(Math.PI / 2).scale(1, 1.62, 1), WHITE, [0, 1.12, 0.02]); for (const x of [-0.5, 0.5]) add(new THREE.BoxGeometry(0.1, 0.3, 0.5), GOLD, [x, 0.12, 0]); for (const [x, y] of [[-0.15, 1.4], [0.12, 1.1]]) add(new THREE.BoxGeometry(0.03, 0.55, 0.02), TEAL, [x, y, 0.08], [0, 0, -0.6]); }

export const MIRAGEM: Record<string, () => Promise<Picture>> = {
  /** The cover: a bow in the spotlight. */
  async 'miragem-capa'() {
    const s = stage([0, 1.1, 7.4], [0, 1.6, 0], { fov: 34, sun: [-3, 5, 7] });
    s.put(new THREE.BoxGeometry(12, 0.5, 5), WOOD, [0, -0.25, -0.5]);
    await actor(s, 'miragem', 1.45, [0, 0.12, 0], 0.1, 'aim', { steps: 40 });
    curtains(s, -0.8, 3.7, 3.9);
    return print(s, [0, 0.22, 0.62]);
  },
  /** Now there are three. */
  async 'miragem-palco'() {
    const s = stage([0, 1.7, 8.6], [0, 1.65, 0], { fov: 36, sun: [-2, 5, 7] });
    s.put(new THREE.BoxGeometry(14, 0.5, 5), WOOD, [0, 0.15, -1.2]); s.put(new THREE.PlaneGeometry(14, 8), soft(0x2a2f3a), [0, 3, -2.8]);
    s.put(new THREE.CircleGeometry(1.65, 60), flat(0xffd04a, 1), [0, 2.0, -2.7]);
    await actor(s, 'miragem', 1.15, [0, 0.5, -0.6], 0, 'aim', { steps: 40 });
    for (const x of [-1, 1]) await actor(s, 'miragem', 0.85, [x * 1.4, 0.5, -1.5], x * 0.2, 'idle', { steps: 40 });
    curtains(s, -0.2, 4.4, 3.9, RED, 0.4);
    audience(s, 0.2, 2.2, 3.6);
    return print(s, NOWHERE);
  },
  /** The secret, on the floor. */
  async 'miragem-espelho'() {
    const s = stage([0, 1.8, 7.4], [0, 1.35, 0], { fov: 36, sun: [-3, 6, 6], ambient: 0.4 });
    s.put(new THREE.BoxGeometry(14, 0.5, 8), WOOD, [0, -0.25, 0]); s.put(new THREE.PlaneGeometry(14, 9), soft(0x2a2f3a), [0, 3, -2.6]);
    curtains(s, -1.4, 4.6, 3.9);
    mirror(s, [1.25, 0.05, -0.2], -0.35, 1.2, -0.5);
    await actor(s, 'miragem', 1.3, [-0.7, 0.1, -0.2], 0.35, 'stun', { steps: 40 });
    const roll = dice(7); for (let i = 0; i < 18; i++) { const shard = new THREE.Shape([[0, 0], [roll(0.12, 0.3), roll(0, 0.12)], [roll(0, 0.15), roll(0.15, 0.34)]].map(([a, b]) => new THREE.Vector2(a, b))), m = s.put(new THREE.ExtrudeGeometry(shard, { depth: 0.015, bevelEnabled: false }), i % 4 ? WHITE : TEAL, [roll(-0.2, 2), 0.03, roll(0.6, 1.9)]); m.rotation.set(-Math.PI / 2 + roll(-0.15, 0.3), 0, roll(0, 6)); }
    return print(s, NOWHERE, true);
  },
  /** A theatre of roofs. */
  async 'miragem-telhados'() {
    const s = stage([0, 1.8, 9], [0, 1.75, 0], { fov: 37, sun: [-3, 5, 7] });
    skyline(s, -20, -15, 15, 5, 11, 12, -5, 0.4);
    for (const [x, z, h, w, k] of [[-1.9, -0.6, 3, 2.1, 9], [0.15, 0.6, 2.2, 1.9, 5], [2.1, -0.9, 3.5, 2.1, 3]]) { tower(s, [x, -3.2, z], w, h, k * 2 + 1, { lit: 0.4, pane: 0.3 }); s.put(new THREE.BoxGeometry(w * 1.1, 0.12, w * 1.1), WALL, [x, h - 3.15, z]); }
    await actor(s, 'miragem', 1.0, [0.15, -0.8, 0.9], 0, 'aim', { steps: 40 });
    await actor(s, 'miragem', 0.95, [-1.85, 0.05, -0.4], 0.3, 'idle', { steps: 40 }); await actor(s, 'miragem', 0.95, [2.0, 0.55, -0.7], -0.3, 'idle', { steps: 40 });
    return print(s, [0, 0.45, 0.36], true);
  },
  /** The pool that is never there. */
  async 'miragem-estrada'() {
    const s = stage([0, 1.5, 7], [0, 1.45, 0], { fov: 36, sun: [-3, 6, 5], ambient: 0.8 });
    s.put(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), PALE);
    s.put(new THREE.PlaneGeometry(3.4, 60).rotateX(-Math.PI / 2), DARK, [0, 0.01, -22]); for (let i = 0; i < 12; i++) s.put(new THREE.PlaneGeometry(0.14, 1.3).rotateX(-Math.PI / 2), GOLD, [0, 0.02, 4.5 - i * 2.6]);
    const pool = new THREE.Shape(); pool.absellipse(0, 0, 3.4, 5.5, 0, 6.283); s.put(new THREE.ShapeGeometry(pool, 50).rotateX(-Math.PI / 2), flat(0x4fa0e8), [0, 0.04, -14]);
    // What stands beyond it, and the same upside down.
    for (const [x, h, k] of [[-2.7, 3.4, 1], [2.8, 3.8, 3]]) palm(s, [x, 0, -17], h, k);
    car(s, [0, 0.05, -20], RED, { size: 1.25, turn: 0.45 });
    car(s, [0, 0.64, -9.2], RED, { size: 0.75, turn: 0.45 }).group.scale.y *= -0.55; // upside down in the pool, as the eye sees it
    for (const [x, h, k] of [[-3.0, 2.6, 5], [3.1, 2.3, 7]]) palm(s, [x, 0, -3.5], h, k);
    for (const x of [-1.1, 1.1]) for (let j = 0; j < 3; j++) s.put(strand(Array.from({ length: 9 }, (_, i): At => [x + Math.sin(i * 1.1) * 0.07 + (j - 1) * 0.35, 0.35 + i * 0.1, -5]), [0.012, 0.018, 0.012], 6, 40), DARK); // hot air
    return print(s, [0, 0.5, 0.3]);
  },
  /** One ship on the sea, one hanging from the sky. */
  async 'miragem-navio'() {
    const s = stage([0, 1.5, 9], [0, 1.95, 0], { fov: 36, sun: [-4, 5, 6] });
    const sea = new THREE.PlaneGeometry(120, 60, 260, 130).rotateX(-Math.PI / 2), p = sea.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getZ(i) * 1.9 + Math.sin(p.getX(i) * 0.7) * 1.4) * 0.12); sea.computeVertexNormals(); s.put(sea, BLUE, [0, 0, -18]);
    sailer(s, [-0.1, 0.1, -4], WOOD, { size: 1.35, turn: 0.15 });
    sailer(s, [-0.1, 5.0, -4], WHITE, { size: 1.35, turn: 0.15 }).group.scale.y *= -1;
    for (const [y, w] of [[2.72, 3.6], [2.9, 4.4]]) s.put(new THREE.BoxGeometry(w, 0.035, 0.05), DARK, [0, y, -4]);
    const { add } = thing(s, [0.95, 0.05, 1.8], { turn: -0.5 }), hull = new THREE.Shape([[-1.0, 0.5], [-0.75, 0], [0.75, 0], [1.0, 0.5]].map(([a, b]) => new THREE.Vector2(a, b))); add(new THREE.ExtrudeGeometry(hull, { depth: 0.6, bevelEnabled: false }), WOOD, [0, 0, -0.3]);
    folk(s, [0.95, 0.5, 1.8], { turn: Math.PI + 0.5, size: 0.85, cloth: RED, hair: DARK, eyes: false, hands: [[-0.35, 1.85, 0.25]] });
    return print(s, [0.62, 0.62, 0.22]);
  },
  /** A sheet of glass, an actor below and a ghost above. */
  async 'miragem-vidro'() {
    const s = stage([0, 1.9, 8.6], [0, 1.75, 0], { fov: 37, sun: [-2, 5, 7], ambient: 0.4 });
    s.put(new THREE.BoxGeometry(14, 0.3, 4), WOOD, [0, 0.65, -1.6]); s.put(new THREE.PlaneGeometry(16, 9), soft(0x20242e), [0, 3, -3.2]);
    curtains(s, -1.8, 4.8, 3.7, RED, 0.75);
    const pane = thing(s, [0.35, 0.8, -1.0], { turn: -0.45 }); for (const x of [-1.2, 1.2]) pane.add(new THREE.BoxGeometry(0.06, 2.6, 0.06), GOLD, [x, 1.3, 0]); for (const y of [0, 2.6]) pane.add(new THREE.BoxGeometry(2.46, 0.06, 0.06), GOLD, [0, y, 0]); for (const [x, y] of [[-0.8, 1.9], [0.75, 0.8]]) pane.add(new THREE.BoxGeometry(0.025, 0.7, 0.02), WHITE, [x, y, 0], [0, 0, -0.6]);
    // The ghost: a sheet with eyes, pale and without feet.
    const ghost = new THREE.LatheGeometry([[0.5, 0], [0.42, 0.35], [0.34, 0.9], [0.3, 1.2], [0.2, 1.45], [0.0, 1.55]].map(([r, y]) => new THREE.Vector2(r, y)), 60), g = ghost.attributes.position; for (let i = 0; i < g.count; i++) { const x = g.getX(i), y = g.getY(i), z = g.getZ(i), a = Math.atan2(z, x), low = Math.max(0, 1 - y / 0.5); g.setXYZ(i, x * (1 + Math.sin(a * 7) * 0.12 * low), y + Math.sin(a * 5) * 0.14 * low, z * (1 + Math.sin(a * 7) * 0.12 * low)); } ghost.computeVertexNormals();
    const boo = thing(s, [0.4, 1.3, -1.5], { turn: -0.1, size: 1.05 }); boo.add(ghost, soft(0x59d8cc)); for (const x of [-0.1, 0.1]) boo.add(new THREE.SphereGeometry(0.05, 12, 10).scale(0.8, 1.4, 0.6), BLACK, [x, 1.2, 0.27]); boo.add(new THREE.SphereGeometry(0.06, 12, 10).scale(0.8, 1.3, 0.5), BLACK, [0, 0.98, 0.32]);
    // The actor under the stage, in a sheet, by a lamp.
    s.put(new THREE.BoxGeometry(14, 1.4, 0.3), WALL, [0, -0.2, -0.15]);
    audience(s, 0.42, 2.0, 3.8, 5);
    return print(s, NOWHERE, true);
  },
  /** A child who asks to learn. */
  async 'miragem-fim'() {
    const s = stage([0, 1.15, 6.4], [0, 1.4, 0], { fov: 35, sun: [-3, 5, 6] });
    s.put(new THREE.BoxGeometry(14, 0.5, 6), WOOD, [0, -0.25, 0]);
    await actor(s, 'miragem', 1.15, [-0.65, 0.1, -0.2], 0.4, 'idle', { steps: 40 });
    folk(s, [1.2, 0, 0.45], { turn: -0.85, size: 0.75, cloth: RED, hair: DARK, hands: [[-0.3, 1.35, 0.42], [0.3, 1.0, 0.35]] });
    // A hat, and who lives in it.
    const { add } = thing(s, [0.4, 0, 1.25], { size: 0.8 }); add(new THREE.CylinderGeometry(0.36, 0.3, 0.55, 30), BLACK, [0, 0.28, 0]); add(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 36), BLACK, [0, 0.56, 0]); add(new THREE.CylinderGeometry(0.355, 0.35, 0.1, 30), RED, [0, 0.45, 0]);
    add(new THREE.SphereGeometry(0.2, 20, 16), WHITE, [0, 0.76, 0]); for (const x of [-1, 1]) { add(new THREE.SphereGeometry(0.075, 14, 12).scale(1, 3.2, 0.6), WHITE, [x * 0.09, 1.08, 0], [0, 0, -x * 0.12]); add(new THREE.SphereGeometry(0.026, 8, 6), BLACK, [x * 0.075, 0.8, 0.185]); } add(new THREE.SphereGeometry(0.03, 8, 6), RED, [0, 0.74, 0.2]);
    return print(s, [0.3, 0.45, 0.42]);
  },
};
