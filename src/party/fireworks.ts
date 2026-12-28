// Fireworks over the city: a rocket climbs, bursts and falls in sparks. The graphics card moves every spark by itself,
// from where and when its firework was launched, so a sky full of them costs two draws.
import * as THREE from 'three';

const SHELLS = 18, SPARKS = 170, CLIMB = 1.3, LIFE = 3.4;
const COLORS = [0xffb020, 0xff2348, 0x2a8cff, 0x2cff5a, 0xa040ff, 0xffe9b8, 0xff6a14];
const between = (a: number, b: number) => a + Math.random() * (b - a);

/** flash: may light the city up for a moment, which players who asked for less motion are spared. */
export function createFireworks(scene: THREE.Scene, flash = true) {
  // Each spark is a streak: two points of the same path, one a moment behind the other.
  // way: where it flies to. what: its firework, a random number, its place in the tail of the rocket, and which end this is.
  const way: number[] = [], what: number[] = [], v = new THREE.Vector3();
  for (let i = 0; i < SHELLS * SPARKS; i++) {
    v.randomDirection().multiplyScalar(Math.random() < 0.75 ? between(0.9, 1) : between(0.3, 0.6));
    const chance = Math.random();
    for (const end of [0, 1]) { way.push(v.x, v.y, v.z); what.push(Math.floor(i / SPARKS), chance, (i % SPARKS) / SPARKS, end); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(way, 3));
  geometry.setAttribute('what', new THREE.Float32BufferAttribute(what, 4));
  // from: place on the ground and launch time. to: burst and size. tint: colour and shape (0 ball, 1 ring, 2 weeping willow).
  const row = () => Array.from({ length: SHELLS }, () => new THREE.Vector4(0, 0, 0, -99));
  const uniforms = { uNow: { value: 0 }, uTall: { value: 800 }, uFrom: { value: row() }, uTo: { value: row() }, uTint: { value: row() } };
  const head = /* glsl */`uniform float uNow, uTall; uniform vec4 uFrom[${SHELLS}], uTo[${SHELLS}], uTint[${SHELLS}]; varying vec3 vColor;`;
  const base = { uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;
  const f = (n: number) => n.toFixed(2);
  const streaks = new THREE.LineSegments(geometry, new THREE.ShaderMaterial({
    ...base,
    vertexShader: /* glsl */`${head}
attribute vec4 what;
void main() {
  int i = int(what.x + .5); vec4 from = uFrom[i], to = uTo[i], tint = uTint[i];
  float t = uNow - from.w, power = 0.; vec3 p = from.xyz;
  if (t >= 0. && t < ${f(CLIMB)}) {
    // The rocket slows down as it climbs, with a tail behind it.
    float lag = what.z * .3 + what.w * .04, k = max(t - lag, 0.) / ${f(CLIMB)};
    p = mix(from.xyz, to.xyz, 1. - (1. - k) * (1. - k)) + position * lag * 4.;
    power = step(what.z, .35) * (1. - what.z * 2.5) * 1.6;
  } else if (t >= ${f(CLIMB)} && t < ${f(CLIMB + LIFE)}) {
    float willow = step(1.5, tint.w), ring = step(.5, tint.w) * (1. - willow), age = t - ${f(CLIMB)};
    float a = max(age - what.w * mix(.2, .5, willow), 0.), left = 1. - age / ${f(LIFE)};
    vec3 d = position; d.y *= 1. - ring * .88; d = mix(d, normalize(d + 1e-4), ring);
    p = to.xyz + d * to.w * (1. - exp(-a * mix(2.4, 1.6, willow))) - vec3(0., mix(3.2, 6.5, willow) * a * a, 0.);
    power = (left * 1.9 + 1.6 * exp(-age * 5.)) * (1. - .8 * what.w) * (1. - .7 * step(left, .45) * step(.5, fract(what.y * 7. + age * 9.))); // they twinkle before they die
  }
  vColor = tint.rgb * power;
  gl_Position = power > 0. ? projectionMatrix * viewMatrix * vec4(p, 1.) : vec4(2., 2., 2., 1.);
}`,
    fragmentShader: 'varying vec3 vColor; void main() { gl_FragColor = vec4(vColor, 1.);\n#include <colorspace_fragment>\n}',
  }));
  // The glow each burst leaves in the smoke around it.
  const middles = new THREE.BufferGeometry();
  middles.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: SHELLS }, (_, i) => [i, 0, 0]).flat(), 3));
  const glows = new THREE.Points(middles, new THREE.ShaderMaterial({
    ...base,
    vertexShader: /* glsl */`${head}
void main() {
  int i = int(position.x + .5); float a = uNow - uFrom[i].w - ${f(CLIMB)};
  vColor = uTint[i].rgb * (.34 * exp(-a * 1.3) + .8 * exp(-a * 9.));
  gl_Position = a > 0. && a < ${f(LIFE)} ? projectionMatrix * viewMatrix * vec4(uTo[i].xyz, 1.) : vec4(2., 2., 2., 1.);
  gl_PointSize = min(uTo[i].w * (1.2 + 1.6 * (1. - exp(-a * 3.))) * projectionMatrix[1][1] * uTall * .5 / max(gl_Position.w, 1.), 640.);
}`,
    fragmentShader: 'varying vec3 vColor; void main() { float r = 1. - min(1., length(gl_PointCoord - .5) * 2.); gl_FragColor = vec4(vColor * r * r, 1.);\n#include <colorspace_fragment>\n}',
  }));
  const viewport = new THREE.Vector4();
  streaks.frustumCulled = glows.frustumCulled = false;
  glows.onBeforeRender = (renderer) => { uniforms.uTall.value = renderer.getCurrentViewport(viewport).w; glows.material.uniformsNeedUpdate = true; };
  // It stays in the scene from the start: a light that comes later would make every material compile again.
  const light = new THREE.AmbientLight(0xffffff, 0), color = new THREE.Color();
  scene.add(glows, streaks, light);

  let next = 0, now = 0, wait = 0.5, show = 0;
  /** Launches from the ground at (x, y, z) to a burst `high` metres above it. */
  function launch(x: number, y: number, z: number, high = between(90, 150), size = between(46, 80), delay = 0) {
    const i = next, hex = COLORS[Math.floor(Math.random() * COLORS.length)], shape = Math.random();
    next = (next + 1) % SHELLS;
    uniforms.uFrom.value[i].set(x, y, z, now + delay);
    uniforms.uTo.value[i].set(x + between(-14, 14), y + high, z + between(-14, 14), size);
    color.setHex(hex);
    uniforms.uTint.value[i].set(color.r, color.g, color.b, shape < 0.6 ? 0 : shape < 0.8 ? 1 : 2);
  }
  return {
    light, launch,
    /** Fireworks still climbing or burning. */
    get alive() { return uniforms.uFrom.value.filter(({ w }) => now < w + CLIMB + LIFE && w > -99).length; },
    /** Three together, from a place the hero has just lit. */
    salute(at: THREE.Vector3) { for (let k = 0; k < 3; k++) launch(at.x + between(-4, 4), at.y, at.z + between(-4, 4), 55 + k * 24, 26 + k * 9, k * 0.35); },
    /** Fills the sky for some seconds. */
    finale(seconds: number) { show = Math.max(show, seconds); wait = 0; },
    /** centre: the hero, around whom the party goes on. */
    update(dt: number, centre: THREE.Vector3) {
      now += dt;
      uniforms.uNow.value = now;
      show = Math.max(0, show - dt);
      if ((wait -= dt) <= 0) {
        const a = Math.random() * Math.PI * 2, d = between(170, 420);
        launch(centre.x + Math.cos(a) * d, 0, centre.z + Math.sin(a) * d, between(110, 190));
        wait = show ? between(0.18, 0.38) : between(1.4, 3.2);
      }
      if (!flash) return;
      let glow = 0;
      color.setRGB(0, 0, 0);
      uniforms.uFrom.value.forEach(({ w }, i) => {
        const a = now - w - CLIMB;
        if (a < 0 || a > 1.5) return;
        // Soft, and never adding up to a strobe.
        const { x, y, z } = uniforms.uTint.value[i], power = Math.exp(-a * 3) * Math.min(1, a * 12);
        glow += power;
        color.r += x * power; color.g += y * power; color.b += z * power;
      });
      if (glow > 1) color.multiplyScalar(1 / glow);
      light.color.lerp(color, 1 - Math.exp(-8 * dt));
      light.intensity = 0.55;
    },
  };
}
