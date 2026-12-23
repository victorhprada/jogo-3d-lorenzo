// Pure data: everything standing on Porto Áureo, an invented island city laid out with Manhattan's urban logic
// (rivers, long avenues, a diagonal, a central park). No three.js or DOM, so it runs in Node. North is -Z.
import { area, bounds, centre, chamfer, clip, contains, inset, intersect, isBox, planes, rect, regular } from './polygon.ts';
import type { Poly } from './polygon.ts';

/** The second world, picked by the address: ?mundo=asgard. Same island, streets and park; its own buildings, light and bridge. */
export const ASGARD = typeof location !== 'undefined' && /[?&]mundo=asgard\b/.test(location.search);

/** Wall and roof looks of the facade shader. */
export const STYLE = { brownstone: 0, walkup: 1, prewar: 2, deco: 3, glass: 4, modern: 5, plain: 6, metal: 7, roof: 8 } as const;
/** Looks of the ground shader; streets use 0. */
export const GROUND = { street: 0, sidewalk: 1, park: 2, plaza: 3, promenade: 4, lawn: 5 } as const;
/** Storey height by style. */
export const FLOORS = [3.5, 3.2, 3.4, 3.7, 4, 3.8, 4, 4];

/** Extruded convex polygon. taper: scale of the top around the centre. */
export interface Prism { p: Poly; y0: number; y1: number; style: number; color: number; seed: number; taper: number }
/** turn: rotation around Y; the object's front (-Z) faces (-sin, -cos). */
export interface Thing { x: number; y: number; z: number; turn: number; scale: number; tint: number }
export interface Ground { p: Poly; y: number; style: number }
/** along: direction of travel; crossings have no markings. mid/across/start describe the road axis. */
export interface Street { p: Poly; along: 'x' | 'z' | 'diagonal' | 'crossing'; mid: number; width: number; from: number; to: number }
/** ramp: +1 climbs onto a bridge at its start, -1 comes down at its end. */
export interface Lane { x: number; z: number; dx: number; dz: number; length: number; ramp: number }
/** Upright rectangle facing (nx, nz). */
export interface Screen { x: number; y: number; z: number; nx: number; nz: number; w: number; h: number; seed: number }
export interface Bridge { side: number; z: number; steel: boolean }

export const CURB = 0.15;
export const SEA_LEVEL = -1.4;
export const COAST: Poly = [-420, -1180, 420, -1180, 575, -980, 575, 560, 440, 900, 170, 1165, -170, 1165, -470, 860, -575, 520, -575, -980];
export const INNER = inset(COAST, 22);
/** Where the drones live: x from SHORE to HALF, z within HALF, which is the middle of the island. */
export const HALF = 550;
export const SHORE = -550;
export const PARK = { x0: -121, x1: 121, z0: -1019, z1: -453 };
export const LAKE = { x: 24, z: -760, rx: 58, rz: 96 };
export const AVENUE = { pitch: 130, width: 18, count: 9, first: -520 };
export const CROSS = { pitch: 64, width: 10, count: 35, first: -1088 };
/** The avenue that cuts the grid: a point, its direction and its half width. */
export const DIAGONAL = { x: -195, z: -448, ux: 0.3307, uz: 0.9437, half: 8, z0: -443, z1: 251 };
export const BRIDGE = { start: 279, shore: 575, end: 1180, top: 24, half: 10, towers: [690, 1010], tower: 78 };
/** The rainbow bridge of Asgard: deck from x0 to x1 along z = 0, then a round terrace centred on x. */
export const BIFROST = { x0: 575, x1: 712, half: 9, x: 748, radius: 38 };
export const SHOPS = ASGARD ? [
  'SALÃO DO HIDROMEL', 'FORJA DE BROKK', 'PADARIA IDUNA', 'ESCUDOS DE SIF', 'RUNAS & CIA', 'TEAR DE FRIGGA', 'ELMOS DO NORTE', 'MAÇÃS DOURADAS',
  'TAVERNA BIFROST', 'FERREIRO EITRI', 'PEIXARIA NJORD', 'CORREIO DOS CORVOS', 'HARPA DE BRAGI', 'BOTAS DE VIDAR', 'MEL DE KVASIR', 'ARCOS DE ULLR',
] : [
  'AURORA DELI', 'BIDU COFFEE', 'LOLA & FILHOS', 'PIZZA DO TITO', 'KIOSK 21', 'LIVRARIA CAIS', 'VERDE MARKET', 'NINA FLORES',
  'OTTO SHOES', 'LAVANDERIA SOL', 'BAR MIRANTE', 'TACO LUNAR', 'PADARIA LEVE', 'RITMO DISCOS', 'FARMÁCIA IPÊ', 'NOODLE NORTE',
];

/** Winding park paths, also drawn by the ground shader: x = c + a sin(z k + s), then z = c + a sin(x k + s). */
export const PATHS_Z = [[-88, 14, 0.021, 0], [-22, 22, 0.016, 2], [98, 10, 0.024, 1]];
export const PATHS_X = [[-985, 10, 0.03, 0], [-880, 14, 0.022, 1], [-625, 12, 0.026, 2], [-540, 16, 0.02, 4]];
export const pathDistance = (x: number, z: number) => Math.min(
  ...PATHS_Z.map(([c, a, k, s]) => Math.abs(x - c - a * Math.sin(z * k + s))), ...PATHS_X.map(([c, a, k, s]) => Math.abs(z - c - a * Math.sin(x * k + s))));
const lakeDistance = (x: number, z: number) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);

export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BROWNSTONE = [0x6b4838, 0x735443, 0x594036, 0x80634f, 0x7d584a, 0x8f7664];
const BRICK = [0x7c5347, 0x8a6250, 0x6d4a40, 0x977660, 0xa08a72, 0x857b70, 0x684c43, 0xb3a894, 0x74584c];
const LIMESTONE = [0xc8bca6, 0xb7aa94, 0xd2c8b6, 0xa99a86, 0xb08f74, 0x9c6e58];
const GLASS = [0x7f98a3, 0x6d8790, 0x8a9296, 0x5c7284, 0x7b9490, 0x857868];
const CONCRETE = [0xa8a59d, 0xbab4a8, 0x8f8f8c, 0xcfcac0, 0x6e6a66];
const PAINT = [0xd9dadb, 0x1d1f22, 0x8c9094, 0x3a3e44, 0x6a1e1e, 0x1f3450, 0xb8b2a4, 0x2c3a33, 0xe6e6e4, 0x55585c];
export const TAXI = 0xe2a312;
const AWNING = [0x6e1f22, 0x1f3f33, 0x22304f, 0x8a7a5a, 0x2a2a2c, 0x9a4a20];
const GOLD = [0xd8a23a, 0xc9912e, 0xe2b653];
const MARBLE = [0xe9e2d0, 0xd9cfb8, 0xf1ead9, 0xcfc4ad];
const SANDSTONE = [0xd8c08a, 0xcdb27a, 0xe3cf9e, 0xc9b48c];
/** Footprint of the palace podium, at the end of the park that faces the central avenue. */
const PALACE = { x0: -95, x1: 95, z0: -635, z1: -475, base: 7 };

export function createLayout(seed = 1889, asgard = ASGARD) {
  const rnd = random(seed);
  const range = (a: number, b: number) => a + rnd() * (b - a);
  const pick = <T>(list: T[]) => list[Math.floor(rnd() * list.length)];

  const prisms: Prism[] = [];
  const grounds: Ground[] = [];
  const streets: Street[] = [];
  const lanes: Lane[] = [];
  const screens: Screen[] = [];
  const things = {
    trees: [] as Thing[], lamps: [] as Thing[], signals: [] as Thing[], hydrants: [] as Thing[], cars: [] as Thing[], taxis: [] as Thing[],
    awnings: [] as Thing[], escapes: [] as Thing[], tanks: [] as Thing[], units: [] as Thing[], rocks: [] as Thing[], rails: [] as Thing[],
    benches: [] as Thing[], steam: [] as Thing[],
  };
  /** Collision solids, six numbers each: x0 y0 z0 x1 y1 z1. Those that are not boxes also have a footprint in shapes. */
  const solids: number[] = [];
  const shapes = new Map<number, Poly>();

  const block = (p: Poly, y0: number, y1: number) => {
    const [x0, z0, x1, z1] = bounds(p);
    if (!isBox(p)) shapes.set(solids.length, p);
    solids.push(x0, y0, z0, x1, y1, z1);
  };
  /** Decoration: drawn, not collided with. */
  const prop = (p: Poly, y0: number, y1: number, style: number, color: number, taper = 1) => {
    prisms.push({ p, y0, y1, style, color, seed: rnd(), taper });
  };
  const solid = (p: Poly, y0: number, y1: number, style: number, color: number) => { prop(p, y0, y1, style, color); block(p, y0, y1); };
  /** Sloped sides; collision climbs in steps of at most 2 m. */
  const tapered = (p: Poly, y0: number, y1: number, style: number, color: number, taper: number) => {
    prop(p, y0, y1, style, color, taper);
    const n = Math.ceil((y1 - y0) / 2), [cx, cz] = centre(p);
    for (let i = 0; i < n; i++) {
      const k = 1 + (taper - 1) * ((i + 0.5) / n);
      block(p.map((v, j) => (j % 2 ? cz + (v - cz) * k : cx + (v - cx) * k)), y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n);
    }
  };
  const ground = (p: Poly, style: number, y = CURB) => {
    if (!p.length) return;
    grounds.push({ p, y, style });
    block(p, y - 1, y);
  };
  const put = (kind: keyof typeof things, x: number, z: number, y = CURB, turn = rnd() * 6.283, scale = 1, tint = 0xffffff) => {
    things[kind].push({ x, y, z, turn, scale, tint });
  };
  const box = (x: number, z: number, w: number, d: number) => rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
  const facing = (nx: number, nz: number) => Math.atan2(-nx, -nz);
  const storeys = (h: number, style: number) => Math.max(1, Math.round(h / FLOORS[style])) * FLOORS[style];

  // --- Roofs and buildings.
  function roofscape(p: Poly, y: number, tank: number, color: number) {
    const inner = inset(p, 1.2);
    if (area(inner) < 30) return;
    const [x0, z0, x1, z1] = bounds(inner);
    const spot = (w: number, d: number) => {
      const x = range(x0 + w / 2, x1 - w / 2), z = range(z0 + d / 2, z1 - d / 2);
      return [-1, 1].every((i) => [-1, 1].every((j) => contains(inner, x + (i * w) / 2, z + (j * d) / 2))) ? [x, z] : null;
    };
    const head = spot(3.4, 4.6);
    if (head) solid(box(head[0], head[1], 3.4, 4.6), y, y + 2.8, STYLE.plain, pick([0x7d776d, 0x6b665f, 0x8f8474]));
    const clear = (at: number[] | null, reach: number): at is number[] => !!at && (!head || Math.hypot(at[0] - head[0], at[1] - head[1]) > reach);
    if (rnd() < tank) {
      const at = spot(4.4, 4.4);
      if (clear(at, 5.2)) {
        const scale = range(0.85, 1.15);
        put('tanks', at[0], at[1], y, 0, scale);
        block(box(at[0], at[1], 3.4 * scale, 3.4 * scale), y, y + 7.6 * scale);
      }
    }
    for (let i = 0, n = Math.min(7, area(inner) / 70); i < n; i++) {
      const at = spot(2, 2);
      if (clear(at, 4)) put('units', at[0], at[1], y, Math.floor(rnd() * 4) * 1.5708, range(0.7, 1.4));
    }
  }

  function glassTower(lot: Poly, height: number, slim: boolean) {
    const color = pick(GLASS), [cx, cz] = centre(lot), [x0, z0, x1, z1] = bounds(lot);
    let p = lot, y = CURB;
    if (slim) {
      const podium = storeys(range(18, 26), STYLE.modern);
      solid(p, y, y + podium, STYLE.modern, pick(CONCRETE));
      y += podium;
      p = intersect(lot, box(cx, cz, Math.min(26, (x1 - x0) * 0.7), Math.min(24, (z1 - z0) * 0.7)));
    } else p = inset(lot, range(0.5, 4));
    if (isBox(p) && rnd() < 0.4) p = chamfer(p, range(3, 6));
    const tiers = rnd() < 0.45 ? 1 : 2 + Math.floor(rnd() * 2);
    for (let i = 0; i < tiers; i++) {
      const h = storeys((height - y) * (i === tiers - 1 ? 1 : 0.6), STYLE.glass);
      solid(p, y, y + h, STYLE.glass, color);
      y += h;
      const next = inset(p, range(1.5, 3.5));
      if (i < tiers - 1 && area(next) > 150) p = next;
    }
    const crown = inset(p, 2.5);
    if (area(crown) > 40) { solid(crown, y, y + 7, STYLE.metal, 0x767c80); y += 7; }
    if (height > 230) { const mast = regular(cx, cz, 0.7, 6); solid(mast, y, y + range(18, 42), STYLE.plain, 0x9a9da0); }
  }

  function prewar(lot: Poly, height: number) {
    const color = pick(LIMESTONE), style = STYLE.prewar;
    let p = lot, y = CURB;
    const tiers = height > 45 ? 2 + Math.floor(rnd() * 3) : 1;
    for (let i = 0; i < tiers; i++) {
      const h = storeys(height * (tiers === 1 ? 1 : i === 0 ? 0.58 : 0.42 / (tiers - 1)), style);
      solid(p, y, y + h, style, color);
      y += h;
      if (i === tiers - 1) break;
      const next = inset(p, range(2.4, 4.6));
      if (area(next) < 160) break;
      if (i === 0) roofscape(p, y, 0, color);
      p = next;
    }
    if (height > 75 && rnd() < 0.5) {
      const top = inset(p, 1.6);
      solid(top, y, y + 5, STYLE.plain, color);
      tapered(top, y + 5, y + 5 + range(9, 18), STYLE.metal, pick([0x6d8579, 0x6f7a70, 0x57504a]), 0.16);
    } else roofscape(p, y, 0.8, color);
  }

  function deco(lot: Poly, height: number) {
    const color = pick(LIMESTONE.slice(0, 4)), style = STYLE.deco;
    let p = lot, y = CURB;
    for (const [share, step] of [[0.16, 5], [0.16, 4], [0.44, 3], [0.14, 2.5], [0.1, 0]]) {
      const h = storeys(height * share, style);
      solid(p, y, y + h, style, color);
      y += h;
      const next = inset(p, step);
      if (area(next) > 120) p = next;
    }
    for (let i = 0; i < 4; i++) {
      const next = isBox(p) ? chamfer(inset(p, 1.6), 1.5) : inset(p, 1.6);
      if (area(next) < 14) break;
      p = next;
      solid(p, y, y + 5 - i * 0.6, i % 2 ? STYLE.metal : STYLE.plain, i % 2 ? 0x8d9294 : color);
      y += 5 - i * 0.6;
    }
    const [cx, cz] = centre(p);
    tapered(regular(cx, cz, 1.5, 8), y, y + range(22, 46), STYLE.metal, 0x9ea3a5, 0.15);
  }

  function modern(lot: Poly, height: number) {
    const p = inset(lot, range(0, 2.5)), color = pick(CONCRETE), h = storeys(height, STYLE.modern);
    solid(p, CURB, CURB + h, STYLE.modern, color);
    const head = inset(p, Math.max(3, Math.sqrt(area(p)) * 0.24));
    if (area(head) > 40) solid(head, CURB + h, CURB + h + 5, STYLE.metal, 0x85888a);
    else roofscape(p, CURB + h, 0.1, color);
  }

  const near = (x: number, z: number) => Math.hypot(x + 128, z + 262);
  /** Lit signs on walls that look onto the bright plaza. */
  function addScreens(p: Poly, height: number) {
    planes(p).forEach(([nx, nz], i) => {
      const j = (i * 2 + 2) % p.length, ax = p[i * 2], az = p[i * 2 + 1], w = Math.hypot(p[j] - ax, p[j + 1] - az);
      const mx = (ax + p[j]) / 2, mz = (az + p[j + 1]) / 2;
      if (w < 9 || near(mx, mz) > 105 || Math.abs(nx) < 0.5 || (-128 - mx) * nx + (-262 - mz) * nz < 0) return;
      for (let y = 6.5, n = 0; n < 3; n++) {
        const h = range(6, 15), wide = Math.min(w - 2, range(9, 24));
        if (y + h > height - 2) break;
        const shift = range(-0.5, 0.5) * (w - wide - 1);
        screens.push({ x: mx + nx * 0.35 - nz * shift, y: y + h / 2, z: mz + nz * 0.35 + nx * shift, nx, nz, w: wide, h, seed: rnd() });
        y += h + range(0.8, 3);
      }
    });
  }

  function towers(inner: Poly, core: number, slimZone: boolean) {
    const [x0, z0, x1, z1] = bounds(inner), w = x1 - x0;
    const n = Math.max(1, Math.round(w / range(26, 58)));
    for (let i = 0; i < n; i++) {
      const column = clip(clip(inner, -1, 0, -(x0 + (w * i) / n) - (i ? 0.6 : 0)), 1, 0, x0 + (w * (i + 1)) / n - 0.6);
      const split = core < 0.55 && rnd() < 0.6, mid = (z0 + z1) / 2;
      for (const lot of split ? [clip(column, 0, 1, mid - 0.6), clip(column, 0, -1, -mid - 0.6)] : [column]) {
        if (area(lot) < 130) continue;
        const height = Math.max(24, 34 + 215 * core ** 1.35 * range(0.45, 1.25)), kind = rnd();
        if (slimZone && rnd() < 0.32) glassTower(lot, range(250, 385), true);
        else if (height > 110 && kind < 0.2 && isBox(lot)) deco(lot, height * 1.12);
        else if (kind < 0.5) glassTower(lot, height * 1.1, false);
        else if (kind < 0.82) prewar(lot, height * 0.8);
        else modern(lot, height * 0.85);
        const [cx, cz] = centre(lot);
        if (near(cx, cz) < 135) addScreens(lot, height * 0.45);
      }
    }
  }

  /** Two rows of narrow houses back to back, with taller corner buildings on the avenues. */
  function rows(inner: Poly, wealthy: number) {
    const [x0, z0, x1, z1] = bounds(inner), mid = (z0 + z1) / 2;
    for (const s of [-1, 1]) {
      const half = clip(inner, 0, -s, -s * mid - 0.4), front = s < 0 ? z0 : z1, regularFront = z1 - z0 > 34;
      const terrace = rnd() < wealthy;
      for (let x = x0; x < x1 - 3;) {
        const corner = x === x0 || x1 - x < 20;
        let w = corner ? range(11, 16) : terrace ? range(5.8, 7.2) : range(8, 14);
        if (x1 - x - w < 5) w = x1 - x;
        const lot = clip(clip(half, -1, 0, -x), 1, 0, x + w - 0.02), cx = x + w / 2;
        x += w;
        if (area(lot) < 45) continue;
        const brown = terrace && !corner, style = brown ? STYLE.brownstone : STYLE.walkup;
        const back = brown ? range(13, 15.5) : range(15, 19);
        const p = regularFront ? clip(clip(lot, 0, s, s * front - (brown ? 2.4 : 0)), 0, -s, -(s * front - back)) : lot;
        if (area(p) < 40) continue;
        if (corner && rnd() < 0.16) { prewar(lot, range(36, 58)); continue; }
        const h = (brown ? 3 + Math.floor(rnd() * 2) : 4 + Math.floor(rnd() * 3)) * FLOORS[style], color = pick(brown ? BROWNSTONE : BRICK);
        solid(p, CURB, CURB + h, style, color);
        roofscape(p, CURB + h, brown ? 0 : 0.35, color);
        if (!isBox(p)) continue;
        const face = s < 0 ? bounds(p)[1] : bounds(p)[3], turn = facing(0, s);
        if (brown) {
          const door = cx + w * 0.3;
          for (let k = 0; k < 4; k++) solid(box(door, face + s * (0.25 + k * 0.5), 1.7, 0.5), CURB, CURB + 1.12 - k * 0.28, STYLE.plain, color);
        } else {
          if (rnd() < 0.75) for (let f = 1; f < Math.round(h / 3.2); f++) put('escapes', cx, face, CURB + f * 3.2, turn);
          if (rnd() < 0.6) put('awnings', cx + range(-1, 1), face, CURB + 2.75, turn, 1, pick(AWNING));
        }
        if (regularFront && rnd() < 0.35) put('trees', cx, s * (s * front - back - 3.4), CURB, undefined, range(0.6, 0.95));
      }
    }
  }

  // --- Asgard: stone halls under golden roofs, spires, gardens and the palace.
  /** Stepped hall with shops at street level and a hipped golden roof. */
  function hall(lot: Poly, height: number) {
    const stone = pick(SANDSTONE), gold = pick(GOLD), shares = height > 50 ? [0.55, 0.28, 0.17] : height > 26 ? [0.65, 0.35] : [1];
    let p = lot, y = CURB;
    for (const share of shares) {
      const h = storeys(height * share, STYLE.deco);
      solid(p, y, y + h, STYLE.deco, stone);
      y += h;
      const next = inset(p, range(3, 6));
      if (area(next) < 120) break;
      p = next;
    }
    const [x0, z0, x1, z1] = bounds(p);
    tapered(inset(p, 0.8), y, y + Math.min(x1 - x0, z1 - z0) * range(0.22, 0.4), STYLE.metal, gold, range(0.15, 0.45));
  }
  /** Eight-sided tower: two stone drums with golden rings, then a needle. */
  function spire(cx: number, cz: number, radius: number, y: number, top: number, stone = pick(SANDSTONE), gold = pick(GOLD)) {
    let p = regular(cx, cz, radius, 8, Math.PI / 8);
    for (const share of [0.36, 0.24]) {
      const h = storeys((top - y) * share, STYLE.deco);
      solid(p, y, y + h, STYLE.deco, stone);
      solid(p, y + h, y + h + 1.6, STYLE.metal, gold);
      y += h + 1.6;
      p = inset(p, radius * 0.14);
    }
    tapered(p, y, top, STYLE.metal, gold, 0.07);
  }
  function realm(piece: Poly, inner: Poly, cx: number, cz: number) {
    // Halls grow towards the avenue that leads to the palace; quiet blocks may be gardens.
    const grand = Math.max(0, 1 - Math.hypot(cx * 1.1, (cz + 160) * 0.6) / 400);
    if (grand < 0.45 && rnd() < 0.2) {
      ground(piece, GROUND.lawn);
      furnish(piece, 0.9, false);
      const [x0, z0, x1, z1] = bounds(inner);
      for (let i = area(inner) / 40; i > 0; i--) {
        const x = range(x0, x1), z = range(z0, z1);
        if (contains(inner, x, z)) put('trees', x, z, CURB, undefined, range(0.7, 1.25));
      }
      return;
    }
    ground(piece, GROUND.plaza);
    furnish(piece, 0.5, false);
    const [x0, , x1] = bounds(inner), w = x1 - x0, n = Math.max(1, Math.round(w / range(34, 60)));
    for (let i = 0; i < n; i++) {
      const lot = inset(clip(clip(inner, -1, 0, -(x0 + (w * i) / n)), 1, 0, x0 + (w * (i + 1)) / n), range(1.5, 4.5));
      if (area(lot) < 150) continue;
      const height = 16 + range(0, 14) + 150 * grand ** 1.4 * range(0.5, 1.2), [a, b, c, d] = bounds(lot);
      if (height > 60 && isBox(lot) && rnd() < 0.5) spire((a + c) / 2, (b + d) / 2, Math.min(c - a, d - b) / 2, CURB, height * 1.5);
      else hall(lot, height);
    }
  }
  function palace() {
    const { x0, x1, z0, z1, base } = PALACE, cz = (z0 + z1) / 2, marble = MARBLE[0], stone = SANDSTONE[0], gold = GOLD[0];
    solid(rect(x0, z0, x1, z1), CURB, CURB + base, STYLE.plain, marble);
    // Stairs from the avenue, each step low enough to walk up.
    for (let i = 0; i < 19; i++) solid(rect(-32, z1 + i * 0.9, 32, z1 + (i + 1) * 0.9), CURB, CURB + base - (i + 1) * 0.35, STYLE.plain, marble);
    let p = rect(x0 + 14, z0 + 14, x1 - 14, z1 - 14), y = CURB + base;
    for (const [height, step] of [[44, 12], [33, 10], [26, 0]]) {
      const h = storeys(height, STYLE.deco);
      solid(p, y, y + h, STYLE.deco, stone);
      solid(p, y + h, y + h + 2, STYLE.metal, gold);
      y += h + 2;
      p = inset(p, step);
    }
    tapered(p, y, y + 30, STYLE.metal, gold, 0.35);
    spire(0, cz, 14, y + 30, 330, stone, gold);
    solid(regular(0, cz, 0.8, 6), 330, 356, STYLE.metal, gold);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) spire(sx * (x1 - 14), cz + sz * (z1 - cz - 14), 13, CURB + base, sz > 0 ? 120 : 165, stone, gold);
      spire(sx * 46, z1 - 9, 8, CURB + base, 78, stone, gold);
    }
  }
  const inPalace = (x: number, z: number) => asgard && x > PALACE.x0 - 5 && x < PALACE.x1 + 5 && z > PALACE.z0 - 5 && z < PALACE.z1 + 22;

  // --- Streets: strips and the gaps between them tile the island without overlap.
  const line = (road: typeof AVENUE, i: number) => road.first + road.pitch * i;
  const crossWidth = (k: number) => (k % 6 === 2 ? 15 : CROSS.width);
  const gapX = (i: number) => [line(AVENUE, i) + AVENUE.width / 2, line(AVENUE, i + 1) - AVENUE.width / 2];
  const gapZ = (k: number) => [line(CROSS, k) + crossWidth(k) / 2, line(CROSS, k + 1) - crossWidth(k + 1) / 2];
  const inPark = (x: number, z: number) => x > PARK.x0 && x < PARK.x1 && z > PARK.z0 && z < PARK.z1;
  const diagonalOffset = (x: number, z: number) => (x - DIAGONAL.x) * DIAGONAL.uz - (z - DIAGONAL.z) * DIAGONAL.ux;
  const [dnx, dnz] = [DIAGONAL.uz, -DIAGONAL.ux], dd = dnx * DIAGONAL.x + dnz * DIAGONAL.z;
  const onStreet = (x: number, z: number) => {
    const i = Math.round((x - AVENUE.first) / AVENUE.pitch), k = Math.round((z - CROSS.first) / CROSS.pitch);
    return Math.abs(x - line(AVENUE, i)) < AVENUE.width / 2 || Math.abs(z - line(CROSS, k)) < crossWidth(k) / 2
      || (Math.abs(diagonalOffset(x, z)) < DIAGONAL.half && z > DIAGONAL.z0 && z < DIAGONAL.z1);
  };
  const street = (p: Poly, along: Street['along'], mid: number, width: number, from: number, to: number) => {
    const q = intersect(p, INNER);
    if (q.length) streets.push({ p: q, along, mid, width, from, to });
  };
  for (let i = 0; i < AVENUE.count; i++) for (let k = 0; k < CROSS.count; k++) {
    const x = line(AVENUE, i), z = line(CROSS, k), hw = AVENUE.width / 2, hz = crossWidth(k) / 2;
    if (!inPark(x, z)) street(rect(x - hw, z - hz, x + hw, z + hz), 'crossing', 0, 0, 0, 0);
    if (k < CROSS.count - 1) { const [a, b] = gapZ(k); if (!inPark(x, (a + b) / 2)) street(rect(x - hw, a, x + hw, b), 'z', x, hw * 2, a, b); }
    if (i < AVENUE.count - 1) { const [a, b] = gapX(i); if (!inPark((a + b) / 2, z)) street(rect(a, z - hz, b, z + hz), 'x', z, hz * 2, a, b); }
  }

  // Avenues are one-way, alternating; the riverside roads carry both directions.
  for (let i = 0; i < AVENUE.count && !asgard; i++) {
    const x = line(AVENUE, i), edge = i === 0 || i === AVENUE.count - 1;
    let from = CROSS.first, to = line(CROSS, CROSS.count - 1);
    while (!contains(INNER, x + Math.sign(x) * 9, from)) from += 8;
    while (!contains(INNER, x + Math.sign(x) * 9, to)) to -= 8;
    const parts = inPark(x, -700) ? [[from, PARK.z0 - 5], [PARK.z1 + 5, to]] : [[from, to]];
    for (const [a, b] of parts) for (const o of [-5.1, -1.7, 1.7, 5.1]) {
      const south = edge ? o < 0 : i % 2 === 0;
      lanes.push({ x: x + o, z: south ? a : b, dx: 0, dz: south ? 1 : -1, length: b - a, ramp: 0 });
    }
  }

  // --- Sidewalk furniture along the edges of a block.
  function furnish(p: Poly, leafy: number, parking: boolean) {
    planes(p).forEach(([nx, nz], i) => {
      const j = (i * 2 + 2) % p.length, ax = p[i * 2], az = p[i * 2 + 1], length = Math.hypot(p[j] - ax, p[j + 1] - az);
      if (length < 18) return;
      const ux = (p[j] - ax) / length, uz = (p[j + 1] - az) / length, turn = facing(nx, nz);
      if (!onStreet(ax + ux * length * 0.5 + nx * 2, az + uz * length * 0.5 + nz * 2)) return;
      const at = (t: number, out: number) => [ax + ux * t + nx * out, az + uz * t + nz * out] as const;
      for (let t = 9, k = 0; t < length - 7; t += 8.5, k++) {
        if (k % 3 === 1) put('lamps', ...at(t, -0.7), CURB, turn);
        else if (rnd() < leafy) put('trees', ...at(t, -1.2), CURB, undefined, range(0.5, 0.85));
      }
      if (!asgard) put('hydrants', ...at(length * range(0.3, 0.7), -0.8), CURB, turn);
      if (!parking) return;
      for (let t = 10; t < length - 9; t += range(5.6, 7)) {
        const [x, z] = at(t, 1.25), taxi = rnd() < 0.12;
        if (rnd() < 0.68 && onStreet(x, z)) put(taxi ? 'taxis' : 'cars', x, z, 0, facing(ux, uz) + (rnd() < 0.5 ? 0 : 0), 1, taxi ? TAXI : pick(PAINT));
      }
    });
  }

  // --- Blocks.
  const bridges: Bridge[] = asgard ? [] : [{ side: 1, z: 480, steel: false }, { side: -1, z: -736, steel: true }];
  const underBridge = (x: number, z: number) => bridges.some((b) => x * b.side > 260 && Math.abs(z - b.z) < 32);
  const isSquare = (x: number, z: number) => x > 0 && x < 130 && z > 256 && z < 320;
  function fill(piece: Poly) {
    const [cx, cz] = centre(piece), [x0, z0, x1, z1] = bounds(piece);
    if (area(piece) < 25) return;
    const inner = inset(piece, cz > 640 ? 3.6 : 4.4);
    const thin = area(piece) / Math.max(x1 - x0, z1 - z0) < 15 || area(inner) < 130;
    if (thin || isSquare(cx, cz) || underBridge(cx, cz)) {
      ground(piece, GROUND.plaza);
      if (thin) { if (area(inner) > 20) put('trees', ...centre(inner), CURB, undefined, 0.7); return; }
      furnish(piece, 0.5, !asgard);
      if (!isSquare(cx, cz)) return;
      for (let x = x0 + 16; x < x1 - 8; x += 11) for (const z of [z0 + 12, z1 - 12]) {
        put('trees', x, z, CURB, undefined, range(0.75, 1.05));
        put('benches', x + 5.5, z, CURB, z < cz ? 0 : Math.PI);
      }
      solid(regular(cx, cz, 7, 12), CURB, CURB + 0.4, STYLE.plain, 0xa9a292);
      solid(regular(cx, cz, 2.2, 8), CURB + 0.4, CURB + 3.4, STYLE.plain, 0x9b9484);
      tapered(regular(cx, cz, 0.9, 8), CURB + 3.4, CURB + 13, STYLE.metal, 0x5f7f72, 0.5);
      return;
    }
    if (asgard) return realm(piece, inner, cx, cz);
    ground(piece, GROUND.sidewalk);
    const midtown = cz > PARK.z1 && cz < 130, downtown = cz > 640;
    const core = midtown ? 1 - Math.hypot(cx * 0.85, cz + 215) / 430 : downtown ? 1 - Math.hypot(cx, (cz - 880) * 0.8) / 340 : 0;
    furnish(piece, midtown || downtown ? 0.3 : 0.75, true);
    if (core > 0.12) return towers(inner, Math.min(1, core), cz < -340 && Math.abs(cx) < 270);
    const parkside = cz < PARK.z1 && Math.abs(cx) < 260 && cz > PARK.z0;
    if (parkside) {
      const s = Math.sign(cx), edge = s * 163;
      prewar(clip(inner, s, 0, s * edge), range(46, 88));
      return rows(clip(inner, -s, 0, -(s * edge) - 1), 0.75);
    }
    rows(inner, cz < PARK.z0 ? 0.35 : cz > 130 && Math.abs(cx) < 330 ? 0.65 : 0.3);
  }
  for (let i = 0; i < AVENUE.count - 1; i++) for (let k = 0; k < CROSS.count - 1; k++) {
    const [x0, x1] = gapX(i), [z0, z1] = gapZ(k);
    const cell = intersect(rect(x0, z0, x1, z1), INNER);
    if (!cell.length || inPark((x0 + x1) / 2, (z0 + z1) / 2)) continue;
    const strip = clip(clip(cell, dnx, dnz, dd + DIAGONAL.half), -dnx, -dnz, DIAGONAL.half - dd);
    if (z0 < DIAGONAL.z0 - 1 || z1 > DIAGONAL.z1 + 1 || !strip.length || area(strip) < 1) { fill(cell); continue; }
    const s0 = (z0 - DIAGONAL.z) / DIAGONAL.uz, s1 = (z1 - DIAGONAL.z) / DIAGONAL.uz;
    street(strip, 'diagonal', 0, DIAGONAL.half * 2, s0, s1);
    for (const piece of [clip(cell, dnx, dnz, dd - DIAGONAL.half), clip(cell, -dnx, -dnz, -dd - DIAGONAL.half)]) if (piece.length) fill(piece);
  }
  for (const s of [-1, 1]) {
    ground(intersect(s < 0 ? rect(-600, -1200, -529, 1200) : rect(529, -1200, 600, 1200), INNER), GROUND.lawn);
    ground(intersect(s < 0 ? rect(-529, -1200, 529, line(CROSS, 0) - 5) : rect(-529, line(CROSS, CROSS.count - 1) + 5, 529, 1200), INNER), GROUND.lawn);
  }
  for (let i = 0; i < 5200; i++) {
    const x = range(-560, 560), z = range(-1160, 1150);
    if (contains(INNER, x, z) && (Math.abs(x) > 534 || Math.abs(z) > 1099) && !bridges.some((b) => x * b.side > 0 && Math.abs(z - b.z) < 16)) put('trees', x, z, CURB, undefined, range(0.6, 1.1));
  }

  // --- Waterfront: promenade ring, railings, piers.
  planes(COAST).forEach(([nx, nz, d], i) => {
    const n = COAST.length, j = (i * 2 + 2) % n, a = [COAST[i * 2], COAST[i * 2 + 1]], b = [COAST[j], COAST[j + 1]];
    ground([...a, ...b, INNER[j], INNER[j + 1], INNER[i * 2], INNER[i * 2 + 1]], GROUND.promenade);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = -nz, uz = nx, m = d - 0.5;
    for (let t = 2; t < length - 2; t += 4) {
      const s = ux * a[0] + uz * a[1] + t, x = nx * m + ux * s, z = nz * m + uz * s;
      if (asgard && x > 560 && Math.abs(z) < BIFROST.half + 2) continue; // the mouth of the rainbow bridge
      put('rails', x, z, CURB, facing(nx, nz));
      if (Math.round(t / 4) % 7 === 2) put('lamps', x - nx * 5, z - nz * 5, CURB, facing(nx, nz));
      if (Math.round(t / 4) % 5 === 1) put('benches', x - nx * 4, z - nz * 4, CURB, facing(nx, nz));
    }
  });
  for (const [side, z, length, shed] of asgard ? [] : [[-1, -330, 110, 1], [-1, -190, 125, 0], [-1, -50, 110, 1], [-1, 100, 120, 1], [-1, 260, 100, 0], [1, 180, 90, 0], [1, -420, 85, 1]]) {
    const deck = side < 0 ? rect(-575 - length, z - 15, -575, z + 15) : rect(575, z - 15, 575 + length, z + 15);
    ground(deck, GROUND.promenade);
    for (let x = 8; x < length; x += 14) for (const o of [-13, 13]) prop(regular(side * (575 + x), z + o, 0.6, 6), -4, -0.8, STYLE.plain, 0x4a4036);
    if (shed) {
      solid(box(side * (580 + length / 2), z, length - 22, 21), CURB, 9.15, STYLE.metal, pick([0x5e6f78, 0x7a4a3c, 0x8b8d88]));
      solid(box(side * (580 + length / 2), z, length - 26, 8), 9.15, 11.6, STYLE.metal, 0x9a9c98);
    } else for (let x = 12; x < length - 5; x += 11) for (const o of [-8, 8]) put('trees', side * (575 + x), z + o, CURB, undefined, range(0.6, 0.8));
  }

  // --- Central park.
  ground(rect(PARK.x0, PARK.z0, PARK.x1, PARK.z1), GROUND.park);
  furnish(rect(PARK.x0, PARK.z0, PARK.x1, PARK.z1), 0.9, !asgard);
  for (let i = 0; i < 2300; i++) {
    const x = range(PARK.x0 + 5, PARK.x1 - 5), z = range(PARK.z0 + 5, PARK.z1 - 5);
    const lawn = Math.hypot((x - 40) / 46, (z + 585) / 34) < 1 || Math.hypot((x + 55) / 28, (z + 800) / 60) < 1 || Math.hypot(x / 16, (z + 500) / 16) < 1;
    if (inPalace(x, z) || lawn || pathDistance(x, z) < 3.4 || lakeDistance(x, z) < 1.08) continue;
    if (rnd() < 0.045) {
      const scale = range(0.6, 2.2);
      put('rocks', x, z, CURB - 0.2, undefined, scale);
      if (scale > 0.9) block(box(x, z, scale * 2, scale * 2), CURB, CURB + scale * 0.75);
    } else if (rnd() < 0.72) put('trees', x, z, CURB, undefined, range(0.75, 1.35));
  }
  for (const [c, a, k, s] of PATHS_Z) for (let z = PARK.z0 + 12; z < PARK.z1; z += 26) {
    const x = c + a * Math.sin(z * k + s) + 2.6;
    if (lakeDistance(x, z) < 1.05 || inPalace(x, z)) continue;
    put('lamps', x, z, CURB, Math.PI / 2, 0.62);
    put('benches', x + 0.3, z + 9, CURB, Math.PI / 2);
  }
  if (asgard) {
    palace();
    // Rainbow bridge: the deck runs out to sea and ends in a terrace under a golden dome.
    const { x0, x1, half, x, radius } = BIFROST;
    ground(rect(x0, -half, x1, half), GROUND.promenade);
    ground(regular(x, 0, radius, 16), GROUND.promenade);
    for (let i = 0; i < 8; i++) solid(regular(x + 29 * Math.cos(i * 0.7854 + 0.3927), 29 * Math.sin(i * 0.7854 + 0.3927), 1.6, 8), CURB, 16, STYLE.plain, MARBLE[0]);
    solid(regular(x, 0, 33, 16), 16, 18, STYLE.metal, GOLD[0]);
    tapered(regular(x, 0, 32, 16), 18, 40, STYLE.metal, GOLD[0], 0.1);
  } else {
    solid(box(0, -500, 8, 8), CURB, 0.55, STYLE.plain, 0xa9a292);
    solid(box(0, -500, 4.4, 4.4), 0.55, 2.4, STYLE.plain, 0x9b9484);
    tapered(box(0, -500, 2.4, 2.4), 2.4, 22, STYLE.plain, 0xb09c86, 0.7);
  }
  // Lakeside pavilion.
  solid(rect(-62, -704, -42, -690), CURB, 0.55, STYLE.plain, 0xb5ab98);
  for (const x of [-60.5, -52, -43.5]) for (const z of [-702.5, -691.5]) solid(regular(x, z, 0.45, 8), 0.55, 5, STYLE.plain, 0xb5ab98);
  solid(rect(-62.6, -704.6, -41.4, -689.4), 5, 5.7, STYLE.plain, 0xb5ab98);
  tapered(rect(-62, -704, -42, -690), 5.7, 8.7, STYLE.metal, 0x6d8579, 0.35);

  // --- Bridges: an approach that climbs over the riverside road, deck, two towers.
  for (const { side, z, steel } of bridges) {
    const { start, shore, end, top, half, towers: at, tower } = BRIDGE, color = steel ? 0x6f8088 : 0x8c7f70;
    const span = (a: number, b: number, w = half * 2, o = 0) => (side > 0 ? rect(a, z + o - w / 2, b, z + o + w / 2) : rect(-b, z + o - w / 2, -a, z + o + w / 2));
    const n = Math.ceil((top - CURB) / 0.35), run = (shore - start) / n;
    for (let i = 0; i < n; i++) {
      const y = CURB + ((i + 1) * (top - CURB)) / n;
      block(span(start + i * run, start + (i + 1) * run), Math.max(CURB, y - 1.6), y);
    }
    for (let i = 0; i < 8; i++) solid(span(start + 2 + i * 8, start + 10 + i * 8, half * 2 - 1), CURB, Math.max(0.3, CURB + ((2 + i * 8) * (top - CURB)) / (shore - start) - 1.55), STYLE.plain, 0x8d857a);
    for (const x of [362, 404, 432, 460, 488, 545]) for (const o of [-7, 7]) solid(span(x - 1.4, x + 1.4, 2.4, o), CURB, CURB + ((x - start) * (top - CURB)) / (shore - start) - 1.7, STYLE.plain, 0x9a9184);
    solid(span(shore, end), top - 1.6, top, STYLE.plain, 0x77736c);
    for (const x of at) {
      for (const o of [-half - 1.6, half + 1.6]) solid(span(x - 3.4, x + 3.4, 4.4, o), -6, tower, STYLE.plain, color);
      for (const [y0, y1] of steel ? [[38, 41], [56, 59], [tower - 5, tower]] : [[44, 52], [tower - 9, tower + 1.5]]) solid(span(x - 2.8, x + 2.8, half * 2 + 7), y0, y1, STYLE.plain, color);
      solid(span(x - 7, x + 7, half * 2 + 13), -6, 1.2, STYLE.plain, 0x7c7468);
    }
    for (const o of [-6, -2.4, 2.4, 6]) {
      const out = o * side > 0;
      lanes.push({ x: side * (out ? start + 4 : end), z: z + o, dx: out ? side : -side, dz: 0, length: end - start - 4, ramp: out ? 1 : -1 });
    }
  }

  // --- Traffic lights at crossings.
  for (let i = 1; i < AVENUE.count - 1 && !asgard; i++) for (let k = 0; k < CROSS.count; k++) {
    const x = line(AVENUE, i), z = line(CROSS, k);
    if (!contains(INNER, x, z) || inPark(x, z) || (inPark(x, z + 40) || inPark(x, z - 40)) && x === 0) continue;
    const south = i % 2 === 0 ? 1 : -1, hz = crossWidth(k) / 2;
    if (contains(INNER, x - 11, z + south * 12)) put('signals', x - 10.2, z + south * (hz + 1.4), CURB, facing(1, 0), 1);
  }

  // --- Steaming manholes in the traffic lanes, clear of parked cars and of the lids the ground shader paints at x + 4.6.
  for (const { p, along, mid, width, from, to } of streets) {
    if (asgard || along === 'crossing' || to - from < 20 || rnd() > 0.34) continue;
    const t = range(from + 7, to - 7), o = pick(width > 17 ? [-5.1, -1.7, 1.7] : [-1.7, 1.7]);
    const [x, z] = along === 'z' ? [mid + o, t] : along === 'x' ? [t, mid + o] : [DIAGONAL.x + DIAGONAL.ux * t + dnx * o, DIAGONAL.z + DIAGONAL.uz * t + dnz * o];
    if (contains(p, x, z) && !underBridge(x, z)) put('steam', x, z, 0, undefined, range(0.85, 1.1));
  }

  return { prisms, grounds, streets, lanes, screens, bridges, solids, shapes, ...things, spawn: { x: 0, y: 0, z: 290 } };
}

export type Layout = ReturnType<typeof createLayout>;
