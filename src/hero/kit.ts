import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { createMaterials, createSheet, type Area, type P2 } from './surface.ts';

export type Geo = THREE.BufferGeometry;
export type V3 = [number, number, number];
/** Curved body the plates are laid on; u and v are metres along it. */
export type Form = (u: number, v: number) => V3;
export interface Finish { color: number; rough: number; metal: number }

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const vec = (p: V3) => new THREE.Vector3(...p);
export const flip = (points: P2[]) => points.map(([x, y]): P2 => [-x, y]).reverse();

/** Moves every side of a counter-clockwise outline inward by its own distance. */
export function inset(points: P2[], by: number[]): P2[] {
  const n = points.length;
  return points.map((p, i) => {
    const a = points[(i + n - 1) % n], b = points[(i + 1) % n];
    const l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const n1 = [-(p[1] - a[1]) / l1, (p[0] - a[0]) / l1], n2 = [-(b[1] - p[1]) / l2, (b[0] - p[0]) / l2];
    const d1 = by[(i + n - 1) % n], d2 = by[i], det = n1[0] * n2[1] - n1[1] * n2[0];
    if (Math.abs(det) < 0.05) return [p[0] + n2[0] * d2, p[1] + n2[1] * d2];
    return [p[0] + (d1 * n2[1] - d2 * n1[1]) / det, p[1] + (d2 * n1[0] - d1 * n2[0]) / det];
  });
}

export interface PlateOptions {
  thick?: number; bevel?: number;
  /** Distance of the plate from the form under it. */
  off?: number;
  /** Width of the sloped facet along each side, and how far it raises the middle. */
  facet?: number[]; lift?: number;
  bolts?: P2[] | 'corners'; seams?: P2[][]; pockets?: [number, number, number, number][];
}

const KINDS = ['plate', 'under', 'rubber', 'glass', 'glow'] as const;
export type Kind = typeof KINDS[number];
/** One rigid piece of the armour: its geometry per material, ready once the kit is finished. */
export type Piece = () => [Kind, Geo][];

/** Tools that build armour facing +Z; the pieces come out facing -Z like the hero. */
export function createKit(textureSize: number, metres: number) {
  const sheet = createSheet(textureSize, metres);
  const fresh = (): Record<Kind, Geo[]> => ({ plate: [], under: [], rubber: [], glass: [], glow: [] });
  let parts = fresh();

  const placed: { geo: Geo; area: Area }[] = [];
  /** Texture coordinates start in metres inside their own area; the final place comes from the layout. */
  const place = (geo: Geo, area: Area) => { placed.push({ geo, area }); return geo; };
  const paint = (geo: Geo, { color, rough, metal }: Finish, edge: (i: number) => number) => {
    const count = geo.getAttribute('position').count, c = new THREE.Color(color);
    const colors = new Float32Array(count * 3), wear = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { c.toArray(colors, i * 3); wear.set([edge(i), rough, metal], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('wear', new THREE.BufferAttribute(wear, 3));
    return geo;
  };
  const glowing = (geo: Geo, color: THREE.Color, at?: (r: number) => THREE.Color) => {
    const g = geo.index ? geo.toNonIndexed() : geo, count = g.getAttribute('position').count;
    g.deleteAttribute('uv');
    const colors = new Float32Array(count * 3);
    const p = g.getAttribute('position');
    for (let i = 0; i < count; i++) (at?.(Math.hypot(p.getX(i), p.getY(i) - 0.255)) ?? color).toArray(colors, i * 3);
    parts.glow.push(g.setAttribute('color', new THREE.BufferAttribute(colors, 3)));
  };
  const above = (form: Form, u: number, v: number, h: number): V3 => {
    const e = 1e-4, p = vec(form(u, v)), a = vec(form(u + e, v)).sub(vec(form(u - e, v))), b = vec(form(u, v + e)).sub(vec(form(u, v - e)));
    return p.addScaledVector(a.cross(b).normalize(), h).toArray();
  };

  /** Metal plate with rounded corners, a true bevel, worn edges and its own area of the texture sheet. */
  function plate(form: Form, finish: Finish, outline: P2[], o: PlateOptions = {}) {
    const { thick = 0.012, bevel = 0.0028, off = 0.012, lift = 0 } = o, n = outline.length, facet = o.facet;
    const sides = outline.map((p, i) => { const q = outline[(i + 1) % n]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
    const steps = sides.map((l) => Math.max(1, Math.round(l / 0.045)));
    const round = (corners: P2[]) => corners.flatMap((p, i): P2[] => {
      const a = corners[(i + n - 1) % n], b = corners[(i + 1) % n], out: P2[] = [];
      const cut = (q: P2, l: number): P2 => { const t = Math.min(0.0045 / l, 0.3); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; };
      const s = cut(a, sides[(i + n - 1) % n]), e = cut(b, sides[i]);
      const l = Math.min(0.0045 / sides[i], 0.3), end: P2 = [lerp(b[0], p[0], l), lerp(b[1], p[1], l)];
      out.push(s, e);
      for (let k = 1; k < steps[i]; k++) out.push([lerp(e[0], end[0], k / steps[i]), lerp(e[1], end[1], k / steps[i])]);
      return out;
    });
    const even = (d: number) => outline.map(() => d);
    const rings: { at: P2[]; h: number; edge: number }[] = [
      { at: round(outline), h: -thick, edge: 0.02 }, { at: round(outline), h: -bevel, edge: 0.0003 },
      { at: round(inset(outline, even(bevel))), h: 0, edge: 0.0006 },
      { at: round(inset(outline, even(bevel + 0.0035))), h: facet ? lift * 0.0035 / Math.max(...facet) : 0, edge: 0.0045 },
    ];
    if (facet) for (const [k, edge] of [[0.93, 0.0045], [1, 0.0014]]) rings.push({ at: round(inset(outline, facet.map((d) => bevel + 0.0035 + d * k))), h: lift * k, edge });
    const inner = rings[rings.length - 1].at, mid: P2 = [0, 1].map((k) => inner.reduce((s, p) => s + p[k], 0) / inner.length) as P2;
    const x0 = Math.min(...outline.map((p) => p[0])), y0 = Math.min(...outline.map((p) => p[1]));
    const w = Math.max(...outline.map((p) => p[0])) - x0, l = Math.max(...outline.map((p) => p[1])) - y0;
    // Wide plates get more rings, so they still follow the curve under them.
    const more = Math.min(3, Math.floor(Math.max(w, l) / 0.09));
    for (let k = more; k > 0; k--) { const t = k / (more + 1); rings.push({ at: inner.map((p) => [lerp(mid[0], p[0], t), lerp(mid[1], p[1], t)]), h: lift, edge: 0.006 }); }

    const area = sheet.reserve(w, l);
    const on = ([a, b]: P2): P2 => [area.u + a - x0, area.v + b - y0];
    const position: number[] = [], uv: number[] = [], edges: number[] = [], index: number[] = [], m = inner.length;
    const add = (p: P2, h: number, edge: number) => { position.push(...above(form, p[0], p[1], off + h)); uv.push(p[0] - x0, p[1] - y0); edges.push(edge); };
    for (const r of rings) for (const p of r.at) add(p, r.h, r.edge);
    add(mid, lift, 0.006);
    for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < m; i++) {
      const a = r * m + i, b = r * m + ((i + 1) % m);
      index.push(a, b, a + m, b, b + m, a + m);
    }
    for (let i = 0, k = (rings.length - 1) * m; i < m; i++) index.push(k + i, k + ((i + 1) % m), rings.length * m);
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(position, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)).setIndex(index);
    geo.computeVertexNormals();
    parts.plate.push(place(paint(geo, finish, (i) => (finish.metal < 0.1 ? 1 : edges[i])).toNonIndexed(), area));
    area.marks.push(() => {
      for (const p of o.bolts === 'corners' ? inset(outline, even(0.0125)) : o.bolts ?? []) sheet.bolt(...on(p));
      for (const s of o.seams ?? []) sheet.seam(s.map(on));
      for (const [a, b, w, h] of o.pockets ?? []) sheet.pocket(...on([a, b]), w, h);
    });
  }
  /** The same plate on both sides of the body. */
  const pair = (form: Form, finish: Finish, outline: P2[], o: PlateOptions = {}) => {
    const k = outline.length;
    plate(form, finish, outline, o);
    plate(form, finish, flip(outline), {
      ...o, facet: o.facet && outline.map((_, i) => o.facet![(2 * k - 2 - i) % k]),
      bolts: Array.isArray(o.bolts) ? flip(o.bolts) : o.bolts, seams: o.seams?.map(flip), pockets: o.pockets?.map(([a, b, w, h]) => [-a, b, w, h]),
    });
  };

  const shared = new Map<string, Area>();
  /** Equal turned parts carry no marks of their own, so they share one area. */
  const area = (w: number, h: number) => {
    const key = `${w.toFixed(3)} ${h.toFixed(3)}`, at = shared.get(key) ?? sheet.reserve(w, h);
    shared.set(key, at);
    return at;
  };
  /** Turned part: profile points [radius, distance] along `dir`. Six segments make a hexagon. */
  function turned(profile: P2[], from: V3, dir: V3, finish: Finish | 'rubber' | THREE.Color, segments = 16, spin = 0) {
    const run = [0];
    profile.forEach((p, i) => i && run.push(run[i - 1] + Math.hypot(p[0] - profile[i - 1][0], p[1] - profile[i - 1][1])));
    const position: number[] = [], uv: number[] = [], total = run[run.length - 1];
    const metal = !(finish instanceof THREE.Color) && finish !== 'rubber';
    const width = Math.min(0.1, Math.PI * 2 * Math.max(...profile.map((p) => p[0]))), spot = metal ? area(width, total) : null;
    const at = (i: number, j: number) => {
      const a = (i / segments) * Math.PI * 2 + spin;
      position.push(profile[j][0] * Math.cos(a), profile[j][1], -profile[j][0] * Math.sin(a));
      uv.push((i / segments) * width, run[j]);
    };
    for (let j = 0; j + 1 < profile.length; j++) for (let i = 0; i < segments; i++) {
      at(i, j); at(i + 1, j); at(i, j + 1); at(i + 1, j); at(i + 1, j + 1); at(i, j + 1);
    }
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec(dir).normalize());
    let geo: Geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(position, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    // The helper welds at 1 cm, so it runs on an enlarged copy.
    geo = toCreasedNormals(geo.scale(1000, 1000, 1000), 0.6).scale(0.001, 0.001, 0.001).applyQuaternion(q).translate(...from);
    if (finish instanceof THREE.Color) glowing(geo, finish);
    else if (finish === 'rubber') parts.rubber.push(geo);
    else parts.plate.push(place(paint(geo, finish, () => 0.0032), spot!));
  }
  /** Cylinder with chamfered ends. */
  const can = (r: number, l: number, c = 0.0025): P2[] => [[0, 0], [r - c, 0], [r, c], [r, l - c], [r - c, l], [0, l]];
  const between = (a: V3, b: V3, r: number, finish: Finish | 'rubber', segments = 12) => {
    const d = vec(b).sub(vec(a));
    turned(can(r, d.length()), a, d.toArray(), finish, segments);
  };
  const tube = (points: V3[], r: number, look: 'rubber' | THREE.Color, straight = false) => {
    const path = new THREE.CatmullRomCurve3(points.map(vec), false, 'catmullrom', straight ? 0.02 : 0.5);
    const geo = new THREE.TubeGeometry(path, points.length * (straight ? 2 : 5), r, straight ? 4 : 6);
    if (look === 'rubber') parts.rubber.push(geo.toNonIndexed()); else glowing(geo, look);
  };
  /** Continuous skin over a form, for what shows between the plates. */
  function skin(kind: 'under' | 'rubber' | 'glass', form: Form, u0: number, u1: number, v0: number, v1: number, nu: number, nv: number) {
    const position: number[] = [], uv: number[] = [], index: number[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = lerp(u0, u1, i / nu), v = lerp(v0, v1, j / nv);
      position.push(...form(u, v)); uv.push(u / 0.022, v / 0.022);
      if (i < nu && j < nv) { const a = j * (nu + 1) + i; index.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
    }
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(position, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)).setIndex(index);
    geo.computeVertexNormals();
    // Where the skin closes on itself both edges share one normal, so no seam shows.
    const n = geo.getAttribute('normal'), a = new THREE.Vector3(), b = new THREE.Vector3();
    if (vec(form(u0, v0)).distanceTo(vec(form(u1, v0))) < 1e-6) for (let j = 0; j <= nv; j++) {
      const l = j * (nu + 1), r = l + nu;
      a.fromBufferAttribute(n, l).add(b.fromBufferAttribute(n, r)).normalize();
      n.setXYZ(l, a.x, a.y, a.z); n.setXYZ(r, a.x, a.y, a.z);
    }
    parts[kind].push(geo.toNonIndexed());
  }
  /** Rounded column from rings [y, half width, half depth, z]; u runs around it, 0 at the front. */
  const column = (scale: number, square: number, ...keys: number[][]): Form => (u, v) => {
    let i = 0;
    while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
    const [p0, p1, p2, p3] = [keys[Math.max(0, i - 1)], keys[i], keys[i + 1], keys[Math.min(keys.length - 1, i + 2)]];
    const t = (v - p1[0]) / (p2[0] - p1[0]), k = Math.min(1, Math.max(0, t));
    const [w, d, z] = [1, 2, 3].map((n) => p1[n] + 0.5 * k * (p2[n] - p0[n] + k * (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n] + k * (3 * (p1[n] - p2[n]) + p3[n] - p0[n]))));
    const a = u / scale, s = Math.sin(a), c = Math.cos(a);
    return [s * (1 + square * c * c) * w, v, z + c * (1 + square * s * s) * d];
  };

  /** Closes the piece built so far, measured from its joint. Limbs are mirrored in z, which keeps +X outward. */
  const cut = (joint: V3, limb = false): Piece => {
    const own = parts;
    parts = fresh();
    let made: [Kind, Geo][] | undefined;
    return () => made ??= KINDS.filter((kind) => own[kind].length).map((kind) => {
      const geo = mergeGeometries(own[kind]).translate(-joint[0], -joint[1], -joint[2]);
      if (!limb) return [kind, geo.rotateY(Math.PI)];
      for (const [name, a] of Object.entries(geo.attributes)) {
        const n = a.itemSize, d = a.array as Float32Array;
        if (name === 'position' || name === 'normal') for (let i = 2; i < d.length; i += 3) d[i] *= -1;
        // A mirrored triangle needs its corners in the opposite order.
        for (let i = 0; i < d.length; i += n * 3) for (let k = 0; k < n; k++) [d[i + n + k], d[i + n * 2 + k]] = [d[i + n * 2 + k], d[i + n + k]];
      }
      return [kind, geo];
    });
  };
  /** Call once, after the last piece. */
  const finish = () => {
    const used = sheet.layout();
    for (const { geo, area } of placed) {
      const uv = geo.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + area.u) / sheet.metres, (uv.getY(i) + area.v) / sheet.metres);
    }
    return { materials: createMaterials(sheet), used };
  };
  return { plate, pair, turned, can, between, tube, skin, column, above, glowing, cut, finish };
}
