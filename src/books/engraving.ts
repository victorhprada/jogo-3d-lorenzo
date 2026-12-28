// Turns a 3D scene into a picture of an old book: ink lines that thicken in the shade, two flat washes, and colour only on what is vivid.
// The paper is left transparent, so that the page of the book shows through.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { cutUniforms, WOODCUT, type Cut } from './woodcut.ts';

export const WIDTH = 800, HEIGHT = 880;
export interface Picture { scene: THREE.Scene; camera: THREE.PerspectiveCamera; /** How much the metal reflects of a studio: the armours are black without it. */ shine?: number;
  /** Cut in wood, as the covers of the cordel booklets of the Northeast of Brazil: see woodcut.ts. */ cut?: Cut }

const SHADER = /* glsl */`
uniform sampler2D image, depth; uniform vec2 size, range; varying vec2 at;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float far(vec2 p) { float z = texture2D(depth, p).x * 2. - 1.; return 2. * range.x * range.y / (range.y + range.x - z * (range.y - range.x)); }
vec3 paint(vec2 p) { vec3 c = texture2D(image, p).rgb; return pow(c / (c + .55) * 1.55, vec3(1. / 2.2)); }
float light(vec2 p) { return dot(paint(p), vec3(.3, .59, .11)); }
/** One set of parallel lines, drawn by a hand that shakes a little: 1 on the ink. dark: how much of the space they fill. */
float lines(vec2 p, float turn, float gap, float dark) {
  p += (vec2(noise(p * .012), noise(p * .012 + 40.)) - .5) * 9.;
  float x = p.x * cos(turn) + p.y * sin(turn), d = abs(fract(x / gap) - .5) * 2.;
  float edge = 1.8 / gap;
  return smoothstep(-edge, edge, dark - d) * step(.06, dark);
}
void main() {
  vec2 px = 1. / size, p = at * 1100. * vec2(size.x / size.y, 1.);
  float l = 0.;
  for (int i = 0; i < 9; i++) l += light(at + vec2(i % 3 - 1, i / 3 - 1) * px * 1.6) / 9.;
  float shade = 1. - clamp(l, 0., 1.);
  float ink = max(lines(p, .6, 9.5, smoothstep(.34, .95, shade) * .95), lines(p, -.75, 9.5, smoothstep(.66, 1., shade) * .9));
  ink = max(ink, smoothstep(.86, .93, shade));
  // Outlines where the depth jumps, and on the folds.
  float z = far(at), jump = 0., bend = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 o = (i == 0 ? vec2(1, 0) : i == 1 ? vec2(0, 1) : i == 2 ? vec2(1, 1) : vec2(1, -1)) * px * 2.2;
    float a = far(at + o), b = far(at - o);
    jump = max(jump, max(abs(a - z), abs(b - z)) / z); bend = max(bend, abs(a + b - 2. * z) / z);
  }
  ink = max(ink, smoothstep(.03, .07, bend) * smoothstep(.03, .06, jump));
  vec3 raw = texture2D(image, at).rgb; float top = max(raw.r, max(raw.g, raw.b)), low = min(raw.r, min(raw.g, raw.b));
  float vivid = smoothstep(.42, .6, (top - low) / max(top, .001)) * smoothstep(.12, .3, top);
  float wash = smoothstep(.36, .39, shade + (noise(p * .02) - .5) * .02) * .2 + smoothstep(.6, .63, shade + (noise(p * .02) - .5) * .02) * .22;
  vec3 tint = vec3(.32, .42, .56), black = vec3(.09, .1, .17);
  float alpha = max(wash, ink);
  vec3 c = mix(tint, black, ink);
  vec3 bright = pow(raw / max(top, .001), vec3(.8)) * mix(.62, 1., smoothstep(.1, .7, top));
  c = mix(c, mix(bright, black, ink * .55), vivid); alpha = max(alpha, vivid);
  gl_FragColor = vec4(c * alpha, alpha);
}`;

/** The canvas is drawn at twice the size of the file, which smooths the fine lines. */
export function engrave({ scene, camera, shine, cut }: Picture) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true }), w = WIDTH * 2, h = HEIGHT * 2;
  renderer.setSize(w, h, false);
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  if (shine) { scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = shine; }
  const target = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(w, h, THREE.FloatType) });
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { image: { value: target.texture }, depth: { value: target.depthTexture }, size: { value: new THREE.Vector2(w, h) }, range: { value: new THREE.Vector2(camera.near, camera.far) }, ...(cut && cutUniforms(cut, camera)) },
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: cut ? WOODCUT : SHADER, blending: THREE.NoBlending,
  })).render(renderer);
  return renderer.domElement;
}
