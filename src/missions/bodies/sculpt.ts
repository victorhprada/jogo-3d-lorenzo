// Small sculpting kit for characters made in code: soft shapes that melt into each other, swept strands, tufts and crystals.
// Everything is in metres of the model, y up, facing +Z, with its left side on +X.
import * as THREE from 'three';

export type Point = [x: number, y: number, z: number];
/** Distance from a point to the surface, negative inside. */
export type Shape = (x: number, y: number, z: number) => number;

export const ball = ([a, b, c]: Point, [rx, ry, rz]: Point): Shape => (x, y, z) => {
  const u = (x - a) / rx, v = (y - b) / ry, w = (z - c) / rz, k = Math.hypot(u, v, w);
  return k < 1e-6 ? -Math.min(rx, ry, rz) : (k * (k - 1)) / Math.hypot(u / rx, v / ry, w / rz);
};
/** Rounded bar whose thickness goes from ra to rb. */
export const limb = (a: Point, b: Point, ra: number, rb = ra): Shape => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], long = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
  return (x, y, z) => {
    const u = x - a[0], v = y - a[1], w = z - a[2], t = Math.min(1, Math.max(0, (u * d[0] + v * d[1] + w * d[2]) / long));
    return Math.hypot(u - d[0] * t, v - d[1] * t, w - d[2] * t) - ra - (rb - ra) * t;
  };
};
/** Joins shapes with a seam `k` metres soft. */
export const melt = (k: number, ...shapes: Shape[]): Shape => (x, y, z) => {
  let d = Infinity;
  for (const shape of shapes) {
    const e = shape(x, y, z), h = Math.max(k - Math.abs(d - e), 0) / k;
    d = Math.min(d, e) - (Number.isFinite(h) ? h * h * k * 0.25 : 0);
  }
  return d;
};
/** Takes the second shape out of the first. */
export const carve = (k: number, from: Shape, out: Shape): Shape => (x, y, z) => {
  const a = from(x, y, z), b = -out(x, y, z), h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
};
/** Nothing of the shape goes under this height. */
export const floorAt = (level: number, shape: Shape): Shape => (x, y, z) => Math.max(shape(x, y, z), level - y);

/** The surface of a shape as triangles about `cell` metres wide (surface nets): one point in each cell the surface crosses. */
export function skinOver(shape: Shape, min: Point, max: Point, cell: number) {
  const [nx, ny, nz] = min.map((v, i) => Math.ceil((max[i] - v) / cell) + 1), at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const field = new Float32Array(nx * ny * nz), cells = new Int32Array(nx * ny * nz).fill(-1), points: number[] = [], normals: number[] = [], index: number[] = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx;) {
    const d = shape(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);
    // Far from the surface, the same sign goes on for a while.
    for (let jump = Math.max(1, Math.floor(Math.abs(d) / cell / 2.5)); jump > 0 && i < nx; jump--) field[at(i++, j, k)] = d;
  }
  const n = new THREE.Vector3(), E = 0.004;
  const slope = (x: number, y: number, z: number) => n.set(shape(x + E, y, z) - shape(x - E, y, z), shape(x, y + E, z) - shape(x, y - E, z), shape(x, y, z + E) - shape(x, y, z - E)).normalize();
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, crossed = 0;
    for (let e = 0; e < 12; e++) {
      // The 12 edges of the cell: 4 along each axis.
      const axis = e >> 2, p = e & 1, q = (e >> 1) & 1, a = axis === 0 ? [0, p, q] : axis === 1 ? [p, 0, q] : [p, q, 0], b = [...a];
      b[axis] = 1;
      const u = field[at(i + a[0], j + a[1], k + a[2])], v = field[at(i + b[0], j + b[1], k + b[2])];
      if (u < 0 === v < 0) continue;
      const t = u / (u - v);
      sx += a[0] + (b[0] - a[0]) * t; sy += a[1] + (b[1] - a[1]) * t; sz += a[2] + (b[2] - a[2]) * t;
      crossed++;
    }
    if (!crossed) continue;
    let x = min[0] + (i + sx / crossed) * cell, y = min[1] + (j + sy / crossed) * cell, z = min[2] + (k + sz / crossed) * cell;
    slope(x, y, z);
    const off = THREE.MathUtils.clamp(shape(x, y, z), -cell / 2, cell / 2);
    x -= n.x * off; y -= n.y * off; z -= n.z * off;
    slope(x, y, z);
    cells[at(i, j, k)] = points.length / 3;
    points.push(x, y, z);
    normals.push(n.x, n.y, n.z);
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (flip) index.push(a, c, b, a, d, c); else index.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const inside = field[at(i, j, k)] < 0;
    if (inside !== field[at(i + 1, j, k)] < 0) quad(cells[at(i, j - 1, k - 1)], cells[at(i, j, k - 1)], cells[at(i, j, k)], cells[at(i, j - 1, k)], !inside);
    if (inside !== field[at(i, j + 1, k)] < 0) quad(cells[at(i - 1, j, k - 1)], cells[at(i - 1, j, k)], cells[at(i, j, k)], cells[at(i, j, k - 1)], !inside);
    if (inside !== field[at(i, j, k + 1)] < 0) quad(cells[at(i - 1, j - 1, k)], cells[at(i, j - 1, k)], cells[at(i, j, k)], cells[at(i - 1, j, k)], !inside);
  }
  const geometry = new THREE.BufferGeometry().setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  // Folds and hollows are darker: how much room there is in front of each point.
  const shade = Float32Array.from({ length: points.length / 3 }, (_, i) => {
    const [x, y, z] = points.slice(i * 3, i * 3 + 3), [u, v, w] = normals.slice(i * 3, i * 3 + 3), far = 0.09;
    return THREE.MathUtils.clamp(0.35 + (0.65 * shape(x + u * far, y + v * far, z + w * far)) / far, 0.35, 1) * (0.86 + 0.14 * v);
  });
  geometry.setAttribute('shade', new THREE.BufferAttribute(shade, 1));
  return geometry;
}

/** A strand along a smooth line, with a thickness for each of its points; it ends in a point where that is 0. closed: with a lid on both ends. */
export function strand(line: Point[], thick: number[], sides = 7, steps = line.length * 3, closed = true) {
  const curve = new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(...p))), { tangents, normals, binormals } = curve.computeFrenetFrames(steps);
  const points: number[] = [], out: number[] = [], index: number[] = [], p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * (thick.length - 1), k = Math.min(Math.floor(t), thick.length - 2), r = Math.max(0.002, THREE.MathUtils.lerp(thick[k], thick[k + 1], t - k));
    curve.getPoint(i / steps, p);
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2;
      n.copy(normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(binormals[i], Math.sin(a));
      points.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
      out.push(n.x, n.y, n.z);
      if (i === steps) continue;
      const a0 = i * sides + s, a1 = i * sides + ((s + 1) % sides);
      index.push(a0, a1, a0 + sides, a1, a1 + sides, a0 + sides);
    }
  }
  for (const end of closed ? [0, steps] : []) {
    const middle = points.length / 3, way = end ? 1 : -1;
    curve.getPoint(end / steps, p);
    points.push(p.x, p.y, p.z);
    out.push(tangents[end].x * way, tangents[end].y * way, tangents[end].z * way);
    for (let s = 0; s < sides; s++) { const a = end * sides + s, b = end * sides + ((s + 1) % sides); if (end) index.push(middle, a, b); else index.push(middle, b, a); }
  }
  const geometry = new THREE.BufferGeometry().setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(out, 3));
  return geometry;
}

/** Sharp faces: every triangle with its own corners. */
export function facets(from: THREE.BufferGeometry) {
  const geometry = from.index ? from.toNonIndexed() : from;
  geometry.deleteAttribute('uv');
  geometry.computeVertexNormals();
  return geometry.setIndex(Array.from({ length: geometry.attributes.position.count }, (_, i) => i));
}
/** A six-sided crystal from a base point, along a direction. */
export function crystal(base: Point, along: Point, length: number, radius: number, twist = 0) {
  const body = new THREE.CylinderGeometry(radius * 0.8, radius, length * 0.68, 6, 1, true).translate(0, length * 0.34, 0), tip = new THREE.ConeGeometry(radius * 0.8, length * 0.32, 6, 1, true).translate(0, length * 0.84, 0);
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...along).normalize());
  return [body, tip].map((g) => facets(g.rotateY(twist).applyQuaternion(turn).translate(...base)));
}
/** The same thing on the other side of the body. */
export function mirrored(from: THREE.BufferGeometry) {
  const geometry = from.clone().scale(-1, 1, 1), index = geometry.index!;
  for (let i = 0; i < index.count; i += 3) { const a = index.getX(i); index.setX(i, index.getX(i + 1)); index.setX(i + 1, a); }
  // scale() has already turned the normals with the points.
  return geometry;
}

/** Repeatable chance, so that a character is the same on every visit. */
export function dice(seed: number) {
  return (from = 0, to = 1) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return from + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (to - from);
  };
}

/** A blade of cloth, feather or metal: a grid of points from a function of 0..1 by 0..1, with a front and a back. */
export function sheet(at: (u: number, v: number) => Point, across: number, down: number, thick = 0.008) {
  const front = new THREE.BufferGeometry(), points: number[] = [], index: number[] = [], wide = across + 1;
  for (let j = 0; j <= down; j++) for (let i = 0; i <= across; i++) points.push(...at(i / across, j / down));
  for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) { const a = j * wide + i; index.push(a, a + wide, a + 1, a + 1, a + wide, a + wide + 1); }
  front.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)).setIndex(index).computeVertexNormals();
  const n = points.length / 3, normals = Array.from(front.attributes.normal.array), back = points.map((v, i) => v - normals[i] * thick);
  const geometry = new THREE.BufferGeometry().setIndex([...index, ...index.map((_, i) => index[i - (i % 3) + 2 - (i % 3)] + n)]);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([...points, ...back], 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute([...normals, ...normals.map((v) => -v)], 3));
  return geometry;
}
/** A feather from its root, along a direction, with its flat side to `face`. Light at the root and dark at the tip. */
export function feather(root: Point, along: Point, long: number, wide: number, face: Point = [0, 0, 1], dark = 0.35, steps = 3) {
  const y = new THREE.Vector3(...along).normalize(), x = new THREE.Vector3().crossVectors(y, new THREE.Vector3(...face)).normalize(), z = new THREE.Vector3().crossVectors(x, y), p = new THREE.Vector3();
  const geometry = sheet((u, v) => {
    const w = wide * Math.min(1, 0.45 + v * 2.2) * Math.sqrt(Math.max(0.0004, 1 - v ** 5)), s = u * 2 - 1;
    p.set(...root).addScaledVector(y, long * v * (1 - Math.abs(s) * 0.06)).addScaledVector(x, s * w).addScaledVector(z, (1 - Math.abs(s)) * wide * 0.28 - v * v * long * 0.06);
    return [p.x, p.y, p.z];
  }, 2, steps);
  const { count } = geometry.attributes.position;
  geometry.setAttribute('shade', new THREE.BufferAttribute(Float32Array.from({ length: count }, (_, i) => 1.1 - (1.1 - dark) * (Math.floor((i % (count / 2)) / 3) / steps) ** 1.5), 1));
  return geometry;
}
/** Tufts of fur growing from a surface. lay: which way the tuft falls and how long it is, or null for bare skin. */
export function tufts(skin: THREE.BufferGeometry, every: number, thick: number, roll: (from?: number, to?: number) => number, lay: (p: THREE.Vector3, n: THREE.Vector3) => { to: THREE.Vector3; long: number } | null) {
  const { position, normal } = skin.attributes, p = new THREE.Vector3(), n = new THREE.Vector3(), out: THREE.BufferGeometry[] = [];
  for (let i = Math.floor(roll(0, every)); i < position.count; i += Math.max(1, Math.round(every * roll(0.6, 1.4)))) {
    p.fromBufferAttribute(position, i);
    n.fromBufferAttribute(normal, i);
    const found = lay(p, n);
    if (!found) continue;
    const long = found.long * roll(0.75, 1.3), t = thick * roll(0.8, 1.2), to = found.to.normalize(), a = p.clone().addScaledVector(n, -t * 0.4), b = p.clone().addScaledVector(n, t * 0.9).addScaledVector(to, long * 0.4), c = p.clone().addScaledVector(n, t * 0.5).addScaledVector(to, long);
    const lock = strand([a.toArray(), b.toArray(), c.toArray()], [t * 0.7, t, 0], 3, 2, false);
    lock.setAttribute('shade', new THREE.BufferAttribute(Float32Array.from({ length: lock.attributes.position.count }, (_, k) => 0.55 + 0.3 * Math.min(2, Math.floor(k / 3)) + roll(-0.06, 0.06)), 1));
    out.push(lock);
  }
  return out;
}
export function bare(geometry: THREE.BufferGeometry) { geometry.deleteAttribute('uv'); return geometry; }
export const hoop = (centre: Point, r: number, thick: number, tilt = 0, squash = 1, sides = 14) => bare(new THREE.TorusGeometry(r, thick, 4, sides).rotateX(Math.PI / 2 + tilt).scale(1, 1, squash).translate(...centre));

/** Colour, roughness, metalness and, for what shines by itself, its glow. */
export type Look = readonly [color: number, rough: number, metal: number, glow?: number];
/** Puts a character together, as the files from Blender come: one group for each joint, `<Name>-<part>`, and materials `<Name>-<material>`. joints: where each part turns; the left ones serve both sides. */
export function assemble<Stuff extends string>(name: string, looks: Record<Stuff, Look>, joints: Record<string, Point>) {
  type Piece = [stuff: Stuff, geometry: THREE.BufferGeometry];
  const model = new THREE.Group(), materials = {} as Record<Stuff, THREE.MeshStandardMaterial>;
  for (const key in looks) {
    const [color, roughness, metalness, glow = 0] = looks[key];
    materials[key] = Object.assign(new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive: glow ? color : 0, emissiveIntensity: glow }), { name: `${name}-${key}` });
  }
  return {
    model,
    part(part: string, pieces: Piece[]) {
      const joint = new THREE.Group(), right = part.endsWith('-d') && !joints[part], [x, y, z] = joints[right ? part.replace('-d', '-e') : part];
      joint.name = `${name}-${part}`;
      joint.position.set(right ? -x : x, y, z);
      for (const [stuff, geometry] of pieces) {
        const { color } = materials[stuff], shade = geometry.getAttribute('shade'), n = geometry.attributes.position.count, paint = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) color.clone().multiplyScalar(shade ? shade.getX(i) : 1).toArray(paint, i * 3);
        geometry.setAttribute('color', new THREE.BufferAttribute(paint, 3));
        geometry.translate(-joint.position.x, -y, -z);
        joint.add(new THREE.Mesh(geometry, materials[stuff]));
      }
      model.add(joint);
    },
    other: (pieces: Piece[]) => pieces.map(([stuff, geometry]): Piece => [stuff, mirrored(geometry)]),
  };
}
