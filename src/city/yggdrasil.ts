// Yggdrasil, modelled in Blender: blender/yggdrasil.py writes both the drawing (public/modelos/yggdrasil.glb) and the
// heart lines of its wood (yggdrasil-forma.ts), from which its solids are made here.
// asgard.ts imports this file: nothing here may read the constants of layout.ts or asgard.ts outside a function.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { YGGDRASIL } from './asgard.ts';
import type { Thing } from './layout.ts';
import { flatten } from './models.ts';
import { regular } from './polygon.ts';
import type { Poly } from './polygon.ts';
import { BOUGHS, ROOTS, TRUNK } from './yggdrasil-forma.ts';

/** How far from a tuft its full foliage is drawn, and how far the light version. */
export const TUFT_REACH = [150, 2600];
const GREENS = [0x7c9440, 0x6b8838, 0x86984a, 0x5f7d36, 0x8f9a48, 0x75903f];
/** Solids of the wood. Boughs are cut into slabs too thin for the city map, which would shade everything under them. */
const SLAB = 1.8, FILL = 0.95;
/** Solids on top of each other overlap a little: a ray along the very seam would slip through. */
const LAP = 0.01;

export function blockYggdrasil(block: (p: Poly, y0: number, y1: number) => void) {
  const { x: tx, z: tz } = YGGDRASIL;
  for (const [x, y, z, r] of TRUNK) block(regular(tx + x, tz + z, r * 1.06, 14), y - 1, y + 1 + LAP); // up to the ridges, so nobody sinks into them
  const along = (line: typeof TRUNK, root: boolean) => {
    for (let i = 1; i < line.length; i++) {
      const [ax, ay, az, ar] = line[i - 1], [bx, by, bz, br] = line[i], flat = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / flat, uz = (bz - az) / flat;
      // Steep boughs climb in short steps.
      const n = Math.ceil(Math.max(flat / 4, Math.abs(by - ay) / 1.5));
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, r = (ar + (br - ar) * t) * FILL, x = tx + ax + (bx - ax) * t, y = ay + (by - ay) * t, z = tz + az + (bz - az) * t, half = flat / n / 2 + 0.05, tall = r * Math.min(2, Math.hypot(1, (by - ay) / flat));
        if (y + tall < 0.3) continue;
        const foot = [[-half, -r], [half, -r], [half, r], [-half, r]].flatMap(([a, b]) => [x + a * ux - b * uz, z + a * uz + b * ux]);
        const y0 = root ? 0 : y - tall, slabs = root ? 1 : Math.ceil((tall * 2) / SLAB), height = (y + tall - y0) / slabs;
        for (let j = 0; j < slabs; j++) block(foot, y0 + height * j, y0 + height * (j + 1) + LAP);
      }
    }
  };
  for (const root of ROOTS) along(root, true);
  for (const bough of BOUGHS) along(bough, false);
}

/** Geometries for the bark and leaf materials, and where every tuft of leaves goes. */
export function readYggdrasil(scene: THREE.Object3D) {
  const { x, z } = YGGDRASIL, tufts: Thing[] = [];
  let wood!: THREE.BufferGeometry, near!: THREE.BufferGeometry, far!: THREE.BufferGeometry;
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const { geometry, position: p, quaternion: q } = o;
    if (o.name === 'madeira') {
      wood = flatten(o).translate(x, 0, z);
      wood.setAttribute('aBark', geometry.toNonIndexed().getAttribute('uv'));
    } else if (o.name === 'longe') far = foliage(geometry);
    else {
      near ??= foliage(geometry);
      // Darker underneath, where little sky reaches.
      const tint = new THREE.Color(GREENS[tufts.length * 5 % GREENS.length]).multiplyScalar(0.72 + 0.4 * THREE.MathUtils.smoothstep(p.y, 85, 170));
      tufts.push({ x: x + p.x, y: p.y, z: z + p.z, turn: 2 * Math.atan2(q.y, q.w), scale: o.scale.x, tint: tint.getHex() });
    }
  });
  return { wood, near, far, tufts };
}

/** The leaf material also wants a shade per vertex: dark inside the tuft and below, light on top. */
function foliage(geometry: THREE.BufferGeometry) {
  const p = geometry.attributes.position, shade = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) shade.fill(THREE.MathUtils.clamp(0.42 + 0.42 * Math.hypot(p.getX(i), p.getY(i), p.getZ(i)) + 0.38 * p.getY(i), 0.4, 1.1), i * 3, i * 3 + 3);
  return geometry.setAttribute('color', new THREE.BufferAttribute(shade, 3));
}

export const loadYggdrasil = async () => readYggdrasil((await new GLTFLoader().loadAsync('/modelos/yggdrasil.glb')).scene);

/** Adds bark to the prop material: furrows along the grain, lichen, and moss on what looks up near the ground. */
export function barkOver(material: THREE.MeshStandardMaterial) {
  const compile = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    compile.call(material, shader, renderer);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aBark;\nvarying vec2 vBark;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBark = aBark;');
    shader.fragmentShader = shader.fragmentShader.replace('void surface(inout vec3 col) {', /* glsl */`
varying vec2 vBark;
/** Height of the bark, 0 in the furrows. Coordinates run in whole turns, so the seam of the tube closes. */
float barkAt(vec2 p) {
  p.x += (noise(p * vec2(1., .7)).r - .5) * .16;
  float plates = noise(vec2(p.x * 2., p.y * .22)).r, fine = noise(vec2(p.x * 2., p.y * .16 + .37)).b;
  float furrow = 1. - smoothstep(0., .13, abs(plates - .5)), crack = 1. - smoothstep(.22, .5, fine);
  return clamp(1. - .6 * furrow - .55 * crack, 0., 1.);
}
void surface(inout vec3 col) {
  float bark = barkAt(vBark), near = 1. - smoothstep(.004, .025, max(length(dFdx(vBark)), length(dFdy(vBark))));
  // Relief out of the height, as a bump map does it.
  vec3 dx = dFdx(vW), dy = dFdy(vW), r1 = cross(dy, gN), r2 = cross(gN, dx);
  vec2 rise = vec2(barkAt(vBark + dFdx(vBark)), barkAt(vBark + dFdy(vBark))) - bark;
  float det = dot(dx, r1);
  gN = normalize(abs(det) * gN - sign(det) * (rise.x * r1 + rise.y * r2) * .22 * near);
  bark = mix(.7, bark, near); // too far to tell the furrows apart
  float patches = noise(vBark * vec2(1., .22) + .2).r;
  col *= mix(.4, 1.1, bark) * mix(vec3(.8, .84, .9), vec3(1.05, 1.06, 1.05), patches);
  col = mix(col, vec3(.3, .33, .24), smoothstep(.56, .7, noise(vBark * vec2(2., .9) + .6).r) * bark * .28);
  float moss = smoothstep(.15, .75, normalize(vN).y + (noise(vW.xz * .05).r - .5) * 1.1) * (1. - smoothstep(6., 34., vW.y)) + smoothstep(3.5, 0., vW.y) * .5;
  col = mix(col, vec3(.085, .13, .03) * (.6 + .8 * noise(vW.xz * .4).b), clamp(moss, 0., 1.) * .85);`);
  };
  const key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => `${key}bark`;
  return material;
}
