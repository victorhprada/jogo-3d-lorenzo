// The other way to print a scene (see engraving.ts): a block of wood, as on the covers of the cordel booklets of the Northeast of Brazil.
// Solid black, cuts of paper that follow the shape of things and widen in the light, flat colour on what is vivid, and a sun or a moon with rays.
import * as THREE from 'three';

/** sun: its place on the picture, -1 to 1, and its radius. night: a black sky and a pale moon. dark: the sun of an eclipse, black with a ring of light. rays: how many. */
export interface Cut { sun: [x: number, y: number, r: number]; night?: boolean; dark?: boolean; rays?: number }

export function cutUniforms({ sun, night = false, dark = false, rays = 34 }: Cut, camera: THREE.PerspectiveCamera) {
  camera.updateMatrixWorld(true);
  return { sun: { value: new THREE.Vector3(...sun) }, night: { value: night ? 1 : 0 }, eclipsed: { value: dark ? 1 : 0 }, rays: { value: rays }, unproject: { value: camera.projectionMatrixInverse.clone() }, world: { value: camera.matrixWorld.clone() } };
}

export const WOODCUT = /* glsl */`
uniform sampler2D image, depth; uniform vec2 size, range; uniform vec3 sun; uniform float night, eclipsed, rays; uniform mat4 unproject, world; varying vec2 at;
const vec3 INK = vec3(.075, .07, .1), SUN = vec3(1., .73, .16);
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
vec3 place(vec2 p) { vec4 v = unproject * vec4(vec3(p, texture2D(depth, p).x) * 2. - 1., 1.); return v.xyz / v.w; }
vec3 facing(vec2 p, vec2 o) {
  vec3 m = place(p), a = place(p + vec2(o.x, 0)) - m, b = m - place(p - vec2(o.x, 0)), c = place(p + vec2(0, o.y)) - m, d = m - place(p - vec2(0, o.y));
  return normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d));
}
float tone(vec3 c) { return pow(clamp(dot(c, vec3(.3, .59, .11)) * 1.15, 0., 1.), 1. / 2.2); }
/** A cut every 1 of x, wide: how much of it is taken out. 1 on what was cut. */
float cuts(float x, float wide) { float e = fwidth(x) * 1.2; return smoothstep(-e, e, wide - abs(fract(x) - .5) * 2.) * step(.07, wide); }
void main() {
  vec2 px = 1. / size, ratio = vec2(size.x / size.y, 1.);
  vec3 v = place(at);
  // The hand is not a ruler: every edge shakes a little.
  float shake = noise(at * ratio * 90.) - .5;
  if (-v.z > 250.) {
    vec2 to = (at * 2. - 1. - sun.xy) * ratio; float d = length(to) + shake * .006, a = atan(to.y, to.x) / 6.2832 * rays, e = 1.5 / size.y * 2.;
    float disc = smoothstep(e, -e, d - sun.z), gap = smoothstep(-e, e, d - sun.z - .035);
    float out_ = d - sun.z - .035, which = mod(floor(a + .5), 2.), reach = mix(.3, .62, which) + hash(vec2(floor(a + .5), 3.)) * .12;
    float edge = fwidth(to.x) * rays / (6.2832 * max(d, .05)) * 1.5, wedge = abs(fract(a + .5) - .5) + shake * .05;
    if (night > .5) {
      float ray = smoothstep(edge, -edge, wedge - .27 * (1. - out_ / (reach * 1.5))) * gap * step(0., out_);
      vec2 cell = at * ratio * 13., in_ = fract(cell) - .5, spot = vec2(hash(floor(cell)), hash(floor(cell) + 7.)) - .5;
      float star = step(.62, hash(floor(cell) + 21.)) * smoothstep(.09, .06, abs(in_.x - spot.x * .6) + abs(in_.y - spot.y * .6)) * step(reach * 1.5, out_);
      float paper = max(disc, max(ray, star));
      if (eclipsed > .5) { // the moon in front: ink again, inside a ring of fire
        float hole = smoothstep(e, -e, d - sun.z * .86); paper = max(paper - disc, 0.);
        float ring = disc * (1. - hole);
        gl_FragColor = vec4(mix(INK * (1. - paper), SUN, ring), max(1. - paper, ring)); return;
      }
      gl_FragColor = vec4(INK * (1. - paper), 1. - paper);
    } else {
      float ray = smoothstep(edge, -edge, wedge - .3 * (1. - out_ / reach)) * gap * step(0., out_);
      float alpha = max(disc, ray);
      gl_FragColor = vec4(mix(INK, SUN, disc) * alpha, alpha);
    }
    return;
  }
  vec3 raw = vec3(0); for (int i = 0; i < 9; i++) raw += min(texture2D(image, at + vec2(i % 3 - 1, i / 3 - 1) * px * 1.3).rgb, 1.5) / 9.;
  float top = max(raw.r, max(raw.g, raw.b)), low = min(raw.r, min(raw.g, raw.b)), vivid = smoothstep(.45, .55, (top - low) / max(top, .001)) * smoothstep(.02, .06, top);
  float l = mix(tone(raw), pow(clamp(top * 2.4, 0., 1.), 1. / 2.2) * 1.05, vivid) + shake * .05;
  // Cuts run where slanted planes cross the shape, so they bend around arms and wings. Far things get them as far apart as near ones.
  vec3 w = (world * vec4(v, 1.)).xyz, slant = normalize(vec3(.25, 1., 0) + (world * vec4(0, 0, 1, 0)).xyz * .55);
  float step_ = -v.z * 2. / 118. * unproject[1][1], pace = exp2(floor(log2(step_ * 1.4)));
  float taken = l > .74 ? 1. : l < .3 ? 0. : cuts(dot(w, slant) / pace + (noise(at * ratio * 14.) - .5) * .5, smoothstep(.24, .84, l));
  // Lines: where one thing ends, where a surface turns, where its colour changes. Black on the light, paper on the black.
  vec2 o = px * 2.4; vec3 n = facing(at, px * 1.5); float jump = 0., bend = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 q = (i == 0 ? vec2(1, 0) : i == 1 ? vec2(0, 1) : i == 2 ? vec2(.7, .7) : vec2(.7, -.7)) * o; float a = place(at + q).z, b = place(at - q).z;
    jump = max(jump, abs(a + b - 2. * v.z) / -v.z / max(.25, n.z));
    bend = max(bend, 1. - dot(facing(at + q, px * 1.5), facing(at - q, px * 1.5)));
  }
  float border = smoothstep(.012, .022, jump), fold = smoothstep(.22, .4, bend) * .9;
  float around = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .7854; around += tone(min(texture2D(image, at + vec2(cos(a), sin(a)) * px * 9.).rgb, 1.)) / 8.; }
  vec2 rim = min(at, 1. - at) * size; float line = max(border, fold) * step(5., min(rim.x, rim.y)), dark = smoothstep(.5, .4, max(around, l));
  taken = mix(taken, dark, line);
  // What glows blue stays whole: no cut and no line goes over it.
  float glow = smoothstep(.3, .5, raw.b) * step(raw.r * 1.7, raw.b); taken = max(taken, glow); vivid = max(vivid, glow); line *= 1. - glow;
  vec3 hue = pow(raw / max(top, .001), vec3(.75));
  // Cut on colour shows the colour; anywhere else, the paper. A line on black is always paper.
  float colour = vivid * (1. - line * dark), alpha = max(1. - taken, colour);
  gl_FragColor = vec4(mix(INK, hue, taken * colour) * alpha, alpha);
}`;
