import * as THREE from 'three';
import type { BeamKind, Input, World } from '../contracts.ts';
import { level } from '../difficulty.ts';
import { createParticles } from './effects.ts';
import type { Rig } from './model.ts';
import { clamp } from './movement.ts';
import type { Motion } from './movement.ts';

/** Seconds a beam burns, and seconds it then needs to recharge. */
export const BEAM_TIME = 5, BEAM_RELOAD = 15;
export const TICK = 0.1;
const RANGE = 320, GROW = 0.12, FADE = 0.25, SEGMENTS = 32, MAX_RAYS = 6;
const KINDS: BeamKind[] = ['chest', 'hands'];
/** width and weave in metres; glow and flash are the sizes of the light at the origin and at the hit. */
interface Look {
  rays: number; width: number; weave: number; hex: number; glow: number; flash: number;
  /** Metres a ray jumps sideways, like lightning. */
  jag: number;
  /** Seconds it burns, recharges, and gathers before it leaves. */
  time: number; reload: number; windup: number;
  /** Per tick, and metres around the ray that are hit too. */
  damage: number; spread: number;
}
export type Style = Record<BeamKind, Look>;
const SUIT_BEAM = { jag: 0, time: BEAM_TIME, reload: BEAM_RELOAD, windup: 0, damage: 1, spread: 0 };
const SUIT: Style = {
  chest: { rays: 1, width: 0.3, weave: 0, hex: 0x1478ff, glow: 1.3, flash: 3.6, ...SUIT_BEAM },
  hands: { rays: 6, width: 0.075, weave: 0.13, hex: 0xff0a06, glow: 0.6, flash: 2.6, ...SUIT_BEAM },
};
const rand = (n: number) => (Math.random() - 0.5) * 2 * n;

/** Up to six rays in one mesh, bent and turned to the camera in the vertex shader. */
function createRays(scene: THREE.Scene) {
  const at: number[] = [], index: number[] = []; // along, side, ray
  for (let ray = 0; ray < MAX_RAYS; ray++) for (let i = 0; i <= SEGMENTS; i++) {
    const a = at.length / 3;
    at.push(i / SEGMENTS, -1, ray, i / SEGMENTS, 1, ray);
    if (i < SEGMENTS) index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const geo = new THREE.BufferGeometry().setIndex(index).setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  const uniforms = {
    from: { value: [new THREE.Vector3(), new THREE.Vector3()] }, to: { value: new THREE.Vector3() }, tint: { value: new THREE.Color() },
    width: { value: 0 }, weave: { value: 0 }, jag: { value: 0 }, reach: { value: 0 }, power: { value: 0 }, time: { value: 0 },
  };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms,
    // Points are denser near the hero. Width grows a little with depth, so the far end does not break into pixels.
    vertexShader: `uniform vec3 from[2], to; uniform float width, weave, jag, reach, time; varying float vSide;
      float hash(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.5) * 2.0 - 1.0; }
      void main() { vSide = position.y; float ray = position.z;
        vec3 start = from[int(mod(ray, 2.0))], d = to - start; float full = max(length(d), 1e-3), s = full * reach * pow(position.x, 3.0); d /= full;
        vec3 u = normalize(cross(d, abs(d.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), v = cross(u, d);
        float a = ray * 1.05 + (mod(ray, 2.0) * 2.0 - 1.0) * (2.2 * log(1.0 + s) - time * 5.0);
        float bend = weave * smoothstep(0.0, 2.5, s) * smoothstep(0.0, 5.0, full - s);
        vec3 step = vec3(floor(position.x * 32.0 + 0.5), ray, floor(time * 24.0));
        vec2 kink = vec2(hash(step), hash(step + 7.0)) * jag * smoothstep(0.0, 9.0, s) * smoothstep(0.0, 4.0, full - s);
        vec4 p = viewMatrix * vec4(start + d * s + (u * cos(a) + v * sin(a)) * bend + u * kink.x + v * kink.y, 1.0);
        vec3 n = cross((viewMatrix * vec4(d, 0.0)).xyz, p.xyz);
        p.xyz += n / max(length(n), 1e-5) * position.y * width * (1.0 - 0.015 * p.z); gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform vec3 tint; uniform float power; varying float vSide;
      void main() { float x = abs(vSide), core = smoothstep(0.42, 0.18, x), glow = (1.0 - x) * (1.0 - x);
        gl_FragColor = vec4((tint * glow * 3.5 + (tint * 0.6 + 0.8) * core * 2.5) * power, min(glow + core, 1.0) * 0.8 * min(power, 1.0)); }`,
    // Covers part of what is behind: pure additive colour washes out to white against the bright sky.
    premultipliedAlpha: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  }));
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  return { mesh, uniforms };
}

export function createBeams(scene: THREE.Scene, rig: Rig, style = SUIT, source = (kind: BeamKind, from: THREE.Vector3[]) => {
  if (kind === 'chest') for (const p of from) p.set(0, 0.255, -0.253).applyMatrix4(rig.chest.matrixWorld);
  else from.forEach((p, i) => p.setFromMatrixPosition(rig.sides[i].muzzle.matrixWorld));
}) {
  const { mesh, uniforms } = createRays(scene), particles = createParticles(scene, 120), from = uniforms.from.value, to = uniforms.to.value;
  const eye = new THREE.Vector3(), origin = new THREE.Vector3(), dir = new THREE.Vector3(), side = new THREE.Vector3(), beside = new THREE.Vector3();
  let shown: BeamKind = 'chest', power = 0, tick = 0, wait = 0;
  const beams = {
    active: null as BeamKind | null,
    charge: { chest: 1, hands: 1 } as Record<BeamKind, number>,
    reload: {
      get chest() { return style.chest.reload * level.recharge; },
      get hands() { return style.hands.reload * level.recharge; },
    },
    step(dt: number, input: Input) {
      const { charge } = beams;
      for (const kind of KINDS) charge[kind] = clamp(charge[kind] + (beams.active === kind ? -dt / style[kind].time : dt / beams.reload[kind]), 0, 1);
      if (beams.active && charge[beams.active] < 1e-9) { charge[beams.active] = 0; beams.active = null; }
      for (const kind of KINDS) {
        if (beams.active || charge[kind] < 1 || !(kind === 'chest' ? input.chestBeam : input.handBeam)) continue;
        beams.active = shown = kind;
        power = tick = uniforms.reach.value = 0;
        wait = style[kind].windup;
      }
    },
    draw(m: Motion, dt: number, aim: THREE.Vector3, world: World) {
      if (beams.active && wait > 0) {
        wait -= dt;
        source(shown, from);
        const { hex, glow } = style[shown], near = glow * (1 - Math.max(wait, 0) / style[shown].windup);
        for (const p of from) particles.emit(p.x, p.y, p.z, m.velocity.x, m.velocity.y, m.velocity.z, dt * 3, near, hex, 0);
        mesh.visible = false;
        return particles.update(dt);
      }
      power = clamp(power + (beams.active ? dt / GROW : -dt / FADE), 0, 1);
      mesh.visible = power > 0;
      if (mesh.visible) {
        const look = style[shown];
        source(shown, from);
        origin.addVectors(from[0], from[1]).multiplyScalar(0.5);
        // Same shoulder point as the bolts in effects.ts, so the beam meets the crosshair.
        eye.set(Math.cos(m.aimYaw) * 0.7, 1.9, -Math.sin(m.aimYaw) * 0.7).add(m.position);
        const seen = world.raycast(eye, aim, RANGE);
        to.copy(aim).multiplyScalar(seen ? Math.max(seen.distance, 2) : RANGE).add(eye);
        dir.subVectors(to, origin).normalize();
        const hit = world.raycast(origin, dir, RANGE);
        to.copy(origin).addScaledVector(dir, hit ? hit.distance : RANGE);

        const time = (uniforms.time.value += dt), flicker = 1 + 0.07 * Math.sin(time * 71) + 0.05 * Math.sin(time * 113);
        if (beams.active) uniforms.reach.value = power;
        uniforms.power.value = power * flicker;
        uniforms.width.value = look.width * (0.4 + 0.6 * power) * flicker;
        uniforms.weave.value = look.weave;
        uniforms.jag.value = look.jag;
        uniforms.tint.value.setHex(look.hex);
        mesh.geometry.setDrawRange(0, look.rays * SEGMENTS * 6);

        // Lights that live for three frames overlap to the same brightness at any frame rate.
        for (const p of from) particles.emit(p.x + dir.x * 0.1, p.y + dir.y * 0.1, p.z + dir.z * 0.1, m.velocity.x, m.velocity.y, m.velocity.z, dt * 3, look.glow * power * flicker, look.hex, 0);
        if (hit) for (const [size, hex] of [[look.flash, look.hex], [look.flash * 0.4, 0xffffff]]) {
          particles.emit(to.x - dir.x * 0.4, to.y - dir.y * 0.4, to.z - dir.z * 0.4, 0, 0, 0, dt * 3, size * power * flicker, hex, 0);
        }
        if (beams.active) for (tick += dt; tick >= TICK; tick -= TICK) {
          const targets = new Set([hit?.target]);
          if (look.spread) for (let i = 0; i < 6; i++) {
            side.set(-dir.z, 0, dir.x).normalize().applyAxisAngle(dir, i * Math.PI / 3);
            beside.copy(origin).addScaledVector(side, look.spread);
            targets.add(world.raycast(beside, dir, RANGE)?.target);
          }
          for (const target of targets) target?.hurt(look.damage, shown);
          if (!hit) continue;
          if (!hit.target) world.struck?.(to);
          if (to.y < (world.water?.(to.x, to.z) ?? -Infinity) + 0.3) world.splash?.(to.x, to.z, 0.45); // the beam boils the water
          if (look.spread) world.cars?.blast(to, look.spread * 2, look.damage);
          for (let i = 0; i < 6; i++) particles.emit(to.x, to.y, to.z, rand(8) - dir.x * 6, rand(6) + 3, rand(8) - dir.z * 6, 0.25 + Math.random() * 0.3, 0.16, i % 2 ? 0xffffff : look.hex, 0);
        }
      }
      particles.update(dt);
    },
  };
  return beams;
}
