// The pictures of the book of Fenrir.
import * as THREE from 'three';
import type { Picture } from './engraving.ts';
import { actor, chain, cloaked, DARK, done, ground, hall, IRON, peaks, pine, plain, ribbon, rock, SNOW, stage, STONE, v, WOOD, type At } from './studio.ts';
import { dice } from '../missions/bodies/sculpt.ts';

export const FENRIR: Record<string, () => Promise<Picture>> = {
  /** The cover: a howl at the moon. */
  async 'fenrir-capa'() {
    const s = stage([0, 1.7, 14], [0, 3.2, 0], { sky: [0.5, 0.08], sun: [-5, 5, 4] });
    s.stars(70);
    s.moon(0.12, 0.3, 0.52);
    rock(s, [-0.6, -1.7, 0], [4.2, 2.2, 2.6], 4);
    rock(s, [3.4, -2.2, 1], [2.6, 1.6, 2], 7);
    await actor(s, 'fenrir', 1.45, [-0.3, 0.42, 0], 1.15, 'aim');
    for (const [x, h, k] of [[-5, 5, 1], [-4, 3.6, 2], [4.4, 4.6, 3], [5.4, 6, 4]]) pine(s, [x, -1.6, -2], h, k);
    return done(s);
  },
  async 'fenrir-filhote'() {
    const s = stage([0.2, 0.95, 4.1], [0, 0.72, 0], { sky: [0.95, 0.55] });
    ground(s, SNOW, { flat: 2, rise: 0.4 });
    peaks(s, -45, 9, 17, 6);
    for (const [x, z, h, k] of [[-3, -5, 3.6, 1], [-1.9, -9, 4, 2], [2.9, -5, 4, 3], [4.2, -8, 5, 4]]) pine(s, [x, 0, z], h, k);
    await actor(s, 'fenrir', 1.7, [0, 0, 0], 0.55, 'idle', { pup: 'awake', steps: 30 });
    // Its footprints in the snow.
    for (let i = 0; i < 9; i++) s.put(new THREE.CircleGeometry(0.045, 12).rotateX(-Math.PI / 2), DARK, [-0.55 - i * 0.17 + (i % 2) * 0.05, 0.012, 0.1 - i * 0.12 + (i % 2) * 0.16]);
    return done(s);
  },
  async 'fenrir-caverna'() {
    const s = stage([0, 2.4, 12.5], [0, 2.3, 0], { sky: [0.25, 0.02], sun: [-2, 6, 3.4], power: 4, ambient: 0.35 });
    ground(s, STONE, { flat: 5, rise: 0.4 });
    for (const [x, y, z, a, b, c, k] of [[-5.4, 2, 1, 2.2, 5, 3, 1], [5.4, 2, 1, 2.2, 5, 3, 2], [-2.6, 7.4, 0, 3.4, 2, 3, 3], [2.8, 7.6, 0, 3.2, 2, 3, 6]]) rock(s, [x, y, z], [a, b, c], k);
    s.put(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: 0x040506 }), [0, 6, -4]);
    for (const [x, h] of [[-2.3, 1.7], [-1.2, 1], [0.5, 1.3], [1.6, 0.8], [2.7, 1.8]]) s.put(new THREE.ConeGeometry(0.3, h, 7).rotateX(Math.PI), STONE, [x, 6 - h / 2, 0.8]);
    await actor(s, 'fenrir', 1.9, [-0.3, 0, 0], 0.75, 'down', { t: 1, lying: true });
    chain(s, [[-3.6, 4.6, 0.8], [-2.2, 2.9, 0.8], [-0.6, 1.7, 1], [0.4, 1.3, 1.7]], 0.34);
    chain(s, [[3.9, 4.4, 0.8], [3.0, 2.3, 1], [2.0, 1.2, 1.5], [1.2, 1.1, 1.8]], 0.34);
    chain(s, [[-4.4, 0.25, 3.4], [-2, 0.15, 3.9], [0.6, 0.15, 3.6], [2.6, 0.15, 4], [4.6, 0.25, 3.4]], 0.34);
    return done(s);
  },
  async 'fenrir-solta'() {
    const s = stage([1.4, 1.9, 9.4], [0.3, 2.35, 0.8], { fov: 34, sky: [0.8, 0.12], sun: [4, 5, 5] });
    const roll = dice(12);
    await actor(s, 'fenrir', 1.7, [0, 0, 0], 0.5, 'strike', { steps: 40 });
    ground(s, STONE, { flat: 5 });
    chain(s, [[-3.4, 4.9, 0.6], [-2.5, 4.3, 1.2], [-1.7, 3.5, 1.7], [-1.0, 3.3, 2]], 0.36);
    chain(s, [[3.8, 4.9, 0], [3.0, 4.2, 0.7], [2.3, 3.4, 1.2], [1.7, 3.3, 1.6]], 0.36);
    for (let i = 0; i < 26; i++) { const m = s.put(i % 3 ? new THREE.TorusGeometry(0.19, 0.06, 8, 16, i % 2 ? 4.2 : 3).scale(1.4, 1, 1) : new THREE.TetrahedronGeometry(roll(0.08, 0.2)), i % 3 ? IRON : STONE, [roll(-2.4, 2.6), roll(0.5, 4.6), roll(1.2, 2.6)]); m.rotation.set(roll(0, 6), roll(0, 6), roll(0, 6)); if (Math.abs(m.position.x) < 1.6 && m.position.y > 1.2 && m.position.y < 4.6) m.position.x += Math.sign(m.position.x) * 1.5; }
    return done(s);
  },
  async 'fenrir-gigante'() {
    const s = stage([0, 1.3, 19], [0, 4.6, 0], { fov: 36, sky: [0.85, 0.15], sun: [-6, 5, 3] });
    s.stars(50, 9);
    s.moon(-0.6, 0.68, 0.17);
    ground(s, SNOW, { flat: 8, rise: 1 });
    peaks(s, -38, 9, 16, 3);
    await actor(s, 'fenrir', 4.1, [0.5, 0, -2], 0.75, 'walk', { steps: 22, speed: 9 });
    hall(s, [-3.9, 0, 4.6], 0.75, 0.6);
    hall(s, [-1.4, 0, 7], 0.6, 0.5);
    hall(s, [3.7, 0, 5.4], 0.7, -0.6);
    hall(s, [-6.2, 0, 1.5], 0.8, 0.9);
    for (const [x, z, h, k] of [[-6, 3, 2.6, 1], [-3.1, 7.6, 1.6, 2], [2.8, 7.2, 1.7, 3], [5.7, 5.2, 2.3, 4], [1.5, 8.4, 1.2, 5]]) pine(s, [x, 0, z], h, k);
    return done(s);
  },
  /** Loki and his three children: the wolf, the serpent and Hel. */
  async 'fenrir-irmaos'() {
    const s = stage([0, 2.4, 13], [0, 2.95, 0], { sky: [0.75, 0.25], sun: [-5, 6, 5] });
    ground(s, SNOW, { flat: 5 });
    peaks(s, -40, 6, 11, 5);
    await actor(s, 'loki', 1.75, [-0.35, 0.3, 0], 0.15, 'idle', { steps: 90 });
    await actor(s, 'fenrir', 2.1, [-1.9, 0, 2], 0.55, 'idle', { pup: 'awake', steps: 30 });
    // Hel: one half of the face in the light, the other in the dark.
    const [hx, hz] = [2.0, 1.4];
    cloaked(s, hx, hz, DARK, 0.9);
    s.put(new THREE.SphereGeometry(0.42, 24, 18).scale(1, 1.15, 0.95), DARK, [hx, 2.72, hz]);
    for (const [from, material] of [[Math.PI / 2, plain(0xf4f0ea, { flatShading: false })], [0, plain(0x4a4f5a, { flatShading: false })]] as const) s.put(new THREE.SphereGeometry(0.3, 20, 16, from, Math.PI / 2).scale(0.95, 1.2, 0.9), material, [hx, 2.68, hz + 0.19]);
    for (const x of [-0.11, 0.11]) s.put(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: x < 0 ? 0xe8f4ff : 0x111118 }), [hx + x, 2.74, hz + 0.45]);
    // The serpent goes around behind them and looks down from above.
    const curve = new THREE.CatmullRomCurve3(([[3.6, 0.2, 2.4], [4.3, 0.35, 0.4], [2.8, 0.4, -1.8], [0, 0.42, -2.3], [-2.6, 0.45, -2.2], [-3.7, 1.5, -2.1], [-3.2, 3.2, -2.1], [-1.9, 4.4, -2], [-0.5, 5.1, -1.7], [0.7, 5.4, -1.1], [1.5, 5.1, -0.4]] as At[]).map(v));
    const snake = new THREE.TubeGeometry(curve, 300, 0.42, 16), p = snake.attributes.position, c = new THREE.Vector3(), q = new THREE.Vector3(), scales = plain(0x8a929e, { flatShading: false });
    for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 17) / 300; curve.getPointAt(k, c); q.fromBufferAttribute(p, i).sub(c).multiplyScalar(Math.min(1, 0.1 + k * 3) * (k > 0.6 ? 1 - (k - 0.6) * 0.7 : 1) * (1 + 0.035 * Math.sin(k * 400))).add(c); p.setXYZ(i, q.x, q.y, q.z); }
    snake.computeVertexNormals();
    s.put(snake, scales);
    const head = new THREE.Group(), piece = (g: THREE.BufferGeometry, m: THREE.Material, at: At) => { const mesh = new THREE.Mesh(g, m); mesh.position.set(...at); mesh.castShadow = true; head.add(mesh); };
    piece(new THREE.SphereGeometry(0.46, 24, 16).scale(1, 0.62, 1.15), scales, [0, 0, 0.1]);
    piece(new THREE.SphereGeometry(0.31, 24, 16).scale(1, 0.6, 1.6), scales, [0, -0.06, 0.55]);
    for (const x of [-1, 1]) { piece(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffb000 }), [x * 0.33, 0.14, 0.4]); piece(new THREE.SphereGeometry(0.045, 8, 8).scale(0.5, 1.8, 1), new THREE.MeshBasicMaterial({ color: 0x050508 }), [x * 0.38, 0.15, 0.48]); piece(new THREE.CylinderGeometry(0.012, 0.02, 0.5, 5).rotateX(Math.PI / 2 + 0.25).rotateY(x * 0.2), new THREE.MeshBasicMaterial({ color: 0xd8203a }), [x * 0.05, -0.17, 1.25]); }
    head.position.copy(curve.getPointAt(1)); head.rotation.set(0.35, 0.75, 0); head.scale.setScalar(1.15);
    s.scene.add(head);
    return done(s);
  },
  async 'fenrir-correntes'() {
    const s = stage([0, 2.2, 13], [0, 2.7, 0], { sky: [0.9, 0.4], sun: [-5, 6, 5] });
    ground(s, SNOW, { flat: 4 });
    peaks(s, -40, 10, 18, 8);
    rock(s, [-4.9, 1.6, -0.5], [1.7, 3.4, 1.6], 3);
    rock(s, [4.9, 1.4, -0.5], [1.7, 3, 1.6], 6);
    await actor(s, 'fenrir', 1.85, [-0.2, 0, 0], 1.2, 'aim');
    chain(s, [[-4.3, 3.6, 0.7], [-2.6, 3.1, 0.9], [-0.6, 2.4, 1.0], [0.9, 2.3, 1.0]], 0.42);
    chain(s, [[4.3, 3, 0.8], [3.2, 2.2, 1.1], [2.2, 1.9, 1.3], [1.2, 2.2, 1.0]], 0.42);
    chain(s, [[-4.3, 0.9, 1], [-2.6, 0.4, 1.7], [-0.5, 0.3, 2], [1.6, 0.35, 1.8], [4.2, 1, 1]], 0.42);
    return done(s);
  },
  /** The ribbon rises from the anvil of the dwarves. */
  async 'fenrir-gleipnir'() {
    const s = stage([0, 2.6, 11], [0, 2.7, 0], { sky: [0.45, 0.05], sun: [-4, 5, 5] });
    s.stars(60, 4);
    ground(s, STONE, { flat: 3 });
    const block = new THREE.Shape([[-1.15, 1], [-0.8, 0.62], [-0.38, 0.55], [-0.3, 0.25], [-0.62, 0], [0.62, 0], [0.3, 0.25], [0.38, 0.55], [0.75, 0.68], [0.75, 1]].map(([x, y]) => new THREE.Vector2(x, y)));
    s.put(new THREE.ExtrudeGeometry(block, { depth: 0.6, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), IRON, [0, 0.95, -0.3]);
    s.put(new THREE.CylinderGeometry(0.75, 0.9, 0.95, 14), WOOD, [0, 0.45, 0]);
    // A hammer leaning on the stump.
    const hammer = new THREE.Group();
    hammer.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 8).translate(0, 0.85, 0), WOOD), new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.36, 0.36).translate(0, 0.18, 0), IRON));
    hammer.position.set(1.75, 0, 0.75); hammer.rotation.set(-0.2, -0.4, 0.42);
    s.scene.add(hammer);
    rock(s, [-4.3, 1.2, -2], [1.7, 3.2, 1.6], 2, DARK);
    rock(s, [4.4, 1.6, -2], [1.7, 3.8, 1.6], 5, DARK);
    const line = Array.from({ length: 60 }, (_, i) => { const k = i / 59, a = k * Math.PI * 5.5 + 0.6, r = 0.12 + Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.62) * 1.55; return new THREE.Vector3(Math.cos(a) * r, 2.0 + k * 3.7, Math.sin(a) * r * 0.8); });
    ribbon(s, line, 0.26, (k) => new THREE.Vector3(Math.sin(k * 20) * 0.25, 1, 0.2));
    return done(s);
  },
  /** Týr, seen from behind, with his hand in the mouth of the wolf. */
  async 'fenrir-tyr'() {
    const s = stage([-1.2, 2.3, 12], [-0.1, 2.35, 0], { sky: [0.9, 0.35], sun: [-5, 6, 5] });
    ground(s, SNOW, { flat: 5 });
    peaks(s, -40, 9, 15, 11);
    const wolf = await actor(s, 'fenrir', 2.0, [1.9, 0, -0.2], -1.25, 'stun', { steps: 40 });
    wolf.bind(3);
    for (const i of [1, 2, 3]) wolf.joints.get(`laco${i}`)!.scale.set(1.17, 1.12, 1);
    wolf.object.updateMatrixWorld(true);
    const [x, z] = [-2.2, 0.6], cloth = plain(0x5b6472, { flatShading: false }), skin = plain(0xe9e2da, { flatShading: false });
    cloaked(s, x, z, cloth);
    s.put(new THREE.SphereGeometry(0.33, 20, 16).scale(0.92, 1.15, 1), skin, [x + 0.08, 3.05, z]);
    s.put(new THREE.SphereGeometry(0.41, 20, 16, 0, Math.PI * 2, 0, 1.6).scale(1, 1.15, 1), IRON, [x + 0.02, 3.12, z]);
    s.put(new THREE.TorusGeometry(0.41, 0.05, 8, 28).rotateX(Math.PI / 2), DARK, [x + 0.02, 3.12, z]);
    s.put(new THREE.ConeGeometry(0.3, 0.7, 12).rotateZ(Math.PI + 0.2), WOOD, [x + 0.24, 2.62, z]);
    const mouth = wolf.joints.get('cabeca')!.localToWorld(new THREE.Vector3(0, -0.07, 0.42)); // between the teeth
    const arm = (a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, m: THREE.Material) => { const long = a.distanceTo(b), mesh = s.put(new THREE.CylinderGeometry(rb, ra, long, 14).translate(0, long / 2, 0), m, a.toArray()); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); };
    const shoulder = new THREE.Vector3(x + 0.35, 2.25, z + 0.3), wrist = shoulder.clone().lerp(mouth, 0.6);
    arm(shoulder, wrist, 0.26, 0.2, cloth);
    arm(wrist, mouth, 0.11, 0.09, skin);
    return done(s);
  },
  async 'fenrir-fim'() {
    const s = stage([0, 1.0, 4.6], [0, 0.85, 0], { sky: [0.45, 0.08], sun: [-3, 6, 4] });
    s.stars(80, 3);
    s.moon(0.42, 0.55, 0.24);
    ground(s, SNOW, { flat: 2.2, rise: 0.4 });
    peaks(s, -45, 7, 13, 9);
    for (const [x, z, h, k] of [[-2.5, -4, 3.6, 1], [-1.7, -7, 3.2, 2], [2.8, -5, 3, 3]]) pine(s, [x, 0, z], h, k);
    const wolf = await actor(s, 'fenrir', 2.1, [-0.1, 0, 0], 0.8, 'down', { t: 1, pup: 'asleep', lying: true });
    wolf.bind(1);
    wolf.joints.get('laco1')!.scale.set(1.3, 1.22, 1);
    return done(s);
  },
};
