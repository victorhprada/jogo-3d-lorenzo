import * as THREE from 'three';
import { ASGARD, COAST, CURB, NATAL, VIRADA, FLOORS, GROUND, LAKE, PARK, PATHS_X, PATHS_Z, SHOPS, TAXI, random } from './layout.ts';
import type { Layout } from './layout.ts';
import { contains, planes } from './polygon.ts';

// Asgard sits under a low northern sun. Porto Áureo's stands almost in line with the avenue, ahead of the hero, so its
// late light runs down the whole street.
/** Direction of the light; in the night of the party it is the moon. */
export const SUN = (VIRADA ? new THREE.Vector3(ASGARD ? 0.3 : -0.3, 0.55, ASGARD ? 0.8 : -1) : ASGARD ? new THREE.Vector3(-0.5, 0.34, 0.8) : new THREE.Vector3(-0.012, 0.19, -1)).normalize();
/** Scene fog for the hero and effects, matching the haze of the city shaders. */
export const FOG = { density: ASGARD ? 0.00035 : 0.0009, color: VIRADA ? new THREE.Color().setRGB(0.06, 0.06, 0.12) : ASGARD ? new THREE.Color().setRGB(0.74, 0.7, 0.66) : new THREE.Color().setRGB(0.85, 0.62, 0.4) };
export const RIPPLES = 16;
/** Shared by every city material. */
export const shared = {
  uTime: { value: 0 }, uFocus: { value: new THREE.Vector3() },
  uNoise: { value: null as THREE.Texture | null }, uCity: { value: null as THREE.Texture | null }, uSigns: { value: null as THREE.Texture | null },
  /** 1 while a piece of the sun is missing, in the third season of Asgard. */
  uBite: { value: 0 },
  /** Rings spreading over the water: x, z, the time they started and their strength. */
  uRipples: { value: Array.from({ length: RIPPLES }, () => new THREE.Vector4(0, 0, -1e3, 0)) },
};

const f = (n: number) => n.toFixed(4);
const vec = (...v: number[]) => `vec${v.length}(${v.map(f).join(',')})`;

/** Tiling noise, so distance filtering comes from its mipmaps. r, b: soft noise at two scales, g: grain, a: thin cracks. */
export function createNoise() {
  const n = 256, data = new Uint8Array(n * n * 4), rnd = random(3), grid = Float32Array.from({ length: n * n }, rnd);
  const smooth = (x: number, y: number, cells: number, shift: number) => {
    const u = (x / n) * cells, v = (y / n) * cells, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    const s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), i1 = (i + 1) % cells, j1 = (j + 1) % cells;
    const g = (p: number, q: number) => grid[(q * 71 + shift) % n * n + (p + shift * 3) % n];
    return (g(i, j) * (1 - s) + g(i1, j) * s) * (1 - t) + (g(i, j1) * (1 - s) + g(i1, j1) * s) * t;
  };
  for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++, o += 4) {
    data[o] = 255 * (smooth(x, y, 6, 1) * 0.5 + smooth(x, y, 13, 2) * 0.27 + smooth(x, y, 27, 3) * 0.15 + smooth(x, y, 60, 4) * 0.08);
    data[o + 1] = 255 * grid[y * n + x];
    data[o + 2] = 255 * (smooth(x, y, 32, 5) * 0.6 + smooth(x, y, 80, 6) * 0.4);
    data[o + 3] = 255 * Math.max(0, 1 - Math.abs(smooth(x, y, 7, 7) * 0.7 + smooth(x, y, 21, 8) * 0.3 - 0.5) * 60);
  }
  const texture = new THREE.DataTexture(data, n, n);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

const MAP = { w: 512, h: 1024, cell: 2.5, x: -640, z: -1280 };
/** Per 2.5 m of ground: r height below which the sun is hidden, g mean height around, b height. Shadows and occlusion
 *  for the whole city cost one texture read; the shadow map only refines them near the hero. */
export function createCityMap({ solids: s, shapes }: Layout) {
  const { w, h, cell } = MAP, height = new Float32Array(w * h);
  for (let i = 0; i < s.length; i += 6) {
    if (s[i + 4] < 1 || (s[i + 1] > 1 && s[i + 4] - s[i + 1] < 1.9)) continue;
    const shape = shapes.get(i);
    const x0 = Math.max(0, Math.round((s[i] - MAP.x) / cell)), x1 = Math.min(w, Math.round((s[i + 3] - MAP.x) / cell));
    const z0 = Math.max(0, Math.round((s[i + 2] - MAP.z) / cell)), z1 = Math.min(h, Math.round((s[i + 5] - MAP.z) / cell));
    for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) {
      const o = z * w + x;
      if (s[i + 4] > height[o] && (!shape || contains(shape, MAP.x + (x + 0.5) * cell, MAP.z + (z + 0.5) * cell))) height[o] = s[i + 4];
    }
  }
  // Walk away from the sun: a cell is hidden up to what hides its neighbour, less the drop of the sun's ray.
  const hidden = height.slice(), side = Math.sign(SUN.z), shift = SUN.x / Math.abs(SUN.z), drop = (SUN.y / Math.abs(SUN.z)) * cell;
  for (let n = 1; n < h; n++) for (let x = 0, z = side > 0 ? h - 1 - n : n; x < w; x++) {
    const u = Math.min(w - 1.001, Math.max(0, x + shift)), i = Math.floor(u), o = (z + side) * w + i;
    hidden[z * w + x] = Math.max(height[z * w + x], hidden[o] * (1 - u + i) + hidden[o + 1] * (u - i) - drop);
  }
  const blur = (from: Float32Array, step: number, n: number, m: number, other: number) => {
    const out = new Float32Array(from.length), r = 7;
    for (let j = 0; j < m; j++) {
      let sum = 0;
      for (let i = -r; i < n; i++) {
        if (i + r < n) sum += from[j * other + (i + r) * step];
        if (i - r - 1 >= 0) sum -= from[j * other + (i - r - 1) * step];
        if (i >= 0) out[j * other + i * step] = sum / (2 * r + 1);
      }
    }
    return out;
  };
  const mean = blur(blur(height, 1, w, h, w), w, h, w, 1);
  const data = new Uint16Array(w * h * 4), half = THREE.DataUtils.toHalfFloat;
  for (let i = 0; i < w * h; i++) { data[i * 4] = half(hidden[i]); data[i * 4 + 1] = half(mean[i]); data[i * 4 + 2] = half(height[i]); }
  const texture = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const SKY = VIRADA ? { zenith: [0.01, 0.015, 0.05], middle: [0.03, 0.035, 0.1], haze: [0.11, 0.075, 0.13], warm: [0.16, 0.18, 0.3] }
  : ASGARD ? { zenith: [0.05, 0.1, 0.32], middle: [0.28, 0.4, 0.66], haze: [0.78, 0.73, 0.68], warm: [1.3, 0.85, 0.45] }
  : { zenith: [0.09, 0.15, 0.32], middle: [0.27, 0.3, 0.42], haze: [0.56, 0.4, 0.29], warm: [2.4, 1.3, 0.56] };

/** How bright daylit things painted by hand stay: clouds, smoke, foam, far walls. */
const DAY = VIRADA ? 0.09 : 1, MOON = 'vec3(.5, .62, 1.)';

/** The sky gradient of the shaders with clouds, a hint of skyline and street below, for reflections and ambient light. */
export function createEnvironment() {
  const w = 512, h = 256, data = new Uint16Array(w * h * 4), noise = shared.uNoise.value!.image as { data: Uint8Array };
  const c = [0, 0, 0], half = THREE.DataUtils.toHalfFloat, step = THREE.MathUtils.smoothstep;
  const fbm = (u: number, v: number) => noise.data[((Math.floor(v * 256) & 255) * 256 + (Math.floor(u * 256) & 255)) * 4] / 255;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const lat = ((j + 0.5) / h - 0.5) * Math.PI, lon = ((i + 0.5) / w - 0.5) * Math.PI * 2;
    const x = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.sin(lon);
    const s = Math.max(0, x * SUN.x + y * SUN.y + z * SUN.z), up = Math.max(0, y);
    const low = Math.exp(-up * 7), mid = Math.exp(-up * 2.2), warm = s ** 4 * low * 0.75, glow = (s ** 40 * 2.5 + s ** 600 * 30) * (VIRADA ? 0.05 : 1);
    const cloud = y > 0.03 ? step(fbm(x / (y + 0.15) * 0.1, z / (y + 0.15) * 0.1), 0.5, 0.75) * step(y, 0.03, 0.2) * 0.7 : 0;
    const skyline = 0.03 + 0.1 * fbm(lon * 0.9, 0.3), city = 1 - step(y, skyline - 0.012, skyline);
    for (let k = 0; k < 3; k++) {
      c[k] = SKY.zenith[k] + (SKY.middle[k] - SKY.zenith[k]) * mid + (SKY.haze[k] - SKY.middle[k]) * low;
      c[k] += (SKY.warm[k] - c[k]) * warm;
      c[k] += ((0.85 + 0.35 * s) * DAY - c[k]) * cloud + glow * [1, 0.8, 0.55][k];
      if (y < skyline) c[k] += ((VIRADA ? [0.15, 0.115, 0.09] : [0.4, 0.385, 0.37])[k] * (0.6 + 0.5 * s) * (y < 0 ? Math.max(0.5, 1 + y) : 1) - c[k]) * city;
      data[(j * w + i) * 4 + k] = half(c[k]);
    }
    data[(j * w + i) * 4 + 3] = 15360;
  }
  const texture = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.HalfFloatType, THREE.EquirectangularReflectionMapping);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** White lettering on black, two columns of eight. */
export function createSigns() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 512;
  const g = canvas.getContext('2d')!;
  g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fonts = ['700 46px Georgia, serif', '800 44px "Helvetica Neue", Arial, sans-serif', 'italic 600 48px Georgia, serif', '600 44px "Avenir Next Condensed", "Arial Narrow", sans-serif'];
  SHOPS.forEach((name, i) => { g.font = fonts[i % 4]; g.fillText(name, (i % 2) * 512 + 256, (i >> 1) * 64 + 34, 480); });
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

/** Alpha card of a small twig: overlapping leaves, brighter towards their tips. */
export function createLeaves() {
  const n = 256, data = new Uint8Array(n * n * 4), rnd = random(8);
  for (let o = 0; o < data.length; o += 4) data[o] = data[o + 1] = data[o + 2] = 120;
  for (let k = 0; k < 620; k++) {
    const a = rnd() * 6.283, r = Math.sqrt(rnd()) * (92 + 26 * Math.sin(a * 5) * Math.cos(a * 3)), cx = 128 + Math.cos(a) * r, cz = 128 + Math.sin(a) * r, turn = rnd() * 6.283;
    const long = 5 + rnd() * 4.5, wide = long * 0.5, c = Math.cos(turn), s = Math.sin(turn), tone = 95 + rnd() * 130;
    for (let y = Math.max(0, Math.floor(cz - long)); y < Math.min(n, cz + long); y++) for (let x = Math.max(0, Math.floor(cx - long)); x < Math.min(n, cx + long); x++) {
      const u = ((x - cx) * c + (y - cz) * s) / long, v = (-(x - cx) * s + (y - cz) * c) / (wide * (1 - u * 0.35));
      if (u * u + v * v > 1) continue;
      const o = (y * n + x) * 4, shade = tone * (0.85 + 0.2 * u) * (Math.abs(v) < 0.12 ? 1.12 : 1);
      data[o] = data[o + 1] = data[o + 2] = Math.min(255, shade);
      data[o + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, n, n);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const COMMON = /* glsl */`
uniform float uTime, uBite;
uniform vec3 uFocus;
uniform sampler2D uNoise, uCity, uSigns;
const vec3 SUN = ${vec(SUN.x, SUN.y, SUN.z)};
float hash(vec2 p) { p = fract(p * vec2(.1031, .1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
vec4 noise(vec2 p) { return texture2D(uNoise, p); }
vec3 skyColor(vec3 d) {
  float y = max(d.y, 0.), s = max(dot(d, SUN), 0.), low = exp(-y * 7.);
  vec3 c = ${vec(...SKY.zenith)} + ${vec(...SKY.middle.map((v, i) => v - SKY.zenith[i]))} * exp(-y * 2.2) + ${vec(...SKY.haze.map((v, i) => v - SKY.middle[i]))} * low;
  c = mix(c, ${vec(...SKY.warm)}, pow(s, 4.) * low * .75);
  return c + ${VIRADA ? `${MOON} * pow(s, 40.) * .1` : `vec3(1., .8, .55) * pow(s, 40.) * ${ASGARD ? '.35' : '.8'}`};
}
/** Haze thickens with distance and thins with height; it glows towards the sun. */
vec3 aerial(vec3 c, vec3 p) {
  vec3 v = p - cameraPosition; float d = length(v); v /= d;
  float air = exp(-max(0., (p.y + cameraPosition.y) * .5) * .0022);
  vec3 haze = skyColor(normalize(vec3(v.x, max(v.y, .015), v.z))) * .94;
  return mix(c, haze, 1. - exp(-${ASGARD ? 'pow(d * .00029, 1.45)' : 'pow(d * .0009, 1.2)'} * air));
}
vec4 cityAt(vec2 p) {
  vec2 u = (p - ${vec(MAP.x, MAP.z)}) / ${vec(MAP.w * MAP.cell, MAP.h * MAP.cell)}, e = step(abs(u - .5), vec2(.498));
  return textureLod(uCity, u, 0.) * e.x * e.y;
}
float citySun(vec3 p, vec3 n) {
  vec3 q = p - uFocus; q -= SUN * dot(q, SUN);
  float far = smoothstep(70., 95., length(q));
  if (far == 0.) return 1.;
  float h = cityAt(p.xz + n.xz * 3.5).r - p.y;
  return 1. - far * smoothstep(-2.5, 2.5, h - (n.y > .5 ? 1. : 0.));
}
float cityOpen(vec3 p, vec3 n) {
  float h = cityAt(p.xz + n.xz * 4.).g;
  return 1. - .72 * smoothstep(0., 1., (h - p.y) / (h * .6 + 16.));
}
/** What a mirror at p sees along r: rgb of the building in the way, a its coverage. */
vec4 cityMirror(vec3 p, vec3 r) {
  float t = 7., from = 2., soft = 0.;
  for (int i = 0; i < 24; i++) {
    vec3 q = p + r * t;
    if (q.y > 340.) break;
    float above = q.y - cityAt(q.xz).b;
    if (above < 0.) {
      // Close in on the surface between the last two samples.
      float to = t;
      for (int j = 0; j < 5; j++) { float m = (from + to) * .5; q = p + r * m; if (cityAt(q.xz).b > q.y) to = m; else from = m; }
      t = to; q = p + r * t;
      float lit = 1. - smoothstep(-3., 3., cityAt(q.xz - r.xz * 3.).r - q.y - 5.);
      vec2 cell = floor(vec2(q.x + q.z, q.y) / vec2(5., 4.));
      vec3 wall = mix(vec3(.2, .2, .21), vec3(.46, .41, .35), hash(floor(q.xz / 42.))) * (.5 + .9 * lit) * mix(.8, 1.05, hash(cell));
      ${VIRADA ? `wall = wall * .1 + vec3(1., .68, .36) * ${ASGARD ? '0.' : 'mix(step(.62, hash(cell + 7.)), .3, smoothstep(60., 260., t + length(p - cameraPosition)))'} * .5; return vec4(mix(wall, vec3(.06, .055, .11), min(.7, t * .0012)), 1.);` : 'return vec4(mix(wall, vec3(.5, .57, .66), min(.7, t * .0012)), 1.);'}
    }
    soft = max(soft, 1. - smoothstep(0., 1.5 + t * .02, above));
    from = t;
    t += 5. + t * .13;
  }
  return vec4(vec3(.36, .37, .39) * ${f(DAY)}, soft);
}
/** Share of a w-wide pixel covered by [a, b], alone or repeated every c. */
float span(float x, float a, float b, float w) { return clamp((min(x + w * .5, b) - max(x - w * .5, a)) / w, 0., 1.); }
float rep(float x, float c, float a, float b, float w) {
  vec2 q = vec2(x - w * .5, x + w * .5), k = floor(q / c), r = clamp(q - k * c - a, 0., b - a) + k * (b - a);
  return (r.y - r.x) / w;
}`;

/** Snow settles on whatever faces up, in drifts that leave some of the surface showing. */
const SNOW = /* glsl */`
{ float s = smoothstep(.5, .8, gN.y) * smoothstep(.5, .75, noise(vW.xz * .02).r + noise(vW.xz * .17).b * .35);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${VIRADA ? 'vec3(.4, .46, .6)' : 'vec3(.84, .88, .95)'}, s); gRough = mix(gRough, .92, s); gMetal *= 1. - s; gMirror.a *= 1. - s; gGlow *= 1. - s; }`;

/** The night of the party: warm light from the street, in pools, that dies out a few floors up. */
const LAMPS = /* glsl */`
{ float pool = .55 + .9 * smoothstep(.35, .7, noise(vW.xz * .021).r);
  gGlow += diffuseColor.rgb * (1. - gMetal) * vec3(1., .66, .38) * pool * .17 * exp(-max(vW.y, 0.) * .085); }`;

/** Standard material whose look comes from GLSL: void surface(inout vec3 col), which may also set the g* globals. */
function patched(vertexHead: string, vertexBody: string, fragment: string, options: THREE.MeshStandardMaterialParameters = {}, snow = NATAL) {
  const material = new THREE.MeshStandardMaterial({ fog: false, ...options });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW;\nvarying vec3 vN;\n${vertexHead}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  vW = (instanceMatrix * vec4(position, 1.)).xyz; vN = mat3(instanceMatrix) * normal;
#else
  vW = position; vN = normal;
#endif
${vertexBody}`);
    const light = THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', '$&\ndirectLight.color *= gSun;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${COMMON}
varying vec3 vW;
varying vec3 vN;
vec3 gN, gGlow = vec3(0.);
vec4 gMirror = vec4(0.);
float gRough = .9, gMetal = 0., gOpen = 1., gSun = 1., gAlpha = 1.;
${fragment}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ngN = normalize(vN); gSun = citySun(vW, gN); gOpen = cityOpen(vW, gN);\nsurface(diffuseColor.rgb);' + (snow ? SNOW : '') + (VIRADA ? LAMPS : '') + '\ndiffuseColor.a *= gAlpha;\ntotalEmissiveRadiance += gGlow;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gN, 0.)).xyz);')
      .replace('#include <lights_fragment_begin>', light)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
// Closed-in places see less blue sky and more light bounced off masonry.
float grey = dot(irradiance, vec3(.3, .55, .15));
irradiance = mix(vec3(1.02, .97, .9), vec3(1.), gOpen) * mix(vec3(grey), irradiance, .45 * gOpen) * (.12 + .88 * gOpen);
radiance = mix(radiance * mix(1., gOpen, gRough), gMirror.rgb, gMirror.a);`)
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = aerial(gl_FragColor.rgb, vW);\n#include <tonemapping_fragment>');
  };
  material.customProgramCacheKey = () => fragment + vertexBody + snow;
  return material;
}

/** Walls and roofs. aUv: metres along the wall and above its foot; aDim: wall size; aFx: style, seed, 1 at street level. */
export const createFacadeMaterial = () => patched(/* glsl */`
attribute vec2 aUv, aDim;
attribute vec3 aFx, aTint;
varying vec2 vUv2;
flat varying vec2 vDim;
flat varying vec3 vFx, vTint;`, 'vUv2 = aUv; vDim = aDim; vFx = aFx; vTint = aTint;', /* glsl */`
varying vec2 vUv2;
flat varying vec2 vDim;
flat varying vec3 vFx, vTint;

/** Shelves of a shop: muted stock in uneven widths, gaps, and a counter below. */
vec3 goods(vec2 p, float id) {
  float shelf = floor(p.y * 2.3), item = hash(vec2(floor(p.x * (4. + 5. * hash(vec2(shelf, id * 9.)))), shelf + id * 37.));
  vec3 stock = mix(vec3(.36, .3, .24), .5 + .4 * cos(6.2832 * (item * 3. + vec3(0., .2, .45) + id)), .3) * (.35 + .75 * fract(item * 7.));
  stock *= step(.12, fract(p.y * 2.3)) * step(fract(p.y * 2.3), .5 + .45 * fract(item * 13.)) * .85 + .15;
  return p.y < .85 ? vec3(.24, .18, .13) : fract(id * 17.) < .4 ? vec3(.42, .37, .31) * (.8 + .4 * step(.5, fract(p.x * .4 + id))) : stock;
}
vec3 room(vec2 q, vec3 r, vec2 size, vec2 cell, float shop) {
  float id = hash(cell + vFx.y * 57.), deep = 3.2 + 3. * fract(id * 7.) + shop * 3.;
  vec3 d = r / r.z, k = vec3((d.x > 0. ? size.x - q.x : q.x) / max(abs(d.x), 1e-3), (d.y > 0. ? size.y - q.y : q.y) / max(abs(d.y), 1e-3), deep);
  float t = min(k.x, min(k.y, k.z));
  vec3 h = vec3(q, 0.) + d * t;
  vec3 paint = mix(vec3(.5, .44, .36), vec3(.42, .46, .48), fract(id * 13.)), c = paint;
  if (t == k.y) c = d.y > 0. ? vec3(.62) + step(.8, fract(h.z * .5)) * step(.3, fract(h.x / size.x)) : vec3(.2, .15, .11);
  else if (t == k.z) {
    c = mix(paint, vec3(.12, .1, .09), step(h.y, .5 + fract(id * 5.) * 1.1) * step(.3, fract(h.x * .7 + id)));
    if (shop > 0.) c = goods(h.xy, id);
  }
  else {
    c = paint * .8;
    if (shop > 0.) c = goods(h.zy, id + .3) * .8;
  }
  float lit = step(shop > 0. ? ${ASGARD ? '.15 : .84' : VIRADA ? '.1 : .45' : '.1 : .62'}, fract(id * 31.));
  return ${VIRADA ? '1.7 * ' : ''}c * mix(vec3(.1, .11, .12) * (1. - .75 * h.z / deep), vec3(.78, .58, .37) * (1. - .6 * h.z / deep) * (.55 + .6 * h.y / size.y), lit);
}

void surface(inout vec3 col) {
  float style = vFx.x, seed = vFx.y;
  vec3 V = vW - cameraPosition; float dist = length(V); V /= dist;
  vec3 N = gN;
  vec2 uv = vUv2, w = max(fwidth(uv), vec2(.0015));
  vec4 big = noise(vW.xz * .009 + vW.y * .013 + seed), mid = noise(uv * vec2(.11, .09) + seed * 3.);
  col = vTint * (.86 + .28 * big.r);
  if (style > 8.5) { // Norse building: upright staves, shingles, turf, a roof of round shields
    float sharp = 1. - smoothstep(.15, .5, max(w.x, w.y) / .34);
    if (style < 9.5) {
      col *= mix(1., .7 + .55 * hash(vec2(floor(uv.x / .34), seed * 91.)), sharp) * (1. - .5 * rep(uv.x, .34, 0., .035, w.x)) * (.75 + .4 * mid.b) * (.6 + .4 * smoothstep(0., 2.5, uv.y));
      // Firelight through small openings in the walls of a house.
      float slit = rep(uv.x, 5.2, 2.2, 2.9, w.x) * span(uv.y, 1.5, 2.3, w.y) * vFx.z * step(vDim.y, 20.) * step(6., vDim.x);
      col = mix(col, vec3(.02), slit);
      gGlow = slit * vec3(1., .5, .18) * (.5 + .7 * hash(vec2(floor(uv.x / 5.2), seed)));
    } else if (style < 10.5) {
      float row = floor(uv.y / .34), x = uv.x + mod(row, 2.) * .21;
      col *= mix(.85, (.62 + .55 * hash(vec2(floor(x / .42), row + seed * 53.))) * (.6 + .5 * fract(uv.y / .34)), sharp) * (1. - .4 * rep(x, .42, 0., .03, w.x));
      gRough = .8;
    } else if (style < 11.5) {
      col *= .5 + .55 * noise(vW.xz * .9 + vW.y * .7).b + .35 * noise(vW.xz * .11 + vW.y * .05).r;
      gRough = 1.;
    } else {
      vec2 g = vec2(uv.x + mod(floor(uv.y / 1.5), 2.) * .8, uv.y) / vec2(1.6, 1.5), c = (fract(g) - .5) * vec2(1.067, 1.);
      float d = length(c), e = max(w.x, w.y) * .7, disc = 1. - smoothstep(.43 - e, .43 + e, d);
      col *= mix(.4, (.78 + .35 * hash(floor(g) + seed)) * (1. - .3 * smoothstep(.3, .43, d)) + .35 * (1. - smoothstep(.08, .11, d)), disc);
      gRough = mix(.6, .28, disc); gMetal = .9 * disc;
    }
    return;
  }

  if (style > 7.5) { // roofs
    uv = vW.xz; mid = noise(uv * .06 + seed);
    vec3 tar = mix(vec3(.11, .11, .115), vec3(.34, .335, .32), step(.45, fract(seed * 17.)) * (.6 + .4 * fract(seed * 5.)));
    float puddle = smoothstep(.56, .66, mid.r);
    col = tar * (.72 + .5 * noise(uv * .7).b) * mix(1., .7, puddle) * (1. - .25 * rep(uv.x + uv.y * .02, 1.1, 0., .06, max(fwidth(uv.x), .001)));
    gRough = mix(.95, .35, puddle * .8);
    return;
  }
  float grime = noise(vec2(uv.x * .09 + seed, uv.y * .012)).b;
  if (style > 5.5) { // plain masonry, metal
    float metal = step(6.5, style);
    float joint = metal > 0. ? rep(uv.x, .45, 0., .09, w.x) : max(rep(uv.y, .8, 0., .02, w.y), 0.);
    col *= (1. - .28 * joint) * (.72 + .5 * mid.b) * (.8 + .3 * grime);
    gRough = metal > 0. ? ${ASGARD ? '.3' : '.5'} : .88; gMetal = metal * ${ASGARD ? '.9' : '.35'};
    return;
  }

  // Window grid of this style: bay, storey, opening [a, b] x [c, d] in metres, depth of the reveal.
  float fl = style < .5 ? ${f(FLOORS[0])} : style < 1.5 ? ${f(FLOORS[1])} : style < 2.5 ? ${f(FLOORS[2])} : style < 3.5 ? ${f(FLOORS[3])} : style < 4.5 ? ${f(FLOORS[4])} : ${f(FLOORS[5])};
  bool brown = style < .5, walk = abs(style - 1.) < .5, prewar = abs(style - 2.) < .5, deco = abs(style - 3.) < .5, glass = abs(style - 4.) < .5, modern = style > 4.5;
  bool ribbon = modern && fract(seed * 9.) < .5, grid = modern && !ribbon;
  float bay = brown ? 2.1 : walk ? 2.5 : prewar ? 2.3 + fract(seed * 3.) : deco ? 2.6 : glass ? 1.5 + step(.6, fract(seed * 11.)) * 1.5 : ribbon ? 1.6 : 3.3;
  vec4 o = brown ? vec4(.24, .76, .2, .78) : walk ? vec4(.29, .71, .25, .76) : prewar ? vec4(.25, .75, .24, .76) : deco ? vec4(.24, .76, .27, .84)
    : glass ? vec4(.02, .98, .16, .985) : ribbon ? vec4(.0, 1., .3, .82) : vec4(.11, .89, .13, .9);
  float depth = glass ? .05 : grid ? .45 : deco ? .34 : .2;
  float row = floor(uv.y / fl), shop = vFx.z * step(row, .5) * (brown ? 0. : 1.);
  if (shop > 0.) { bay = 4.6; o = vec4(.05, .95, .1, .7); depth = .35; }
  bay = vDim.x / max(1., floor(vDim.x / bay + .5));
  if (vDim.x < 1.7) o.xy = vec2(.5);
  o *= vec4(bay, bay, fl, fl);
  float column = floor(uv.x / bay);
  vec2 cell = vec2(column, row), p = vec2(uv.x - column * bay, uv.y - row * fl);
  vec3 T = vec3(-N.z, 0., N.x), ray = vec3(dot(V, T), V.y, max(-dot(V, N), .07));
  float cover = rep(uv.x, bay, o.x, o.y, w.x) * rep(uv.y, fl, o.z, o.w, w.y);
  float close = 1. - smoothstep(.1, .3, max(w.x / bay, w.y / fl));

  // --- Wall.
  float stone = prewar ? step(fract(seed * 7.), .62) : 1.;
  bool brick = walk || (prewar && stone < .5) || (brown && fract(seed * 19.) < .3);
  float base = prewar || deco ? step(row, 1.5) * vFx.z : 0.;
  vec3 trim = brick ? vec3(.5, .46, .4) : col * 1.12;
  if (base > 0.) { col = mix(col, vec3(.5, .46, .39), .75); brick = false; }
  if (brick) {
    float course = floor(uv.y / .076), shift = mod(course, 2.) * .11, n = 1. - smoothstep(.02, .07, max(w.x * .4, w.y));
    float mortar = max(rep(uv.y, .076, 0., .012, w.y), rep(uv.x + shift, .22, 0., .012, w.x));
    float tone = hash(vec2(floor((uv.x + shift) / .22), course));
    col *= mix(.95, mix(.72 + .5 * tone, 1.35, mortar * .55), n);
    gN = normalize(gN + n * mortar * vec3(0., -.35, 0.));
  } else if (!glass) {
    float tall = base > 0. ? .85 : .62;
    float joint = max(rep(uv.y, tall, 0., .02, w.y), rep(uv.x + mod(floor(uv.y / tall), 2.) * .6, 1.2, 0., .016, w.x) * (modern ? 0. : 1.));
    col *= (1. - (brown ? .1 : .32) * joint) * (.9 + .2 * hash(floor(vec2(uv.x / 1.2, uv.y / tall))) * close);
  }
  col *= (.74 + .52 * mid.b) * (.72 + .5 * grime);
  gRough = .86 + .1 * mid.r;
  float top = vDim.y - uv.y;
  if (!glass) {
    // Streaks below the sills, sooty foot, cornice and belt courses.
    col *= 1. - .22 * rep(uv.x, bay, o.x, o.y, w.x + .25) * smoothstep(.35, .75, noise(vec2(uv.x * .8, uv.y * .02 + seed)).b) * (1. - smoothstep(0., o.z, o.z - p.y));
    if (vFx.z > 0.) col *= .7 + .3 * smoothstep(0., 2.2, uv.y + mid.r);
    if (!modern) {
      float belt = max(span(top, .0, brown || walk ? .7 : 1.1, w.y), prewar ? rep(uv.y - fl * 2. + .3, fl * 5., 0., .35, w.y) : 0.);
      float dentil = mix(1., rep(uv.x, .5, 0., .28, w.x), span(top, .7, 1.05, w.y) * .7);
      col = mix(col, trim * (.75 + .4 * mid.b) * dentil, belt);
      float under = span(top, brown || walk ? .7 : 1.1, brown || walk ? 1.4 : 2., w.y);
      col *= 1. - .35 * under;
      float sideways = span(p.x, o.x - .12, o.y + .12, w.x), lintel = span(p.y, o.w, o.w + .24, w.y) * sideways, sill = span(p.y, o.z - .13, o.z, w.y) * sideways;
      if (!deco && shop < .5) {
        col = mix(col, trim * .95, max(lintel, sill) * close);
        gN = normalize(gN + vec3(0., .8, 0.) * sill * close);
        col *= 1. - .3 * close * span(p.y, o.z - .3, o.z - .13, w.y) * sideways;
      }
    }
    if (deco && shop < .5) { // piers run on, spandrels sit back between them
      float back = rep(uv.x, bay, o.x, o.y, w.x) * (1. - cover);
      col = mix(col, col * vec3(.52, .52, .55) * mix(1., .75 + .5 * rep(uv.x, .3, 0., .15, w.x), close), back);
      col *= 1. + .12 * rep(uv.x, bay, 0., .16, w.x) * close;
    }
    if (grid) col *= 1. - .1 * rep(uv.x, bay, 0., .03, w.x);
  } else { // spandrel band and mullions of a curtain wall
    col = mix(vTint * .5, vec3(.2, .21, .22), fract(seed * 23.));
    gRough = .32; gMetal = .55;
  }
  if (shop > .5) {
    float band = span(p.y, .73 * fl, .97 * fl, w.y), id = hash(cell + seed * 31.);
    vec3 board = mix(vec3(.05, .06, .07), mix(vec3(.16), vec3(fract(id * 3.), fract(id * 5.) * .6, fract(id * 7.) * .6), .3) * .7, step(.35, id));
    col = mix(prewar || deco || modern ? col : mix(col, board, .6), board, band);
    float name = floor(id * 16.);
    vec2 s = vec2((.5 - p.x / bay) * bay / 3.4 + .5, (p.y / fl - .75) / .2);
    if (name >= 0. && s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1. && !glass) {
      float ink = textureGrad(uSigns, vec2((mod(name, 2.) + s.x) * .5, 1. - (floor(name * .5) + 1. - s.y) / 8.), vec2(w.x / 6.8, 0.), vec2(0., w.y / fl / 1.6)).r;
      gGlow += ink * vec3(1., .88, .66) * (.35 + .6 * fract(id * 11.));
    }
  }

  // --- Openings: reveal, frame, glass, room behind.
  if (cover > 0.) {
    vec2 q = p + ray.xy / ray.z * depth;
    float pane = close > 0. ? span(q.x, o.x, o.y, w.x) * span(q.y, o.z, o.w, w.y) : 1.;
    pane = mix(1., pane, close);
    vec3 reveal = col * (q.y > o.w ? .35 : q.y < o.z ? .95 : .58);
    float bar = glass ? .035 : .055, fw = max(o.y - o.x, .01), fh = o.w - o.z;
    float inside = span(q.x, o.x + bar, o.y - bar, w.x) * span(q.y, o.z + bar, o.w - bar, w.y);
    if (!glass && !modern && shop < .5) inside *= 1. - span(q.y, o.z + fh * .5 - .03, o.z + fh * .5 + .03, w.y);
    if (prewar || deco) inside *= 1. - span(q.x, o.x + fw * .5 - .03, o.x + fw * .5 + .03, w.x);
    if (shop > .5) inside *= 1. - rep(q.x - o.x, fw / 3., 0., .05, w.x);
    inside = mix(1. - .12, inside, close);
    vec3 frame = glass ? vec3(.17, .18, .19) : fract(seed * 29.) < .5 ? vec3(.06, .065, .06) : vec3(.42, .41, .38);
    float id = hash(cell + seed * 91.), blind = !glass && shop < .5 ? step(.35, id) * fract(id * 17.) * .75 : glass ? step(.55, id) * fract(id * 17.) * .5 : 0.;
    vec3 behind = vec3(.035, .036, .036) + vec3(.6, .42, .24) * ${ASGARD ? 'step(.86, fract(id * 41.)) * .4' : VIRADA ? 'step(.5, fract(id * 41.)) * (.8 + .9 * fract(id * 23.))' : 'step(.68, fract(id * 41.)) * .7'};
    float near = close * (1. - smoothstep(70., 130., dist));
    if (near > 0.) behind = mix(behind, room(clamp(q, vec2(.01), vec2(bay, fl) - .01), ray, vec2(bay, fl), cell, shop), near);
    behind = mix(behind, vec3(.3, .285, .25) * (.35 + .65 * gOpen), smoothstep(-.02, .02, q.y - (o.w - blind * fh)) * .85);

    float share = cover * pane * inside;
    float tint = glass ? .42 : shop > .5 ? .1 : .2;
    vec3 mirror = glass ? mix(vec3(1.), vTint * 1.7, .7) * tint : vec3(tint);
    col = mix(col, mix(reveal, frame, pane), cover);
    float fres = tint + (1. - tint) * pow(1. - ray.z, 5.);
    gGlow = gGlow * (1. - cover) + share * behind * (1. - fres) * (glass ? vTint * 1.3 : vec3(1.));
    col = mix(col, mirror, share);
    gMetal = mix(gMetal, 1., share);
    gRough = mix(gRough, glass ? .05 : .09, share);
    if (share > .3) {
      vec2 tilt = (vec2(hash(cell + seed), hash(cell.yx + seed * 7.)) - .5) * (glass ? .018 : .05) * close + (noise(uv * .05).rb - .5) * .004;
      gN = normalize(N + T * tilt.x + vec3(0., tilt.y, 0.));
      gMirror = cityMirror(vW + N * 3., reflect(V, gN));
      gMirror.a *= share;
    }
  }
  // Corners gather dirt and lose sky.
  col *= 1. - .18 * (1. - smoothstep(0., .5, min(uv.x, vDim.x - uv.x))) * (glass ? 0. : 1.);
}`);

const paths = (list: number[][], across: string, along: string) => list.map(([c, a, k, s]) => `min(d, abs(${across} - ${f(c)} - ${f(a)} * sin(${along} * ${f(k)} + ${f(s)})));`).map((v) => `d = ${v}`).join('\n');

/** Streets, sidewalks and park. aRoad: metres from the axis, metres along, width, length (0 on crossings). */
export const createGroundMaterial = () => patched(/* glsl */`
attribute vec4 aRoad;
attribute float aStyle;
varying vec4 vRoad;
flat varying float vStyle;`, 'vRoad = aRoad; vStyle = aStyle;', /* glsl */`
varying vec4 vRoad;
flat varying float vStyle;
void asphalt(inout vec3 col, vec2 p) {
  vec4 big = noise(p * .013), fine = noise(p * .43);
  float age = noise(p * .0031 + .4).r;
  col = mix(vec3(.075, .077, .08), vec3(.15, .148, .142), smoothstep(.3, .7, age)) * (.72 + .3 * big.b + .35 * fine.g * .6 + .1);
  // Repairs: rectangles of newer or older asphalt with a tarred seam.
  vec2 g = p / vec2(5.3, 8.7), c = floor(g), q = fract(g);
  float h = hash(c), hw = .08 + .2 * fract(h * 7.);
  vec2 e = abs(q - .5) - vec2(hw, .06 + .24 * fract(h * 13.));
  float mend = step(max(e.x, e.y), 0.) * step(.74, h);
  col *= mix(1., mix(.72, 1.22, fract(h * 29.)), mend);
  col *= 1. - .3 * step(abs(max(e.x, e.y)), .005) * step(.74, h);
  col *= 1. - .3 * noise(p * .061).a * smoothstep(.56, .68, big.r);
  gRough = .82 + .12 * fine.b;
  float wet = smoothstep(.62, .7, noise(p * .017 + .3).r);
  gRough = mix(gRough, .3, wet * .5); col *= 1. - .3 * wet;
}
void surface(inout vec3 col) {
  vec2 p = vW.xz; float dist = length(vW - cameraPosition);
  vec4 big = noise(p * .011), fine = noise(p * .31);
  vec2 wp = max(fwidth(p), vec2(.001)); float wm = max(wp.x, wp.y);
  if (gN.y < .5) { col = vec3(.32, .31, .295) * (.7 + .5 * big.b); return; }
  if (vStyle < ${ASGARD ? '-1.' : '.5'}) { // Asgard lays planks instead, further down
    asphalt(col, p);
    vec2 m = fract(p / vec2(13., 32.)) * vec2(13., 32.) - vec2(4.6, 11.);
    float lid = length(m);
    if (lid < .42) { col = vec3(.07) * (.7 + .8 * step(.5, fract(m.x * 9.)) * step(.5, fract(m.y * 9.))) + .02 * step(.36, lid); gRough = .45; gMetal = .6; }
    if (vRoad.z > 1.) {
      float x = vRoad.x, v = vRoad.y, wid = vRoad.z, len = vRoad.w, end = min(v, len - v);
      float wx = max(fwidth(x), .001), wv = max(fwidth(v), .001);
      float wear = smoothstep(.25, .6, fine.b + .35 * big.r) * .8 + .1, dirt = 0.;
      vec3 white = vec3(.62, .61, .57);
      bool avenue = wid > 17.;
      if (avenue) {
        float dash = rep(v, 9., 0., 3., wv), lanes = max(span(abs(x), 3.35, 3.47, wx), span(abs(x), -.06, .06, wx)) * dash;
        lanes = max(lanes, span(abs(x), 6.75, 6.87, wx));
        col = mix(col, white, lanes * wear * step(6., end));
        dirt = 1. - .16 * smoothstep(1.1, .2, abs(mod(abs(x), 3.4) - 1.7));
        col *= dirt;
      } else if (wid > 12.) col = mix(col, vec3(.6, .4, .08), max(span(abs(x), .1, .2, wx), 0.) * wear * step(6., end));
      col = mix(col, white, rep(x, 1.2, 0., .6, wx) * span(end, 1., 4., wv) * wear);
      col = mix(col, white, span(end, 5., 5.4, wv) * wear);
      col *= mix(.62, 1., smoothstep(0., .7, wid * .5 - abs(x)));
    }
    return;
  }
  if (vStyle == ${f(GROUND.park)} || vStyle == ${f(GROUND.lawn)}) {
    vec4 blades = noise(p * .9), tuft = noise(p * .12);
    float dry = smoothstep(.42, .68, big.r);
    col = mix(vec3(.052, .088, .026), vec3(.125, .125, .045), dry) * (.45 + .5 * tuft.r + .4 * blades.b + .5 * mix(.5, noise(p * 2.3).g, 1. - smoothstep(.03, .15, wm)));
    gN = normalize(gN + (vec3(blades.b, 0., blades.g) - vec3(.5, 0., .5)) * .5 * (1. - smoothstep(20., 80., dist)));
    if (vStyle == ${f(GROUND.park)}) {
      float d = 1e3;
      ${paths(PATHS_Z, 'p.x', 'p.y')}
      ${paths(PATHS_X, 'p.y', 'p.x')}
      float path = 1. - smoothstep(-.12, .12, (d - 2.1) / max(1., wm * 4.)), edge = 1. - smoothstep(2.1, 3.4, d + big.b);
      float lake = length((p - ${vec(LAKE.x, LAKE.z)}) / ${vec(LAKE.rx, LAKE.rz)});
      col = mix(col, vec3(.13, .105, .07), max(edge * .6, 1. - smoothstep(1., 1.05 + big.b * .04, lake)));
      col = mix(col, vec3(.25, .235, .21) * (.75 + .5 * fine.b), path);
    }
    gRough = .95;
    return;
  }
  ${ASGARD ? /* glsl */`if (vStyle < .5) { // plank road, boards laid across the way
    bool road = vRoad.z > 1.; float v = road ? vRoad.y : p.y, board = floor(v / .38);
    col = vec3(.3, .21, .13) * (.65 + .5 * hash(vec2(board, 3.))) * (.7 + .45 * noise(vec2((road ? vRoad.x : p.x) * .2 + board * .37, v * 2.)).b) * (1. - .55 * rep(v, .38, 0., .03, max(fwidth(v), .001)));
    gRough = .9;
    return;
  }
  if (vStyle == ${f(GROUND.plaza)}) { // trodden earth of a yard
    col = vec3(.25, .2, .14) * (.6 + .5 * big.b + .4 * fine.r) * (1. - .25 * noise(p * .05).a);
    gRough = .95;
    return;
  }` : ''}
  // Paving: scored concrete on sidewalks, granite setts elsewhere.
  float size = vStyle == ${f(GROUND.sidewalk)} ? 1.5 : vStyle == ${f(GROUND.plaza)} ? .9 : 1.1;
  float shift = vStyle == ${f(GROUND.sidewalk)} ? 0. : mod(floor(p.y / size), 2.) * size * .5;
  float joint = max(rep(p.x + shift, size, 0., .022, wp.x), rep(p.y, size, 0., .022, wp.y));
  float tone = hash(floor(vec2(p.x + shift, p.y) / size)), n = 1. - smoothstep(.2, .7, wm / size);
  col = (vStyle == ${f(GROUND.sidewalk)} ? vec3(.3, .295, .28) : vStyle == ${f(GROUND.plaza)} ? vec3(.34, .32, .3) : vec3(.29, .275, .255));
  col *= (.92 + .22 * (tone - .5) * n) * (.68 + .38 * big.b + .28 * fine.r) * (1. - .45 * joint);
  col *= 1. - .14 * smoothstep(.5, .75, noise(p * .05 + .2).r) - .15 * noise(p * .03).a;
  col *= 1. - .35 * step(.86, noise(p * .16).g) * step(wm, .1);
  gRough = .85;
}`);

/** Merged street furniture, cars and trunks. color per vertex; aMat: roughness, metalness, glow, share of the instance tint. */
export const createPropMaterial = () => patched(/* glsl */`
attribute vec4 aMat;
attribute vec3 aTint;
varying vec4 vMat;
varying vec3 vTint;`, `vMat = aMat;
#ifdef USE_INSTANCING
  vTint = mix(vec3(1.), aTint, aMat.w);
#else
  vTint = vec3(1.);
#endif`, /* glsl */`
varying vec4 vMat;
varying vec3 vTint;
void surface(inout vec3 col) {
  col *= vTint * (.88 + .24 * noise(vW.xz * .07 + vW.y * .11).b);
  gRough = vMat.x; gMetal = vMat.y; gGlow = col * vMat.z;
  if (vMat.x < .15) { vec3 r = reflect(normalize(vW - cameraPosition), gN); gMirror = cityMirror(vW, r); gMirror.a *= step(0., r.y); }
}`, { vertexColors: true });

/** Cars: panels, windows, lamps and spokes are drawn from the position on the model, so they stay sharp up close. */
export const createCarMaterial = () => patched(/* glsl */`
attribute float aPart;
attribute vec4 aInfo;
attribute vec3 aTint;
flat varying float vPart;
flat varying vec3 vTint;
flat varying float vSpin;
varying vec4 vInfo;
varying vec3 vP, vL;`, `
  vPart = aPart; vInfo = aInfo; vTint = aTint; vP = position; vL = normal;
  vSpin = dot(instanceMatrix[3].xyz, normalize(instanceMatrix[2].xyz)) / .35;
  if (aPart > 7.5) { // wheels made in Blender roll about their hub
    float roll = mod(vSpin * .35 / aInfo.z, 6.2831853), c = cos(roll), s = sin(roll);
    mat2 m = mat2(c, s, -s, c);
    transformed.yz = m * aInfo.xy + position.yz - aInfo.xy;
    vL.yz = m * normal.yz; vN = mat3(instanceMatrix) * vL;
  }
  // Only taxis carry the roof sign.
  if (aPart > 3.5 && aPart < 4.5 && distance(aTint, ${vec(...new THREE.Color(TAXI).toArray())}) > .02) transformed = vec3(0., .5, 0.);`, /* glsl */`
flat varying float vPart;
flat varying vec3 vTint;
flat varying float vSpin;
varying vec4 vInfo;
varying vec3 vP, vL;
/** Distance to a rectangle of half size h with corners of radius r. */
float box2(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void paint(inout vec3 col, vec3 r) {
  col = vTint * .85; gRough = .2; gMetal = .3;
  float dust = smoothstep(.75, .25, vP.y) * (.35 + .5 * noise(vP.zy * .9 + vTint.x).b);
  col = mix(col, vec3(.2, .185, .16), dust * .4); gRough += dust * .4;
}
void surface(inout vec3 col) {
  vec3 V = normalize(vW - cameraPosition), n = normalize(vL), p = vP, r = reflect(V, gN);
  vec3 w = max(fwidth(p), vec3(.0015));
  float ax = abs(p.x), shiny = 1.;
  if (vTint.x < 0.) { // burnt out: soot, bare rust and black windows
    float rust = smoothstep(.45, .75, noise(p.zy * .6 + p.x * .3).b);
    col = mix(vec3(.014), vec3(.09, .042, .022), rust * step(vPart, 1.5));
    if (vPart > .5 && vPart < 1.5) col *= 1. - .85 * span(vInfo.x, .1, .87, .01);
    gRough = .95; gMetal = 0.;
    return;
  }
  if (vPart > 4.5 && vPart < 9.5) {
    if (vPart < 5.5) { col = vec3(.022); gRough = .62; } // plastic
    else if (vPart < 6.5) { col = vec3(.55); gRough = .22; gMetal = 1.; }
    else if (vPart < 7.5) { col = vec3(.5, .54, .58); gRough = .04; gMetal = 1.; }
    else if (vPart < 8.5) { col = vec3(.46, .47, .49); gRough = .3; gMetal = .85; }
    else { // tread and lettered side of the tyre
      float d = length(vInfo.xy) / vInfo.z;
      col = vec3(.02) * (.8 + .4 * step(.5, fract(d * 11.))) * (1. - .5 * step(.97, d) * rep(p.x, .034, 0., .008, w.x));
      gRough = .92;
    }
    return;
  }
  if (vPart > 3.5) { // roof sign, lettered TAXI on both faces
    vec2 q = vec2(p.x * sign(n.z), p.y - 1.545) / .034; float c = floor(q.x / 2.6 + 2.), ink = 9.; q.x -= (c - 1.5) * 2.6; vec2 a = abs(q);
    if (c == 0.) ink = min(box2(q - vec2(0., .82), vec2(.8, .18), 0.), box2(q, vec2(.2, 1.), 0.));
    else if (c == 1.) ink = min(abs(a.x - .4 * (1. - q.y)) - .2, box2(q + vec2(0., .4), vec2(.55, .16), 0.));
    else if (c == 2.) ink = abs(a.x - .7 * a.y) - .22;
    else if (c == 3.) ink = a.x - .2;
    ink = max(ink, a.y - 1.);
    col = mix(vec3(.9, .82, .6), vec3(.02), clamp(.5 - ink * .034 / w.x, 0., 1.) * step(.6, abs(n.z)));
    gGlow = col * .35; gRough = .4; return; }
  if (vPart > 2.5) { col = vec3(.012); gRough = 1.; return; }
  if (vPart > 1.5) { // wheel
    float d = length(vInfo.xy) / vInfo.z, a = atan(vInfo.x, vInfo.y) + mod(vSpin * .35 / vInfo.z, 6.2831853), e = max(fwidth(d), .004);
    col = vec3(.018) * (.8 + .5 * step(.5, fract(d * 14.)));
    gRough = .92;
    float rim = (1. - smoothstep(.66 - e, .66 + e, d)) * step(.5, abs(n.x));
    float spoke = max(smoothstep(.0, .25, cos(a * 5.) - .1 - .5 * d), max(smoothstep(.57 - e, .57 + e, d), 1. - smoothstep(.17 - e, .17 + e, d)));
    col = mix(col, mix(vec3(.02), vec3(.46, .47, .49), spoke), rim);
    gRough = mix(gRough, .32, rim * spoke); gMetal = .8 * rim * spoke;
    return;
  }
  paint(col, r);
  if (vPart > .5) { // cabin
    float h = vInfo.x, van = step(5., vInfo.w), wide = vInfo.w - van * 10., a = p.z - vInfo.y, b = vInfo.z - p.z, eh = max(fwidth(h), .004), glass, trim;
    if (abs(n.x) > .62) {
      float pillar = mix(vInfo.y + (vInfo.z - vInfo.y) * .47, vInfo.y + 1.15, van);
      float edge = min(min(a - .17, mix(b - .2, pillar - p.z, van)), van > .5 ? 1. : abs(p.z - pillar) - .035);
      glass = clamp(edge / w.z + .5, 0., 1.) * span(h, .1, .87, eh);
      trim = clamp((edge + .035) / w.z + .5, 0., 1.) * span(h, .05, .92, eh);
      if (van < .5) trim = max(trim, clamp((min(a - .14, b - .17)) / w.z + .5, 0., 1.) * span(h, .05, .92, eh));
    } else {
      float edge = wide - .1 - ax, rearVan = van * step(0., n.z);
      glass = clamp(edge / w.x + .5, 0., 1.) * span(h, .09, .9, eh) * (1. - rearVan * step(ax, .03)) * (1. - rearVan * step(h, .45));
      trim = clamp((edge + .03) / w.x + .5, 0., 1.) * span(h, .05, .93, eh) * (1. - rearVan * step(h, .42));
    }
    if (h > .94) glass = trim = 0.;
    col = mix(col, vec3(.012), trim); gMetal *= 1. - trim; gRough = mix(gRough, .35, trim);
    // Seats and dashboard, dimly, behind tinted glass.
    vec2 q = abs(n.x) > .62 ? vec2(p.z, h) + V.zy * .25 : vec2(p.x * 1.4, h) + V.xy * .25;
    float seat = smoothstep(.62, .5, q.y) * smoothstep(.34, .24, abs(fract(q.x * 1.05) - .5));
    vec3 inside = mix(vec3(.028, .032, .034) * (.5 + h), vec3(.05, .043, .037), seat) * (.35 + .65 * gOpen);
    gGlow = glass * inside;
    col = mix(col, vec3(.1), glass); gMetal = mix(gMetal, 1., glass); gRough = mix(gRough, .05, glass);
    float roof = smoothstep(.93, .99, h);
    col *= 1. - .35 * roof * span(ax, wide - .16, wide - .145, w.x);
  } else if (vInfo.x < 50.) { // body
    float half_ = vInfo.x, W = vInfo.y, nose = vInfo.z, kind = vInfo.w, f = p.z + half_, b = half_ - p.z;
    float sideways = smoothstep(.45, .6, abs(n.x)), flatTop = smoothstep(.6, .75, n.y);
    bool suv = abs(kind - 1.) < .5, hatch = abs(kind - 2.) < .5, van = kind > 2.5;
    float u = ax / W, front = step(f, .5) * step(n.z, .35), back = step(b, .5) * step(-.35, n.z), pw = max(w.y, w.x);
    float A = van ? -1.35 : -.82, B = van ? -.25 : suv ? .28 : .2, C = van ? 1.05 : suv ? 1.12 : 1.08;
    float gap = max(span(p.z, A - .005, A + .005, w.z), max(span(p.z, B - .005, B + .005, w.z), span(p.z, C - .005, C + .005, w.z))) * step(.34, p.y);
    float lid = max(span(ax, W * .74 + .06 * f, W * .74 + .06 * f + .01, w.x) * step(f, half_ - .9), 0.) * step(.2, f);
    // Tail: the lid closes down to the bumper, whose upper edge runs on to the wheels. A fuel flap on one side.
    float hem = van ? .7 : .665, line = span(p.y, hem - .004, hem + .004, w.y);
    float boot = span(ax, W * .69, W * .69 + .009, w.x) * step(hem, p.y) * step(b, kind < .5 ? 1. : .5);
    float seam = max(back * line, boot * step(-.6, n.z));
    seam = max(seam, span(p.y, nose - .099, nose - .091, w.y) * step(f, .6) * sideways);
    float flap = abs(box2(vec2(p.z - half_ + .62, p.y - nose - .02), vec2(.075, .07), .025)) - .003;
    seam = max(seam, clamp(.5 - flap / w.z, 0., 1.) * step(.5, n.x));
    col *= 1. - .85 * max(max(gap * sideways, lid * flatTop), seam);
    // The recess behind each handle, dark plastic along the sills.
    float hy = nose + .118, hz = min(abs(p.z - B + .17), van ? 9. : abs(p.z - C + .17));
    col *= 1. - .6 * smoothstep(.02, -.01, box2(vec2(hz, p.y - hy), vec2(.085, .012), .01)) * sideways;
    float plastic = 1. - smoothstep(-w.y, w.y, p.y - (suv ? .42 : .285));
    // Nose: grille between the lamps, air intake and fog lamps in the bumper.
    float gh = suv ? .1 : hatch ? .045 : van ? .06 : .07, gy = nose - (suv ? .15 : hatch ? .095 : .125), gw = W * (suv ? .46 : hatch ? .5 : .43);
    float g = box2(vec2(p.x, p.y - gy), vec2(gw - .25 * max(0., gy - p.y), gh), suv ? .035 : .025);
    float grille = front * clamp(.5 - g / pw, 0., 1.), frame = front * clamp(.5 - (abs(g - .004) - .007) / pw, 0., 1.);
    float bars = suv ? rep(p.x + .02, .09, 0., .026, w.x) : rep(p.y, .034, 0., .009, w.y);
    float air = box2(vec2(p.x, p.y - .375), vec2(W * .55 - .5 * max(0., p.y - .375), .05), .02);
    float pocket = box2(vec2(u * W - W * .76, p.y - .375), vec2(.075, .045), .02);
    float intake = front * clamp(.5 - min(air, pocket) / pw, 0., 1.);
    // Dark lower panel of the rear bumper.
    float skirt = back * clamp(.5 - box2(vec2(p.x, p.y - .27), vec2(W * .7 - .5 * max(0., p.y - .27), .12), .03) / pw, 0., 1.);
    float fog = front * smoothstep(.034, .028, length(vec2(ax - W * .76, p.y - .378)));
    float mesh = max(rep(p.x, .03, 0., .006, w.x), rep(p.y, .03, 0., .006, w.y));
    float plate = max(front * step(p.y, .565) * step(.475, p.y), back * step(hem + .018, p.y) * step(p.y, hem + .135)) * step(ax, .24);
    // Made-up characters: strokes of a 3 by 5 grid, blurred away with distance.
    vec2 cell = vec2(p.x * 17., (p.y - (front > .5 ? .52 : hem + .0765)) / .066 + .5), ink = floor(vec2(fract(cell.x) * 4.2, cell.y * 5.));
    float glyph = step(ink.x, 2.5) * max(step(.5, ink.x) * step(ink.x, 1.5) * step(1., mod(ink.y + floor(cell.x), 2.)), step(.3, hash(vec2(floor(cell.x) * 4. + ink.x, floor(ink.y * .5) + kind)))) * (1. - step(.5, ink.x) * step(ink.x, 1.5) * step(.5, mod(ink.y, 2.)));
    glyph = mix(glyph, .5, smoothstep(.004, .012, w.y)) * step(ax, .19) * step(abs(cell.y - .5), .5);
    col = mix(col, vec3(.6, .6, .56) * (1. - .75 * glyph), plate);
    vec3 dark = vec3(.016) + .1 * bars * grille + .05 * mesh * intake;
    float open = max(grille, intake) * (1. - plate);
    plastic = max(plastic, max(open, skirt));
    col = mix(col, dark, plastic * (1. - plate));
    gRough = mix(gRough, .62 + .3 * open, max(plastic, plate)); gMetal *= 1. - max(plastic, plate);
    col = mix(col, vec3(.55), frame * (1. - plate)); gRough = mix(gRough, .2, frame); gMetal = mix(gMetal, .9, frame);
    col = mix(col, vec3(.6, .63, .65), fog); gGlow += fog * .12;
    shiny = 1. - max(plastic, plate);
    // Headlamps sweep up and back around the corner: dark housing, two projectors, a bright line along the lower edge.
    float sweep = smoothstep(.45, 1.05, u + f * .25), lo = nose - .165 + .075 * sweep, hi = nose - .06 + (hatch ? .07 : .05) * sweep;
    float e = min(min(p.y - lo, hi - p.y), min(ax - W * .53 - .5 * (p.y - lo), (van ? .36 : .46) - f + (p.y - lo) * .8));
    float lens = step(f, .7) * step(n.z, .45) * clamp(e / pw + .5, 0., 1.), rim = lens * (1. - clamp((e - .007) / pw + .5, 0., 1.));
    vec2 eye = vec2(min(abs(ax - W * .655), abs(ax - W * .8)), p.y - mix(lo, hi, .56));
    float r1 = length(eye), bulb = smoothstep(.031, .026, r1), ring = smoothstep(.038, .034, r1) - bulb;
    vec3 lamp = vec3(.035, .038, .042) + .05 * rep(p.y, .012, 0., .004, w.y);
    lamp = mix(lamp, vec3(.5), ring); lamp = mix(lamp, vec3(.2, .23, .27) + .5 * smoothstep(.02, .0, length(eye - vec2(.006, .008))), bulb);
    col = mix(col, lamp * (1. - rim), lens);
    gGlow += lens * (span(p.y - lo, .012, .024, w.y) * step(.012, e) * vec3(1.5, 1.55, 1.6) + bulb * .22);
    // Tail lamps: a red shell with a lit outline, amber on top.
    float tall = van ? .15 : suv ? .1 : hatch ? .085 : .055, ty = nose + (van ? .16 : suv ? .08 : hatch ? .06 : .06), inner = W * (van ? .8 : suv ? .66 : hatch ? .62 : .5);
    float t = min(min(tall - abs(p.y - ty - .03 * smoothstep(.6, 1., u)), ax - inner - .3 * (ty + tall - p.y)), (van ? .12 : .34) - b - .5 * abs(p.y - ty));
    float tail = step(b, .6) * step(-.45, n.z) * clamp(t / pw + .5, 0., 1.), shell = clamp((t - .006) / pw + .5, 0., 1.);
    float amber = step(ty + tall * .35, p.y) * step(.02, t);
    col = mix(col, mix(vec3(.2, .006, .006), vec3(.4, .13, .02), amber) * shell * (.8 + .4 * rep(p.y, .014, 0., .007, w.y)), tail);
    gGlow += tail * shell * (1. - amber) * vec3(.24, .009, .008) * (1. + 4. * span(t, .012, .022, pw));
    gRough = mix(gRough, .07, max(lens, tail)); gMetal *= 1. - max(lens, tail);
    shiny = max(shiny, max(lens, tail));
  }
  if (shiny > .3 && gRough < .35) { gMirror = cityMirror(vW + gN * .2, r); gMirror.a *= step(0., r.y) * shiny; }
}`);

export const createLeafMaterial = (map: THREE.Texture) => patched(/* glsl */`
attribute vec3 aTint;
varying vec3 vTint;`, 'vTint = aTint;', /* glsl */`
varying vec3 vTint;
void surface(inout vec3 col) {
  col *= vTint * (.75 + .5 * noise(vW.xz * .021).r);
  gRough = 1.;
  float through = pow(max(dot(normalize(vW - cameraPosition), SUN), 0.), 3.);
  gGlow = col * ${ASGARD ? 'vec3(1.2, 1.25, .5) * (.12 + 1.1 * through)' : 'vec3(1.35, .95, .3) * (.05 + .4 * through)'} * gSun * gOpen * ${f(DAY)};
  // Cards seen from the side would show as streaks.
  gAlpha = smoothstep(.12, .4, abs(dot(normalize(cross(dFdx(vW), dFdy(vW))), normalize(vW - cameraPosition))));
}`, { map, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.42, alphaToCoverage: true });

const PARKED = /* glsl */`
float pathAt(vec2 p) { float d = 1e3;
${paths(PATHS_Z, 'p.x', 'p.y')}
${paths(PATHS_X, 'p.y', 'p.x')}
return d; }`;
export const GRASS_REACH = 19;
/** Tufts that wrap around the focus, so a few thousand cover the whole park. */
export const createGrassMaterial = () => patched(/* glsl */`
attribute vec3 aAt;
uniform vec3 uFocus;
uniform float uTime;
varying float vTip;
varying float vTone;
${PARKED}`, `
  vec2 at = uFocus.xz + mod(aAt.xy - uFocus.xz, ${f(GRASS_REACH * 2)}) - ${f(GRASS_REACH)};
  vec2 inside = step(${vec(PARK.x0 + 0.5, PARK.z0 + 0.5)}, at) * step(at, ${vec(PARK.x1 - 0.5, PARK.z1 - 0.5)});
  float grow = inside.x * inside.y * smoothstep(2.2, 3.2, pathAt(at)) * step(1.06, length((at - ${vec(LAKE.x, LAKE.z)}) / ${vec(LAKE.rx, LAKE.rz)}))
    * smoothstep(${f(GRASS_REACH)}, ${f(GRASS_REACH * 0.6)}, length(at - uFocus.xz)) * (.6 + .8 * aAt.z);
  float ca = cos(aAt.z * 40.), sa = sin(aAt.z * 40.), wind = sin(uTime * 1.7 + at.x * .6 + at.y * .4) * .05;
  transformed = vec3(at.x, ${f(CURB)}, at.y) + vec3(position.x * ca - position.z * sa + wind * position.y * 6., position.y, position.x * sa + position.z * ca) * grow;
  vW = transformed; vN = vec3(0., 1., 0.); vTip = position.y / .2; vTone = aAt.z;`, /* glsl */`
varying float vTip;
varying float vTone;
void surface(inout vec3 col) {
  float dry = smoothstep(.42, .68, noise(vW.xz * .011).r);
  col = mix(vec3(.06, .1, .028), vec3(.15, .145, .055), dry) * (.7 + 1.1 * vTip) * (.8 + .5 * vTone);
  float through = pow(max(dot(normalize(vW - cameraPosition), SUN), 0.), 3.);
  gGlow = col * vec3(1.1, 1.2, .5) * through * gSun * vTip * ${f(DAY)};
}`, { side: THREE.DoubleSide });

/** Passers-by. aBody: part (0 clothes, 1 trousers, 2 skin, 3 hair, 4 shoes, 5 bag, 6 white, 7 eyes, 8 lips, 9 trimmings), swing,
 *  height of the joint it swings about. Knees (at 0.5 m) and elbows (at 1.16 m) bend too. */
export const createPeopleMaterial = (norse = false) => norse ? createNorseMaterial() : patched(/* glsl */`
attribute vec3 aBody, aTint;
attribute float aRun;
varying vec3 vTint;
vec3 pitch(vec3 v, float a) { return vec3(v.x, v.y * cos(a) - v.z * sin(a), v.y * sin(a) + v.z * cos(a)); }`, `
  vec3 way = normalize(instanceMatrix[2].xyz);
  float phase = dot(instanceMatrix[3].xyz, way) * mix(4.4, 2.7, aRun) + aTint.x * 40., swing = sin(phase) * aBody.y * (1. + aRun * .9);
  // Some run with their arms in the air.
  bool arm = aBody.z > 1.2, up = aRun > .5 && arm && fract(aTint.y * 31.7) > .6;
  if (up) swing = 2.6 + sin(phase * 2.) * .25;
  if (aBody.y != 0.) {
    // The knee folds back while its leg comes forward; the elbow stays bent.
    vec3 hinge = vec3(0., arm ? 1.16 : .5, 0.), joint = vec3(0., aBody.z, 0.);
    float fold = (1. - smoothstep(hinge.y - .05, hinge.y + .05, position.y)) * (arm ? up ? .4 : mix(.22, 1.45, aRun) : -max(0., -cos(phase) * sign(aBody.y)) * mix(.75, 1.5, aRun));
    transformed = pitch(pitch(position - hinge, fold) + hinge - joint, swing) + joint;
    vN = mat3(instanceMatrix) * pitch(normal, fold + swing);
  }
  transformed.y += abs(cos(phase)) * mix(.025, .07, aRun);
  transformed.z -= aRun * transformed.y * transformed.y * .09; // leaning into the run
  vW = (instanceMatrix * vec4(transformed, 1.)).xyz;
  float a = fract(aTint.x * 13.7), b = fract(aTint.y * 17.3);
  vTint = aBody.x < .5 ? aTint : aBody.x < 1.5 ? (a < .5 ? vec3(.03, .045, .085) : a < .8 ? vec3(.03) : vec3(.24, .2, .14))
    : aBody.x < 2.5 ? mix(vec3(.12, .06, .035), vec3(.6, .37, .26), b) : aBody.x < 3.5 ? (a < .6 ? vec3(.018, .013, .01) : a < .85 ? vec3(.1, .05, .025) : vec3(.3, .28, .26))
    : aBody.x < 4.5 ? vec3(.03) : aBody.x < 5.5 ? (b < .3 ? vec3(.16, .06, .025) : b < .55 ? vec3(.035, .06, .1) : b < .8 ? vec3(.045) : vec3(.22, .15, .05)) : aBody.x < 6.5 ? vec3(.55, .53, .49)
    : aBody.x < 7.5 ? vec3(.012) : aBody.x < 8.5 ? mix(vec3(.12, .045, .035), vec3(.46, .2, .16), b) : aTint * .5;`, /* glsl */`
varying vec3 vTint;
void surface(inout vec3 col) { col = vTint * (.85 + .3 * noise(vW.xy * 1.3 + vW.z).b); gRough = .85; }`, {}, false);

/** People of Asgard. aBody.x: part + 16 * who has it (0 everyone, 1 men, 2 women, 3 warriors, 4 the cloaked, 5 the bearded);
 *  parts 0-4 as in the city, 5 cloak, 6 apron dress, 7 iron, 8 wood, 9 and 10 shield paint, 11 fur, 12 linen, 13 bronze.
 *  aRun: 1 running, 0 walking, down to -1 standing. */
const NORSE_HEAD = /* glsl */`
attribute vec3 aBody, aTint;
attribute float aRun;
uniform float uTime;
varying vec3 vTint;
varying float vMetal;
vec3 dye(float h) { return h < .2 ? vec3(.2, .035, .02) : h < .4 ? vec3(.045, .09, .19) : h < .6 ? vec3(.1, .13, .045) : h < .8 ? vec3(.1, .06, .03) : vec3(.4, .25, .05); }`, NORSE_BODY = /* glsl */`
  float part = mod(aBody.x, 16.), who = floor(aBody.x / 16.), a = fract(aTint.x * 137.), b = fract(aTint.y * 173.), c = fract(aTint.z * 211.);
  bool woman = a < .45, warrior = a > .8;
  vec3 way = normalize(instanceMatrix[2].xyz);
  float run = max(aRun, 0.), idle = max(-aRun, 0.), arm = step(1.2, aBody.z), phase = dot(instanceMatrix[3].xyz, way) * mix(4.4, 2.7, run) + aTint.x * 40.;
  float swing = sin(phase) * aBody.y * (1. + run * .9) * (1. - idle) * (woman ? mix(.6, 1., arm) : warrior ? mix(1., .3, arm) : 1.);
  swing += idle * arm * .12 * sin(uTime * 1.6 + b * 40. + aBody.y * 3.);
  // Some run with their arms in the air, unless they carry arms.
  if (run > .5 && arm > .5 && !warrior && b > .6) swing = 2.6 + sin(phase * 2.) * .25;
  vec3 limb = vec3(position.x, position.y - aBody.z, position.z);
  if (aBody.y != 0.) transformed = vec3(limb.x, limb.y * cos(swing) - limb.z * sin(swing) + aBody.z, limb.y * sin(swing) + limb.z * cos(swing));
  if (part == 5.) transformed.z += (1.45 - position.y) * (.06 * sin(phase * 2.) * (1. - idle) + .3 * run);
  transformed.y += abs(cos(phase)) * mix(.025, .07, run) * (1. - idle);
  transformed.z -= run * transformed.y * transformed.y * .09; // leaning into the run
  if ((who == 1. && woman) || (who == 2. && !woman) || (who == 3. && !warrior) || (who == 4. && b > .45) || (who == 5. && (woman || c > .8))) transformed = vec3(0., 1., 0.);
  vW = (instanceMatrix * vec4(transformed, 1.)).xyz;
  vec3 wool = vec3(.34, .29, .21);
  vMetal = part == 7. || part == 13. ? 1. : 0.;
  vTint = part < .5 ? (woman ? mix(aTint, wool, .7) : aTint) : part < 1.5 ? (c < .4 ? vec3(.09, .065, .045) : c < .7 ? vec3(.16, .15, .13) : vec3(.07, .08, .1))
    : part < 2.5 ? mix(vec3(.38, .2, .13), vec3(.66, .43, .32), b) : part < 3.5 ? (c < .35 ? vec3(.45, .28, .1) : c < .6 ? vec3(.16, .075, .03) : c < .85 ? vec3(.26, .09, .03) : vec3(.4, .37, .33))
    : part < 4.5 ? vec3(.075, .04, .02) : part < 5.5 ? dye(fract(b * 7.3)) * .8 : part < 6.5 ? aTint : part < 7.5 ? vec3(.42, .43, .45) : part < 8.5 ? vec3(.2, .12, .06)
    : part < 9.5 ? dye(fract(c * 5.1)) * 1.3 : part < 10.5 ? vec3(.5, .42, .28) : part < 11.5 ? vec3(.13, .085, .05) : part < 12.5 ? wool : vec3(.55, .33, .1);`;
const createNorseMaterial = () => patched(NORSE_HEAD, NORSE_BODY, /* glsl */`
varying vec3 vTint;
varying float vMetal;
void surface(inout vec3 col) { col = vTint * (.8 + .4 * noise(vW.xy * 1.3 + vW.z).b); gRough = mix(.9, .4, vMetal); gMetal = vMetal * .7; }`, { side: THREE.DoubleSide }, false);
/** Their shadows, without what each one does not have. */
export function createNorseDepthMaterial() {
  const material = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${NORSE_HEAD}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${NORSE_BODY}`);
  };
  return material;
}

/** Lit advertising with invented names. aScreen: seed, width, height. */
export const createScreenMaterial = () => new THREE.ShaderMaterial({
  uniforms: shared,
  vertexShader: `attribute vec3 aScreen; varying vec2 vUv2; flat varying vec3 vS; varying vec3 vW;
void main() { vUv2 = uv; vS = aScreen; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
  fragmentShader: /* glsl */`${COMMON}
varying vec2 vUv2; flat varying vec3 vS; varying vec3 vW;
vec3 hue(float h) { return .5 + .5 * cos(6.2832 * (h + vec3(0., .33, .67))); }
float ink(float name, vec2 s) {
  float inside = step(0., s.x) * step(s.x, 1.) * step(.04, s.y) * step(s.y, .96);
  return inside * textureGrad(uSigns, vec2((mod(name, 2.) + s.x) * .5, 1. - (floor(name * .5) + 1. - s.y) / 8.), dFdx(s) * vec2(.5, .125), dFdy(s) * vec2(.5, .125)).r;
}
void main() {
  float t = uTime * .13 + vS.x * 17., scene = floor(t), k = fract(t), id = hash(vec2(scene, vS.x * 91.));
  vec2 p = vUv2; float ratio = vS.y / vS.z;
  vec3 a = mix(vec3(.7), hue(id), .75), b = mix(vec3(.06), hue(id + .45), .35);
  float kind = fract(id * 7.);
  vec3 c = mix(b, a, smoothstep(-.2, 1.2, p.y + .35 * sin(p.x * 3. + uTime * .5)));
  if (kind < .33) { vec2 q = (p - vec2(.5 + .22 * sin(uTime * .4 + id * 9.), .62)) * vec2(ratio, 1.); c = mix(c, vec3(1., .95, .85), smoothstep(.27, .255, length(q))); c = mix(c, b, smoothstep(.2, .19, length(q - vec2(.06, .04)))); }
  else if (kind < .66) c = mix(c, a.brg, smoothstep(.02, 0., abs(fract((p.x * ratio + p.y) * 1.6 - uTime * .08) - .5) - .16));
  else { float bar = floor(p.x * ratio * 9.); c = mix(b * .5, a, step(p.y, .3 + .5 * noise(vec2(bar * .13, uTime * .021)).r)); }
  float size = min(1., .9 * ratio / 5.), wide = .92;
  vec2 s = vec2((p.x - .5) / wide + .5, (p.y - .2) / (wide * ratio / 8.) + .5);
  c = mix(c, vec3(1.3), ink(floor(id * 16.), s));
  c *= smoothstep(0., .04, k) * smoothstep(1., .97, k) * .75 + .25;
  vec2 led = fract(p * vS.yz * 14.); float w = max(fwidth(p.x) * vS.y * 14., .001);
  c *= mix(.7 + .6 * smoothstep(.5, .2, length(led - .5)), 1., smoothstep(.25, .8, w));
  vec2 e = min(p, 1. - p) * vS.yz;
  c = mix(vec3(.02), c * 1.15, step(.18, min(e.x, e.y)));
  gl_FragColor = vec4(aerial(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });

/** Billboards of vapour rising from manholes. vP: metres across and above the vent, before scaling. */
export const createSteamMaterial = () => new THREE.ShaderMaterial({
  uniforms: shared, transparent: true, depthWrite: false,
  vertexShader: `varying vec2 vP; varying vec3 vW; varying float vId; varying vec2 vSide;
void main() {
  vec3 at = instanceMatrix[3].xyz, d = normalize(cameraPosition - at);
  vSide = normalize(d.zx + 1e-5) * vec2(1., -1.);
  vec3 side = vec3(vSide.x, 0., vSide.y);
  // Leans back under a high camera, which would otherwise see the card edge-on.
  vec3 up = normalize(mix(vec3(0., 1., 0.), cross(d, side), max(d.y, 0.) * .7));
  vP = position.xy * vec2(5.6, 6.5); vId = at.x + at.z;
  vW = at + (side * vP.x + up * vP.y) * length(instanceMatrix[1].xyz);
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`,
  fragmentShader: /* glsl */`${COMMON}
varying vec2 vP; varying vec3 vW; varying float vId; varying vec2 vSide;
void main() {
  float y = clamp(vP.y / 6.5, 0., 1.), wind = dot(vSide, vec2(.8, .6));
  float q = (vP.x - y * y * .8 * wind - y * .25 * sin(uTime * .7 - y * 4. + vId)) / (.3 + 1.1 * pow(y, .8));
  float n = noise(vec2(q * .2 + vId * .13, vP.y * .2 - uTime * .28)).r * .65 + noise(vec2(q * .45 - vId * .31, vP.y * .4 - uTime * .7)).r * .35;
  float a = smoothstep(.05, .95, 1. - q * q + (n - .5) * 3. - y * .5) * .75;
  float dist = length(vW - cameraPosition);
  a *= smoothstep(0., .03, y) * (1. - smoothstep(.4, 1., y)) * (1. - smoothstep(2.2, 2.75, abs(vP.x))) * smoothstep(1.5, 7., dist) * (1. - smoothstep(220., 270., dist));
  float sun = 1. - smoothstep(-2.5, 2.5, cityAt(vW.xz).r - vW.y);
  vec3 c = ${f(DAY)} * mix(vec3(.4, .43, .48), vec3(1.05, .93, .78), sun * clamp(.6 + .35 * q * dot(vSide, SUN.xz) + (n - .5) * 1.6, 0., 1.));
  gl_FragColor = vec4(aerial(c * (.8 + .4 * n), vW), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });

export const createSkyMaterial = () => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: shared,
  vertexShader: /* glsl */`
varying vec3 vDir;
void main() { vDir = position; gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position, 1.)).xyww; }`,
  fragmentShader: /* glsl */`${COMMON}
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir), c = skyColor(d);
  float s = max(dot(d, SUN), 0.);
  c += ${VIRADA ? 'vec3(.92, .95, 1.) * (smoothstep(.99968, .99974, s) * (1.5 - .7 * noise(d.xy * 9.).r) + pow(s, 900.) * .16)' : 'vec3(1., .86, .62) * (smoothstep(.99985, .99996, s) * 14. + pow(s, 900.) * 1.5) * (1. - uBite)'};
  ${ASGARD && !VIRADA ? /* glsl */`if (uBite > 0. && s > .9) { // a bigger disc, or nobody would see what is missing: three tooth marks on one side
    vec3 right = normalize(cross(vec3(0., 1., 0.), SUN)), up = cross(SUN, right);
    vec2 q = vec2(dot(d, right), dot(d, up)) / .055;
    float disc = smoothstep(1., .93, length(q)), gap = min(length(q - vec2(.8, .66)) - .56, min(length(q - vec2(.3, 1.)) - .42, length(q - vec2(1.06, .12)) - .42));
    c = mix(c, vec3(1.6, .9, .28) * 1.15, disc * smoothstep(-.02, .05, gap) * uBite);
  }` : ''}
  ${ASGARD || VIRADA ? /* glsl */`// Stars, in Asgard also by day, and there a green veil of northern lights.
  float high = smoothstep(.2, .85, d.y); vec2 sp = d.xz / (d.y + .4) * 70.;
  c += high * step(.98, hash(floor(sp))) * smoothstep(.4, 0., length(fract(sp) - .5)) * 1.6;
  c += high * ${ASGARD ? '1.' : '0.'} * vec3(.12, .5, .42) * smoothstep(.5, .72, noise(vec2(d.x * .13 + uTime * .002, d.z * .08)).r) * .55;` : ''}
  if (d.y > .015) {
    vec2 p = d.xz / (d.y + .13) * .1 + uTime * .0004;
    float n = noise(p).r * .72 + noise(p * 4.1 + .3).r * .28, thin = noise(p * vec2(.5, 1.7) + .6).r;
    float toSun = noise(p + SUN.xz * .02).r * .72 + noise((p + SUN.xz * .02) * 4.1 + .3).r * .28;
    float cover = smoothstep(.5, .68, n) * smoothstep(.015, .16, d.y);
    vec3 cloud = mix(vec3(.5, .53, .6), vec3(1.12, 1.02, .9), clamp(.55 + (n - toSun) * 5. + (.62 - n) * 1.6, 0., 1.)) + vec3(1., .75, .45) * pow(s, 10.) * .4;
    cloud *= ${f(DAY)};
    c = mix(c, cloud, cover * .85);
    c = mix(c, vec3(.9, .9, .92) * ${f(DAY)}, smoothstep(.5, .8, thin) * .3 * smoothstep(.1, .4, d.y));
  }
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });

/** Rivers (open) and the park lake (calm). Both carry the rings of whatever breaks their surface. */
export const createWaterMaterial = (lake: boolean) => new THREE.ShaderMaterial({
  uniforms: shared, polygonOffset: lake, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide,
  vertexShader: 'varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
  fragmentShader: /* glsl */`${COMMON}
uniform vec4 uRipples[${RIPPLES}];
varying vec3 vW;
void main() {
  vec3 toEye = cameraPosition - vW; float dist = length(toEye); vec3 V = toEye / dist;
  vec2 p = vW.xz; float t = uTime, near = 1. / (1. + dist * .0035);
  vec2 slope = (noise(p * .0131 + t * .004).rb - .5) * .2 + (noise(p * vec2(.041, .031) - t * .009).br - .5) * .42 * near
    + (noise(p.yx * .097 + t * .016).rb - .5) * .5 * near * near + (noise(p * .29 - t * .034).br - .5) * .32 * near * near * near;
  slope *= ${f(lake ? 0.126 : 0.42)};
  // Rings: a packet of waves that runs outwards, widens and dies; white where it is young and steep.
  float foam = 0.;
  for (int i = 0; i < ${RIPPLES}; i++) {
    vec4 r = uRipples[i]; float age = t - r.z;
    if (age < 0. || age > 9.) continue;
    vec2 d = p - r.xy; float far = length(d) + 1e-3, x = far - age * (3. + r.w * 3.5) - .3;
    float fade = r.w * exp(-age * .55) / (1. + far * .07), pack = exp(-x * x / (1.2 + age * 2.2));
    slope += d / far * cos(x * 2.4) * pack * fade * (.6 + r.w) * near;
    foam += (pack * smoothstep(.5, .98, cos(x * 2.4)) * smoothstep(2.2, 0., age) + exp(-far * far / (.1 + r.w * 6.)) * smoothstep(1.8, .2, age) * .6) * fade * (.4 + r.w);
  }
  foam *= .3 + noise(p * .31 + t * .02).r * 1.2; // broken into patches
  if (!gl_FrontFacing) {
    // From below: the bright window of the sky straight overhead, dark water all around it.
    float up = -V.y + (slope.x + slope.y) * 1.6;
    vec3 c = mix(vec3(.012, .05, .055), skyColor(normalize(vec3(-V.x, .35, -V.z))) * .8 + vec3(.05, .16, .15), smoothstep(.62, .82, up));
    gl_FragColor = vec4(c + foam * .25, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }
  vec3 N = normalize(vec3(slope.x, 1., slope.y)), R = reflect(-V, N); R.y = abs(R.y) + .01; R = normalize(R);
  float fres = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.);
  vec3 sky = skyColor(R); vec4 city = cityMirror(vW, normalize(vec3(R.x, max(R.y, .03), R.z)));
  float sun = 1. - smoothstep(-2., 2., cityAt(p).r);
  vec3 deep = mix(vec3(.018, .034, .036), vec3(.035, .06, .055), noise(p * .002).r) * (.7 + .6 * sun) * ${VIRADA ? '.3' : '1.'};
  ${lake ? /* glsl */`
  // The bed shows through where the lake is shallow, and the bank is wet with small waves.
  float bank = length((p - ${vec(LAKE.x, LAKE.z)}) / ${vec(LAKE.rx, LAKE.rz)}), shallow = smoothstep(.45, 1., bank * bank);
  deep = mix(deep, vec3(.085, .09, .05) * (.6 + .5 * noise(p * .13).r) * (.6 + .6 * sun), shallow * .85);
  fres *= 1. - shallow * .55;
  float off = (1. - bank) * ${f(Math.min(LAKE.rx, LAKE.rz))};
  foam += (1. - smoothstep(.1, .5 + .25 * sin(t * 1.1 + noise(p * .05).r * 9.), off)) * noise(p * .7 + t * .02).b * .55;`
  : /* glsl */`
  // The river laps at the quay wall and leaves foam along it.
  float off = ${planes(COAST).reduce((far, [nx, nz, d]) => `max(${far}, dot(p, ${vec(nx, nz)}) - ${f(d)})`, '-1e6')};
  float lap = sin(t * .8 + noise(p * .011).r * 14.) * .5 + .5, lace = noise(p * .19 + vec2(t * .013, -t * .009)).r;
  foam += (1. - smoothstep(.3, 1.6 + lap * 2.2, off)) * smoothstep(.34, .62, lace + lap * .1) * .75
    + (1. - smoothstep(0., 9., off)) * smoothstep(.6, .78, noise(p * .09 - t * .006).r) * .22;`}
  vec3 c = mix(deep, mix(sky, city.rgb * .8, city.a * .85), min(fres, .8));
  float g = max(dot(normalize(V + SUN), N), 0.);
  c += ${VIRADA ? `${MOON} * .12` : 'vec3(1., .8, .52)'} * sun * (pow(g, 900.) * 9. + pow(g, 90.) * .22);
  c = mix(c, vec3(.62, .6, .55) * ${VIRADA ? '.15' : '1.'} * (.45 + .75 * sun) + sky * .25, clamp(foam, 0., 1.) * .85);
  gl_FragColor = vec4(aerial(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
