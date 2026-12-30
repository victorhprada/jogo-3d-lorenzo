import * as THREE from 'three';
import { level } from '../difficulty.ts';
import type { Prey, World } from '../contracts.ts';
import type { createParticles } from './effects.ts';

/** Seconds of gathering before it can be let go, and metres around the hero it reaches. */
export const THUNDER_TIME = 7, THUNDER_RADIUS = 10;
const DAMAGE = 40, SKY = 110, FALL = 0.9, LOOSE = 16, BOLTS = 48, BURN = 0.38, JOINTS = 44, SPLASH = 2.5, VIOLET = 0x8a3cff, SPARK = 0xa866ff;
const DOWN = new THREE.Vector3(0, -1, 0);
const rand = (n: number) => (Math.random() - 0.5) * 2 * n;

/** All bolts in one draw: jagged ribbons between two points, turned to the camera in the vertex shader. */
function createBolts(scene: THREE.Scene) {
  const at: number[] = [], index: number[] = []; // along, side
  for (let i = 0; i <= JOINTS; i++) {
    at.push(i / JOINTS, -1, 0, i / JOINTS, 1, 0);
    if (i < JOINTS) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geo = new THREE.InstancedBufferGeometry().setIndex(index).setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  const attribute = (name: string, size: number) => {
    const made = new THREE.InstancedBufferAttribute(new Float32Array(BOLTS * size), size).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute(name, made);
    return made;
  };
  const from = attribute('from', 3), to = attribute('to', 3), look = attribute('look', 2); // power, seed
  geo.instanceCount = BOLTS;
  const uniforms = { tint: { value: new THREE.Color(VIOLET) }, time: { value: 0 } };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `attribute vec3 from, to; attribute vec2 look; uniform float time; varying float vSide, vPower;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5) * 2.0 - 1.0; }
      void main() { vSide = position.y; vPower = look.x; vec3 d = to - from; float s = position.x, joint = floor(s * ${JOINTS}.0 + 0.5);
        vec2 seed = vec2(joint, look.y + floor(time * 16.0) * 3.7);
        float loose = smoothstep(0.0, 0.12, 1.0 - s) * length(d) * 0.022;
        vec4 p = viewMatrix * vec4(from + d * s + vec3(hash(seed), 0.0, hash(seed + 5.3)) * loose, 1.0);
        vec3 n = cross((viewMatrix * vec4(d, 0.0)).xyz, p.xyz);
        p.xyz += n / max(length(n), 1e-5) * position.y * 0.55 * look.x; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform vec3 tint; varying float vSide, vPower;
      void main() { if (vPower <= 0.0) discard; float x = abs(vSide), core = smoothstep(0.36, 0.14, x), glow = (1.0 - x) * (1.0 - x);
        gl_FragColor = vec4((tint * glow * 3.5 + (tint * 0.6 + 0.8) * core * 3.0) * vPower, min(glow + core, 1.0) * 0.8 * vPower); }`,
    premultipliedAlpha: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  }));
  mesh.name = 'thunder';
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  const life = new Float32Array(BOLTS);
  let next = 0;
  return {
    add(a: THREE.Vector3, b: THREE.Vector3) {
      from.setXYZ(next, a.x, a.y, a.z);
      to.setXYZ(next, b.x, b.y, b.z);
      look.setY(next, Math.random() * 100);
      life[next] = BURN;
      next = (next + 1) % BOLTS;
      from.needsUpdate = to.needsUpdate = true;
    },
    update(dt: number) {
      uniforms.time.value = (uniforms.time.value + dt) % 100;
      mesh.visible = false;
      for (let i = 0; i < BOLTS; i++) {
        if (life[i] > 0) mesh.visible = true;
        look.setX(i, Math.max(life[i], 0) / BURN);
        life[i] -= dt;
      }
      look.needsUpdate = true;
    },
  };
}

/** Lightning from the sky on everything hostile around the hero, whatever its height. */
export function createThunder(scene: THREE.Scene, particles: ReturnType<typeof createParticles>) {
  const bolts = createBolts(scene), top = new THREE.Vector3(), end = new THREE.Vector3();
  const circle = new THREE.Mesh(
    new THREE.RingGeometry(THUNDER_RADIUS - 0.22, THUNDER_RADIUS, 96).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: SPARK, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
  );
  circle.name = 'thunder circle';
  circle.visible = false;
  scene.add(circle);
  /** Bolts still to fall; without a target they hit the ground at (x, z). */
  let falling: { wait: number; x: number; z: number; target: Prey | null }[] = [], sky = 0;

  function land(bolt: (typeof falling)[number], world: World) {
    const { target } = bolt;
    if (target && target.wait > 0) return; // something else destroyed it meanwhile
    top.set(target?.position.x ?? bolt.x, sky, target?.position.z ?? bolt.z);
    const hit = world.raycast(top, DOWN, sky + 60);
    if (target && !(hit && !hit.target && hit.point.y > target.position.y + 1)) {
      end.copy(target.position);
      target.hurt(DAMAGE, 'thunder');
    } else if (hit) {
      end.copy(hit.point); // the ground, or the roof that shelters the target
      world.cars?.blast(end, SPLASH, DAMAGE);
      world.struck?.(end);
      if (end.y < (world.water?.(end.x, end.z) ?? -Infinity) + 0.3) world.splash?.(end.x, end.z, 0.8);
    } else return;
    top.x += rand(9);
    top.z += rand(9);
    bolts.add(top, end);
    particles.emit(end.x, end.y + 0.3, end.z, 0, 0, 0, 0.2, 5, VIOLET, 0);
    particles.emit(end.x, end.y + 0.3, end.z, 0, 0, 0, 0.12, 2.2, 0xffffff, 0);
    for (let i = 0; i < 8; i++) particles.emit(end.x, end.y + 0.2, end.z, rand(11), rand(5) + 7, rand(11), 0.3 + Math.random() * 0.35, 0.17, i % 2 ? 0xffffff : SPARK, 0);
  }

  const thunder = {
    /** 0..1, 1 = ready to be let go. */
    charge: 0,
    blocked: '',
    /** Gathers while held; returns true on the frame the lightning is let go. Letting go early loses the charge. */
    step(dt: number, held: boolean, at: THREE.Vector3, world: World) {
      if (held) { thunder.charge = Math.min(1, thunder.charge + dt / (THUNDER_TIME * level.recharge)); return false; }
      const full = thunder.charge >= 1 - 1e-6;
      thunder.charge = 0;
      if (!full) return false;
      const near = world.within?.(at, THUNDER_RADIUS) ?? [];
      sky = Math.max(at.y, ...near.map((p) => p.position.y)) + SKY;
      falling = near.map((target, i) => ({ wait: (i / near.length) * FALL * 0.6, x: 0, z: 0, target }));
      for (let i = 0; i < LOOSE; i++) {
        const a = Math.random() * Math.PI * 2, r = 2 + Math.sqrt(Math.random()) * (THUNDER_RADIUS - 2);
        falling.push({ wait: (i / LOOSE) * FALL, x: at.x + Math.cos(a) * r, z: at.z + Math.sin(a) * r, target: null });
      }
      world.scare?.(at, 45);
      return true;
    },
    /** Returns true when a bolt landed. tip: where the power gathers. */
    draw(dt: number, at: THREE.Vector3, tip: THREE.Vector3, world: World) {
      const { charge } = thunder;
      circle.visible = charge > 0;
      if (charge > 0) {
        circle.position.set(at.x, at.y + 0.15, at.z);
        circle.material.opacity = charge < 1 ? 0.15 + charge * 0.45 : 0.75 + 0.25 * Math.sin(performance.now() * 0.02);
        particles.emit(tip.x, tip.y, tip.z, 0, 0, 0, dt * 3, 0.5 + charge * 2, VIOLET, 0);
        if (charge >= 1) particles.emit(tip.x, tip.y, tip.z, 0, 0, 0, dt * 3, 1.1, 0xffffff, 0);
        // Sparks from all around fly into the weapon, more and more of them.
        if (Math.random() < dt * (15 + charge * 60)) {
          const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 2, y = rand(1.5), t = 0.35;
          particles.emit(tip.x + Math.cos(a) * r, tip.y + y, tip.z + Math.sin(a) * r, (-Math.cos(a) * r) / t, -y / t + 7 * t, (-Math.sin(a) * r) / t, t, 0.2, Math.random() < 0.5 ? 0xffffff : SPARK, 0);
        }
      }
      let landed = false;
      falling = falling.filter((bolt) => {
        if ((bolt.wait -= dt) > 0) return true;
        land(bolt, world);
        landed = true;
        return false;
      });
      bolts.update(dt);
      return landed;
    },
  };
  return thunder;
}
