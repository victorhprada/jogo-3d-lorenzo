// The pictures of the books, as 3D scenes made with the models of the game. See one in gravura.html?nome=<name>; record them with capas/gravuras.mjs.
import * as THREE from 'three';
import { dice } from '../missions/bodies/sculpt.ts';
import { createSkin } from '../missions/skin.ts';
import { createBody, loadParts, type Act, type Villain } from '../missions/villain-body.ts';
import type { Picture } from './engraving.ts';

type At = [x: number, y: number, z: number];
const v = (at: At) => new THREE.Vector3(...at);
const plain = (color: number, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true, side: THREE.DoubleSide, ...more });
const STONE = plain(0x8d929c), DARK = plain(0x2c3038), IRON = plain(0x6d727c, { flatShading: false }), WOOD = plain(0x74706a), SNOW = plain(0xe8ebf0), RIBBON = new THREE.MeshStandardMaterial({ color: 0xe0308f, emissive: 0xe0308f, emissiveIntensity: 0.5, side: THREE.DoubleSide, roughness: 1 });

/** An empty scene. sky: how light it is at the horizon and at the top, 0..1. sun: where the light comes from. */
function stage(eye: At, look: At, { fov = 32, sky = [0.75, 0.2] as [number, number], sun = [-4, 6, 5] as At, power = 3, ambient = 0.5 } = {}) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 400), key = new THREE.DirectionalLight(0xffffff, power);
  camera.position.set(...eye);
  camera.lookAt(...look);
  key.position.copy(v(look)).addScaledVector(v(sun).normalize(), 30);
  key.target.position.set(...look);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  key.shadow.normalBias = 0.05;
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, far: 80 });
  // The sky is a sheet far behind, lighter near the ground.
  const sheet = new THREE.PlaneGeometry(1, 1, 1, 24), tone = new Float32Array(sheet.attributes.position.count * 3);
  for (let i = 0; i < tone.length / 3; i++) tone.fill(THREE.MathUtils.lerp(sky[0], sky[1], Math.min(1, Math.max(0, sheet.attributes.position.getY(i) * 1.3 + 0.4))) ** 2.2, i * 3, i * 3 + 3);
  sheet.setAttribute('color', new THREE.BufferAttribute(tone, 3));
  const back = new THREE.Mesh(sheet, new THREE.MeshBasicMaterial({ vertexColors: true, depthWrite: false })), size = 2 * 300 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * 1.05;
  back.scale.set(size, size, 1);
  back.position.z = -300;
  camera.add(back);
  scene.add(camera, key, key.target, new THREE.HemisphereLight(0xffffff, 0x777777, ambient));
  const put = (geometry: THREE.BufferGeometry, material: THREE.Material, at: At = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };
  /** On the sky, by the place on the picture: x and y from -1 to 1. */
  const moon = (x: number, y: number, r: number) => {
    const disc = (radius: number, light: number, z: number) => { const m = new THREE.Mesh(new THREE.CircleGeometry(radius, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(light, light, light), depthWrite: false })); m.position.set(x * size * 0.455, y * size / 2, z); m.renderOrder = 1; camera.add(m); };
    disc(r * size * 0.62, sky[1] ** 2.2 + 0.12, -299);
    disc(r * size / 2, 6, -298);
  };
  const stars = (count: number, seed = 5) => {
    const roll = dice(seed);
    for (let i = 0; i < count; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(size * roll(0.0012, 0.0035), 5), new THREE.MeshBasicMaterial({ color: 0xffffff, depthWrite: false })); m.material.color.multiplyScalar(5); m.position.set(roll(-0.46, 0.46) * size, roll(-0.05, 0.5) * size, -299.5); camera.add(m); }
  };
  return { scene, camera, put, moon, stars };
}
type Stage = ReturnType<typeof stage>;

/** Uneven ground around the middle, `flat` metres of it level. */
function ground({ put }: Stage, material: THREE.Material = SNOW, { size = 120, rise = 0.5, flat = 3, seed = 3, y = 0 } = {}) {
  const g = new THREE.PlaneGeometry(size, size, 110, 110).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), away = Math.min(1, Math.max(0, Math.hypot(x, z) - flat) / 6);
    p.setY(i, (Math.sin(x * 0.4 + seed) * Math.cos(z * 0.33 + seed * 2) + Math.sin(x * 1.1 + z * 0.8) * 0.3) * rise * away);
  }
  g.computeVertexNormals();
  return put(g, material, [0, y, 0]);
}
function rock({ put }: Stage, at: At, size: At, seed = 1, material: THREE.Material = STONE) {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i);
    const k = 1 + Math.sin(q.x * 3.1 + seed) * Math.sin(q.y * 4.3 + seed * 2) * 0.2 + Math.sin(q.z * 5.7 + seed * 3 + q.x * 4) * 0.12 + Math.sin(q.y * 11 + q.x * 9 + seed) * 0.05;
    p.setXYZ(i, q.x * k * size[0], q.y * k * size[1], q.z * k * size[2]);
  }
  g.computeVertexNormals();
  return put(g, material, at);
}
/** Mountains with snow on top, in a row. */
function peaks(s: Stage, z: number, low: number, high: number, seed = 1, x = 0, count = 9, gap = 9) {
  const roll = dice(seed);
  for (let i = 0; i < count; i++) {
    const h = roll(low, high), g = new THREE.ConeGeometry(h * 0.75, h, 9, 7), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { // the same corner always goes to the same place, so that the seam stays shut
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), push = 1 + Math.sin(Math.round(x * 50) * 1.7 + Math.round(z * 50) * 2.3 + y * 5) * 0.16;
      if (y < h * 0.49) p.setXYZ(k, x * push, y, z * push);
    }
    g.computeVertexNormals();
    s.put(g, i % 2 ? STONE : SNOW, [x + (i - (count - 1) / 2) * gap + roll(-2, 2), h * 0.42, z + roll(-4, 4)]);
  }
}
function pine(s: Stage, [x, y, z]: At, h: number, seed = 1, material: THREE.Material = DARK) {
  const roll = dice(seed);
  s.put(new THREE.CylinderGeometry(h * 0.02, h * 0.035, h * 0.4, 6), material, [x, y + h * 0.15, z]);
  for (let i = 0; i < 6; i++) {
    const g = new THREE.ConeGeometry(h * (0.24 - i * 0.033), h * 0.27, 11, 1, true), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) p.setY(k, p.getY(k) - roll(0, 0.07) * h);
    s.put(g, material, [x, y + h * (0.27 + i * 0.13), z]).rotation.y = roll(0, 6);
  }
}
/** Links along a smooth line. */
function chain({ put }: Stage, line: At[], link: number, material: THREE.Material = IRON) {
  const curve = new THREE.CatmullRomCurve3(line.map(v)), count = Math.round(curve.getLength() / (link * 1.35)), z = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= count; i++) {
    const mesh = put(new THREE.TorusGeometry(link * 0.52, link * 0.17, 8, 18).scale(1.45, 1, 1), material);
    mesh.position.copy(curve.getPointAt(i / count));
    mesh.quaternion.setFromUnitVectors(z, curve.getTangentAt(i / count)).multiply(new THREE.Quaternion().setFromAxisAngle(z, (i % 2) * Math.PI / 2 + 0.3));
  }
}
/** A flat ribbon along a line; `face` says which way its flat side turns at each point. */
function ribbon({ put }: Stage, line: THREE.Vector3[], wide: number, face: (k: number) => THREE.Vector3) {
  const curve = new THREE.CatmullRomCurve3(line), n = 260, spots: number[] = [], index: number[] = [];
  for (let i = 0; i <= n; i++) {
    const p = curve.getPoint(i / n), side = face(i / n).normalize().multiplyScalar(wide / 2);
    spots.push(...p.clone().add(side).toArray(), ...p.sub(side).toArray());
    if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)).setIndex(index);
  g.computeVertexNormals();
  return put(g, RIBBON);
}

/** A villain of the game, settled in a pose. turn: where it faces, 0 for the camera on +Z. */
async function actor({ scene }: Stage, name: Villain, size: number, at: At, turn: number, act: Act, { t = 0, steps = 60, speed = 0, pup = null as 'awake' | 'asleep' | null, lying = false } = {}) {
  const parts = await loadParts(name), body = createBody(name, size, createSkin(name));
  await new Promise((done) => setTimeout(done)); // the body dresses itself when the parts arrive
  if (!body.object.children.some((c) => c.children.length)) body.dress(parts);
  body.object.visible = true;
  body.object.position.set(...at);
  body.object.rotation.y = turn;
  if (pup) body.puppy(1);
  for (let i = 0; i < steps; i++) body.pose(act, 0.05, t, speed);
  scene.add(body.object);
  const joints = new Map<string, THREE.Mesh>();
  body.object.traverse((o) => { const part = o instanceof THREE.Mesh && parts.find(({ geometry }) => geometry === o.geometry); if (part) joints.set(part.name, o as THREE.Mesh); });
  if (pup) for (const part of ['cabeca', 'mandibula']) { const joint = joints.get(part)!; joint.geometry = young(joint.geometry, part, pup === 'asleep'); }
  if (pup) for (const side of pup === 'asleep' ? [-1] : [1, -1]) { // round pupils with a spark, or the line of a shut eye
    const ink = (g: THREE.BufferGeometry, light: number, x: number, y: number, z: number) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(light, light, light) })); m.position.set(side * x, y, z); m.rotation.y = side * 0.55; joints.get('cabeca')!.add(m); };
    if (pup === 'asleep') ink(new THREE.TorusGeometry(0.042, 0.011, 6, 14, Math.PI).rotateZ(Math.PI), 3, 0.122, 0.13, 0.31);
    else { ink(new THREE.SphereGeometry(0.036, 14, 10).scale(1, 1.15, 0.5), 0.002, 0.113, 0.112, 0.338); ink(new THREE.SphereGeometry(0.012, 8, 6), 6, 0.108, 0.134, 0.358); }
  }
  if (pup) { joints.get('mandibula')!.rotation.x = 0; joints.get('cauda')!.scale.setScalar(0.7); }
  if (lying) { // flat on the ground, paws ahead
    for (const side of ['e', 'd']) for (const [part, x] of [['braco', -1.0], ['antebraco', -0.25], ['coxa', -1.25], ['canela', -0.3]] as const) joints.get(`${part}-${side}`)!.rotation.x = x;
    joints.get('cauda')!.rotation.set(0.3, 0.5, 0);
    joints.get('cabeca')!.rotation.set(pup ? 0.18 : 0.05, pup ? 0.3 : -0.15, 0);
    joints.get('quadril')!.position.y = 1.1 - (pup ? 0.72 : 0.7);
  }
  return { ...body, joints };
}
/** The head of the wolf made into that of a puppy: no fangs, a short muzzle and big eyes, or shut ones. */
function young(from: THREE.BufferGeometry, part: string, asleep: boolean) {
  const g = from.clone(), p = g.attributes.position, kind = g.attributes.aSkin, fang = 5, muzzle = part === 'cabeca' ? 0.22 : 0.06; // fang: its place in the list of skins/fenrir.ts
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (part === 'cabeca' && kind.getX(i) < 0) { // the eyes, each around its middle
      const side = Math.sign(x), k = asleep ? 0 : 1.9;
      x = side * 0.1 + (x - side * 0.093) * k; y = 0.115 + (y - 0.122) * k * 1.4; z = (asleep ? 0.2 : 0.3) + (z - 0.285) * k;
    }
    if (z > muzzle) z = muzzle + (z - muzzle) * 0.55;
    if (kind.getX(i) === fang) { x = 0; y = 0; z = 0; }
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}
/** Somebody in a long cloak, 2.7 m tall, standing at x and z. */
function cloaked({ put }: Stage, x: number, z: number, material: THREE.Material, s = 1) {
  const g = new THREE.LatheGeometry([[0.98, 0], [0.86, 0.6], [0.72, 1.4], [0.62, 2.1], [0.5, 2.5], [0.2, 2.72]].map(([r, y]) => new THREE.Vector2(r, y)), 72), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), y = p.getY(i), b = p.getZ(i), k = 1 + Math.sin(Math.atan2(b, a) * 11 + y) * 0.07 * (1 - y / 2.8); p.setXYZ(i, a * k * s, y * s, b * k * 0.8 * s); }
  g.computeVertexNormals();
  return put(g, material, [x, 0, z]);
}
const done = ({ scene, camera }: Stage): Picture => ({ scene, camera });

/** A long house with a steep roof and crossed beams on the gables, like those of Asgard. */
function hall({ scene }: Stage, [x, y, z]: At, s: number, turn = 0) {
  const house = new THREE.Group(), add = (g: THREE.BufferGeometry, m: THREE.Material, at: At, lean = 0) => { const mesh = new THREE.Mesh(g, m); mesh.position.set(...at); mesh.rotation.z = lean; mesh.castShadow = mesh.receiveShadow = true; house.add(mesh); };
  const gable = new THREE.Shape([[-0.7, 0], [0.7, 0], [0.7, 0.7], [0, 1.9], [-0.7, 0.7]].map(([a, b]) => new THREE.Vector2(a, b)));
  add(new THREE.ExtrudeGeometry(gable, { depth: 2.4, bevelEnabled: false }), SNOW, [0, 0, -1.2]);
  add(new THREE.PlaneGeometry(0.4, 0.62), new THREE.MeshBasicMaterial({ color: 0xffb52e }), [0, 0.31, 1.21]);
  for (const k of [1, -1]) { add(new THREE.BoxGeometry(0.1, 1.75, 2.7), DARK, [k * 0.46, 1.25, 0], k * 0.53); add(new THREE.BoxGeometry(0.09, 0.7, 0.09), DARK, [-k * 0.13, 2.1, 1.3], k * 0.53); }
  house.position.set(x, y, z); house.rotation.y = turn; house.scale.setScalar(s);
  scene.add(house);
}

export const SCENES: Record<string, () => Promise<Picture>> = {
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
