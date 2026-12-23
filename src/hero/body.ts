import * as THREE from 'three';
import { clamp, lerp } from './movement.ts';
import { NOISE, SKIN } from './pilot.ts';

/** Order of the bones; the right side is +X, the left follows it. */
const BONES = ['body', 'chest', 'head', 'shoulder', 'elbow', 'hip', 'knee', 'ankle'] as const;
type Bone = (typeof BONES)[number];
type P3 = [number, number, number];
/** Tapered capsule from `a` to `b`; `flat` squeezes x and z, `soft` is how far it melts into its neighbours. */
interface Part { bone: Bone; a: P3; ra: number; b: P3; rb: number; flat: [number, number]; soft: number }

const part = (bone: Bone, a: P3, ra: number, b: P3, rb: number, soft = 0.03, flat: [number, number] = [1, 1]): Part => ({ bone, a, ra, b, rb, flat, soft });

// Standing person in metres, soles at 0, facing -Z. Only the right half is listed.
const FIGURE: Part[] = [
  part('body', [0.05, 0.96, 0.008], 0.105, [0.045, 1.05, 0.002], 0.097, 0.03, [1, 1.08]),
  part('body', [0.045, 1.05, 0], 0.096, [0.05, 1.17, -0.002], 0.094, 0.04, [1, 1.1]),
  part('chest', [0.05, 1.18, 0], 0.097, [0.078, 1.36, 0.008], 0.108, 0.04, [1, 1.06]),
  part('chest', [0.065, 1.372, -0.06], 0.052, [0.118, 1.395, -0.042], 0.045, 0.045),
  part('chest', [0, 1.2, -0.034], 0.07, [0, 1.39, -0.044], 0.062, 0.045),
  part('chest', [0.105, 1.24, 0.02], 0.056, [0.14, 1.37, 0.025], 0.056, 0.045),
  part('chest', [0.04, 1.455, 0.014], 0.058, [0.165, 1.445, 0.01], 0.05, 0.05),
  part('chest', [0, 1.532, 0.02], 0.05, [0.135, 1.472, 0.012], 0.041, 0.05),
  part('chest', [0, 1.46, 0.012], 0.066, [0, 1.56, 0.014], 0.0585, 0.025),
  part('body', [0.068, 0.945, 0.052], 0.082, [0.075, 0.9, 0.04], 0.07, 0.04),
  part('shoulder', [0.192, 1.436, 0.002], 0.05, [0.222, 1.35, 0], 0.049, 0.05),
  part('shoulder', [0.222, 1.36, 0], 0.048, [0.25, 1.2, 0.004], 0.038, 0.02),
  part('shoulder', [0.23, 1.32, -0.014], 0.036, [0.242, 1.25, -0.012], 0.034, 0.02),
  part('elbow', [0.251, 1.185, 0.002], 0.037, [0.26, 1.11, -0.004], 0.0405, 0.02),
  part('elbow', [0.26, 1.11, -0.004], 0.04, [0.274, 0.9, -0.016], 0.0255, 0.02, [1.08, 0.94]),
  part('hip', [0.088, 0.93, 0.004], 0.091, [0.112, 0.6, -0.002], 0.066, 0.03),
  part('knee', [0.113, 0.56, -0.004], 0.064, [0.12, 0.42, 0.012], 0.064, 0.025),
  part('knee', [0.12, 0.42, 0.012], 0.063, [0.124, 0.13, 0.006], 0.058, 0.02),
  part('ankle', [0.124, 0.16, 0.008], 0.044, [0.124, 0.07, 0.018], 0.045, 0.02),
  part('ankle', [0.124, 0.042, 0.04], 0.043, [0.127, 0.05, -0.06], 0.045, 0.025),
  part('ankle', [0.127, 0.046, -0.05], 0.046, [0.134, 0.036, -0.15], 0.037, 0.02),
];
/** The fingers bend a little towards the thigh; the palm faces it. */
const HAND: Part[] = [
  part('elbow', [0.27, 0.95, -0.013], 0.0272, [0.274, 0.895, -0.016], 0.0255, 0.01, [1.08, 0.94]),
  part('elbow', [0.275, 0.88, -0.018], 0.034, [0.279, 0.815, -0.022], 0.0385, 0.014, [2.1, 0.92]),
  part('elbow', [0.272, 0.875, -0.042], 0.016, [0.268, 0.835, -0.066], 0.0115, 0.012),
  part('elbow', [0.268, 0.835, -0.066], 0.0112, [0.264, 0.8, -0.075], 0.0095, 0.004),
  ...[[-0.054, 0.074, 0.0088], [-0.0325, 0.083, 0.0092], [-0.011, 0.077, 0.0088], [0.0095, 0.06, 0.0078]].flatMap(([z, long, r]) => {
    const knuckle: P3 = [0.28, 0.8, z], bend: P3 = [0.277, 0.8 - long * 0.52, z * 0.96 - 0.001], tip: P3 = [0.264, 0.8 - long * 0.95, z * 0.9 - 0.002];
    return [part('elbow', knuckle, r * 1.08, bend, r, 0.004), part('elbow', bend, r, tip, r * 0.86, 0.003)];
  }),
];
const ALL = [...FIGURE, ...HAND];

function distance(p: Part, x: number, y: number, z: number): number {
  const [fx, fz] = p.flat, ax = p.a[0] * fx, az = p.a[2] * fz, dx = p.b[0] * fx - ax, dy = p.b[1] - p.a[1], dz = p.b[2] * fz - az;
  const px = x * fx - ax, py = y - p.a[1], pz = z * fz - az;
  const t = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), qx = px - dx * t, qy = py - dy * t, qz = pz - dz * t;
  return (Math.sqrt(qx * qx + qy * qy + qz * qz) - lerp(p.ra, p.rb, t)) / Math.max(1, fx, fz);
}

/** Signed distance to a set of parts; the figure is symmetric in x. */
function field(parts: Part[], x: number, y: number, z: number): number {
  const X = Math.abs(x);
  let d = 1;
  for (const p of parts) {
    const e = distance(p, X, y, z), k = p.soft, h = Math.max(k - Math.abs(d - e), 0) / k;
    d = Math.min(d, e) - h * h * k * 0.25;
  }
  return d;
}

const step = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** The body with its clothes: sleeve, shirt hem, trouser leg and flat soles stand off the skin. */
const dressed = (x: number, y: number, z: number) => {
  const X = Math.abs(x);
  let d = field(FIGURE, x, y, z);
  d -= 0.007 * step(1.262, 1.274, y) * step(0.17, 0.2, X) * step(1.42, 1.34, y) + 0.006 * step(1.0, 1.012, y) * step(1.2, 1.05, y) * step(0.21, 0.19, X);
  d -= 0.005 * step(0.112, 0.124, y) * step(0.4, 0.2, y);
  // The neckline is a slanted cut; the neck itself belongs to the head.
  return Math.max(d, 0.003 - y, y - 1.555 - z * 0.35);
};

/** Surface nets: one vertex per grid cell that the surface crosses, pulled onto the surface. */
function polygonise(f: (x: number, y: number, z: number) => number, min: P3, max: P3, h: number) {
  const [nx, ny, nz] = min.map((v, i) => Math.ceil((max[i] - v) / h) + 1);
  const value = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx;) {
    // Far from the surface the next cells cannot cross it.
    const v = f(min[0] + i * h, min[1] + j * h, min[2] + k * h), from = at(i, j, k);
    i += 1 + Math.floor(Math.abs(v) / (2.2 * h));
    value.fill(v, from, at(Math.min(i, nx), j, k));
  }
  const position: number[] = [], normal: number[] = [], index: number[] = [], e = 0.002;
  for (let k = 0; k + 1 < nz; k++) for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0;
    for (let axis = 0; axis < 3; axis++) for (let c = 0; c < 4; c++) {
      const o = [0, 0, 0];
      o[(axis + 1) % 3] = c & 1; o[(axis + 2) % 3] = c >> 1;
      const a = value[at(i + o[0], j + o[1], k + o[2])], q = [...o];
      q[axis] = 1;
      const b = value[at(i + q[0], j + q[1], k + q[2])];
      if (a < 0 === b < 0) continue;
      o[axis] = a / (a - b);
      n++; sx += o[0]; sy += o[1]; sz += o[2];
    }
    if (!n) continue;
    let x = min[0] + (i + sx / n) * h, y = min[1] + (j + sy / n) * h, z = min[2] + (k + sz / n) * h, gx = 0, gy = 1, gz = 0;
    for (let pass = 0; pass < 2; pass++) {
      gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(gx, gy, gz) || 1, d = pass ? 0 : clamp(f(x, y, z), -h / 2, h / 2);
      gx /= l; gy /= l; gz /= l;
      x -= gx * d; y -= gy * d; z -= gz * d;
    }
    id[at(i, j, k)] = position.length / 3;
    position.push(x, y, z); normal.push(gx, gy, gz);
  }
  const stride = [1, nx, nx * ny];
  for (let k = 1; k + 1 < nz; k++) for (let j = 1; j + 1 < ny; j++) for (let i = 1; i + 1 < nx; i++) {
    const o = at(i, j, k);
    for (let axis = 0; axis < 3; axis++) {
      const inside = value[o] < 0;
      if (inside === value[o + stride[axis]] < 0) continue;
      const u = stride[(axis + 1) % 3], v = stride[(axis + 2) % 3], [a, b, c, d] = [id[o], id[o - u], id[o - u - v], id[o - v]];
      if (inside) index.push(a, b, c, a, c, d); else index.push(a, c, b, a, d, c);
    }
  }
  return { position, normal, index };
}

function geometry() {
  const body = polygonise(dressed, [-0.35, -0.02, -0.215], [0.35, 1.58, 0.2], 0.014);
  const hand = polygonise((x, y, z) => field(HAND, x, y, z), [0.225, 0.695, -0.105], [0.325, 0.985, 0.045], 0.0058);
  const position: number[] = [], normal: number[] = [], index: number[] = [];
  const add = (m: typeof body, mirror = false) => {
    const base = position.length / 3, s = mirror ? -1 : 1;
    for (let i = 0; i < m.position.length; i += 3) {
      position.push(m.position[i] * s, m.position[i + 1], m.position[i + 2]);
      normal.push(m.normal[i] * s, m.normal[i + 1], m.normal[i + 2]);
    }
    for (let i = 0; i < m.index.length; i += 3) {
      const [a, b, c] = m.index.slice(i, i + 3);
      index.push(base + a, base + (mirror ? c : b), base + (mirror ? b : c));
    }
  };
  add(body); add(hand); add(hand, true);

  // Each vertex follows the bones of the parts it is closest to.
  const bones: number[] = [], weights: number[] = [], arm: number[] = [];
  for (let i = 0; i < position.length; i += 3) {
    const [x, y, z] = position.slice(i, i + 3), sums = BONES.map(() => 0), found = ALL.map((p) => distance(p, Math.abs(x), y, z)), near = Math.min(...found);
    ALL.forEach((p, n) => { sums[BONES.indexOf(p.bone)] += Math.exp((near - found[n]) / 0.011); });
    const best = sums.map((w, b) => [b, w]).sort((a, b) => b[1] - a[1]).slice(0, 4), total = best.reduce((t, [, w]) => t + w, 0);
    // Bones of the left side come after those of the right.
    for (const [b, w] of best) { bones.push(b > 2 && x < 0 ? b + 5 : b); weights.push(w / total); }
    arm.push((sums[3] + sums[4]) / sums.reduce((t, w) => t + w, 0));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(bones, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));
  g.setAttribute('arm', new THREE.Float32BufferAttribute(arm, 1));
  g.setIndex(index);
  return g;
}

/** Cotton shirt, trousers, belt, boots and bare arms, told apart by the place on the body. */
function material() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float arm; varying float vArm; varying vec3 vRest;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvArm = arm; vRest = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vArm; varying vec3 vRest;\n${NOISE}
        float fold(vec3 p) { float n = noise3(p); return 1. - abs(n * 2. - 1.); }`)
      .replace('#include <color_fragment>', `
        vec3 q = vRest; float X = abs(q.x);
        float bare = step(.5, vArm) * step(q.y, 1.268), shirt = step(1.006, q.y) * (1. - bare), boot = step(q.y, .118) * (1. - bare);
        float belt = step(.972, q.y) * step(q.y, 1.006) * (1. - bare), legs = (1. - shirt) * (1. - boot) * (1. - belt) * (1. - bare);
        float pores = noise3(q * 1300.), blotch = noise3(q * 60.) * .6 + noise3(q * 170.) * .4, weave = noise3(q * vec3(1100., 700., 1100.));
        vec3 skin = ${SKIN} * (.84 + .28 * blotch) * (.95 + .1 * pores);
        skin = mix(skin, vec3(.42, .13, .08), .25 * smoothstep(.83, .79, q.y) + .2 * smoothstep(.025, .0, abs(q.y - 1.19)) * step(0., q.z));
        // Creases gather where cloth is pinched: armpit, waist, crotch, knee and boot.
        float slack = shirt * (.35 + .9 * smoothstep(1.2, 1.04, q.y) + .7 * smoothstep(.09, .17, X) * smoothstep(1.28, 1.4, q.y))
          + legs * (.3 + .9 * smoothstep(.09, .0, abs(q.y - .57)) + .9 * smoothstep(.12, .0, abs(q.y - .9)) + .9 * smoothstep(.27, .13, q.y));
        vec3 w = q + .02 * vec3(noise3(q * 14.), noise3(q * 14. + 7.), noise3(q * 14. + 13.));
        float crease = fold(vec3(w.x * 9., w.y * 26. + X * 16., w.z * 9.)) * .65 + fold(vec3(w.x * 17., w.y * 44. - X * 22., w.z * 17.)) * .35;
        float seam = legs * smoothstep(.0022, .0008, abs(q.z - .004)) * step(.09, X) * step(q.y, .95);
        float pocket = legs * step(.1, X) * smoothstep(.0022, .0008, abs(q.y - .9 + (.02 - q.z) * .9)) * step(q.z, -.02);
        float hem = shirt * step(.5, vArm) * smoothstep(.0018, .0006, abs(q.y - 1.288)) + shirt * smoothstep(.0018, .0006, abs(q.y - 1.541 - q.z * .35));
        float edge = smoothstep(.0, .012, min(min(abs(q.y - 1.006), abs(q.y - .972)), min(abs(q.y - .118), abs(q.y - 1.268) + 1. - step(.5, vArm))));
        float line = max(max(seam, pocket), hem), sole = boot * step(q.y, .024);
        float lace = boot * step(q.z, -.02) * step(-.095, q.z) * step(abs(X - .127), .02) * step(.5, fract(q.z * 75.)) * step(.05, q.y);
        float buckle = belt * step(X, .021) * step(q.z, 0.), inner = buckle * step(X, .015) * step(abs(q.y - .989), .0095);
        vec3 cloth = shirt * vec3(.05, .055, .064) + legs * vec3(.058, .05, .038) + belt * vec3(.018, .011, .008) + boot * vec3(.05, .027, .016);
        cloth *= (.82 + .36 * weave) * (.8 + .32 * mix(1., crease, min(slack, 1.))) * (.9 + .2 * blotch) * (1. - .55 * line);
        cloth = mix(cloth, vec3(.006), max(sole, max(lace, inner)) * .8);
        cloth = mix(cloth, vec3(.32, .31, .29), buckle - inner);
        diffuseColor.rgb = mix(cloth, skin, bare);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.94, .62, max(belt, boot)), .55 + .15 * pores, bare);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float high = bare * (pores * .00012 + blotch * .0004) + (1. - bare) * (crease * slack * edge * .0055 * (1. - boot) + weave * .0002 - line * .0008 + lace * .0012);
        vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px);
        float area = dot(px, r1);
        normal = normalize(abs(area) * normal - sign(area) * (dFdx(high) * r1 + dFdy(high) * r2));`);
  };
  return m;
}

/** The pilot's body in plain clothes. Call in the rest pose, with the joints in the order of `BONES`, right side then left. */
export function createBody(joints: THREE.Object3D[]) {
  const body = new THREE.SkinnedMesh(geometry(), material());
  body.bind(new THREE.Skeleton(joints as THREE.Bone[]), new THREE.Matrix4());
  body.name = 'Piloto';
  body.castShadow = body.receiveShadow = true;
  body.frustumCulled = false; // its bounds do not follow the bones
  return body;
}
