import * as THREE from 'three';

export type P2 = [number, number];
/** Area of the texture sheet; its place (u, v) is only known after layout(). */
export interface Area { w: number; h: number; u: number; v: number; marks: (() => void)[] }
type Mark = (x: number, y: number) => [height: number, dirt: number];

/** Repeatable random numbers, so the armour looks the same on every load. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * One texture sheet shared by all armour pieces. Every piece reserves an area in metres, marks its bolts
 * and seams there, and bake() turns the relief into normal and roughness maps.
 */
export function createSheet(size: number, metres: number) {
  const px = size / metres, height = new Float32Array(size * size), dirt = new Float32Array(size * size);
  const PAD = metres / 512;
  const areas: Area[] = [];

  /** Runs `mark` (metres in, relief in metres and dirt out) over a box of the sheet. */
  function stamp(x0: number, y0: number, x1: number, y1: number, mark: Mark) {
    const i1 = Math.min(size - 1, Math.ceil(x1 * px)), j1 = Math.min(size - 1, Math.ceil(y1 * px));
    for (let j = Math.max(0, Math.floor(y0 * px)); j <= j1; j++) for (let i = Math.max(0, Math.floor(x0 * px)); i <= i1; i++) {
      const [h, d] = mark((i + 0.5) / px, (j + 0.5) / px), k = j * size + i;
      height[k] += h;
      dirt[k] = Math.max(dirt[k], d);
    }
  }
  return {
    reserve(w: number, h: number): Area {
      const area = { w, h, u: 0, v: 0, marks: [] };
      areas.push(area);
      return area;
    },
    /** Places every area, tallest first, then draws its marks. */
    layout() {
      let x = PAD, y = PAD, row = 0;
      for (const area of areas.sort((a, b) => b.h - a.h)) {
        if (x + area.w + PAD > metres) { x = PAD; y += row + PAD * 2; row = 0; }
        if (x + area.w + PAD > metres || y + area.h + PAD > metres) throw new Error('Armour texture sheet is full');
        area.u = x; area.v = y;
        x += area.w + PAD * 2;
        row = Math.max(row, area.h);
        for (const mark of area.marks) mark();
      }
      return (y + row) / metres;
    },
    metres,
    /** Countersunk bolt with a hexagonal socket. */
    bolt(u: number, v: number, r = 0.0042) {
      stamp(u - r * 2, v - r * 2, u + r * 2, v + r * 2, (a, b) => {
        const dx = a - u, dy = b - v, d = Math.hypot(dx, dy);
        const turn = Math.atan2(dy, dx), side = Math.PI / 3, hex = d * Math.cos(((turn % side) + side) % side - side / 2);
        const ring = smooth(r * 0.86, r, d) * smooth(r * 1.45, r * 1.15, d);
        const head = smooth(r, r * 0.8, d) * 0.0005, socket = smooth(r * 0.5, r * 0.4, hex);
        return [head - ring * 0.0011 - socket * 0.0009, Math.max(ring, socket)];
      });
    },
    /** Groove where two sheets of metal meet. */
    seam(points: P2[], width = 0.0014, depth = 0.0009) {
      for (let i = 0; i + 1 < points.length; i++) {
        const [ax, ay] = points[i], [bx, by] = points[i + 1], len = (bx - ax) ** 2 + (by - ay) ** 2, w = width * 1.6;
        stamp(Math.min(ax, bx) - w, Math.min(ay, by) - w, Math.max(ax, bx) + w, Math.max(ay, by) + w, (a, b) => {
          const t = Math.min(1, Math.max(0, ((a - ax) * (bx - ax) + (b - ay) * (by - ay)) / len));
          const cut = smooth(width, width * 0.35, Math.hypot(a - ax - t * (bx - ax), b - ay - t * (by - ay)));
          return [-cut * depth, cut];
        });
      }
    },
    /** Sunken rectangular pocket. */
    pocket(u: number, v: number, w: number, h: number, depth = 0.0014) {
      stamp(u - w, v - h, u + w, v + h, (a, b) => {
        const d = Math.max(Math.abs(a - u) - w / 2, Math.abs(b - v) - h / 2), inside = smooth(0.0007, -0.0007, d);
        return [-inside * depth, inside * 0.45 + smooth(0.0016, 0, Math.abs(d)) * 0.5];
      });
    },
    bake() {
      const random = seeded(7);
      const N = 256, table = Float32Array.from({ length: N * N }, random);
      const noise = (a: number, b: number) => {
        const i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j, f = s * s * (3 - 2 * s), g = t * t * (3 - 2 * t);
        const p = (j & 255) * N, q = ((j + 1) & 255) * N, l = i & 255, r = (i + 1) & 255;
        return (table[p + l] * (1 - f) + table[p + r] * f) * (1 - g) + (table[q + l] * (1 - f) + table[q + r] * f) * g;
      };
      // Hairline scratches: many faint, a few deep enough to catch the light.
      const scratch = new Float32Array(size * size);
      for (let n = Math.round(metres * metres * 9000); n > 0; n--) {
        let a = random() * size, b = random() * size, turn = (random() - 0.5) * 2.4 + (random() < 0.3 ? Math.PI / 2 : 0);
        const steps = (0.004 + random() ** 3 * 0.05) * px, deep = 0.2 + random() ** 6 * 0.8, bend = (random() - 0.5) * 0.01;
        for (let s = 0; s < steps; s++) {
          a += Math.cos(turn); b += Math.sin(turn); turn += bend;
          const k = (Math.floor(b) & (size - 1)) * size + (Math.floor(a) & (size - 1));
          scratch[k] = Math.max(scratch[k], deep * Math.sin((Math.PI * (s + 0.5)) / steps));
        }
      }
      const normal = new Uint8Array(size * size * 4), surface = new Uint8Array(size * size * 4);
      const relief = new Float32Array(size * size);
      for (let j = 0, k = 0; j < size; j++) for (let i = 0; i < size; i++, k++) {
        const a = i / px, b = j / px;
        const cast = noise(a * 1300, b * 1300) * 0.6 + noise(a * 520, b * 520) * 0.4;
        relief[k] = height[k] + cast * 0.00007 + noise(a * 45, b * 45) * 0.00035 - scratch[k] * 0.00007;
        const cloud = noise(a * 24, b * 24) * 0.5 + noise(a * 80, b * 80) * 0.3 + noise(a * 260, b * 260) * 0.2;
        surface[k * 4] = 255 * (1 - dirt[k]);
        surface[k * 4 + 1] = 255 * Math.min(1, Math.max(0, 0.5 + (cloud - 0.5) * 1.1 - scratch[k] * 0.16 + dirt[k] * 0.35));
        surface[k * 4 + 2] = 255 * scratch[k];
        normal[k * 4 + 3] = 255 * (noise(a * 60 + 9, b * 60) * 0.45 + noise(a * 210, b * 210 + 5) * 0.35 + noise(a * 800, b * 800) * 0.2);
      }
      for (let j = 0, k = 0; j < size; j++) for (let i = 0; i < size; i++, k++) {
        const nx = (relief[i ? k - 1 : k] - relief[i < size - 1 ? k + 1 : k]) * px * 0.5;
        const ny = (relief[j ? k - size : k] - relief[j < size - 1 ? k + size : k]) * px * 0.5;
        const l = 127.5 / Math.hypot(nx, ny, 1);
        normal[k * 4] = 127.5 + nx * l; normal[k * 4 + 1] = 127.5 + ny * l; normal[k * 4 + 2] = 127.5 + l;
      }
      return { normal: texture(normal, size), surface: texture(surface, size) };
    },
  };
}

function texture(data: Uint8Array<ArrayBuffer>, size: number, repeat = false) {
  const t = new THREE.DataTexture(data, size, size);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

/** Repeating 2 x 2 twill weave. */
function carbon() {
  const S = 128, cell = S / 8, normal = new Uint8Array(S * S * 4), surface = new Uint8Array(S * S * 4);
  for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k += 4) {
    const warp = (Math.floor(i / cell) + Math.floor(j / cell)) % 4 < 2;
    const across = (((warp ? i : j) % cell) / cell) * 2 - 1, fibre = Math.sin((warp ? i : j) * 2.4) * 0.12;
    const tilt = across * 0.5 + fibre, l = 127.5 / Math.hypot(tilt, 1);
    normal.set([127.5 + (warp ? tilt * l : 0), 127.5 + (warp ? 0 : tilt * l), 127.5 + l, 255], k);
    const tone = (warp ? 1 : 0.5) * (1 - across ** 4 * 0.7) * 255;
    surface.set([tone, tone, tone, 255], k);
  }
  return { normal: texture(normal, S, true), tone: texture(surface, S, true) };
}

/** Painted metal: `edge` is the distance in metres to the nearest sharp edge, where paint wears off first. */
export function createMaterials(sheet: ReturnType<typeof createSheet>) {
  const maps = sheet.bake(), weave = carbon();
  const plate = new THREE.MeshStandardMaterial({
    vertexColors: true, metalness: 1, roughness: 1, normalMap: maps.normal, roughnessMap: maps.surface,
  });
  plate.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 wear; varying vec3 vWear;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWear = wear;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWear;')
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
vec4 sheet = texture2D(roughnessMap, vRoughnessMapUv);
float grain = texture2D(normalMap, vNormalMapUv).a;
float reach = pow(smoothstep(.36, .8, grain), 2.) * .0026 - .0004;
float bare = smoothstep(-.0004, .0004, reach - vWear.x), primer = smoothstep(-.0016, .0004, reach - vWear.x) * (1. - bare);
bare = max(bare, smoothstep(.5, .95, sheet.b) * .55);
diffuseColor.rgb *= .9 + .2 * grain;
diffuseColor.rgb = mix(diffuseColor.rgb * (1. - primer * .6), vec3(.21, .21, .22), bare);
diffuseColor.rgb *= mix(.12, 1., sheet.r);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mix(vWear.y + (sheet.g - .5) * .55, .3, bare * .8), .12, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(vWear.z, 1., bare) * sheet.r;');
  };
  const under = new THREE.MeshStandardMaterial({ color: 0x3a3c42, map: weave.tone, normalMap: weave.normal, metalness: 0.25, roughness: 0.42 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x17181b, metalness: 0, roughness: 0.62 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x020305, metalness: 0.2, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.03 });
  const glow = new THREE.MeshBasicMaterial({ vertexColors: true });
  return { plate, under, rubber, glass, glow };
}
