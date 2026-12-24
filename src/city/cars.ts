// Invented car bodies, in metres with their nose towards -Z, and everything that moves or stops them.
import * as THREE from 'three';
import { detail } from './detail.ts';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { Hit, Prey } from '../contracts.ts';
import { BRIDGE, CURB, TAXI, random } from './layout.ts';
import type { Lane, Thing } from './layout.ts';
import { createCarMaterial } from './materials.ts';
import { merge } from './props.ts';

type Pair = [number, number];
/** top: height of bonnet, belt line and boot along z. front, rear: z of the cabin at its foot and at the roof. */
interface Shape { half: number; width: number; roof: number; wheel: number; axles: Pair; top: Pair[]; front: Pair; rear: Pair; lean: Pair; doors: number }
const SEDAN: Shape = { half: 2.36, width: 0.92, roof: 1.45, wheel: 0.335, axles: [-1.42, 1.4], front: [-1.08, -0.3], rear: [1.86, 0.98], lean: [0.91, 0.7], doors: 0,
  top: [[-2.36, 0.64], [-2.24, 0.76], [-1.8, 0.87], [-1, 0.97], [1.6, 1.03], [2.2, 1.02], [2.36, 0.88]] };
const SUV: Shape = { half: 2.38, width: 0.97, roof: 1.73, wheel: 0.38, axles: [-1.45, 1.42], front: [-1.12, -0.42], rear: [2.24, 1.9], lean: [0.92, 0.76], doors: 1,
  top: [[-2.38, 0.8], [-2.27, 0.96], [-1.75, 1.06], [-1, 1.12], [2.2, 1.17], [2.38, 1.02]] };
const HATCH: Shape = { half: 2.04, width: 0.88, roof: 1.5, wheel: 0.325, axles: [-1.28, 1.26], front: [-1.14, -0.38], rear: [1.92, 1.42], lean: [0.91, 0.73], doors: 2,
  top: [[-2.04, 0.68], [-1.93, 0.81], [-1.5, 0.92], [-0.95, 1], [1.8, 1.07], [2.04, 0.92]] };
const VAN: Shape = { half: 2.65, width: 0.99, roof: 2.2, wheel: 0.36, axles: [-1.72, 1.62], front: [-1.96, -1.2], rear: [2.6, 2.52], lean: [0.95, 0.84], doors: 3,
  top: [[-2.65, 0.82], [-2.54, 1], [-2.1, 1.12], [-1.7, 1.2], [2.5, 1.24], [2.65, 1.14]] };
const SHAPES = [SEDAN, SUV, HATCH, VAN];
/** Their names in the file made in Blender. */
const NAMES = ['seda', 'suv', 'hatch', 'van'];

/** What the material needs to know: body, cabin, wheel, underside, roof sign. From 5 on, only in the models made in Blender. */
const BODY = 0, CABIN = 1, WHEEL = 2, UNDER = 3, SIGN = 4, PLASTIC = 5, CHROME = 6, MIRROR = 7, ALLOY = 8, TYRE = 9;
/** Parts by the name of their Blender material. */
const PARTS: Record<string, number> = { carroceria: BODY, pintura: BODY, cabine: CABIN, roda: WHEEL, fundo: UNDER, plastico: PLASTIC, cromado: CHROME, espelho: MIRROR, aro: ALLOY, pneu: TYRE, luminoso: SIGN };
/** aInfo of paint without panels, lamps or grille. */
const PLAIN = [90, 1, 0, 0];
const lerp = THREE.MathUtils.lerp;
const along = (line: Pair[], z: number) => {
  let i = 1;
  while (i < line.length - 1 && line[i][0] < z) i++;
  const [a, b] = [line[i - 1], line[i]];
  return lerp(a[1], b[1], THREE.MathUtils.clamp((z - a[0]) / (b[0] - a[0]), 0, 1));
};

/** Smooth along the skin, creased where faces meet sharply. */
function creased(g: THREE.BufferGeometry) {
  const flat = g.toNonIndexed();
  g.computeVertexNormals(); flat.computeVertexNormals();
  const smooth = g.toNonIndexed().attributes.normal, hard = flat.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < hard.count; i++) {
    a.fromBufferAttribute(smooth, i); b.fromBufferAttribute(hard, i);
    if (a.dot(b) > 0.78) hard.setXYZ(i, a.x, a.y, a.z);
  }
  return flat;
}
/** Joins rings of points into a skin. closed: also the strip from last point to first. info: aInfo of a vertex. */
function skin(rings: number[][][], part: number, closed: boolean, info: (ring: number, p: number[]) => number[]) {
  const n = rings[0].length, index: number[] = [], position = rings.flat(2), last = (rings.length - 1) * n;
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n - (closed ? 0 : 1); i++) {
    const a = r * n + i, b = r * n + ((i + 1) % n);
    index.push(a, b, b + n, a, b + n, a + n);
  }
  for (let i = 1; i < n - 1; i++) {
    if (part === BODY) index.push(0, i + 1, i); // a cabin's floor is inside the body
    index.push(last, last + i, last + i + 1);
  }
  const g = new THREE.BufferGeometry().setIndex(index).setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('aInfo', new THREE.Float32BufferAttribute(rings.flatMap((ring, r) => ring.flatMap((p) => info(r, p))), 4));
  return tagged(creased(g), part);
}
function tagged(g: THREE.BufferGeometry, part: number, info = [0, 0, 0, 0]) {
  const n = g.attributes.position.count;
  if (!g.attributes.aInfo) g.setAttribute('aInfo', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => info).flat(), 4));
  return g.setAttribute('aPart', new THREE.Float32BufferAttribute(new Array(n).fill(part), 1));
}
const block = (w: number, h: number, d: number, part: number, x: number, y: number, z: number, info?: number[]) => {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed().translate(x, y, z);
  g.deleteAttribute('uv');
  return tagged(g, part, info);
};

function body(c: Shape, near: boolean) {
  const { half, width, wheel, axles, top, doors } = c, sill = doors === 1 ? 0.3 : 0.23, arch = wheel + 0.055;
  const stations = near ? [...top.map(([z]) => z), -half + 0.05, half - 0.05, -0.5, 0, 0.5] : [-half, -half * 0.72, half * 0.8, half];
  if (near) for (const z of axles) for (const a of [-1.02, -1, -0.92, -0.72, -0.4, 0, 0.4, 0.72, 0.92, 1, 1.02]) stations.push(z + a * arch);
  stations.sort((a, b) => a - b);
  const rings = stations.filter((z, i) => i === 0 || z - stations[i - 1] > 0.004).map((z) => {
    const reach = Math.min(...axles.map((a) => Math.abs(z - a))), end = Math.max(0, 1 - (half - Math.abs(z)) / 0.55), high = along(top, z);
    const low = near && reach <= arch * 1.001 ? wheel + Math.sqrt(Math.max(0, arch * arch - reach * reach)) : sill + 0.13 * end ** 2;
    const w = width * (1 - 0.2 * end ** 2.4), up = (y: number, gap: number) => Math.min(Math.max(y, low + gap), high - 0.06);
    const side: Pair[] = near
      ? [[0.82, low], [0.965, low + 0.025], [0.99, up(0.45, 0.04)], [1, up(0.64, 0.055)], [0.975, Math.max(high - 0.15, low + 0.07)], [0.945, high - 0.05], [0.86, high - 0.008], [0.4, high + 0.022]]
      : [[0.95, low], [1, 0.6], [0.92, high]];
    const right = side.map(([x, y]) => [x * w, y, z]);
    return [...right, ...right.map(([x, y]) => [-x, y, z]).reverse()];
  });
  return skin(rings, BODY, near, () => bodyInfo(c));
}

/** Foot of the cabin, a little inside the body. */
const foot = (c: Shape) => along(c.top, 0) - 0.05;
/** Ends and half width of the cabin at a share of its height; the material places pillars and windows by them. */
function outline({ width, front, rear, lean }: Shape, h: number) {
  const t = Math.min(h, 1);
  return { zf: lerp(front[0], front[1], t), zb: lerp(rear[0], rear[1], t), w: width * lerp(lean[0], lean[1], t) + 0.05 * Math.sin(Math.PI * t) * 0.6 };
}
const cabinInfo = (c: Shape, h: number) => { const { zf, zb, w } = outline(c, h); return [h, zf, zb, w + (c.doors === 3 ? 10 : 0)]; };
const bodyInfo = ({ half, width, top, doors }: Shape) => [half, width, along(top, -half + 0.12), doors];

function cabin(c: Shape, near: boolean) {
  const levels: Pair[] = near ? [[0, 0], [0.45, 0], [0.9, 0], [0.975, 0.03], [1, 0.1], [1.012, 0.32]] : [[0, 0], [1, 0.02]];
  const place = ([h, inset]: Pair) => {
    const { zf, zb, w } = outline(c, h);
    return { y: lerp(foot(c), c.roof, h), w: w - inset, a: zf + inset, b: zb - inset };
  };
  const rings = levels.map((level) => {
    const { y, w, a, b } = place(level), r = 0.13;
    if (!near) return [[w, y, a], [w, y, b], [-w, y, b], [-w, y, a]].reverse();
    const bow = 0.07, right = [[0, a - bow], [w * 0.6, a - bow * 0.6], [w - r, a], [w - r * 0.3, a + r * 0.35], [w, a + r], [w + 0.012, (a + b) / 2], [w, b - r], [w - r * 0.3, b - r * 0.35], [w - r, b], [0, b + bow * 0.6]];
    return [...right.map(([x, z]) => [x, y, z]), ...right.slice(1, -1).reverse().map(([x, z]) => [-x, y, z])].reverse();
  });
  // Pillars and windows are drawn from the share of height and the cabin's ends at that height.
  return skin(rings, CABIN, true, (r) => cabinInfo(c, levels[r][0]));
}

function wheels({ wheel: r, width, axles }: Shape, near: boolean) {
  const parts: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) for (const z of axles) {
    let g: THREE.BufferGeometry;
    if (near) {
      const line = [[0, 0.075], [0.62, 0.085], [0.68, 0.11], [0.93, 0.11], [1, 0.075], [1, -0.11]].map(([x, y]) => new THREE.Vector2(Math.max(x * r, 1e-4), y)).reverse();
      g = new THREE.LatheGeometry(line, 18).toNonIndexed().rotateZ(-side * Math.PI / 2);
    } else g = new THREE.CircleGeometry(r, 5).toNonIndexed().rotateY(side * Math.PI / 2);
    g.deleteAttribute('uv');
    const p = g.attributes.position;
    g.setAttribute('aInfo', new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => [p.getY(i), p.getZ(i), r, side]).flat(), 4));
    parts.push(tagged(g.translate(side * (near ? width - 0.135 : width + 0.01), r, z), WHEEL));
  }
  return parts;
}

function model(c: Shape, near: boolean) {
  const { half, width, roof, front, axles, wheel } = c, parts = [body(c, near), cabin(c, near), ...wheels(c, near)];
  if (near) {
    parts.push(block(width * 1.45, 0.5, half * 1.75, UNDER, 0, 0.45, 0));
    // Housings in body colour, with the mirror itself on their back.
    for (const s of [-1, 1]) parts.push(block(0.27, 0.13, 0.11, BODY, s * (width + 0.02), along(c.top, 0) + 0.08, front[0] + 0.42, PLAIN));
    for (const z of axles) parts.push(block(width * 1.5, wheel, 0.06, UNDER, 0, wheel, z));
  }
  if (near && c === SEDAN) parts.push(block(0.62, 0.15, 0.2, SIGN, 0, roof + 0.09, 0.25));
  return merge(parts);
}

/** For cars a few pixels long: the outline without wheels. */
function speck(c: Shape) {
  const { half, width, roof, top } = c, box = (y: number, w: number, a: number, b: number) => [[-w, y, a], [-w, y, b], [w, y, b], [w, y, a]];
  const rings = [-half, -half * 0.72, half].map((z) => { const y = along(top, z * 0.96); return [[width, 0.16, z], [width * 0.95, y, z], [-width * 0.95, y, z], [-width, 0.16, z]]; });
  const low = outline(c, 0), high = outline(c, 1);
  return merge([skin(rings, BODY, false, () => bodyInfo(c)), skin([box(foot(c), low.w, low.zf, low.zb), box(roof, high.w, high.zf, high.zb)], CABIN, true, (r) => cabinInfo(c, r))]);
}

/** One geometry out of a car made in Blender (blender/carros.py), with what the material needs to know of each vertex. */
function dressed(root: THREE.Object3D, c: Shape) {
  const position: number[] = [], normal: number[] = [], part: number[] = [], info: number[] = [], index: number[] = [];
  const p = new THREE.Vector3(), turn = new THREE.Matrix3(), whole = bodyInfo(c), low = foot(c);
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const { position: from, normal: out } = o.geometry.attributes, order = o.geometry.index!, base = position.length / 3;
    const name = (o.material as THREE.Material).name.replace(/^carro-/, ''), kind = PARTS[name];
    if (kind === undefined) throw new Error(`Parte de carro desconhecida: ${name}`);
    turn.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < from.count; i++) {
      p.fromBufferAttribute(from, i).applyMatrix4(o.matrixWorld);
      position.push(p.x, p.y, p.z); part.push(kind);
      const axle = c.axles[p.z < 0 ? 0 : 1];
      info.push(...(kind === CABIN ? cabinInfo(c, (p.y - low) / (c.roof - low)) : name === 'carroceria' ? whole : kind === BODY ? PLAIN
        : kind === WHEEL || kind === ALLOY || kind === TYRE ? [p.y - c.wheel, p.z - axle, c.wheel, Math.sign(p.x)] : [0, 0, 0, 0]));
      p.fromBufferAttribute(out, i).applyMatrix3(turn).normalize();
      normal.push(p.x, p.y, p.z);
    }
    // The left half is the right one mirrored, which turns its faces inside out.
    const flip = o.matrixWorld.determinant() < 0 ? 2 : 0;
    for (let i = 0; i < order.count; i += 3) for (let k = 0; k < 3; k++) index.push(base + order.getX(i + Math.abs(flip - k)));
  });
  const g = new THREE.BufferGeometry().setIndex(index);
  for (const [name, list, size] of [['position', position, 3], ['normal', normal, 3], ['aPart', part, 1], ['aInfo', info, 4]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
  return g;
}

/** Body and cabin of each shape as boxes: middle along the car, half length, half width, top. */
const BOXES = SHAPES.map((c) => [
  [0, c.half, c.width, along(c.top, 0)],
  [(c.front[1] + c.rear[1]) / 2, (c.rear[1] - c.front[1]) / 2 + 0.15, c.width * 0.85, c.roof],
]);

/** How far each level of detail reaches: Blender's finest, Blender's lighter one, wheels as discs, outline only. */
const REACH = [16, 65, 200, 650];
const NEAR = REACH[1], FAR = REACH[3], SOLID = 22, GAP = 6.6;
const HEALTH = 3, RESPAWN = 5, FADE = 0.6, HOP = 5, BURNT = [-1, 0, 0];
const PAINTS = [0xd9dadb, 0x15171a, 0x8c9094, 0x3a3e44, 0x1f3450, 0x5e1a1a, 0xb8b2a4, 0x23392f];
/** wait runs from RESPAWN down to 0 as a wreck, then on to -FADE while the new car grows in. row: the cars of its lane. */
interface Car extends Prey { health: number; lane: Lane | null; x: number; y: number; z: number; dx: number; dz: number; s: number; v: number; cruise: number; shape: number; tint: number[]; row: Car[] }
const slope = (BRIDGE.top - CURB) / (BRIDGE.shore - BRIDGE.start);

export function createCars(lanes: Lane[], parked: Thing[], taxis: Thing[], instanced: (g: THREE.BufferGeometry, m: THREE.Material, n: number, shadow: boolean) => { mesh: THREE.InstancedMesh; tint: THREE.InstancedBufferAttribute; send(count: number): void }) {
  const rnd = random(91), color = new THREE.Color(), cars: Car[] = [], rows: Car[][] = [];
  const wrecks: Car[] = [], blown: Car[] = [];
  const kind = () => { const r = rnd(); return r < 0.42 ? 0 : r < 0.75 ? 1 : r < 0.92 ? 2 : 3; };
  const add = (car: Partial<Car>, taxi: boolean, tint: number) => {
    const made: Car = { lane: null, x: 0, y: 0, z: 0, dx: 0, dz: -1, s: 0, v: 0, cruise: 0, row: [], position: new THREE.Vector3(car.x, (car.y ?? 0) + 0.8, car.z), health: HEALTH, wait: -FADE, ...car, shape: taxi ? 0 : kind(), tint: color.set(taxi ? TAXI : tint).toArray(),
      hurt(damage) {
        if (made.wait > 0 || (made.health -= damage) > 0) return;
        made.wait = RESPAWN;
        made.v = 0;
        wrecks.push(made);
        blown.push(made);
      },
    };
    cars.push(made);
    return made;
  };
  for (const [list, taxi] of [[parked, false], [taxis, true]] as const) for (const t of list) add({ x: t.x, y: t.y, z: t.z, dx: -Math.sin(t.turn), dz: -Math.cos(t.turn) }, taxi, t.tint);
  lanes.forEach((lane, l) => {
    const n = Math.max(1, Math.round(lane.length / 75)), cruise = 9 + (l % 4) * 1.3;
    const row: Car[] = [];
    rows.push(row);
    for (let i = 0; i < n; i++) row.push(add({ lane, row, dx: lane.dx, dz: lane.dz, s: ((i + ((l * 7 + i * 5) % 10) / 13) / n) * lane.length, v: cruise, cruise }, (l * 5 + i * 3) % 7 < 2, PAINTS[(l + i * 3) % PAINTS.length]));
  });
  /** Lanes that begin at an end of the map and run inwards: not those leaving the park or the island. */
  const entries = lanes.map((_, l) => l).filter((l) => { const { x, z, dx, dz, length } = lanes[l]; return Math.hypot(x, z) > Math.hypot(x + dx * length, z + dz * length) - 100; });
  /** A new car for a wreck drives in from the start of a lane. */
  const enter = (car: Car) => {
    car.health = HEALTH;
    if (!car.lane || !entries.includes(lanes.indexOf(car.lane))) {
      const l = entries[Math.floor(rnd() * entries.length)];
      if (l === undefined) return;
      car.row.splice(car.row.indexOf(car), 1); // a parked car's row is empty
      car.lane = lanes[l]; car.row = rows[l]; car.cruise = 9 + (l % 4) * 1.3;
      car.dx = car.lane.dx; car.dz = car.lane.dz;
      car.row.push(car);
    }
    car.s = car.v = 0;
    while (car.row.some((o) => o !== car && o.s === car.s)) car.s += 0.01; // two cars at one point would wait for each other forever
  };
  const totals = SHAPES.map((_, k) => Math.max(1, cars.filter((c) => c.shape === k).length)), material = createCarMaterial();
  // Up close, the cars built here stand in until those made in Blender arrive.
  const sets = [(c: Shape) => model(c, true), (c: Shape) => model(c, true), (c: Shape) => model(c, false), speck].flatMap((build, level) => SHAPES.map((c, k) => instanced(build(c), material, totals[k], level < 2)));
  const counts = sets.map(() => 0);
  /** Cars the hero can touch right now, and those smoke can. */
  const solid: Car[] = [], close: Car[] = [];

  /** Keeps its distance from the car ahead and stops for the hero. */
  const drive = (car: Car, lane: Lane, dt: number, focus: THREE.Vector3) => {
    if (car.wait > 0) return;
    let room = Infinity;
    for (const o of car.row) if (o !== car) room = Math.min(room, ((o.s - car.s + lane.length) % lane.length) - GAP);
    const fx = focus.x - car.x, fz = focus.z - car.z, ahead = fx * car.dx + fz * car.dz;
    if (ahead > 0 && ahead < 30 && Math.abs(fx * car.dz - fz * car.dx) < 1.7 && Math.abs(focus.y - car.y) < 1.6) room = Math.min(room, ahead - 4.6);
    const want = Math.min(car.cruise, Math.max(0, room * 0.9));
    car.v += THREE.MathUtils.clamp(want - car.v, -14 * dt, 3.5 * dt);
    car.s = (car.s + Math.min(car.v * dt, Math.max(0, room))) % lane.length;
    car.x = lane.x + lane.dx * car.s; car.z = lane.z + lane.dz * car.s;
    const run = lane.ramp > 0 ? car.s : lane.length - car.s;
    car.y = lane.ramp ? Math.min(BRIDGE.top, CURB + (run + 4) * slope) : 0;
    car.position.set(car.x, car.y + 0.8, car.z);
  };

  const update = (dt: number, focus: THREE.Vector3) => {
    counts.fill(0);
    solid.length = close.length = 0;
    for (let i = wrecks.length - 1; i >= 0; i--) if (wrecks[i].wait <= 0) enter(wrecks.splice(i, 1)[0]);
    for (const car of cars) {
      const { lane, dx, dz, tint } = car;
      if (car.wait > -FADE) car.wait = Math.max(-FADE, car.wait - dt);
      if (lane) drive(car, lane, dt, focus);
      const d = (car.x - focus.x) ** 2 + (car.y - focus.y) ** 2 + (car.z - focus.z) ** 2;
      // Only what is drawn follows the graphics level: cars are solid at the same distances in all of them.
      const seen = d / detail.reach ** 2;
      if (seen > FAR * FAR) continue;
      if (d < SOLID * SOLID) solid.push(car);
      if (d < NEAR * NEAR) close.push(car);
      // Grows in and out at lane ends and when a new car replaces a wreck.
      const k = Math.min(1, Math.abs(car.wait) / FADE, lane ? Math.min(car.s, lane.length - car.s) / 6 : 1) + 1e-4;
      const t = RESPAWN - car.wait, hop = car.wait > 0 ? Math.max(0, HOP * t - 4.9 * t * t) : 0; // thrown up by the blast
      const climb = lane?.ramp && car.y < BRIDGE.top ? slope * lane.ramp : 0;
      const set = car.shape + REACH.findIndex((r) => seen <= r * r) * SHAPES.length, m = sets[set].mesh.instanceMatrix.array, o = counts[set] * 16;
      m[o] = -dz * k; m[o + 1] = 0; m[o + 2] = dx * k; m[o + 3] = 0;
      m[o + 4] = -dx * climb * k; m[o + 5] = k; m[o + 6] = -dz * climb * k; m[o + 7] = 0;
      m[o + 8] = -dx * k; m[o + 9] = -climb * k; m[o + 10] = -dz * k; m[o + 11] = 0;
      m[o + 12] = car.x; m[o + 13] = car.y + hop; m[o + 14] = car.z; m[o + 15] = 1;
      sets[set].tint.array.set(car.wait > 0 ? BURNT : tint, counts[set] * 3);
      counts[set]++;
    }
    sets.forEach((s, i) => s.send(counts[i]));
  };

  /** Calls visit with the point in car axes: across, along, box half sizes, box top. */
  const boxes = (x: number, z: number, visit: (car: Car, u: number, w: number, hu: number, hw: number, top: number) => void) => {
    for (const car of solid) {
      const fx = x - car.x, fz = z - car.z, u = fz * car.dx - fx * car.dz, w = -(fx * car.dx + fz * car.dz);
      for (const [mid, hw, hu, top] of BOXES[car.shape]) visit(car, u, w - mid, hu, hw, car.y + top);
    }
  };
  const normal = new THREE.Vector3();
  /** Puts the cars made in Blender in place of the near ones. */
  const dress = (scene: THREE.Object3D) => {
    const made = ['perto', 'medio'].flatMap((level) => SHAPES.map((c) => {
      const root = scene.getObjectByName(`${NAMES[SHAPES.indexOf(c)]}-${level}`);
      if (!root) throw new Error('Falta um carro no arquivo.');
      return dressed(root, c);
    }));
    made.forEach((g, i) => {
      const { mesh } = sets[i], old = mesh.geometry;
      mesh.geometry = g.setAttribute('aTint', old.attributes.aTint);
      old.dispose();
    });
  };
  // Without a DOM (tests) or without cars (Asgard) nothing is fetched.
  if (typeof document !== 'undefined' && cars.length) new GLTFLoader().loadAsync('/modelos/carros.glb').then(({ scene }) => dress(scene)).catch((error) => console.error('Carros do Blender:', error));
  return {
    meshes: sets.map((s) => s.mesh), update, wrecks, blown, dress,
    aim(origin: THREE.Vector3, dir: THREE.Vector3, max: number) {
      let best: Car | null = null, least = 1;
      for (const car of cars) {
        if (car.wait > 0) continue;
        const x = car.position.x - origin.x, y = car.position.y - origin.y, z = car.position.z - origin.z, ahead = x * dir.x + y * dir.y + z * dir.z;
        if (ahead <= 0 || ahead > max) continue;
        const off = Math.sqrt(Math.max(0, x * x + y * y + z * z - ahead * ahead)) / (1.6 + ahead * 0.015);
        if (off < least) { least = off; best = car; }
      }
      return best;
    },
    blast(at: THREE.Vector3, radius: number, damage: number) {
      for (const car of cars) if (car.position.distanceToSquared(at) < radius * radius) car.hurt(damage);
    },
    raycast(origin: THREE.Vector3, dir: THREE.Vector3, max: number): Hit | null {
      let distance = max, target: Car | null = null, face = 0;
      for (const car of cars) {
        const x = car.position.x - origin.x, y = car.position.y - origin.y, z = car.position.z - origin.z, ahead = x * dir.x + y * dir.y + z * dir.z;
        if (ahead < -3 || ahead > distance + 3 || x * x + y * y + z * z - ahead * ahead > 9) continue;
        const { dx, dz } = car, from = [x * dz - z * dx, origin.y - car.y, x * dx + z * dz], step = [dir.z * dx - dir.x * dz, dir.y, -(dir.x * dx + dir.z * dz)];
        for (const [mid, hw, hu, top] of BOXES[car.shape]) {
          let enter = 0, leave = distance, side = 0;
          [[-hu, hu], [0.2, top], [mid - hw, mid + hw]].forEach(([low, high], i) => {
            const v = step[i] || 1e-9, a = (low - from[i]) / v, b = (high - from[i]) / v;
            if (Math.min(a, b) > enter) { enter = Math.min(a, b); side = (i + 1) * -Math.sign(v); }
            leave = Math.min(leave, Math.max(a, b));
          });
          if (side && enter < leave) { distance = enter; target = car; face = side; }
        }
      }
      if (!target) return null;
      const s = Math.sign(face), { dx, dz } = target, n = new THREE.Vector3();
      if (Math.abs(face) === 1) n.set(-dz * s, 0, dx * s); else if (Math.abs(face) === 2) n.set(0, s, 0); else n.set(-dx * s, 0, -dz * s);
      return { distance, point: origin.clone().addScaledVector(dir, distance), normal: n, target };
    },
    groundHeight(x: number, z: number, fromY: number, ground: number) {
      boxes(x, z, (_, u, w, hu, hw, top) => { if (Math.abs(u) < hu && Math.abs(w) < hw && fromY >= top) ground = Math.max(ground, top); });
      return ground;
    },
    /** Smoke at pos[i..i+2] inside a car leaves through the nearest face, rises and is carried along.
     *  shortcut: only cars within NEAR of the focus are solid to smoke, raise it if smoke far away matters. */
    shove(pos: Float32Array, vel: Float32Array, i: number) {
      for (const car of close) {
        const { dx, dz } = car;
        if ((pos[i] - car.x) ** 2 + (pos[i + 2] - car.z) ** 2 > 9 || pos[i + 1] <= car.y) continue;
        // The body's push can leave it in the cabin, so each box measures again.
        for (const [mid, hw, hu, top] of BOXES[car.shape]) {
          const fx = pos[i] - car.x, fz = pos[i + 2] - car.z, u = fz * dx - fx * dz, w = -(fx * dx + fz * dz);
          const du = hu - Math.abs(u), dw = hw - Math.abs(w - mid), up = car.y + top - pos[i + 1];
          if (du <= 0 || dw <= 0 || up <= 0) continue;
          if (up < du && up < dw) pos[i + 1] += up;
          else if (du < dw) { const s = Math.sign(u || 1) * du; pos[i] -= dz * s; pos[i + 2] += dx * s; }
          else { const s = Math.sign(w - mid || 1) * dw; pos[i] -= dx * s; pos[i + 2] -= dz * s; }
          vel[i] = dx * car.v; vel[i + 2] = dz * car.v;
          vel[i + 1] = Math.max(vel[i + 1], 1.5 + car.v * 0.2);
        }
      }
    },
    /** Pushes a standing capsule out sideways; null when nothing touches it. */
    collide(pos: THREE.Vector3, radius: number, height: number) {
      let touched = false;
      boxes(pos.x, pos.z, ({ y, dx, dz }, u, w, hu, hw, top) => {
        const du = hu + radius - Math.abs(u), dw = hw + radius - Math.abs(w);
        // Feet a little below the top are standing on it.
        if (touched || du <= 0 || dw <= 0 || pos.y > top - 0.1 || pos.y + height < y) return;
        touched = true;
        // Car axes in the world: across (-dz, dx), backwards (-dx, -dz).
        if (du < dw) normal.set(-dz * Math.sign(u || 1), 0, dx * Math.sign(u || 1)); else normal.set(-dx * Math.sign(w || 1), 0, -dz * Math.sign(w || 1));
        pos.addScaledVector(normal, Math.min(du, dw));
      });
      return touched ? normal : null;
    },
  };
}
