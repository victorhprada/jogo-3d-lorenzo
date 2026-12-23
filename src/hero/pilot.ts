import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lerp } from './movement.ts';

/** Head in metres, chin at 0.05 and crown at 0.28, facing -Z: [y, half width, front z, back z]. */
const RINGS = [
  [-0.05, 0.056, -0.042, 0.07], [0.02, 0.0525, -0.04, 0.066], [0.043, 0.0505, -0.06, 0.065], [0.053, 0.0505, -0.082, 0.066], [0.07, 0.0555, -0.088, 0.07],
  [0.09, 0.0605, -0.088, 0.077], [0.115, 0.066, -0.087, 0.087], [0.145, 0.07, -0.087, 0.094], [0.175, 0.072, -0.089, 0.098], [0.205, 0.0725, -0.087, 0.098],
  [0.235, 0.068, -0.076, 0.09], [0.258, 0.054, -0.055, 0.071], [0.273, 0.032, -0.026, 0.044], [0.28, 0.001, 0.006, 0.008],
];
/** Height of the hairline by angle from the face: forehead, temple, sideburn, over the ear, nape. */
const HAIRLINE = [[0, 0.222], [0.35, 0.224], [0.68, 0.231], [0.95, 0.211], [1.2, 0.175], [1.38, 0.138], [1.55, 0.142], [1.75, 0.18], [2.05, 0.165], [2.4, 0.1], [Math.PI, 0.078]];
/** Shared by the head and the body, so that their skin matches. */
export const SKIN = 'vec3(.36, .165, .092)', NOISE = `
        float hash3(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float noise3(vec3 p) {
          vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0, 1);
          return mix(mix(mix(hash3(i), hash3(i + e.yxx), f.x), mix(hash3(i + e.xyx), hash3(i + e.yyx), f.x), f.y),
            mix(mix(hash3(i + e.xxy), hash3(i + e.yxy), f.x), mix(hash3(i + e.xyy), hash3(i + e.yyy), f.x), f.y), f.z);
        }
`;
const EYE = { x: 0.0305, y: 0.158, z: -0.0705, r: 0.0125 };

const ease = (t: number) => t * t * (3 - 2 * t);
const step = (a: number, b: number, v: number) => ease(Math.min(1, Math.max(0, (v - a) / (b - a))));
/** Soft bump of height 1 centred on (cx, cy). */
const bump = (x: number, y: number, cx: number, cy: number, sx: number, sy: number) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);

/** Smooth curve through rows of [position, ...values]. */
function along(keys: number[][], at: number): number[] {
  const next = keys.findIndex((k) => k[0] > at), i = next < 0 ? keys.length - 2 : Math.max(0, next - 1), b = keys[i], c = keys[i + 1];
  const a = keys[i - 1] ?? b, d = keys[i + 2] ?? c, t = Math.min(1, Math.max(0, (at - b[0]) / (c[0] - b[0]))), h = c[0] - b[0];
  return b.slice(1).map((v, k) => {
    const w = c[k + 1], m = (h * (w - a[k + 1])) / (c[0] - a[0]), n = (h * (d[k + 1] - v)) / (d[0] - b[0]);
    return (2 * t ** 3 - 3 * t * t + 1) * v + (t ** 3 - 2 * t * t + t) * m + (3 * t * t - 2 * t ** 3) * w + (t ** 3 - t * t) * n;
  });
}

/** How far the features push the face forward at (x, y). */
function relief(x: number, y: number): number {
  const X = Math.abs(x), t = (0.172 - y) / 0.056;
  const nose = t <= 0 ? 0 : (0.004 + 0.0155 * Math.min(1, t) ** 1.2) * step(0.1, 0.118, y) * step(0, 0.25, t) * Math.exp(-((X / (0.0068 + 0.0035 * Math.min(1, t))) ** 2));
  return nose
    + 0.0035 * bump(X, y, 0, 0.1195, 0.0085, 0.0065) + 0.0075 * bump(X, y, 0.0118, 0.1145, 0.005, 0.006)
    + 0.0045 * bump(X, y, 0.026, 0.178, 0.02, 0.0065) - 0.0105 * bump(X, y, 0.0295, 0.158, 0.0145, 0.0105)
    + 0.0035 * bump(X, y, 0.044, 0.136, 0.014, 0.012) - 0.0035 * bump(X, y, 0.043, 0.1, 0.013, 0.016)
    + 0.0035 * bump(X, y, 0, 0.092, 0.024, 0.015)
    + 0.0032 * bump(X, y, 0.004, 0.0942, 0.014, 0.0034) + 0.0042 * bump(X, y, 0, 0.0838, 0.0145, 0.0038) - 0.0016 * bump(X, y, 0, 0.089, 0.02, 0.0018)
    - 0.0035 * bump(X, y, 0, 0.0755, 0.014, 0.0045) + 0.0055 * bump(X, y, 0, 0.061, 0.014, 0.009);
}

/** The lids lie on the eyeball; the shader cuts the opening out of them. */
function lids(x: number, y: number, z: number): number {
  const d = Math.hypot(Math.abs(x) - EYE.x, y - EYE.y) / (EYE.r + 0.0014);
  if (d >= 1) return z;
  const lid = EYE.z - (EYE.r + 0.0014) * Math.sqrt(1 - d * d), gap = Math.max(0, 1 - Math.abs(lid - z) / 0.003);
  return Math.min(lid, z) - gap * gap * 0.00075;
}

/** Closed grid; `mark` holds the distance above the hairline (on the ears, -1 minus the depth) and whether it is an eye. */
function grid(cols: number, rows: number, at: (i: number, j: number) => [number, number, number], mark: (i: number, j: number) => [number, number], wrap: boolean) {
  const p: number[] = [], m: number[] = [], index: number[] = [], n = wrap ? cols : cols + 1;
  for (let j = 0; j <= rows; j++) for (let i = 0; i < n; i++) { p.push(...at(i, j)); m.push(...mark(i, j)); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * n + i, b = j * n + ((i + 1) % n), c = a + n, d = b + n;
    index.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('mark', new THREE.Float32BufferAttribute(m, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function skull() {
  const COLS = 38, ys = [-0.05, 0.02, 0.036];
  for (let y = 0.046; y < 0.186; y += 0.0036) ys.push(y);
  ys.push(0.192, 0.201, 0.21, 0.218, 0.225, 0.232, 0.24, 0.249, 0.258, 0.266, 0.273, 0.278, 0.28);
  // Columns crowd towards the face, where the detail is.
  const angle = (i: number) => { const t = (i / COLS) * 2 - 1; return Math.PI * (0.45 * t + 0.55 * t ** 3); };
  const above = (i: number, j: number) => ys[j] - along(HAIRLINE, Math.abs(angle(i)))[0];
  return grid(COLS, ys.length - 1, (i, j) => {
    const a = angle(i), y = ys[j], [w, front, back] = along(RINGS, y), s = Math.sin(a), c = Math.cos(a);
    const mid = lerp(front, back, 0.52), x = w * Math.sign(s) * Math.abs(s) ** 0.9;
    const hair = step(-0.004, 0.034, above(i, j)) * lerp(0.004, 0.0135, step(0.17, 0.24, y)), k = 1 + hair / 0.08;
    const z = c > 0 ? lids(x, y, mid + (front - mid) * c ** 0.82 - relief(x, y) * step(0, 0.35, c)) : mid - (back - mid) * -(Math.abs(c) ** 0.92);
    return [x * k, y + hair * step(0.22, 0.28, y), mid + (z - mid) * k];
  }, (i, j) => [above(i, j), 0], true);
}

/** The visible front of an eyeball. */
const ball = (sx: number) => grid(14, 8, (i, j) => {
  const lat = lerp(-0.9, 0.9, j / 8), lon = lerp(-1.5, 1.5, i / 14), d = EYE.r * Math.cos(lat);
  return [sx * EYE.x + d * Math.sin(lon), EYE.y + EYE.r * Math.sin(lat), EYE.z - d * Math.cos(lon)];
}, () => [-1, 1], false);

/** Outer ear: a tilted oval dish with a raised rim, a hollow and a lobe. */
const ear = (sx: number) => {
  const cols = 14, rows = 7;
  return grid(cols, rows, (i, j) => {
    const a = sx * (i / cols) * Math.PI * 2, q = j / rows, wide = 0.0165 * (1 - 0.28 * step(0.2, -0.9, Math.sin(a))), r = Math.min(1, (1 - q) * 1.35);
    const v = Math.sin(a) * 0.0285 * r, u = Math.cos(a) * wide * r;
    const rim = q < 0.26 ? step(0, 0.26, q) * 0.0095 : 0.0095 - 0.006 * step(0.3, 0.75, q) + 0.003 * bump(q, Math.cos(a), 0.6, 0.3, 0.12, 0.6);
    return [sx * (0.0708 + rim + u * 0.3), 0.147 + v - u * 0.15, 0.012 + u + v * 0.2];
  }, (_, j) => [-1 - j / rows, 0], true);
};

/** Skin, eyes and hair in one material: the colour and the fine relief are drawn from the position on the head. */
function material(blink: { value: number }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.58, metalness: 0 });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.blink = blink;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 mark; varying vec2 vMark; varying vec3 vHead;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMark = mark; vHead = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vMark; varying vec3 vHead; uniform float blink;
        ${NOISE}
        float spot(vec2 p, vec2 c, vec2 s) { p = (p - c) / s; return exp(-dot(p, p)); }`)
      .replace('#include <color_fragment>', `
        vec2 f = vec2(abs(vHead.x), vHead.y);
        float front = smoothstep(-.045, -.062, vHead.z), eye = step(.5, vMark.y);
        // Opening between the lids.
        float t = (f.x - .0305) / .0116, mid = .1577 + .0011 * t, upper = mid + mix(.0042, -.0032, blink) * (1. - pow(abs(t), 2.4)), lower = mid - .0034 * (1. - t * t);
        float open = abs(t) < 1. ? min(upper - f.y, f.y - lower) : -.01;
        if (eye < .5 && front > .5 && open > 0.) discard;
        float lash = front * smoothstep(-.0013, -.0003, abs(t) < 1.06 ? min(upper - f.y, f.y - mid + .001) : -.01);
        float lidline = front * smoothstep(.0009, .0002, abs(f.y - upper - .0032)) * smoothstep(1., .7, abs(t));
        // Strands run back over the crown and down the sides.
        float strand = noise3(vec3(vHead.x * 900., vHead.y * 260., vHead.z * 190.));
        float hair = smoothstep(-.004, .004, vMark.x + (strand - .5) * .011) * mix(.93, 1., smoothstep(.12, .2, f.y));
        float arch = .1772 + .0052 * sin(clamp((f.x - .01) / .036, 0., 1.) * 2.3);
        float brow = front * smoothstep(.0042, .0018, abs(f.y - arch) + (noise3(vec3(vHead.xy * vec2(1500., 420.) + f.x * 500., 1.)) - .5) * .0024)
          * smoothstep(.008, .013, f.x) * smoothstep(.049, .041, f.x);
        float bow = .0962 - .0012 * spot(f, vec2(0, .0962), vec2(.0035, .01)) - f.x * f.x * 11.;
        float lips = front * smoothstep(.0008, -.0008, f.y - bow) * smoothstep(-.0008, .0008, f.y - (.0795 + f.x * f.x * 17.)) * smoothstep(.0245, .021, f.x);
        float beard = smoothstep(.112, .098, f.y - smoothstep(.03, .066, f.x) * .022) * smoothstep(.03, .05, f.y) * smoothstep(.045, .005, vHead.z) * (1. - lips) * step(-.9, vMark.x);
        float dots = smoothstep(.45, .8, noise3(vHead * 1900.));
        float pores = noise3(vHead * 1500.), blotch = noise3(vHead * 70.) * .6 + noise3(vHead * 190.) * .4;
        vec3 skin = ${SKIN} * (.86 + .26 * blotch) * (.95 + .1 * pores);
        skin = mix(skin, vec3(.42, .13, .08), .4 * front * (spot(f, vec2(0, .117), vec2(.013, .01)) + .6 * spot(f, vec2(.042, .128), vec2(.016, .014))));
        skin = mix(skin, vec3(.42, .13, .08), .3 * smoothstep(.069, .078, f.x) * step(vMark.x, -.5));
        skin = mix(skin, vec3(.045, .03, .025), beard * (.1 + .3 * dots));
        skin = mix(skin, vec3(.27, .075, .06) * (.85 + .3 * noise3(vHead * vec3(900., 120., 120.))), lips * .8);
        skin *= 1. - .5 * smoothstep(1.45, 1.9, -vMark.x) - .2 * spot(vec2(-vMark.x, 0.), vec2(1.33, 0.), vec2(.06, 1.));
        // Shade the light cannot give at this size: mouth line, nostrils, sockets.
        float line = front * smoothstep(.0011, .0002, abs(f.y - .0888 - f.x * f.x * 1.5)) * smoothstep(.026, .021, f.x);
        float nostril = front * smoothstep(1., .5, length((f - vec2(.0072, .1082)) / vec2(.0042, .0022)));
        skin *= (1. - .8 * line) * (1. - .85 * nostril) * (1. - .35 * front * spot(f, vec2(.021, .161), vec2(.008, .009)));
        skin = mix(skin * (1. - .4 * lidline), vec3(.016, .011, .009), max(brow * .88, lash * .9));
        skin = mix(skin, mix(vec3(.007, .005, .004), vec3(.026, .016, .011), strand * strand), hair);
        float d = length(f - vec2(.0302, .1577)), fibre = noise3(vec3(atan(f.y - .1577, f.x - .0302) * 9., d * 300., 2.));
        vec3 iris = mix(vec3(.02, .009, .004), vec3(.13, .055, .02), fibre * smoothstep(.0022, .0045, d));
        vec3 white = mix(vec3(.44, .39, .36), vec3(.42, .2, .16), smoothstep(.008, .013, d) * .6);
        vec3 ball = mix(mix(vec3(.002), iris, smoothstep(.0021, .0025, d)), white, smoothstep(.0052, .006, d)) * mix(.4, 1., smoothstep(0., .0022, upper - f.y)) * mix(.65, 1., smoothstep(0., .001, f.y - lower));
        diffuseColor.rgb = mix(skin, ball, eye);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = mix(mix(mix(.56 + .16 * pores - .1 * front * spot(f, vec2(0, .14), vec2(.012, .04)), .4, lips), .85, max(hair, brow)), .06, eye);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float high = (pores * .00012 + blotch * .00025 + lips * .0003 * noise3(vHead * vec3(900., 120., 120.))) * (1. - hair) + hair * strand * .0009 + brow * .0004;
        vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px);
        float area = dot(px, r1);
        vec3 grade = sign(area) * (dFdx(high) * r1 + dFdy(high) * r2);
        normal = normalize(abs(area) * normal - grade * (1. - eye));`);
  };
  return m;
}

/** The person inside the armour; only seen until the helmet closes. */
export function createPilot() {
  const blink = { value: 0 };
  const pilot = new THREE.Mesh(mergeGeometries([skull(), ...[-1, 1].flatMap((s) => [ball(s), ear(s)])]), material(blink));
  // A blink of 0.18 s every 2.6 s.
  pilot.onBeforeRender = () => { blink.value = Math.max(0, 1 - Math.abs((performance.now() % 2600) - 90) / 90); };
  pilot.name = 'Piloto';
  pilot.castShadow = true;
  return pilot;
}
