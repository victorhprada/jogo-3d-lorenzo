import * as THREE from 'three';
import { createSpoonStar } from './spoonstar.ts';
import { detail } from './detail.ts';
import { ASGARD, BIFROST, BRIDGE, COAST, CRAFTS, CURB, DIAGONAL, GROUND, LAKE, PARK, SEA_BED, SEA_LEVEL, STYLE, lifted, random } from './layout.ts';
import type { Craft, Layout, Prism, Thing } from './layout.ts';
import { createCull } from './sight.ts';
import type { Sight } from './sight.ts';
import { LAKE_LEVEL } from './water.ts';
import { createFacadeMaterial, createGrassMaterial, createGroundMaterial, createLeafMaterial, createLeaves, createNorseDepthMaterial, createPeopleMaterial, createPropMaterial, GRASS_REACH, createScreenMaterial, createSkyMaterial, createSteamMaterial, createWaterMaterial } from './materials.ts';
import { area, bounds, centre, clip, inset, outset, planes, rect, regular } from './polygon.ts';
import type { Poly } from './polygon.ts';
import { createCars } from './cars.ts';
import { loadDragons } from './models.ts';
import { LOOKS, loadPeople } from './people.ts';
import type { People } from './people.ts';
import { loadTrees } from './trees.ts';
import { loadPortals } from './valhalla.ts';
import { box, createModels, createNorseModels, merge } from './props.ts';
import { BERTHS, buildSteamer } from './steamer.ts';
import { TUFT_REACH, barkOver, loadYggdrasil } from './yggdrasil.ts';

const color = new THREE.Color();

/** Collects polygons with any set of per-vertex attributes, one vertex after the other in a typed array that grows. */
function mesher(sizes: Record<string, number>) {
  const layout = Object.entries({ position: 3, normal: 3, ...sizes }), stride = layout.reduce((n, [, size]) => n + size, 0);
  let data = new Float32Array(stride * 256), count = 0, corners = new Uint32Array(1024), used = 0;
  return {
    /** The lists hold the values of the other attributes, in order; they are copied, so the caller may reuse them. */
    vertex(x: number, y: number, z: number, nx: number, ny: number, nz: number, a?: number[], b?: number[], c?: number[], d?: number[]) {
      let o = count++ * stride;
      if (o === data.length) { const old = data; data = new Float32Array(o * 2); data.set(old); }
      data[o++] = x; data[o++] = y; data[o++] = z; data[o++] = nx; data[o++] = ny; data[o++] = nz;
      if (a) for (let i = 0; i < a.length; i++) data[o++] = a[i];
      if (b) for (let i = 0; i < b.length; i++) data[o++] = b[i];
      if (c) for (let i = 0; i < c.length; i++) data[o++] = c[i];
      if (d) for (let i = 0; i < d.length; i++) data[o++] = d[i];
    },
    /** Closes the last n vertices as a convex polygon. */
    face(n: number) {
      const o = count - n;
      if (used + n * 3 > corners.length) { const old = corners; corners = new Uint32Array(old.length * 2 + n * 3); corners.set(old); }
      for (let i = 1; i < n - 1; i++) { corners[used++] = o; corners[used++] = o + i; corners[used++] = o + i + 1; }
    },
    build() {
      const g = new THREE.BufferGeometry(), index = corners.subarray(0, used);
      g.setIndex(new THREE.BufferAttribute(count > 65535 ? index.slice() : Uint16Array.from(index), 1));
      let from = 0;
      for (const [name, size] of layout) {
        const out = new Float32Array(count * size);
        for (let v = 0, o = 0, at = from; v < count; v++, at += stride) for (let k = 0; k < size; k++) out[o++] = data[at + k];
        g.setAttribute(name, new THREE.BufferAttribute(out, size));
        from += size;
      }
      return g;
    },
  };
}

function facadeGeometry(prisms: Prism[], detailed = true) {
  const m = mesher({ aUv: 2, aDim: 2, aFx: 3, aTint: 3 }), uv = [0, 0], dim = [0, 0], none = [0, 0];
  for (const { p, y0, y1, style, color: hex, seed, taper, ridge } of prisms) {
    const tint = color.set(hex).toArray(), n = p.length / 2, height = y1 - y0;
    const fx = [style, seed, y0 < 1 ? 1 : 0], roof = [STYLE.roof, seed, 0];
    const up = lifted(p, taper, ridge);
    const walls = (low: Poly, high: Poly, a: number, b: number, look: number[], tone: number[], flip = 1) => {
      for (let i = 0; i < n; i++) {
        const s = i * 2, e = ((i + 1) % n) * 2, ax = low[s], az = low[s + 1], bx = low[e], bz = low[e + 1], cx = high[s], cz = high[s + 1];
        const w = Math.hypot(bx - ax, bz - az), h = b - a;
        let nx = ((bz - az) / w) * flip, nz = (-(bx - ax) / w) * flip;
        const lean = h ? ((ax - cx) * nx + (az - cz) * nz) / h : 0, l = Math.hypot(1, lean), ny = lean / l;
        nx /= l; nz /= l;
        dim[0] = w; dim[1] = height;
        for (let k = 0; k < 4; k++) {
          // Up at the start of the edge and down at its end, or the other way round.
          const c = flip < 0 ? 3 - k : k, top = c === 1 || c === 2, q = top ? high : low, j = c < 2 ? s : e, y = top ? b : a;
          uv[0] = c < 2 ? 0 : w; uv[1] = y - y0;
          m.vertex(q[j], y, q[j + 1], nx, ny, nz, uv, dim, look, tone);
        }
        m.face(4);
      }
    };
    const flat = (x: number, y: number, z: number, ny: number, look: number[]) => { uv[0] = x; uv[1] = z; m.vertex(x, y, z, 0, ny, 0, uv, none, look, tint); };
    const cap = (q: Poly, y: number, look: number[], down = false) => {
      for (let i = 0; i < n; i++) { const j = (down ? i : n - 1 - i) * 2; flat(q[j], y, q[j + 1], down ? -1 : 1, look); }
      m.face(n);
    };
    const roofed = detailed && style <= STYLE.modern && area(p) > 50, lip = roofed ? 0.45 : 0;
    const strip = (q: Poly, r: Poly, y: number, ny: number, look: number[]) => {
      for (let i = 0; i < n; i++) {
        const s = i * 2, e = ((i + 1) % n) * 2;
        for (let k = 0; k < 4; k++) {
          const c = ny < 0 ? 3 - k : k, from = c === 1 || c === 2 ? r : q, j = c < 2 ? s : e;
          flat(from[j], y, from[j + 1], ny, look);
        }
        m.face(4);
      }
    };
    walls(p, up, y0, y1 + lip, fx, tint);
    if (y0 > 2.5 && !roofed) cap(p, y0, [STYLE.plain, seed, 0], true);
    cap(up, y1, roofed ? roof : [style > STYLE.modern ? style : STYLE.plain, seed, 0]);
    if (!roofed) continue;
    const stone = [STYLE.plain, seed, 0], inner = inset(p, 0.35);
    if (inner.length === p.length) { strip(p, inner, y1 + lip, 1, stone); walls(inner, inner, y1, y1 + lip, stone, tint, -1); }
    if (style > STYLE.deco) continue;
    // Projecting cornice.
    const reach = style === STYLE.deco ? 0.15 : 0.45, out = outset(p, reach), trim = tint.map((v) => Math.min(1, v * 1.15));
    if (out.length !== p.length) continue;
    walls(out, out, y1 - 0.45, y1 + 0.1, stone, trim);
    strip(out, p, y1 + 0.1, 1, stone);
    strip(out, p, y1 - 0.45, -1, stone);
  }
  return m.build();
}

function groundGeometry({ grounds, streets }: Layout) {
  const m = mesher({ aRoad: 4, aStyle: 1 }), none = [0, 0, 0, 0];
  const top = (p: Poly, y: number, style: number, road: (x: number, z: number) => number[]) => {
    for (let i = p.length - 2; i >= 0; i -= 2) m.vertex(p[i], y, p[i + 1], 0, 1, 0, road(p[i], p[i + 1]), [style]);
    m.face(p.length / 2);
  };
  for (const { p, along, mid, width, from, to } of streets) {
    top(p, 0, GROUND.street, along === 'x' ? (x, z) => [z - mid, x - from, width, to - from] : along === 'z' ? (x, z) => [x - mid, z - from, width, to - from]
      : along === 'diagonal' ? (x, z) => [(x - DIAGONAL.x) * DIAGONAL.uz - (z - DIAGONAL.z) * DIAGONAL.ux, (x - DIAGONAL.x) * DIAGONAL.ux + (z - DIAGONAL.z) * DIAGONAL.uz - from, width, to - from] : () => none);
  }
  for (const { p, y, style } of grounds) {
    top(p, y, style, () => none);
    planes(p).forEach(([nx, nz], i) => {
      const j = (i * 2 + 2) % p.length, low = style === GROUND.promenade ? SEA_BED - 0.5 : 0;
      for (const [x, h, z] of [[p[i * 2], low, p[i * 2 + 1]], [p[i * 2], y, p[i * 2 + 1]], [p[j], y, p[j + 1]], [p[j], low, p[j + 1]]]) m.vertex(x, h, z, nx, 0, nz, none, [style]);
      m.face(4);
    });
  }
  return m.build();
}

/** River surface with a hole where the island stands, so distant depth values never fight. */
function seaGeometry() {
  const m = mesher({});
  let rest = rect(-1180, -5000, 1180, 5000);
  const add = (p: Poly) => { for (let i = p.length - 2; i >= 0; i -= 2) m.vertex(p[i], SEA_LEVEL, p[i + 1], 0, 1, 0); m.face(p.length / 2); };
  for (const [nx, nz, d] of planes(COAST)) {
    const piece = clip(rest, -nx, -nz, -d);
    if (piece.length) add(piece);
    rest = clip(rest, nx, nz, d);
  }
  return m.build();
}

/** Low skyline on the opposite banks. */
function farShore() {
  const rnd = random(77), prisms: Prism[] = [], tones = [0x8a5a48, 0xa8a296, 0xb0927a, 0x7d8890, 0xc0b8a8];
  for (const side of [-1, 1]) {
    prisms.push({ p: side < 0 ? rect(-5200, -5000, -1180, 5000) : rect(1180, -5000, 5200, 5000), y0: -4, y1: 1.5, style: STYLE.plain, color: 0x4d5340, seed: 0.5, taper: 1 });
    for (let i = 0; i < 1500; i++) {
      const x = side * (1195 + rnd() ** 1.6 * 900), z = (rnd() - 0.5) * 5000, w = 14 + rnd() * 26, d = 12 + rnd() * 22;
      const hub = Math.max(0, 1 - Math.hypot(Math.abs(x) - 1320, z - side * 420) / 330), tall = hub > 0.15 && rnd() < 0.4;
      const y1 = 1.5 + (tall ? 40 + 130 * hub * rnd() : 8 + rnd() * 16);
      prisms.push({ p: rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2), y0: 1.5, y1, style: tall ? (rnd() < 0.5 ? STYLE.glass : STYLE.modern) : STYLE.walkup, color: tones[Math.floor(rnd() * 5)], seed: rnd(), taper: 1 });
    }
  }
  return facadeGeometry(prisms, false);
}

function bridgeGeometry(bridges: Layout['bridges']) {
  const { start, shore, end, top, half, towers, tower } = BRIDGE, parts: THREE.BufferGeometry[] = [];
  const steelLook = [0.6, 0.4, 0, 0] as [number, number, number, number], stone = [0.9, 0, 0, 0] as [number, number, number, number];
  for (const { side, z, steel } of bridges) {
    const paint = steel ? 0x6f8088 : 0x6b6257;
    const bar = (x0: number, y0: number, x1: number, y1: number, o: number, t: number, w = t, hex = paint, mat = steelLook) => {
      const l = Math.hypot(x1 - x0, y1 - y0);
      parts.push(box(l, t, w, hex, mat, (side * (x0 + x1)) / 2, (y0 + y1) / 2, z + o, 0, Math.atan2((y1 - y0) * side, x1 - x0)));
    };
    const length = Math.hypot(shore - start, top - CURB), drop = 0.8 * (length / (shore - start));
    bar(start, CURB - drop, shore, top - drop, 0, 1.6, half * 2, 0x55534f, stone);
    for (const o of [-half + 0.2, half - 0.2]) {
      bar(start, CURB + 0.5, shore, top + 0.5, o, 1, 0.3, 0x8d857a, stone);
      bar(shore, top + 0.5, end, top + 0.5, o, 1, 0.3, 0x8d857a, stone);
      bar(shore, top - 2.6, end, top - 2.6, o, 1.6, 0.5);
    }
    const anchors: [number, number][] = [[shore + 6, top + 1], [towers[0], tower], [towers[1], tower], [end, top + 1]];
    for (const o of [-half - 1.2, half + 1.2]) for (let s = 0; s < 3; s++) {
      const [ax, ay] = anchors[s], [bx, by] = anchors[s + 1], n = Math.round((bx - ax) / 10), sag = s === 1 ? 46 : 9;
      const height = (t: number) => ay + (by - ay) * t - 4 * sag * t * (1 - t);
      for (let i = 0; i < n; i++) {
        const t = i / n, u = (i + 1) / n, x = ax + (bx - ax) * t;
        bar(x, height(t), ax + (bx - ax) * u, height(u), o, 0.55);
        if (i && height(t) > top + 1.5) bar(x, top - 1, x + 0.001, height(t), o, 0.12);
      }
    }
  }
  return merge(parts);
}

const matrix = new THREE.Matrix4();
const place = (t: Thing) => matrix.makeRotationY(t.turn).scale(new THREE.Vector3(t.scale, t.scale, t.scale)).setPosition(t.x, t.y, t.z);

/** How each instanced mesh of the city leaves out the copies that cannot show. */
const culls = new WeakMap<THREE.Object3D, (sight: Sight) => void>();
/** loose: all copies are always drawn, because the shader takes them far from where the model is. */
function instanced(geometry: THREE.BufferGeometry, material: THREE.Material, capacity: number, shadow: boolean, loose = false) {
  const g = new THREE.BufferGeometry().setIndex(geometry.index);
  for (const k in geometry.attributes) g.setAttribute(k, geometry.attributes[k]);
  const tint = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3).fill(1), 3);
  g.setAttribute('aTint', tint);
  const mesh = new THREE.InstancedMesh(g, material, capacity);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  tint.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  const { send, cull } = createCull(mesh);
  if (!loose) culls.set(mesh, cull);
  return { mesh, tint, send };
}

/** Copies of a model, only those between near and far metres from the focus; one draw call however many there are. */
function createRing(geometry: THREE.BufferGeometry, material: THREE.Material, things: Thing[], near: number, far: number, shadow = false, loose = false) {
  const n = things.length, { mesh, tint, send } = instanced(geometry, material, Math.max(1, n), shadow, loose);
  const matrices = new Float32Array(n * 16), tints = new Float32Array(n * 3);
  things.forEach((t, i) => { place(t).toArray(matrices, i * 16); color.set(t.tint).toArray(tints, i * 3); });
  const m = mesh.instanceMatrix.array, c = tint.array;
  const refill = (focus: THREE.Vector3) => {
    let count = 0;
    for (let i = 0; i < n; i++) {
      const o = i * 16, d = (matrices[o + 12] - focus.x) ** 2 + (matrices[o + 13] - focus.y) ** 2 + (matrices[o + 14] - focus.z) ** 2;
      if (d < (near * detail.reach) ** 2 || d >= (far * detail.reach) ** 2) continue;
      for (let k = 0; k < 16; k++) m[count * 16 + k] = matrices[o + k];
      for (let k = 0; k < 3; k++) c[count * 3 + k] = tints[i * 3 + k];
      count++;
    }
    send(count);
  };
  return { mesh, refill };
}

const PERSON_CLOSE = 18, CLOSE_MOST = 10, PERSON_NEAR = 45, PERSON_FAR = 190, CROWD = 700;
const RUN = 5.2, TURN_TIME = 0.25;
interface Person {
  /** Start of the strip and direction along it. */
  x: number; z: number; dx: number; dz: number; length: number;
  way: number; speed: number; size: number; tint: number[];
  /** 1 walks towards the end of the strip, -1 back; heading follows it smoothly. */
  turn: number; heading: number;
  /** Seconds of running left, and until a frightened person reacts. */
  fear: number; delay: number; pace: number;
  y: number;
  /** Goes back and forth instead of leaving at the end of the strip; seconds of rest left there. */
  stays: boolean; rest: number;
}
/** People strolling up and down the clear strip of every sidewalk, who run from danger along it. */
function createCrowd({ streets, solids: s, crafts, strolls }: Layout, models: Pick<ReturnType<typeof createModels>, 'person' | 'personFar'>) {
  const rnd = random(55), people: Person[] = [];
  // In Asgard: madder, rust, weld, woad, lichen, walnut and undyed wool.
  const clothes = crafts ? [0x74352a, 0x87512f, 0x94753a, 0x3f5266, 0x555e3c, 0x5a4450, 0x574431, 0x7b6d58, 0x9a8d76, 0x4a5c72]
    : [0x22252b, 0x3d4654, 0x7a7f86, 0xb9b4a8, 0x5a2f2a, 0x2f4a5e, 0x6b6a4a, 0x8a6a4c, 0x394a3a, 0xa8a39c];
  const looks = () => ({
    turn: 1, heading: 1, fear: 0, delay: 0, pace: 0, speed: 1.1 + rnd() * 0.6, size: 0.93 + rnd() * 0.13,
    tint: color.set(clothes[Math.floor(rnd() * clothes.length)]).toArray().map((v) => v * (0.85 + rnd() * 0.3)),
  });
  const low: number[] = [];
  for (let i = 0; i < s.length; i += 6) if (s[i + 1] < 2 && s[i + 4] > 0.6) low.push(i);
  for (const { along, mid, width, from, to } of streets) {
    if ((along !== 'x' && along !== 'z') || to - from < 20) continue;
    for (const side of [-1, 1]) {
      const c = mid + side * (width / 2 + 2.3), [x0, x1, z0, z1] = along === 'x' ? [from, to, c - 0.7, c + 0.7] : [c - 0.7, c + 0.7, from, to];
      if (low.some((i) => s[i] < x1 && s[i + 3] > x0 && s[i + 2] < z1 && s[i + 5] > z0)) continue;
      for (let n = Math.round((to - from) / (along === 'x' ? 17 : 9)); n > 0; n--) {
        const way = rnd() < 0.5 ? 1 : -1, lane = c + (rnd() - 0.5) * 1.3, start = way > 0 ? from : to;
        people.push({
          x: along === 'x' ? start : lane, z: along === 'x' ? lane : start, dx: along === 'x' ? way : 0, dz: along === 'x' ? 0 : way,
          length: to - from, way: rnd() * (to - from), y: CURB, stays: false, rest: 0, ...looks(),
        });
      }
    }
  }
  for (const { x0, z0, x1, z1, y } of strolls) {
    const length = Math.hypot(x1 - x0, z1 - z0), resting = rnd() < 0.5;
    people.push({ x: x0, z: z0, dx: (x1 - x0) / length, dz: (z1 - z0) / length, length, way: resting ? length : rnd() * length, y, stays: true, rest: resting ? rnd() * 15 : 0, ...looks() });
  }
  // In the city, one set for each look and distance: very near, near and far. In Asgard only near and far.
  const material = createPeopleMaterial(!!crafts), kinds = crafts ? 1 : LOOKS.length, levels = crafts ? [models.person, models.personFar] : [models.person, models.person, models.personFar];
  const sets = levels.flatMap((g) => Array.from({ length: kinds }, () => instanced(g, material, CROWD, g === models.person))), counts = sets.map(() => 0);
  /** Changes the people of the city into the ones made in Blender. */
  const wear = (made: People) => sets.forEach(({ mesh }, i) => {
    const { index, attributes } = made[i % kinds][Math.floor(i / kinds)];
    mesh.geometry.setIndex(index);
    for (const k in attributes) mesh.geometry.setAttribute(k, attributes[k]);
  });
  let close = PERSON_CLOSE ** 2;
  const closest: number[] = [];
  if (crafts) sets[0].mesh.customDepthMaterial = createNorseDepthMaterial();
  const running = sets.map(({ mesh }) => {
    const attribute = new THREE.InstancedBufferAttribute(new Float32Array(CROWD), 1).setUsage(THREE.DynamicDrawUsage);
    mesh.geometry.setAttribute('aRun', attribute);
    return attribute;
  });
  const move = (p: Person, dt: number) => {
    if (p.delay > 0) p.delay -= dt;
    else p.fear = Math.max(0, p.fear - dt);
    const run = p.fear > 0 && p.delay <= 0;
    if (p.rest > 0 && (p.rest -= dt) <= 0) p.turn = p.way > 0 ? -1 : 1;
    p.pace += ((run ? RUN * (0.8 + p.speed * 0.2) : p.rest > 0 ? 0 : p.speed) - p.pace) * (1 - Math.exp(-5 * dt));
    p.heading += THREE.MathUtils.clamp(p.turn - p.heading, (-2 * dt) / TURN_TIME, (2 * dt) / TURN_TIME);
    p.way += p.pace * p.heading * dt;
    if (p.way >= 0 && p.way < p.length) return;
    if (p.stays) {
      p.way = p.way < 0 ? 0 : p.length;
      p.pace = 0;
      // Whoever is still afraid waits here for the danger to pass.
      if (p.fear <= 0 && p.rest <= 0 && p.turn === (p.way > 0 ? 1 : -1)) p.rest = 3 + rnd() * 14;
      return;
    }
    // Out of the strip: a calm walker enters at the other end, far from what scared this one.
    p.way = THREE.MathUtils.euclideanModulo(p.way, p.length);
    p.fear = 0;
    p.pace = p.speed;
  };
  const scare = (at: THREE.Vector3, radius: number) => {
    for (const p of people) {
      const px = p.x + p.dx * p.way - at.x, pz = p.z + p.dz * p.way - at.z, d = px * px + pz * pz + at.y * at.y;
      if (d > radius * radius) continue;
      p.turn = px * p.dx + pz * p.dz >= 0 ? 1 : -1;
      if (p.fear <= 0) p.delay = 0.1 + rnd() * 0.4 + Math.sqrt(d) * 0.006;
      p.fear = 6 + rnd() * 5;
      p.rest = 0;
    }
  };
  const update = (dt: number, focus: THREE.Vector3) => {
    counts.fill(0);
    closest.length = 0;
    for (let i = 0; i < people.length; i++) {
      const person = people[i];
      move(person, dt);
      const { x, z, length, way, size, tint, heading } = person, px = x + person.dx * way, pz = z + person.dz * way;
      // Turns on the spot from one direction to the other.
      const side = Math.sqrt(Math.max(0, 1 - heading * heading)), dx = person.dx * heading - person.dz * side, dz = person.dz * heading + person.dx * side;
      const d = (px - focus.x) ** 2 + focus.y ** 2 + (pz - focus.z) ** 2;
      if (d > (PERSON_FAR * detail.reach) ** 2) continue;
      if (d < PERSON_CLOSE ** 2) closest.push(d);
      const level = d > (PERSON_NEAR * detail.reach) ** 2 ? levels.length - 1 : crafts || d >= close ? levels.length - 2 : 0;
      const set = level * kinds + Math.floor(((i * 0.618) % 1) * kinds), o = counts[set] * 16, k = size * (person.stays ? 1 : Math.min(1, way, length - way) + 1e-4);
      if (counts[set] === CROWD) continue;
      const m = sets[set].mesh.instanceMatrix.array, c = sets[set].tint.array;
      m.fill(0, o, o + 16);
      m[o] = -dz * k; m[o + 2] = dx * k; m[o + 5] = k; m[o + 8] = -dx * k; m[o + 10] = -dz * k;
      m[o + 12] = px; m[o + 13] = person.y; m[o + 14] = pz; m[o + 15] = 1;
      for (let j = 0; j < 3; j++) c[counts[set] * 3 + j] = tint[j];
      const run = person.fear > 0 && person.delay <= 0 && (!person.stays || (way > 0 && way < length));
      // Below 0 a stroller slows down, to -1 at rest.
      running[set].array[counts[set]] = run ? 1 : person.stays ? Math.min(0, person.pace / person.speed - 1) : 0;
      counts[set]++;
    }
    sets.forEach((x, i) => x.send(counts[i]));
    // In a throng only the closest few get the detailed model.
    close = closest.sort((a, b) => a - b)[CLOSE_MOST] ?? PERSON_CLOSE ** 2;
    for (const r of running) r.needsUpdate = true;
  };
  return { meshes: sets.map((x) => x.mesh), people, update, scare, wear };
}

const TUFTS = 14000;
function createGrass(tuft: THREE.BufferGeometry) {
  const g = new THREE.InstancedBufferGeometry(), rnd = random(12);
  for (const k in tuft.attributes) g.setAttribute(k, tuft.attributes[k]);
  g.setAttribute('aAt', new THREE.InstancedBufferAttribute(Float32Array.from({ length: TUFTS * 3 }, (_, i) => rnd() * (i % 3 === 2 ? 1 : GRASS_REACH * 2)), 3));
  g.instanceCount = TUFTS;
  const mesh = new THREE.Mesh(g, createGrassMaterial());
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  return mesh;
}

function screenGeometry(screens: Layout['screens']) {
  const m = mesher({ uv: 2, aScreen: 3 });
  for (const { x, y, z, nx, nz, w, h, seed } of screens) {
    for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) m.vertex(x - (nz * a * w) / 2, y + (b * h) / 2, z + (nx * a * w) / 2, nx, 0, nz, [(1 - a) / 2, (b + 1) / 2], [seed, w, h]);
    m.face(4);
  }
  return m.build();
}

const REFILL = 24;
const LAMPLIGHT = new THREE.Color(0xffb03a).multiplyScalar(2.2);
/** How far away the objects of Asgard are drawn and whether they cast shadows, where it is not 200 m with shadows. */
const CRAFT_REACH: Partial<Record<Craft, [number, boolean]>> = { doors: [260, false], barrels: [140, true], crates: [140, true], wood: [170, true], banners: [420, true], ships: [1100, true], boats: [420, true], hay: [320, true], stalls: [320, true], smoke: [300, false] };
const LEAF_TINTS = [0x6f8a3a, 0x5f7d36, 0x77893c, 0x557234, 0x858a3e, 0x728c44];

export function createScenery(layout: Layout) {
  const group = new THREE.Group(), models = createModels();
  const facade = createFacadeMaterial(), props = createPropMaterial(), leaves = createLeafMaterial(createLeaves());
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, cast = false, receive = true) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = cast; mesh.receiveShadow = receive;
    group.add(mesh);
    return mesh;
  };

  const chunks = new Map<string, Prism[]>();
  for (const prism of layout.prisms) {
    const [x, z] = centre(prism.p), [x0, , x1] = bounds(prism.p);
    // Long bridge parts would stretch a chunk's bounds, so they get their own.
    const key = x1 - x0 > 200 ? 'long' : `${Math.floor(x / 260)},${Math.floor(z / 256)}`;
    const list = chunks.get(key);
    if (list) list.push(prism); else chunks.set(key, [prism]);
  }
  for (const list of chunks.values()) add(facadeGeometry(list), facade, true);
  if (!ASGARD) add(farShore(), facade, false, false); // Asgard stands alone in its sea
  add(groundGeometry(layout), createGroundMaterial());
  if (layout.bridges.length) add(bridgeGeometry(layout.bridges), props, true);
  // The red of the rainbow bridge is on its own: there are days when it is out.
  const band = (hue: number, i: number, shine = 1.6) => box(BIFROST.x1 - BIFROST.x0, 0.06, 2.4, hue, [0.25, 0, shine, 0], (BIFROST.x0 + BIFROST.x1) / 2, CURB + 0.03, (i - 3) * 2.4);
  const red = ASGARD ? add(band(0xff3b30, 0), props) : null, ash = ASGARD ? add(band(0x0b0a10, 0, 0), props) : null;
  if (ash) ash.visible = false;
  if (ASGARD) add(merge([0xff9500, 0xffd60a, 0x34c759, 0x32ade6, 0x5856d6, 0xaf52de].map((hue, i) => band(hue, i + 1))), props);
  // The star of spoons, built the first time there is one.
  let star: ReturnType<typeof createSpoonStar> | null = null;
  // The ship with nobody in it, built the first time she comes.
  let steamer: { group: THREE.Group; lights: THREE.MeshBasicMaterial } | null = null, tide = 0;
  function moor(berth: number) {
    if (steamer) steamer.group.visible = berth >= 0;
    if (berth < 0) return;
    if (!steamer) {
      const { paint, lights } = buildSteamer(), ship = new THREE.Group(), hull = new THREE.Mesh(paint, props), shine = new THREE.Mesh(lights, new THREE.MeshBasicMaterial({ color: LAMPLIGHT }));
      hull.castShadow = hull.receiveShadow = true;
      ship.add(hull, shine);
      group.add(ship);
      steamer = { group: ship, lights: shine.material };
    }
    steamer.group.position.set(BERTHS[berth].x, 0, BERTHS[berth].z);
  }
  if (ASGARD) loadDragons().then((dragons) => add(dragons, props, true), (error) => console.error('Dragões de Valhalla:', error));
  if (ASGARD) loadPortals().then((halves) => halves.forEach((half) => add(half, props, true)), (error) => console.error('Portal de Valhalla:', error));
  add(seaGeometry(), createWaterMaterial(false), false, false);
  // The river bed, for whoever dives; the murk of the water hides how plain it is.
  add(new THREE.PlaneGeometry(2360, 3400).rotateX(-Math.PI / 2).translate(0, SEA_BED, 0), new THREE.MeshBasicMaterial({ color: 0x24281f }), false, false);
  const lake = mesher({});
  const outline = regular(0, 0, 1, 48);
  for (let i = outline.length - 2; i >= 0; i -= 2) lake.vertex(LAKE.x + outline[i] * LAKE.rx, LAKE_LEVEL, LAKE.z + outline[i + 1] * LAKE.rz, 0, 1, 0);
  lake.face(48);
  add(lake.build(), createWaterMaterial(true), false, false);
  if (layout.screens.length) add(screenGeometry(layout.screens), createScreenMaterial(), false, false);

  for (const t of layout.trees) t.tint = LEAF_TINTS[Math.floor(Math.abs(t.x * 7 + t.z * 3)) % LEAF_TINTS.length];
  const rings = [
    createRing(models.crown, leaves, layout.trees, 0, 90, true), createRing(models.crownFar, leaves, layout.trees, 90, 400), createRing(models.crownFar, leaves, layout.trees, 400, 2600),
    createRing(models.trunk, props, layout.trees, 0, 90), createRing(models.trunk, props, layout.trees, 90, 240),
    createRing(models.lamp, props, layout.lamps, 0, 150, true), createRing(models.signal, props, layout.signals, 0, 220, true),
    createRing(models.hydrant, props, layout.hydrants, 0, 110), createRing(models.awning, props, layout.awnings, 0, 260, true),
    createRing(models.escape, props, layout.escapes, 0, 170), createRing(models.tank, props, layout.tanks, 0, 700, true),
    createRing(models.unit, props, layout.units, 0, 320), createRing(models.rock, props, layout.rocks, 0, 420, true),
    createRing(models.rail, props, layout.rails, 0, 260), createRing(models.bench, props, layout.benches, 0, 180),
    createRing(models.manhole, props, layout.steam, 0, 130),
    createRing(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), createSteamMaterial(), layout.steam, 0, 300, false, true),
  ];
  for (const { mesh } of rings) group.add(mesh);
  rings[rings.length - 1].mesh.renderOrder = 2;
  // The trees of the city change to photographed ones, but for the trunks far away; without a DOM (tests) or the photos
  // they keep the simple models.
  if (!ASGARD && typeof document !== 'undefined') loadTrees().then(({ near, far, distant, wood, leaves: photo, bark }) => {
    [near, far, distant, wood].forEach((geometry, i) => {
      const { mesh } = rings[i];
      mesh.geometry = geometry.setAttribute('aTint', mesh.geometry.attributes.aTint);
      mesh.material = i < 3 ? photo : bark;
    });
    rings[3].mesh.castShadow = true;
  }, (error) => console.error('Árvores:', error));
  const cars = createCars(layout.lanes, layout.cars, layout.taxis, instanced);
  const norse = layout.crafts && createNorseModels();
  if (norse) for (const kind of CRAFTS) {
    const smoke = kind === 'smoke', [far, shadow] = CRAFT_REACH[kind] ?? [200, true];
    const ring = createRing(smoke ? new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0) : norse[kind], smoke ? createSteamMaterial() : props, layout.crafts![kind], 0, far, shadow, smoke);
    if (smoke) ring.mesh.renderOrder = 2;
    group.add(ring.mesh);
    rings.push(ring);
  }
  const crowd = createCrowd(layout, norse ?? models), grass = createGrass(models.tuft);
  // Without a DOM (tests) they keep the simple models.
  if (!norse && typeof document !== 'undefined') loadPeople().then(crowd.wear, (error) => console.error('Pedestres:', error));
  group.add(...cars.meshes, ...crowd.meshes, grass);

  const sky = add(new THREE.SphereGeometry(100, 24, 16), createSkyMaterial(), false, false);
  sky.frustumCulled = false;
  sky.renderOrder = 1; // after the solids, so hidden sky costs nothing

  const filled = new THREE.Vector3(Infinity, 0, 0);
  if (ASGARD) loadYggdrasil().then(({ wood, near, far, tufts }) => {
    add(wood, barkOver(createPropMaterial()), true);
    const [reach, end] = TUFT_REACH;
    for (const ring of [createRing(near, leaves, tufts, 0, reach, true), createRing(far, leaves, tufts, reach, end)]) { group.add(ring.mesh); rings.push(ring); }
    filled.setX(Infinity); // fills the new rings on the next update
  }, (error) => console.error('Yggdrasil:', error));
  return {
    group, cars, crowd,
    /** Call after update, once the camera is in place: leaves out what cannot show in this frame. */
    view(sight: Sight) { for (const o of group.children) culls.get(o)?.(sight); },
    /** Puts out the red of the rainbow bridge, or lights it again. */
    fadeRed(out: boolean) { if (red && ash) { red.visible = !out; ash.visible = out; } },
    moor,
    growStar(stage: number) { if (ASGARD && stage) star ??= createSpoonStar(group); star?.grow(stage); },
    /** Fills the rings again on the next update, after detail.reach changed. */
    refill() { filled.setX(Infinity); },
    update(dt: number, focus: THREE.Vector3) {
      if (steamer?.group.visible) { // she breathes with the water, and all her lights blink at once, twice
        tide += dt;
        const blink = tide % 9;
        steamer.group.position.y = Math.sin(tide * 0.7) * 0.1;
        steamer.group.rotation.x = Math.sin(tide * 0.5) * 0.004;
        steamer.lights.color.copy(LAMPLIGHT).multiplyScalar(blink < 0.16 || blink > 0.42 && blink < 0.58 ? 0.12 : 1);
      }
      cars.update(Math.min(dt, 0.1), focus);
      crowd.update(Math.min(dt, 0.1), focus);
      grass.visible = focus.y < 40 && focus.x > PARK.x0 - GRASS_REACH && focus.x < PARK.x1 + GRASS_REACH && focus.z > PARK.z0 - GRASS_REACH && focus.z < PARK.z1 + GRASS_REACH;
      if (filled.distanceToSquared(focus) < REFILL ** 2) return;
      filled.copy(focus);
      for (const ring of rings) ring.refill(focus);
    },
  };
}
