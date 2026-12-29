// The tools the pictures of the books are made with: a stage with a sky, ground, mountains, trees, chains and the villains of the game.
import * as THREE from 'three';
import { dice } from '../missions/bodies/sculpt.ts';
import { createSkin } from '../missions/skin.ts';
import { createBody, loadParts, type Act, type Villain } from '../missions/villain-body.ts';
import type { Picture } from './engraving.ts';

export type At = [x: number, y: number, z: number];
export const v = (at: At) => new THREE.Vector3(...at);
export const plain = (color: number, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true, side: THREE.DoubleSide, ...more });
export const STONE = plain(0x8d929c), DARK = plain(0x2c3038), IRON = plain(0x6d727c, { flatShading: false }), WOOD = plain(0x74706a), SNOW = plain(0xe8ebf0), RIBBON = new THREE.MeshStandardMaterial({ color: 0xe0308f, emissive: 0xe0308f, emissiveIntensity: 0.5, side: THREE.DoubleSide, roughness: 1 });

/** An empty scene. sky: how light it is at the horizon and at the top, 0..1. sun: where the light comes from. */
export function stage(eye: At, look: At, { fov = 32, sky = [0.75, 0.2] as [number, number], sun = [-4, 6, 5] as At, power = 3, ambient = 0.5 } = {}) {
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
export type Stage = ReturnType<typeof stage>;

/** Uneven ground around the middle, `flat` metres of it level. */
export function ground({ put }: Stage, material: THREE.Material = SNOW, { size = 120, rise = 0.5, flat = 3, seed = 3, y = 0 } = {}) {
  const g = new THREE.PlaneGeometry(size, size, 110, 110).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), away = Math.min(1, Math.max(0, Math.hypot(x, z) - flat) / 6);
    p.setY(i, (Math.sin(x * 0.4 + seed) * Math.cos(z * 0.33 + seed * 2) + Math.sin(x * 1.1 + z * 0.8) * 0.3) * rise * away);
  }
  g.computeVertexNormals();
  return put(g, material, [0, y, 0]);
}
export function rock({ put }: Stage, at: At, size: At, seed = 1, material: THREE.Material = STONE) {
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
export function peaks(s: Stage, z: number, low: number, high: number, seed = 1, x = 0, count = 9, gap = 9) {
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
export function pine(s: Stage, [x, y, z]: At, h: number, seed = 1, material: THREE.Material = DARK) {
  const roll = dice(seed);
  s.put(new THREE.CylinderGeometry(h * 0.02, h * 0.035, h * 0.4, 6), material, [x, y + h * 0.15, z]);
  for (let i = 0; i < 6; i++) {
    const g = new THREE.ConeGeometry(h * (0.24 - i * 0.033), h * 0.27, 11, 1, true), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) p.setY(k, p.getY(k) - roll(0, 0.07) * h);
    s.put(g, material, [x, y + h * (0.27 + i * 0.13), z]).rotation.y = roll(0, 6);
  }
}
/** Links along a smooth line. */
export function chain({ put }: Stage, line: At[], link: number, material: THREE.Material = IRON) {
  const curve = new THREE.CatmullRomCurve3(line.map(v)), count = Math.round(curve.getLength() / (link * 1.35)), z = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= count; i++) {
    const mesh = put(new THREE.TorusGeometry(link * 0.52, link * 0.17, 8, 18).scale(1.45, 1, 1), material);
    mesh.position.copy(curve.getPointAt(i / count));
    mesh.quaternion.setFromUnitVectors(z, curve.getTangentAt(i / count)).multiply(new THREE.Quaternion().setFromAxisAngle(z, (i % 2) * Math.PI / 2 + 0.3));
  }
}
/** A flat ribbon along a line; `face` says which way its flat side turns at each point. */
export function ribbon({ put }: Stage, line: THREE.Vector3[], wide: number, face: (k: number) => THREE.Vector3) {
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
export async function actor({ scene }: Stage, name: Villain, size: number, at: At, turn: number, act: Act, { t = 0, steps = 60, speed = 0, pup = null as 'awake' | 'asleep' | null, lying = false } = {}) {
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
export function young(from: THREE.BufferGeometry, part: string, asleep: boolean) {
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
export function cloaked({ put }: Stage, x: number, z: number, material: THREE.Material, s = 1) {
  const g = new THREE.LatheGeometry([[0.98, 0], [0.86, 0.6], [0.72, 1.4], [0.62, 2.1], [0.5, 2.5], [0.2, 2.72]].map(([r, y]) => new THREE.Vector2(r, y)), 72), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), y = p.getY(i), b = p.getZ(i), k = 1 + Math.sin(Math.atan2(b, a) * 11 + y) * 0.07 * (1 - y / 2.8); p.setXYZ(i, a * k * s, y * s, b * k * 0.8 * s); }
  g.computeVertexNormals();
  return put(g, material, [x, 0, z]);
}
export const done = ({ scene, camera }: Stage): Picture => ({ scene, camera });

/** A long house with a steep roof and crossed beams on the gables, like those of Asgard. */
export function hall({ scene }: Stage, [x, y, z]: At, s: number, turn = 0) {
  const house = new THREE.Group(), add = (g: THREE.BufferGeometry, m: THREE.Material, at: At, lean = 0) => { const mesh = new THREE.Mesh(g, m); mesh.position.set(...at); mesh.rotation.z = lean; mesh.castShadow = mesh.receiveShadow = true; house.add(mesh); };
  const gable = new THREE.Shape([[-0.7, 0], [0.7, 0], [0.7, 0.7], [0, 1.9], [-0.7, 0.7]].map(([a, b]) => new THREE.Vector2(a, b)));
  add(new THREE.ExtrudeGeometry(gable, { depth: 2.4, bevelEnabled: false }), SNOW, [0, 0, -1.2]);
  add(new THREE.PlaneGeometry(0.4, 0.62), new THREE.MeshBasicMaterial({ color: 0xffb52e }), [0, 0.31, 1.21]);
  for (const k of [1, -1]) { add(new THREE.BoxGeometry(0.1, 1.75, 2.7), DARK, [k * 0.46, 1.25, 0], k * 0.53); add(new THREE.BoxGeometry(0.09, 0.7, 0.09), DARK, [-k * 0.13, 2.1, 1.3], k * 0.53); }
  house.position.set(x, y, z); house.rotation.y = turn; house.scale.setScalar(s);
  scene.add(house);
}
