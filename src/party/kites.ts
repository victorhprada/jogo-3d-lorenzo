// The kite festival: paper kites held from the streets and the roofs, and the loose ones of the mission.
// The graphics card sways every kite, tail and string by itself, so a sky full of them costs two draws.
import * as THREE from 'three';
import type { World } from '../contracts.ts';
import { INNER } from '../city/layout.ts';
import { FOG } from '../city/materials.ts';
import { bounds, contains } from '../city/polygon.ts';

/** In the sky, and those that may fly behind the hero. */
const SKY = 320, ROW = 6, TAIL = 18, KNOTS = 10;
const WIND = new THREE.Vector3(0.86, 0, 0.5).normalize();
/** Two colours of tissue paper for each kite. */
const PAPERS = [[0xff2f3e, 0xffd21f], [0x1f7bff, 0xffffff], [0x12b84a, 0xffd21f], [0xff7a12, 0x7a2cff], [0xff3f9e, 0x18d0e0], [0xffd21f, 0x1f4fd8], [0xffffff, 0xff2f3e], [0x7a2cff, 0x8dff4a]];
const LOOSE = [0xff2f7a, 0xffe03a];
const between = (a: number, b: number) => a + Math.random() * (b - a);

/** Flat, in a box of about 2: the paper with its fold, then the tail, a ribbon that goes down. part: 0 on the paper, up to 1 at the end of the tail. */
function outline() {
  const at: number[] = [], part: number[] = [], put = (x: number, y: number, z: number, p: number) => { at.push(x, y, z); part.push(p); };
  const middle = [0, 0.25, 0.16], rim = [[0, 1, 0], [0.8, 0.25, 0], [0, -1, 0], [-0.8, 0.25, 0]];
  rim.forEach((a, i) => { for (const [x, y, z] of [middle, a, rim[(i + 1) % 4]]) put(x, y, z, 0); });
  for (let i = 0; i < TAIL; i++) {
    // Bows of paper tied along the ribbon.
    const y = (k: number) => -1 - k * 0.24, w = (k: number) => (k % 2 ? 0.17 : 0.05);
    for (const [k, s] of [[i, -1], [i, 1], [i + 1, 1], [i, -1], [i + 1, 1], [i + 1, -1]]) put(s * w(k), y(k), 0, Math.max(k, 0.01) / TAIL);
  }
  return { at, part };
}
/** Where a kite is now. aRest: its place. aLook: a random phase, its size, how much it sways and its pattern. */
const SWAY = /* glsl */`uniform float uNow;
attribute vec3 aRest, aHand; attribute vec4 aLook;
const vec3 W = vec3(${WIND.toArray().map((n) => n.toFixed(4)).join(',')}), A = vec3(-W.z, 0., W.x);
vec3 swing() { float a = aLook.x; return vec3(sin(uNow * .6 + a), sin(uNow * .97 + a * 2.3), sin(uNow * .41 + a * 1.7)); }
vec3 kite() { vec3 s = swing(); return aRest + aLook.z * (A * (s.x * 5. + s.z * 3.) + vec3(0., s.y * 3., 0.)); }`;

export function createKites(scene: THREE.Scene, world: Pick<World, 'groundHeight' | 'raycast'>, calm = false) {
  const total = SKY + 1 + ROW, rest = new Float32Array(total * 3), hand = new Float32Array(total * 3), look = new Float32Array(total * 4), one = new Float32Array(total * 3), two = new Float32Array(total * 3);
  const color = new THREE.Color(), dye = (i: number, [a, b]: number[]) => { color.setHex(a).toArray(one, i * 3); color.setHex(b).toArray(two, i * 3); };
  const [x0, z0, x1, z1] = bounds(INNER), from = new THREE.Vector3(), to = new THREE.Vector3();
  let held = 0;
  for (let tries = 0; tries < SKY * 40 && held < SKY; tries++) {
    const x = between(x0, x1), z = between(z0, z1);
    if (!contains(INNER, x, z)) continue;
    const length = between(45, 115), climb = between(0.55, 0.9);
    from.set(x, world.groundHeight(x, z, 500) + 1.4, z);
    to.copy(WIND).multiplyScalar(Math.sqrt(1 - climb * climb)).setY(climb).normalize();
    if (from.y > 90 || world.raycast(from, to, length + 14)) continue; // no string through a building
    from.toArray(hand, held * 3);
    from.addScaledVector(to, length).toArray(rest, held * 3);
    look.set([Math.random() * 6.28, between(2.6, 4.2), 1, Math.floor(Math.random() * 4)], held * 4);
    dye(held++, PAPERS[Math.floor(Math.random() * PAPERS.length)]);
  }
  for (let i = SKY; i < total; i++) { look.set([i * 1.3, 0, i === SKY ? 0.15 : 0.04, i === SKY ? 3 : i % 4], i * 4); dye(i, i === SKY ? LOOSE : PAPERS[i % PAPERS.length]); }

  const each = { aRest: new THREE.InstancedBufferAttribute(rest, 3), aHand: new THREE.InstancedBufferAttribute(hand, 3), aLook: new THREE.InstancedBufferAttribute(look, 4), aOne: new THREE.InstancedBufferAttribute(one, 3), aTwo: new THREE.InstancedBufferAttribute(two, 3) };
  const uniforms = { uNow: { value: 0 }, uFog: { value: FOG.color }, uThick: { value: FOG.density } };
  const mist = /* glsl */`uniform vec3 uFog; uniform float uThick; varying float vFar; vec3 mist(vec3 c) { float d = vFar * uThick; return mix(uFog, c, exp(-d * d)); }`;
  const shape = (at: number[], count: number) => {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    for (const [name, values] of Object.entries(each)) geometry.setAttribute(name, values);
    geometry.instanceCount = count;
    return geometry;
  };
  const { at, part } = outline(), paper = shape(at, total);
  paper.setAttribute('part', new THREE.Float32BufferAttribute(part, 1));
  const kites = new THREE.Mesh(paper, new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide,
    vertexShader: /* glsl */`${SWAY}
attribute float part; attribute vec3 aOne, aTwo; varying vec3 vOne, vTwo; varying vec2 vAt; varying float vPart, vKind, vFar, vFold;
void main() {
  vec3 s = swing(); float roll = s.x * .4 * min(aLook.z * 4., 1.), c = cos(roll), n = sin(roll);
  // It leans back on the wind and rolls from side to side.
  vec3 up = normalize(vec3(0., .8, 0.) + W * .6), back = cross(A, up), p = position;
  if (aLook.z < .1 && part > 0.) p.y = -1. + (p.y + 1.) * .5; // the row behind the hero has short tails
  float late = part * part * step(.001, part);
  vec2 q = part > 0. ? vec2(p.x + p.y * n * .4, p.y) : vec2(c * p.x - n * p.y, n * p.x + c * p.y);
  if (part > 0.) q.x += (sin(p.y * 1.7 + uNow * 4.2 + aLook.x) * .42 + sin(p.y * .8 + uNow * 2.3) * .3) * min(part * 3., 1.);
  vec3 rest = kite(); float size = aLook.y * (1. + step(.5, aLook.z) * clamp((distance(rest, cameraPosition) - 90.) / 260., 0., 1.4)); // far ones are drawn larger, or the sky would look empty
  vec3 at = rest + size * (A * q.x + up * q.y + back * p.z + W * late * 2.4 - vec3(0., late * .6, 0.));
  vOne = aOne; vTwo = aTwo; vAt = p.xy; vPart = part; vKind = aLook.w; vFold = p.x;
  vFar = distance(at, cameraPosition);
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.);
}`,
    fragmentShader: /* glsl */`${mist}
varying vec3 vOne, vTwo; varying vec2 vAt; varying float vPart, vKind, vFold;
void main() {
  float k = vKind < .5 ? step(0., vAt.x) : vKind < 1.5 ? step(0., vAt.x * (vAt.y - .25)) : vKind < 2.5 ? step(.5, fract(vAt.y * 1.5)) : step(.55, abs(vAt.x) / .8 + abs(vAt.y - .25) / (vAt.y > .25 ? .75 : 1.25));
  if (vPart > 0.) k = step(.5, fract(vPart * ${TAIL}. * .25));
  vec3 c = mix(vOne, vTwo, k) * (vFold > 0. ? 1. : .78); // thin paper with the sun behind it, a little darker on one side of the fold
  float stick = vPart > 0. ? 1. : smoothstep(.015, .04, min(abs(vAt.x), abs(vAt.y - .25)));
  gl_FragColor = vec4(mist(c * mix(.45, 1., stick) * .95), 1.);
  #include <colorspace_fragment>
}`,
  }));
  const strings = new THREE.LineSegments(shape(Array.from({ length: KNOTS }, (_, i) => [i / KNOTS, 0, 0, (i + 1) / KNOTS, 0, 0]).flat(), held), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`${SWAY} varying float vFar;
void main() { float u = position.x; vec3 at = mix(aHand, kite(), u); at.y -= sin(u * 3.1416) * distance(aHand, aRest) * .07; vFar = distance(at, cameraPosition); gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.); }`,
    fragmentShader: /* glsl */`varying float vFar; void main() { gl_FragColor = vec4(vec3(.95), .5 * smoothstep(260., 40., vFar)); }`,
  }));
  kites.frustumCulled = strings.frustumCulled = false;
  scene.add(kites, strings);

  const last = new THREE.Vector3(), row = Array.from({ length: ROW }, () => new THREE.Vector3());
  let shown = 0;
  return {
    /** How many are held from the ground. */
    held,
    /** loose: the kite to catch, if any. caught: how many fly behind the hero. */
    update(dt: number, hero: THREE.Vector3, loose: THREE.Vector3 | null, caught: number) {
      uniforms.uNow.value += dt * (calm ? 0.25 : 1);
      look[SKY * 4 + 1] = loose ? 4.4 : 0;
      loose?.toArray(rest, SKY * 3);
      last.copy(hero).y += 2.2;
      for (let i = 0; i < ROW; i++) {
        const p = row[i];
        if (i >= shown) p.copy(last); // a new one comes from the hand that caught it
        // Each one is pulled by the one before, and the wind keeps the row up.
        p.addScaledVector(WIND, 3 * dt).y += 9 * dt;
        to.subVectors(p, last).clampLength(0, i ? 2.6 : 3);
        p.copy(last).add(to);
        look[(SKY + 1 + i) * 4 + 1] = i < caught ? 0.8 : 0;
        p.toArray(rest, (SKY + 1 + i) * 3);
        last.copy(p);
      }
      shown = caught;
      each.aRest.needsUpdate = each.aLook.needsUpdate = true;
    },
  };
}
