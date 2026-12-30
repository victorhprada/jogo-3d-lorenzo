import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Target, World } from '../contracts.ts';
import { TRAILS } from '../shop/catalog.ts';
import type { Rig } from './model.ts';
import { clamp, damp } from './movement.ts';
import type { Motion } from './movement.ts';

const BOLTS = 24, BOLT_SPEED = 190, RANGE = 320, FIRE_GAP = 1 / 7;
const TRAIL = 26, TRAIL_GAP = 0.018, RINGS = 3;
const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false } as const;
const rand = (n: number) => (Math.random() - 0.5) * 2 * n;

/** One pool for dust (opaque = 1) and sparks (opaque = 0, additive) through premultiplied blending. */
/** shove: moves dust out of solid things; it gets the positions, the velocities and the particle's offset in both. */
export function createParticles(scene: THREE.Scene, PARTICLES = 360, shove?: (pos: Float32Array, vel: Float32Array, i: number) => void) {
  const pos = new Float32Array(PARTICLES * 3), vel = new Float32Array(PARTICLES * 3), tint = new Float32Array(PARTICLES * 4);
  const look = new Float32Array(PARTICLES * 2); // size, alpha
  const life = new Float32Array(PARTICLES), span = new Float32Array(PARTICLES).fill(1), size = new Float32Array(PARTICLES);
  const geo = new THREE.BufferGeometry();
  const attributes = [['position', pos, 3], ['tint', tint, 4], ['look', look, 2]] as const;
  for (const [name, array, n] of attributes) geo.setAttribute(name, new THREE.BufferAttribute(array, n).setUsage(THREE.DynamicDrawUsage));
  const material = new THREE.ShaderMaterial({
    uniforms: { height: { value: 800 } },
    vertexShader: `attribute vec4 tint; attribute vec2 look; uniform float height; varying vec4 vTint; varying float vAlpha;
      void main() { vTint = tint; vAlpha = look.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = look.x * projectionMatrix[1][1] * height * 0.5 / max(gl_Position.w, 0.1); }`,
    fragmentShader: `varying vec4 vTint; varying float vAlpha;
      void main() { float a = vAlpha * smoothstep(0.5, 0.05, length(gl_PointCoord - 0.5)); if (a < 0.004) discard;
        gl_FragColor = vec4(vTint.rgb, 1.0);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * a, a * vTint.a); }`,
    transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const points = new THREE.Points(geo, material), viewport = new THREE.Vector4();
  points.frustumCulled = false;
  points.onBeforeRender = (renderer) => {
    material.uniforms.height.value = renderer.getCurrentViewport(viewport).w;
    material.uniformsNeedUpdate = true;
  };
  scene.add(points);
  let next = 0;
  const color = new THREE.Color();
  return {
    emit(x: number, y: number, z: number, vx: number, vy: number, vz: number, seconds: number, radius: number, hex: number, opaque: number) {
      const i = next, i3 = i * 3;
      next = (next + 1) % PARTICLES;
      pos[i3] = x; pos[i3 + 1] = y; pos[i3 + 2] = z;
      vel[i3] = vx; vel[i3 + 1] = vy; vel[i3 + 2] = vz;
      color.setHex(hex).toArray(tint, i * 4);
      tint[i * 4 + 3] = opaque;
      life[i] = span[i] = seconds;
      size[i] = radius;
    },
    update(dt: number) {
      for (let i = 0; i < PARTICLES; i++) {
        if (life[i] <= 0) { look[i * 2] = look[i * 2 + 1] = 0; continue; }
        life[i] -= dt;
        const left = Math.max(life[i] / span[i], 0), dust = tint[i * 4 + 3], drag = Math.exp(-(dust ? 3.5 : 1.5) * dt), i3 = i * 3;
        vel[i3] *= drag; vel[i3 + 2] *= drag;
        vel[i3 + 1] = vel[i3 + 1] * drag - (dust ? 0 : 14) * dt;
        for (let k = 0; k < 3; k++) pos[i3 + k] += vel[i3 + k] * dt;
        if (dust) shove?.(pos, vel, i3);
        look[i * 2] = size[i] * (dust ? 1 + (1 - left) * 2 : 0.3 + 0.7 * left);
        look[i * 2 + 1] = dust ? left * 0.45 : left;
      }
      for (const [name] of attributes) geo.getAttribute(name).needsUpdate = true;
    },
  };
}

/** Both wingtip ribbons in one mesh, turned to the camera in the vertex shader. */
function createTrails(scene: THREE.Scene) {
  const stride = TRAIL * 2, pos = new Float32Array(stride * 2 * 3), dir = new Float32Array(stride * 2 * 3);
  const edge = new Float32Array(stride * 2 * 2), index: number[] = []; // side, alpha
  const points = [new Float32Array(TRAIL * 3), new Float32Array(TRAIL * 3)], power = new Float32Array(TRAIL);
  for (let r = 0; r < 2; r++) for (let i = 0; i + 1 < TRAIL; i++) {
    const a = r * stride + i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const geo = new THREE.BufferGeometry().setIndex(index);
  for (const [name, array, n] of [['position', pos, 3], ['dir', dir, 3], ['edge', edge, 2]] as const) {
    geo.setAttribute(name, new THREE.BufferAttribute(array, n).setUsage(THREE.DynamicDrawUsage));
  }
  const uniforms = { color: { value: new THREE.Color() }, second: { value: new THREE.Color() }, style: { value: 0 }, wide: { value: 1 }, time: { value: 0 } };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms,
    // style: 0 plain, then the shapes of TRAILS in order.
    vertexShader: `uniform float wide, style, time; attribute vec3 dir; attribute vec2 edge; varying vec2 vEdge; varying vec3 vPlace;
      void main() { vEdge = edge; vPlace = position; vec4 p = modelViewMatrix * vec4(position, 1.0);
        vec3 n = cross((modelViewMatrix * vec4(dir, 0.0)).xyz, p.xyz);
        // The aurora is a curtain: wider, and it waves along the way.
        float curtain = style == 2. ? 1.7 + .9 * sin(dot(position, vec3(1.3, 2.1, 1.7)) + time * 3.) : style == 4. ? 1.5 : 1.;
        p.xyz += n / max(length(n), 1e-5) * edge.x * (0.01 + 0.025 * edge.y) * wide * curtain; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec2 vEdge; varying vec3 vPlace; uniform vec3 color, second; uniform float style, time;
      float grain(vec3 p) { return fract(sin(dot(floor(p), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      void main() {
        float side = vEdge.x * .5 + .5, soft = 1. - vEdge.x * vEdge.x;
        vec3 c = color;
        if (style == 1.) c = color + vec3(1.6) * pow(soft, 6.);
        else if (style == 2.) { c = mix(color, second, smoothstep(.15, .85, side + .25 * sin(vPlace.y * 4. + time * 2.))); soft *= .55 + .45 * sin(side * 28. + vPlace.y * 6.) * sin(side * 28. + vPlace.y * 6.); }
        else if (style == 3.) c = mix(color, second, smoothstep(.3, .7, side)) + vec3(1.2, .9, .4) * pow(soft, 8.);
        else if (style == 4.) { float spark = grain(vPlace * 14.); c = color * (.35 + 3.2 * step(.8, spark) * (.5 + .5 * sin(time * 9. + spark * 40.))); }
        else if (style == 5.) c = clamp(abs(fract(side * 0.85 + vec3(0.0, 0.667, 0.333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0) * 1.4;
        gl_FragColor = vec4(c * vEdge.y * soft, 1.0); }`,
    side: THREE.DoubleSide, ...additive,
  }));
  mesh.frustumCulled = false;
  scene.add(mesh);
  let wait = 0, started = false;
  const tip = new THREE.Vector3();
  /** Colour of the ribbons; one from the shop is also wider, so that it shows from behind. */
  const paint = (trail?: { color: number; second?: number; style: typeof TRAILS[number] }) => {
    uniforms.wide.value = trail ? 3 : 1;
    uniforms.style.value = trail ? TRAILS.indexOf(trail.style) + 1 : 0;
    if (trail) { uniforms.color.value.setHex(trail.color).multiplyScalar(1.6); uniforms.second.value.setHex(trail.second ?? trail.color).multiplyScalar(1.6); }
    else uniforms.color.value.setRGB(1, 0.62, 0.38);
  };
  paint();
  const draw = (rig: Rig, strength: number, dt: number) => {
    wait += dt;
    uniforms.time.value += dt;
    const shift = wait >= TRAIL_GAP;
    if (shift) { wait = 0; power.copyWithin(1, 0); }
    power[0] = strength;
    for (let r = 0; r < 2; r++) {
      const p = points[r];
      if (shift) p.copyWithin(3, 0);
      tip.setFromMatrixPosition(rig.sides[r].wingtip.matrixWorld);
      if (started) tip.toArray(p); else for (let i = 0; i < TRAIL; i++) tip.toArray(p, i * 3);
      for (let i = 0; i < TRAIL; i++) {
        const a = Math.max(i - 1, 0) * 3, b = Math.min(i + 1, TRAIL - 1) * 3;
        for (let e = 0; e < 2; e++) {
          const o = r * stride + i * 2 + e;
          for (let k = 0; k < 3; k++) { pos[o * 3 + k] = p[i * 3 + k]; dir[o * 3 + k] = p[a + k] - p[b + k]; }
          edge[o * 2] = e * 2 - 1;
          edge[o * 2 + 1] = power[i] * (1 - i / (TRAIL - 1)) * 0.5;
        }
      }
    }
    started = true;
    mesh.visible = power.some((x) => x > 0.01);
    for (const name of ['position', 'dir', 'edge']) geo.getAttribute(name).needsUpdate = true;
  };
  return { draw, paint };
}

function flameGeometry() {
  const at = [0, 0.12, 0.4, 1], paint = (radius: number, hex: number) => {
    const geo = new THREE.LatheGeometry([0.8, 1, 0.65, 0.02].map((r, i) => new THREE.Vector2(r * radius, -at[i])), 10);
    const c = new THREE.Color(hex), y = geo.getAttribute('position'), colors: number[] = [];
    for (let i = 0; i < y.count; i++) { const f = (1 + y.getY(i)) ** 1.6; colors.push(c.r * f, c.g * f, c.b * f); }
    return geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  };
  return [paint(0.05, 0xff5a30), paint(0.026, 0xffe2b0).scale(1, 0.6, 1)];
}

export function createEffects(scene: THREE.Scene, rig: Rig) {
  const particles = createParticles(scene), trails = createTrails(scene);

  const flameGeo = mergeGeometries(flameGeometry()), flameMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...additive });
  const flames = rig.sides.flatMap((s) => [s.calfJet, s.wingJet]).map((jet) => {
    const mesh = new THREE.Mesh(flameGeo, flameMat);
    mesh.rotation.x = -0.2;
    jet.add(mesh);
    return mesh;
  });

  const ringGeo = new THREE.RingGeometry(0.62, 1, 56, 4).rotateX(-Math.PI / 2), ringPos = ringGeo.getAttribute('position');
  const ringColor = new Float32Array(ringPos.count * 3);
  for (let i = 0; i < ringPos.count; i++) {
    const f = Math.sin(clamp((Math.hypot(ringPos.getX(i), ringPos.getZ(i)) - 0.62) / 0.38, 0, 1) * Math.PI);
    ringColor.set([f, f * 0.6, f * 0.32], i * 3);
  }
  ringGeo.setAttribute('color', new THREE.BufferAttribute(ringColor, 3));
  const rings = Array.from({ length: RINGS }, () => {
    const mesh = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...additive }));
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, age: 0, radius: 1 };
  });
  const ring = (at: THREE.Vector3, radius: number, delay: number) => {
    const r = rings.find((x) => !x.mesh.visible) ?? rings[0];
    r.mesh.visible = true;
    r.mesh.position.set(at.x, at.y + 0.08, at.z);
    r.radius = radius;
    r.age = -delay;
  };

  const bolts = Array.from({ length: BOLTS }, () => ({ at: new THREE.Vector3(), dir: new THREE.Vector3(), left: 0, hits: false, target: undefined as Target | undefined }));
  const boltMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.07).scale(1, 1, 11), new THREE.MeshBasicMaterial({ color: 0xffc054, ...additive }), BOLTS);
  boltMesh.frustumCulled = false;
  boltMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(boltMesh);
  const FORWARD = new THREE.Vector3(0, 0, 1), ONE = new THREE.Vector3(1, 1, 1);
  const quat = new THREE.Quaternion(), matrix = new THREE.Matrix4(), origin = new THREE.Vector3(), goal = new THREE.Vector3();
  let nextBolt = 0, hand = 0, fireWait = 0, power = 0, time = 0, wake = 0;

  const dust = (at: THREE.Vector3, count: number, speed: number, size: number) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand(0.3), s = speed * (0.6 + Math.random() * 0.6);
      particles.emit(at.x + Math.cos(a) * 0.4, at.y + 0.15, at.z + Math.sin(a) * 0.4, Math.cos(a) * s, Math.random() * speed * 0.3, Math.sin(a) * s, 0.5 + Math.random() * 0.6, size, 0xb9ab98, 1);
    }
  };

  const shoot = (m: Motion, aim: THREE.Vector3, world: World) => {
    // Same point main.ts orbits the camera around, so bolts meet the crosshair.
    origin.set(Math.cos(m.aimYaw) * 0.7, 1.9, -Math.sin(m.aimYaw) * 0.7).add(m.position);
    const seen = world.raycast(origin, aim, RANGE);
    goal.copy(aim).multiplyScalar(seen ? Math.max(seen.distance, 2) : RANGE).add(origin);
    const b = bolts[nextBolt];
    nextBolt = (nextBolt + 1) % BOLTS;
    b.at.setFromMatrixPosition(rig.sides[hand].muzzle.matrixWorld);
    b.dir.subVectors(goal, b.at).normalize();
    const hit = world.raycast(b.at, b.dir, RANGE);
    b.hits = hit !== null;
    b.target = hit?.target;
    if (hit && !hit.target) world.struck?.(hit.point);
    b.left = hit ? hit.distance : RANGE;
    particles.emit(b.at.x, b.at.y, b.at.z, m.velocity.x, m.velocity.y, m.velocity.z, 0.07, 0.5, 0xffb347, 0);
    const fired = hand;
    hand = 1 - hand;
    return fired;
  };

  return {
    paintTrail: trails.paint,
    /** Returns the arm that fired this frame, or -1. */
    update(m: Motion, dt: number, firing: boolean, aim: THREE.Vector3, world: World): number {
      time += dt;
      fireWait -= dt;
      let fired = -1;
      if (!firing) fireWait = Math.max(fireWait, 0);
      else if (fireWait <= 0) { fired = shoot(m, aim, world); fireWait = Math.max(fireWait + FIRE_GAP, 0); }

      power = damp(power, m.thrust, 12, dt);
      for (let i = 0; i < flames.length; i++) {
        const flicker = 0.85 + 0.1 * Math.sin(time * 61 + i * 2.1) + 0.08 * Math.sin(time * 97 + i);
        const wide = 0.7 + power * 0.5;
        flames[i].visible = power > 0.03;
        flames[i].scale.set(wide, Math.max(power * 1.15 * flicker, 0.01), wide);
      }
      const speed = m.velocity.length();
      trails.draw(rig, m.state === 'flight' || m.state === 'slam' ? clamp((speed - 22) / 35, 0, 1) : 0, dt);

      if (m.slammed) {
        ring(m.position, 11, 0);
        ring(m.position, 6.5, 0.09);
        dust(m.position, 46, 17, 0.9);
        for (let i = 0; i < 34; i++) particles.emit(m.position.x, m.position.y + 0.2, m.position.z, rand(11), 4 + Math.random() * 9, rand(11), 0.4 + Math.random() * 0.5, 0.16, 0xff8a3c, 0);
      } else if (m.landed > 7) dust(m.position, 12, 4 + m.landed * 0.12, 0.6);
      else if (m.tookOff) dust(m.position, 14, 6, 0.7);

      // Water: the plunge and the leap out, a swimmer's wake, spray under low thrusters, breath rising from a dive.
      const p = m.position, pace = Math.hypot(m.velocity.x, m.velocity.z), over = p.y - m.surface;
      if (m.splash) world.splash?.(p.x, p.z, clamp(Math.abs(m.splash) / 32, 0.1, 1) * (m.splash > 0 ? 1 : 0.6));
      wake -= dt;
      if (m.wet > 0.3 && m.wet < 2.6 && pace > 0.8 && wake <= 0) {
        world.splash?.(p.x, p.z, 0.02 + clamp(pace / 60, 0, 0.14));
        wake = clamp(1.6 / pace, 0.07, 0.45);
      } else if (over > 0 && over < 5 && m.thrust > 0.3 && wake <= 0) {
        const low = 1 - over / 5;
        world.splash?.(p.x + rand(0.5), p.z + rand(0.5), low * (0.05 + clamp(speed / 75, 0, 1) * 0.25));
        wake = speed > 25 ? 0.045 : 0.22;
      }
      if (m.wet > 2.1 && Math.random() < dt * (6 + speed)) {
        particles.emit(p.x + rand(0.3), p.y + 1.6, p.z + rand(0.3), rand(0.4), 1.2 + Math.random(), rand(0.4), Math.min(1.4, (m.wet - 1.7) / 2), 0.09, 0xc4dde0, 1);
      }

      for (const r of rings) {
        if (!r.mesh.visible) continue;
        r.age += dt;
        const t = clamp(r.age / 0.55, 0, 1), eased = 1 - (1 - t) ** 3;
        r.mesh.scale.setScalar(0.3 + eased * r.radius);
        r.mesh.material.opacity = r.age < 0 ? 0 : (1 - t) * 0.65;
        r.mesh.visible = t < 1;
      }

      for (let i = 0; i < BOLTS; i++) {
        const b = bolts[i];
        if (b.left > 0) {
          const d = Math.min(BOLT_SPEED * dt, b.left);
          b.at.addScaledVector(b.dir, d);
          b.left -= d;
          if (b.left <= 0 && b.hits && !b.target && b.at.y < (world.water?.(b.at.x, b.at.z) ?? -Infinity) + 0.3) world.splash?.(b.at.x, b.at.z, 0.16);
          else if (b.left <= 0 && b.hits) {
            b.target?.hurt(1, 'bolt');
            particles.emit(b.at.x - b.dir.x * 0.2, b.at.y - b.dir.y * 0.2, b.at.z - b.dir.z * 0.2, 0, 0, 0, 0.13, 2.2, 0xffa040, 0);
            for (let k = 0; k < 7; k++) particles.emit(b.at.x, b.at.y, b.at.z, rand(6) - b.dir.x * 5, rand(5) + 2, rand(6) - b.dir.z * 5, 0.2 + Math.random() * 0.25, 0.13, 0xffc070, 0);
          }
        }
        if (b.left > 0) matrix.compose(b.at, quat.setFromUnitVectors(FORWARD, b.dir), ONE);
        else matrix.makeScale(0, 0, 0);
        boltMesh.setMatrixAt(i, matrix);
      }
      boltMesh.instanceMatrix.needsUpdate = true;
      particles.update(dt);
      return fired;
    },
  };
}
