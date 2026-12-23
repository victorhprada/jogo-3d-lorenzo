import * as THREE from 'three';
import { random } from '../src/city/layout.ts';

/** Photographed leaves: box on the 1K sheet and the foot of the stalk, all with their tips up. */
const LEAVES = [[16, 20, 136, 392, 96, 408], [168, 20, 180, 384, 282, 400], [368, 32, 128, 340, 422, 368], [528, 48, 136, 324, 610, 368],
  [712, 20, 124, 404, 770, 420], [16, 640, 172, 344, 92, 988], [220, 588, 144, 432, 326, 1016], [432, 616, 144, 392, 504, 1004]];

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c.getContext('2d', { willReadFrequently: true })!;
}
const load = (file: string) => new THREE.ImageLoader().loadAsync(`./tex/${file}`);

/** One leafy branch, standing on the middle of its lower edge, put together from the photographed leaves. */
async function createTwig() {
  const [colour, mask] = await Promise.all([load('island_tree_02_leaves_diff_1k.jpg'), load('island_tree_02_leaves_alpha_1k.png')]);
  const sheets = [0.55, 0.8, 1.12].map((light) => {
    const c = canvas(1024, 1024), m = canvas(1024, 1024);
    c.drawImage(colour, 0, 0); m.drawImage(mask, 0, 0);
    const pixels = c.getImageData(0, 0, 1024, 1024), a = m.getImageData(0, 0, 1024, 1024).data;
    for (let o = 0; o < a.length; o += 4) { for (let k = 0; k < 3; k++) pixels.data[o + k] *= light; pixels.data[o + 3] = a[o]; }
    c.putImageData(pixels, 0, 0);
    return c.canvas;
  });
  const n = 1024, ctx = canvas(n, n), rnd = random(17), spots: [number, number, number][] = [];
  ctx.strokeStyle = '#4a3d2c'; ctx.lineCap = 'round';
  /** Draws a stem and notes where its leaves grow. */
  const stem = (x: number, y: number, a: number, length: number, width: number, side: boolean) => {
    const steps = Math.round(length / 26);
    for (let i = 0; i < steps; i++) {
      const nx = x + Math.sin(a) * 26, ny = y - Math.cos(a) * 26, t = i / steps;
      ctx.lineWidth = width * (1 - 0.75 * t);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
      [x, y] = [nx, ny]; a += (rnd() - 0.5) * 0.16;
      const s = i % 2 ? 1 : -1;
      if (side && i % 3 === 1 && t < 0.85) stem(x, y, a + s * (0.75 + rnd() * 0.35), (330 - 190 * t) * (0.85 + rnd() * 0.3), 6, false);
      if (!side || t > 0.35) spots.push([x, y, a + s * (0.6 + rnd() * 0.6)]);
    }
    spots.push([x, y, a]);
  };
  stem(n / 2, n, 0, 850, 15, true);
  spots.forEach(([x, y, a], i) => {
    const [bx, by, bw, bh, fx, fy] = LEAVES[Math.floor(rnd() * LEAVES.length)], k = (100 + rnd() * 50) / bh;
    ctx.setTransform(k * Math.cos(a), k * Math.sin(a), -k * Math.sin(a), k * Math.cos(a), x, y);
    // Leaves drawn first lie behind, in the shade of the later ones.
    ctx.drawImage(sheets[Math.min(2, Math.floor((i / spots.length + rnd() * 0.7) * 2))], bx, by, bw, bh, bx - fx, by - fy, bw, bh);
  });
  const { data } = ctx.getImageData(0, 0, n, n);
  // Leaf green under the clear pixels too, or small mipmaps would grow dark rims.
  for (let o = 0; o < data.length; o += 4) if (data[o + 3] < 8) { data[o] = 74; data[o + 1] = 84; data[o + 2] = 28; }
  // The game's cards have v upwards; image rows run downwards.
  const rows = new Uint8Array(data.length);
  for (let y = 0; y < n; y++) rows.set(data.subarray(y * n * 4, (y + 1) * n * 4), (n - 1 - y) * n * 4);
  const map = new THREE.DataTexture(rows, n, n);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true; map.anisotropy = 4; map.needsUpdate = true;
  return map;
}

/** The clean strip of trunk on the bark sheet; mirrored, it tiles. */
async function createBark(file: string, colour: boolean) {
  const image = await load(file), c = canvas(256, 512);
  c.drawImage(image, 300, 400, 180, 600, 0, 0, 256, 512);
  const map = new THREE.CanvasTexture(c.canvas);
  map.wrapS = map.wrapT = THREE.MirroredRepeatWrapping; map.anisotropy = 8;
  if (colour) map.colorSpace = THREE.SRGBColorSpace;
  return { value: map };
}

type Twig = [foot: THREE.Vector3, dir: THREE.Vector3];
/** Trunk, boughs and branches, and where the leafy twigs sit. */
function grow() {
  const rnd = random(5), position: number[] = [], normal: number[] = [], bark: number[] = [], index: number[] = [], twigs: Twig[] = [];
  const up = new THREE.Vector3(0, 1, 0), u = new THREE.Vector3(), v = new THREE.Vector3(), n = new THREE.Vector3();
  const limb = (from: THREE.Vector3, dir: THREE.Vector3, length: number, r0: number, r1: number, sides: number, steps: number, lift: number, visit: (p: THREE.Vector3, d: THREE.Vector3, t: number) => void) => {
    const p = from.clone(), d = dir.clone(), base = position.length / 3;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, r = (r0 + (r1 - r0) * t) * (sides > 8 && i === 0 ? 1.5 : 1);
      u.set(1, 0, 0.31).cross(d).normalize(); v.crossVectors(d, u);
      for (let k = 0; k <= sides; k++) {
        const a = k / sides * Math.PI * 2;
        n.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a));
        position.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r); normal.push(n.x, n.y, n.z);
        bark.push(k / sides * 2 * Math.max(1, Math.round(r0 * 9)), t * length / 1.1);
        if (i && k) { const o = base + i * (sides + 1) + k; index.push(o - sides - 2, o - sides - 1, o, o - sides - 2, o, o - 1); }
      }
      visit(p, d, t);
      if (i === steps) break;
      p.addScaledVector(d, length / steps);
      d.addScaledVector(up, lift).add(n.set(rnd() - 0.5, (rnd() - 0.5) * 0.5, rnd() - 0.5).multiplyScalar(0.16)).normalize();
    }
  };
  const aside = (d: THREE.Vector3, turn: number, open: number) => {
    const a = new THREE.Vector3(1, 0, 0.31).cross(d).normalize().applyAxisAngle(d, turn);
    return d.clone().multiplyScalar(Math.cos(open)).addScaledVector(a, Math.sin(open)).normalize();
  };
  let bough = 0;
  limb(new THREE.Vector3(0, -0.1, 0), new THREE.Vector3(0.02, 1, 0), 6.6, 0.2, 0.05, 10, 8, 0, (p, d, t) => {
    if (t < 0.36) return;
    for (let k = 0; k < 2; k++) {
      const long = 2.7 - 1.7 * t + rnd() * 0.4;
      limb(p.clone(), aside(d, bough++ * 2.4, 1.15 - 0.45 * t), long, 0.075 - 0.04 * t, 0.02, 5, 3, 0.12, (q, e, s) => {
        if (s < 0.3) return;
        for (let j = 0; j < 2; j++) limb(q.clone(), aside(e, bough * 1.7 + j * 3.1 + s * 5, 0.8), 0.9, 0.022, 0.008, 3, 1, 0.1, (w, f, end) => {
          for (let m = 0; m < 3; m++) twigs.push([w.clone(), aside(f, rnd() * 6.283, 0.35 + rnd() * 0.7 + (end ? 0 : 0.3))]);
        });
      });
    }
  });
  return { position, normal, bark, index, twigs };
}

/** Cards standing on their branches. Normals point out of the crown, so it shades as one volume. */
function crown(twigs: Twig[], every: number, size: number) {
  const rnd = random(33), position: number[] = [], normal: number[] = [], uv: number[] = [], color: number[] = [], index: number[] = [];
  const middle = new THREE.Vector3(0, 4.9, 0), side = new THREE.Vector3(), at = new THREE.Vector3(), out = new THREE.Vector3();
  twigs.filter((_, i) => i % every === 0).forEach(([foot, dir], i) => {
    const s = size * (0.8 + rnd() * 0.4);
    side.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(dir).normalize();
    for (const [a, b] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) {
      at.copy(foot).addScaledVector(side, a * s).addScaledVector(dir, (b - 0.12) * s);
      out.copy(at).sub(middle);
      const shade = THREE.MathUtils.clamp(0.28 + out.length() * 0.22 + out.y * 0.06, 0.3, 1.1);
      out.normalize();
      position.push(at.x, at.y, at.z); normal.push(out.x, out.y, out.z); uv.push(a + 0.5, b); color.push(shade, shade, shade);
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  return { parts: { position: [position, 3], normal: [normal, 3], uv: [uv, 2], color: [color, 3] } as Parts, index };
}

type Parts = Record<string, [number[], number]>;
/** Rebuilds the game's trees in place: same spots, sizes and draw calls, with photographed leaves and bark. */
export async function plant(scene: THREE.Scene, swap: (text: string, from: string, to: string) => string) {
  const [map, bark, barkN] = await Promise.all([createTwig(), createBark('tree_small_02_diff_1k.jpg', true), createBark('tree_small_02_nor_gl_1k.jpg', false)]);
  const crowns: THREE.InstancedMesh[] = [];
  scene.traverse((o) => { if (o instanceof THREE.InstancedMesh && o.material.customProgramCacheKey().includes('float through = pow')) crowns.push(o); });
  const near = crowns.find((m) => m.castShadow), far = crowns.find((m) => !m.castShadow);
  const row = far?.parent?.children ?? [], trunk = row[row.indexOf(far!) + 1] as THREE.InstancedMesh;
  if (crowns.length !== 2 || !near || !far || !trunk?.geometry?.attributes.aMat) throw new Error('As árvores do jogo mudaram.');
  const fill = (mesh: THREE.InstancedMesh, parts: Parts, index: number[]) => {
    const g = new THREE.BufferGeometry().setIndex(index).setAttribute('aTint', mesh.geometry.attributes.aTint);
    for (const k in parts) g.setAttribute(k, new THREE.Float32BufferAttribute(...parts[k]));
    mesh.geometry = g;
  };
  const tree = grow(), count = tree.position.length / 3;
  for (const [mesh, every, size] of [[near, 1, 1.15], [far, 9, 2.1]] as const) {
    const { parts, index } = crown(tree.twigs, every, size);
    fill(mesh, parts, index);
  }
  fill(trunk, {
    position: [tree.position, 3], normal: [tree.normal, 3], color: [new Array(count * 3).fill(1), 3],
    aMat: [Array.from({ length: count }, () => [0.95, 0, 0, 0]).flat(), 4], aBark: [tree.bark, 2],
  }, tree.index);

  const leaf = near.material as THREE.MeshStandardMaterial, drawn = leaf.onBeforeCompile, key = leaf.customProgramCacheKey();
  leaf.map = map;
  leaf.onBeforeCompile = (shader, r) => {
    drawn.call(leaf, shader, r);
    // The game tints a grey drawing green; a photo only needs the difference between trees.
    shader.fragmentShader = swap(shader.fragmentShader, 'col *= vTint *', 'col *= .72 * vTint / vec3(.15, .21, .045) *');
    // Against the sun one sees the shaded side of the leaves, not the lit one.
    shader.fragmentShader = swap(shader.fragmentShader, 'gAlpha = smoothstep(', 'gSun *= 1. - .75 * smoothstep(0., .8, through);\n  gAlpha = smoothstep(');
    // Smaller mipmaps thin the leaves out; more opacity keeps the crown as dense far away.
    shader.fragmentShader = swap(shader.fragmentShader, '#include <map_fragment>', `#include <map_fragment>
  vec2 texel = vMapUv * 1024.;
  diffuseColor.a = min(1., diffuseColor.a * (1. + .18 * max(0., .5 * log2(max(dot(dFdx(texel), dFdx(texel)), dot(dFdy(texel), dFdy(texel)))))));`);
  };
  leaf.customProgramCacheKey = () => `${key} photo`;
  leaf.needsUpdate = true;

  const props = trunk.material as THREE.MeshStandardMaterial, wood = props.clone(), propKey = props.customProgramCacheKey();
  wood.onBeforeCompile = (shader, r) => {
    props.onBeforeCompile.call(wood, shader, r);
    Object.assign(shader.uniforms, { uBark: bark, uBarkN: barkN });
    shader.vertexShader = swap(swap(shader.vertexShader, 'attribute vec4 aMat;', 'attribute vec4 aMat;\nattribute vec2 aBark;\nvarying vec2 vBark;'), 'vMat = aMat;', 'vMat = aMat; vBark = aBark;');
    shader.fragmentShader = swap(swap(shader.fragmentShader, 'varying vec4 vMat;', 'varying vec4 vMat;\nvarying vec2 vBark;\nuniform sampler2D uBark, uBarkN;'), 'gRough = vMat.x;', `col *= texture2D(uBark, vBark).rgb;
  // Mirrored tiles need their slopes mirrored back.
  vec3 t = (texture2D(uBarkN, vBark).xyz * 2. - 1.) * vec3(1. - 2. * mod(floor(vBark), 2.), 1.);
  gN = normalize(gN + normalize(vec3(gN.z, 0., -gN.x) + 1e-4) * t.x + vec3(0., t.y, 0.));
  gRough = vMat.x;`);
  };
  wood.customProgramCacheKey = () => `${propKey} bark`;
  trunk.material = wood;
  trunk.castShadow = true;
  return [near, far, trunk].map((m) => m.geometry.index!.count / 3);
}
