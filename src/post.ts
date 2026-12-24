import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const vertexShader = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const f = (n: number) => n.toFixed(4);
const REACH = 1.8, SAMPLES = 10, FADE = 180;
const DEPTH = /* glsl */`
uniform sampler2D tDepth; uniform vec2 uClip, uTan;
float depthAt(vec2 uv) { return uClip.x * uClip.y / (uClip.y - texture2D(tDepth, uv).r * (uClip.y - uClip.x)); }`;

/** Late afternoon: motion blur and light streaming from the sun. */
export type Evening = { sun: THREE.Vector3; focus: THREE.Vector3 };
const EVENING = /* glsl */`
uniform mat4 uBefore; uniform float uSpeed; uniform vec4 uHero; uniform vec3 uSun;
float heroAt(vec2 uv) { return 1. - smoothstep(.75, 1.15, length((uv - uHero.xy) / uHero.zw)); }
/** The frame smeared along the way each point moved since the last one. The hero moves with the camera and stays sharp. */
vec3 frameAt(vec2 uv, float d) {
  vec4 was = uBefore * vec4(vec3((uv * 2. - 1.) * uTan, -1.) * d, 1.);
  vec2 move = was.w > 0. ? (uv - (was.xy / was.w * .5 + .5)) * uSpeed * (1. - heroAt(uv)) : vec2(0.);
  move *= min(1., .035 / max(length(move), 1e-5));
  vec3 sum = texture2D(tFrame, uv).rgb; float n = 1.;
  if (length(move / uPixel) < 1.) return sum;
  float turn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  for (int i = 0; i < 9; i++) {
    vec2 at = clamp(uv + move * ((float(i) + turn) / 8. - .5), uPixel, 1. - uPixel); float w = 1. - heroAt(at);
    sum += min(texture2D(tFrame, at).rgb, vec3(12.)) * w; n += w;
  }
  return sum / n;
}
/** Light streaming from the sun past whatever stands before it. */
vec3 shafts(vec2 uv) {
  if (uSun.z <= 0.) return vec3(0.);
  vec2 way = (uSun.xy - uv) / 20.; vec3 sum = vec3(0.); float left = 1.;
  float turn = fract(sin(dot(gl_FragCoord.xy, vec2(39.3468, 11.135))) * 24634.6345);
  for (int i = 0; i < 20; i++) { vec2 at = uv + way * (float(i) + turn); left *= .93; sum += max(textureLod(tBright, clamp(at, 0., 1.), 1.).rgb - .9, 0.) * left; }
  return sum / 20. * uSun.z;
}`;

/** HDR frame, then contact shadows from depth, light bleeding from bright parts, and the final tone curve. */
export function createPost(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, bloom = 0.1, reach = REACH, evening?: Evening) {
  const depth = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
  const frame = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: depth });
  const shade = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false });
  const bright = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const clip = { value: new THREE.Vector2() }, tan = { value: new THREE.Vector2() }, pixel = { value: new THREE.Vector2() }, time = { value: 0 }, under = { value: 0 };
  const shared = { tDepth: { value: depth }, uClip: clip, uTan: tan, uPixel: pixel };
  const motion = { uBefore: { value: new THREE.Matrix4() }, uSpeed: { value: 0 }, uHero: { value: new THREE.Vector4() }, uSun: { value: new THREE.Vector3() } };
  const pass = (uniforms: Record<string, THREE.IUniform>, fragmentShader: string) =>
    new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false }));

  const occlusion = pass(shared, /* glsl */`${DEPTH}
uniform vec2 uPixel; varying vec2 vUv;
vec3 at(vec2 uv) { uv = (floor(uv / uPixel) + .5) * uPixel; return vec3((uv * 2. - 1.) * uTan, -1.) * depthAt(uv); }
void main() {
  // This half-size pass falls between two pixels of the depth; without picking one, rounding stripes flat ground.
  vec2 mid = (floor(vUv / uPixel + .25) + .5) * uPixel;
  vec3 p = at(mid); float d = -p.z;
  if (d > ${f(FADE)}) { gl_FragColor = vec4(1., d, 0., 1.); return; }
  // Normal from the nearer neighbour on each axis, so edges keep the surface they belong to.
  vec2 e = uPixel;
  vec3 l = p - at(mid - vec2(e.x, 0.)), r = at(mid + vec2(e.x, 0.)) - p, b = p - at(mid - vec2(0., e.y)), t = at(mid + vec2(0., e.y)) - p;
  vec3 n = normalize(cross(vUv.x > e.x * 2. && (abs(l.z) < abs(r.z) || vUv.x > 1. - e.x * 2.) ? l : r, vUv.y > e.y * 2. && (abs(b.z) < abs(t.z) || vUv.y > 1. - e.y * 2.) ? b : t));
  vec2 cell = mod(floor(gl_FragCoord.xy), 4.);
  float turn = mod(cell.x * 5. + cell.y * 7. + cell.x * cell.y * 3., 16.) / 16., sum = 0.;
  float reach = min(${f(reach)} / (d * uTan.y) * .5, .16);
  for (int i = 0; i < ${SAMPLES}; i++) {
    float k = (float(i) + turn + .2) / ${f(SAMPLES)}, a = (float(i) * 2.4) + turn * 6.2832;
    vec2 to = vUv + vec2(cos(a) * uTan.y / uTan.x, sin(a)) * reach * k;
    if (to != clamp(to, uPixel, 1. - uPixel)) continue; // off screen there is no depth to read
    vec3 v = (at(to) - p) * ${f(REACH / reach)};
    float vv = dot(v, v);
    sum += max(0., dot(v, n) - .012 * d * .3 * ${f(REACH / reach)} - .02) / (vv + .08) * smoothstep(${f(REACH * REACH * 1.6)}, 0., vv);
  }
  float open = 1. - clamp(sum * ${f(1.5 / SAMPLES)}, 0., .8);
  gl_FragColor = vec4(mix(open, 1., smoothstep(${f(FADE * 0.5)}, ${f(FADE)}, d)), d, 0., 1.);
}`);
  const brightPass = pass({ tFrame: { value: frame.texture }, uPixel: pixel }, /* glsl */`
uniform sampler2D tFrame; uniform vec2 uPixel; varying vec2 vUv;
// Limits single sparkling pixels, and stops an invalid one from spreading over the whole picture.
vec3 tap(vec2 o) { vec3 c = texture2D(tFrame, vUv + o * uPixel).rgb; float m = max(c.r, max(c.g, c.b)); return m >= 0. ? min(c, vec3(12.)) / (1. + m * .25) : vec3(0.); }
void main() { gl_FragColor = vec4((tap(vec2(-1.)) + tap(vec2(1., -1.)) + tap(vec2(-1., 1.)) + tap(vec2(1.))) * .25, 1.); }`);
  const finish = pass({ ...shared, tFrame: { value: frame.texture }, tShade: { value: shade.texture }, tBright: { value: bright.texture }, uTime: time, uUnder: under, ...(evening && motion) }, /* glsl */`${DEPTH}
uniform sampler2D tFrame, tShade, tBright; uniform vec2 uPixel; uniform float uTime, uUnder; varying vec2 vUv;${evening ? EVENING : ''}
vec3 glow(float level) {
  vec2 o = exp2(level) * 4. * uPixel * .75;
  return (textureLod(tBright, vUv + o, level).rgb + textureLod(tBright, vUv - o, level).rgb
    + textureLod(tBright, vUv + vec2(o.x, -o.y), level).rgb + textureLod(tBright, vUv + vec2(-o.x, o.y), level).rgb) * .25;
}
void main() {
  float d = depthAt(vUv), sum = 0., total = 1e-4;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { // spans the 4 x 4 pattern of the pass above
    vec2 s = texture2D(tShade, vUv + (vec2(x, y) * 2. - 3.) * uPixel).rg;
    float w = 1. / (.02 + abs(s.g - d) / d); sum += s.r * w; total += w;
  }
  // Under water the picture sways a little.
  vec2 uv = vUv + uUnder * .004 * vec2(sin(vUv.y * 31. + uTime * 2.3), cos(vUv.x * 27. + uTime * 1.9));
  vec3 c = ${evening ? 'frameAt(uv, d)' : 'texture2D(tFrame, uv).rgb'};
  // Direct sun fills corners that the sky cannot reach.
  float open = sum / total, light = dot(c, vec3(.3, .6, .1));
  c *= mix(vec3(open), vec3(1.), .55 * smoothstep(.35, 1.1, light));
  c = mix(c, glow(1.) * .4 + glow(2.) * .3 + glow(3.) * .2 + glow(4.) * .1, ${f(bloom)});
  ${evening ? /* glsl */`c += shafts(vUv) * vec3(1., .74, .45) * .4;
  // Cool shadows, warm lights, a little more colour.
  float lum = dot(c, vec3(.3, .6, .1));
  c = max(mix(vec3(lum), c, 1.1), 0.) * mix(vec3(.86, .93, 1.1), vec3(1.06, 1., .92), smoothstep(.02, .5, lum));` : ''}
  // Murky green water swallows everything a few metres away.
  c = mix(c, mix(vec3(.05, .16, .15), c * vec3(.45, .85, .8), exp(-d * .07)), uUnder);
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec2 q = vUv - .5;
  float grain = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5;
  gl_FragColor.rgb = gl_FragColor.rgb * (1. - .38 * dot(q, q)) + grain * .014;
}`);

  const size = new THREE.Vector2(), view = new THREE.Matrix4(), before = new THREE.Matrix4(), spot = new THREE.Vector3();
  let last = 0, mode: 'full' | 'light' | 'none' = 'full';
  const white = new THREE.Color(1, 1, 1);
  const follow = ({ sun, focus }: Evening, now: number) => {
    camera.updateMatrixWorld();
    view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    motion.uBefore.value.multiplyMatrices(before, camera.matrixWorld);
    // The same smear at any frame rate; none after a pause or on the first frame.
    motion.uSpeed.value = last && now - last < 200 ? 14 / Math.max(now - last, 4) : 0;
    spot.copy(focus).y += 1;
    const far = spot.distanceTo(camera.position);
    spot.applyMatrix4(view);
    motion.uHero.value.set(spot.x * 0.5 + 0.5, spot.y * 0.5 + 0.5, 1.05 / (far * tan.value.x) * 0.5, 1.35 / (far * tan.value.y) * 0.5);
    spot.copy(sun).multiplyScalar(2000).add(camera.position).applyMatrix4(camera.matrixWorldInverse);
    const ahead = THREE.MathUtils.smoothstep(-spot.z / 2000, 0.25, 0.7);
    spot.applyMatrix4(camera.projectionMatrix);
    motion.uSun.value.set(spot.x * 0.5 + 0.5, spot.y * 0.5 + 0.5, ahead);
    before.copy(view);
    last = now;
  };
  return {
    /** 0..1: the camera is under water. */
    under,
    /** 'light' leaves out edge smoothing, contact shadows, motion blur and sun shafts. 'none' draws straight to the screen,
     *  except under water, which only this pass can show. Call resize afterwards. */
    quality(to: typeof mode) {
      mode = to;
      const samples = to === 'full' ? 4 : 0;
      if (frame.samples !== samples) { frame.samples = samples; frame.dispose(); }
    },
    resize() {
      renderer.getDrawingBufferSize(size);
      frame.setSize(size.x, size.y);
      if (mode === 'full') shade.setSize(size.x >> 1 || 1, size.y >> 1 || 1);
      else {
        // One open pixel stands for the whole contact-shadow pass.
        shade.setSize(1, 1);
        const before = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha();
        renderer.setRenderTarget(shade);
        renderer.setClearColor(white, 1);
        renderer.clear();
        renderer.setClearColor(before, alpha);
        renderer.setRenderTarget(null);
      }
      bright.setSize(size.x >> 2 || 1, size.y >> 2 || 1);
      pixel.value.set(1 / size.x, 1 / size.y);
    },
    render(now: number) {
      time.value = now / 1000;
      clip.value.set(camera.near, camera.far);
      tan.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5]);
      if (mode === 'none' && under.value < 0.01) {
        last = 0;
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
        return;
      }
      if (evening) follow(evening, now);
      if (mode !== 'full') { motion.uSpeed.value = 0; motion.uSun.value.z = 0; }
      renderer.setRenderTarget(frame);
      renderer.render(scene, camera);
      if (mode === 'full') {
        renderer.setRenderTarget(shade);
        occlusion.render(renderer);
      }
      renderer.setRenderTarget(bright);
      brightPass.render(renderer);
      renderer.setRenderTarget(null);
      finish.render(renderer);
    },
  };
}
