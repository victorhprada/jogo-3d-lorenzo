import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Foe, Hero, Hit, Prey, World } from '../contracts.ts';
import { HALF, SHORE } from '../city/layout.ts';
import { level } from '../difficulty.ts';
import { createParticles } from '../hero/effects.ts';
import { createShipMaterial, dressShip } from './ships.ts';

const DRONES = 50, DRONE_RADIUS = 1.3, DRONE_HEALTH = 3, RESPAWN = 10, NEAR = 45, SPEED = 9, ROAM = 40, SIGHTS = 5;
const SALVO = 8, STAGGER = 0.07, RELOAD = 4, LOCKS = 80, LOCK_RANGE = 240, LOCK_CONE = 0.42;
const LAUNCH_SPEED = 32, TOP_SPEED = 120, THRUST = 130, LIFE = 5, BLAST = 7, CAR_BLAST = 5, DAMAGE = 3, FIRES = 10, PUFF_GAP = 1 / 55;

export interface Drone extends Foe {
  /** It wanders around this point, so the drones stay spread over the city. */
  home: THREE.Vector3;
  goal: THREE.Vector3;
  velocity: THREE.Vector3;
  health: number;
  flash: number;
}

const rand = (n: number) => (Math.random() - 0.5) * 2 * n;

/** A simple shape, shown until the model made in Blender arrives; the model keeps its size and centre. */
export function droneGeometry() {
  const paint = (geo: THREE.BufferGeometry, hex: number) => {
    const out = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(hex), n = out.getAttribute('position').count;
    out.deleteAttribute('uv');
    return out.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
  };
  const arm = (a: number) => [
    paint(new THREE.BoxGeometry(0.9, 0.1, 0.16).translate(0.75, 0, 0).rotateY(a), 0x2b2f36),
    paint(new THREE.TorusGeometry(0.42, 0.07, 6, 16).rotateX(Math.PI / 2).translate(1.25, 0.05, 0).rotateY(a), 0xe8ecef),
  ];
  return mergeGeometries([
    paint(new THREE.CylinderGeometry(0.34, 0.5, 0.42, 8), 0xe8ecef), paint(new THREE.CylinderGeometry(0.5, 0.26, 0.26, 8).translate(0, -0.34, 0), 0x2b2f36),
    paint(new THREE.TorusGeometry(0.52, 0.06, 6, 20).rotateX(Math.PI / 2).translate(0, -0.14, 0), 0x18b7c9),
    ...[0, 1, 2].flatMap((i) => arm((i * Math.PI * 2) / 3)),
  ]);
}

export interface Solid { object: THREE.Object3D; radius: number; height: number }

export function createCombat(scene: THREE.Scene, hero: Hero, city: World) {
  const particles = createParticles(scene, 1600, city.cars?.shove), view = new THREE.Vector3();
  const drones: Drone[] = Array.from({ length: DRONES }, () => {
    const drone: Drone = {
      position: new THREE.Vector3(), home: new THREE.Vector3(), goal: new THREE.Vector3(), velocity: new THREE.Vector3(), health: 0, wait: 0.01, radius: DRONE_RADIUS, visible: false, flash: 0,
      hurt(damage) {
        if (drone.wait > 0) return;
        drone.health -= damage;
        drone.flash = 1;
        if (drone.health > 0) return;
        drone.wait = RESPAWN;
        drone.visible = false;
        combat.destroyed++;
        burst(drone.position, 0.7);
      },
    };
    return drone;
  });

  const dynamic = (mesh: THREE.InstancedMesh) => {
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(mesh);
    return mesh;
  };
  const droneMesh = dynamic(new THREE.InstancedMesh(droneGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.4, roughness: 0.45, flatShading: true }), DRONES));
  droneMesh.castShadow = true;
  void dressShip('drone', createShipMaterial(), droneMesh);
  const sendDrones = city.watch?.(droneMesh);
  const missileMesh = dynamic(new THREE.InstancedMesh(
    new THREE.CapsuleGeometry(0.06, 0.42, 3, 8).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd9971a, metalness: 0.5, roughness: 0.4 }), SALVO * 2,
  ));

  // Lock brackets keep one size on screen and show through nothing: locks need line of sight anyway.
  const lockGeo = new THREE.BufferGeometry(), lockPos = new THREE.BufferAttribute(new Float32Array(LOCKS * 3), 3);
  lockGeo.setAttribute('position', lockPos);
  const locks = new THREE.Points(lockGeo, new THREE.ShaderMaterial({
    uniforms: { ratio: { value: 1 } },
    vertexShader: 'uniform float ratio; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(1100.0 / gl_Position.w, 26.0, 90.0) * ratio; }',
    fragmentShader: `void main() { vec2 p = abs(gl_PointCoord - 0.5) * 2.0; float m = max(p.x, p.y);
      if (m < 0.86 || min(p.x, p.y) < 0.5) discard; gl_FragColor = vec4(1.0, 0.36, 0.1, 1.0); }`,
    depthTest: false, transparent: true,
  }));
  locks.frustumCulled = false;
  locks.renderOrder = 10;
  locks.onBeforeRender = (renderer) => { locks.material.uniforms.ratio.value = renderer.getPixelRatio(); };
  scene.add(locks);

  const missiles = Array.from({ length: SALVO * 2 }, () => ({
    at: new THREE.Vector3(), dir: new THREE.Vector3(0, 0, 1), goal: new THREE.Vector3(), target: null as Prey | null, speed: 0, age: 0, puff: 0, live: false,
  }));
  const FORWARD = new THREE.Vector3(0, 0, 1), ONE = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion(), matrix = new THREE.Matrix4(), to = new THREE.Vector3(), eye = new THREE.Vector3(), probe = new THREE.Vector3();
  let queued = 0, stagger = 0, time = 0, check = 0, checkFoe = 0;

  function burst(at: THREE.Vector3, size: number) {
    city.scare?.(at, 40 * size);
    particles.emit(at.x, at.y, at.z, 0, 0, 0, 0.16, 13 * size, 0xffd9a0, 0);
    for (let i = 0; i < 10; i++) particles.emit(at.x + rand(size), at.y + rand(size), at.z + rand(size), rand(7), rand(6) + 5, rand(7), 0.25 + Math.random() * 0.25, 4.5 * size, 0xff7a22, 0);
    for (let i = 0; i < 9; i++) particles.emit(at.x + rand(size), at.y + rand(size), at.z + rand(size), rand(9), rand(6) + 5, rand(9), 0.9 + Math.random() * 0.8, 2.8 * size, 0x4a4541, 1);
    for (let i = 0; i < 14; i++) particles.emit(at.x, at.y, at.z, rand(24), rand(18) + 8, rand(24), 0.4 + Math.random() * 0.5, 0.22, 0xffc070, 0);
    hero.shake = Math.max(hero.shake, 0.75 * (1 - Math.min(at.distanceTo(hero.position) / 45, 1)));
  }

  function explode(at: THREE.Vector3) {
    burst(at, 1);
    combat.world.struck?.(at);
    if (at.y < (city.water?.(at.x, at.z) ?? -Infinity) + 2.5) city.splash?.(at.x, at.z, 1);
    for (const list of [drones, combat.foes]) for (const d of list) if (d.wait <= 0 && d.position.distanceTo(at) < Math.max(BLAST, d.radius + 2)) d.hurt(DAMAGE, 'missile');
    city.cars?.blast(at, CAR_BLAST, DAMAGE);
  }

  /** Explosions of cars, then fire and smoke while they burn. */
  function burn(dt: number) {
    if (!city.cars) return;
    const { blown, wrecks } = city.cars;
    for (const car of blown) burst(car.position, 1.3);
    blown.length = 0;
    // shortcut: only the last FIRES wrecks burn, raise it together with the particle limit.
    for (const { position: p, wait } of wrecks.slice(-FIRES)) {
      if (wait < 1.5 || p.distanceTo(hero.position) > 180) continue;
      if (Math.random() < 16 * dt) particles.emit(p.x + rand(0.8), p.y + 0.1, p.z + rand(0.8), rand(0.4), 2 + Math.random() * 1.5, rand(0.4), 0.45, 1.7, 0xff7a22, 0);
      if (Math.random() < 9 * dt) particles.emit(p.x + rand(0.6), p.y + 1, p.z + rand(0.6), 0.6 + rand(0.4), 3 + Math.random(), rand(0.4), 2.2, 2, 0x2c2826, 1);
    }
  }

  const blocked = (at: THREE.Vector3, radius: number) => city.collide(probe.set(at.x, at.y - 2, at.z), radius, 4) !== null;
  const retarget = (d: Drone) => d.goal.set(d.home.x + rand(ROAM), d.home.y + rand(8), d.home.z + rand(ROAM));

  function wander(d: Drone, dt: number) {
    if (to.subVectors(d.goal, d.position).length() < 3) retarget(d);
    d.velocity.lerp(to.setLength(SPEED), 1 - Math.exp(-2 * dt));
    to.copy(d.position).addScaledVector(d.velocity, dt);
    if (!blocked(to, 2)) { d.position.copy(to); return; }
    d.velocity.set(0, 0, 0);
    retarget(d);
  }

  function place(d: Drone) {
    for (let tries = 0; tries < 12; tries++) {
      d.home.set(SHORE + Math.random() * (HALF - SHORE), 12 + Math.random() * 58, rand(HALF));
      if (d.home.distanceTo(hero.position) < NEAR || blocked(d.home, 4)) continue;
      d.position.copy(d.home);
      d.velocity.set(0, 0, 0);
      retarget(d);
      d.health = DRONE_HEALTH;
      d.wait = 0;
      return;
    }
    d.wait = 0.5; // no free air here, try again shortly
  }

  /** Distance from the centre of the sight, as a cosine: 1 is dead centre. */
  const centred = (p: Prey, aim: THREE.Vector3) => to.subVectors(p.position, eye).normalize().dot(aim);
  /** The car in the sight, unless a wall hides it. */
  function carInSight(aim: THREE.Vector3) {
    const car = city.cars?.aim(eye, aim, LOCK_RANGE);
    if (!car) return null;
    const distance = to.subVectors(car.position, eye).length(), hit = city.raycast(eye, to.divideScalar(distance), distance);
    return !hit || hit.target === car ? car : null;
  }

  let cone = 1;
  const inCone = (d: Prey, aim: THREE.Vector3) => {
    const distance = to.subVectors(d.position, eye).length();
    return distance < LOCK_RANGE && to.dot(aim) > cone * distance;
  };

  function launch(aim: THREE.Vector3) {
    const m = missiles.find((x) => !x.live);
    if (!m) return;
    const index = SALVO - queued, locked = combat.locked;
    // The wide left pod carries six of the eight tubes.
    const pod = hero.pods[index % 4 === 3 ? 0 : 1];
    m.at.setFromMatrixPosition(pod.matrixWorld);
    m.dir.copy(aim).multiplyScalar(1.1).addScaledVector(UP, 0.55 + Math.random() * 0.4);
    m.dir.x += rand(0.4);
    m.dir.z += rand(0.4);
    m.dir.normalize();
    m.target = locked.length ? locked[index % locked.length] : null;
    if (!m.target) {
      const seen = city.raycast(eye, aim, LOCK_RANGE);
      m.goal.copy(eye).addScaledVector(aim, seen ? seen.distance : LOCK_RANGE);
      m.goal.x += rand(2.5); m.goal.y += rand(2.5); m.goal.z += rand(2.5);
    }
    m.speed = LAUNCH_SPEED + hero.velocity.length() * 0.8;
    m.age = m.puff = 0;
    m.live = true;
    particles.emit(m.at.x, m.at.y, m.at.z, 0, 0, 0, 0.1, 1.2, 0xffb347, 0);
  }

  function fly(m: (typeof missiles)[number], dt: number) {
    m.age += dt;
    if (m.target && m.target.wait <= 0) m.goal.copy(m.target.position);
    m.speed = Math.min(m.speed + THRUST * dt, Math.max(TOP_SPEED, m.speed));
    const left = to.subVectors(m.goal, m.at).length(), step = m.speed * dt;
    // Loose at launch, then ever tighter, so a missile cannot orbit its target.
    if (left > 1e-3) m.dir.lerp(to.divideScalar(left), 1 - Math.exp(-(1.5 + m.age * 12) * dt)).normalize();
    const hit = city.raycast(m.at, m.dir, step);
    if (hit) m.at.copy(hit.point).addScaledVector(m.dir, -0.3);
    else m.at.addScaledVector(m.dir, Math.min(step, Math.max(left, 0.01)));
    m.puff += dt;
    while (m.puff > 0) {
      m.puff -= PUFF_GAP;
      const lag = Math.random() * step;
      particles.emit(m.at.x - m.dir.x * lag, m.at.y - m.dir.y * lag, m.at.z - m.dir.z * lag, rand(0.6), rand(0.6), rand(0.6), 0.8, 0.42, 0xc9c4bd, 1);
      particles.emit(m.at.x - m.dir.x * 0.35, m.at.y - m.dir.y * 0.35, m.at.z - m.dir.z * 0.35, 0, 0, 0, 0.05, 1, 0xff9a3c, 0);
    }
    if (hit || left <= step + 1 || m.age > LIFE) { m.live = false; explode(m.at); }
  }

  function look(d: Foe) {
    if (d.wait > 0) return;
    const distance = to.subVectors(d.position, eye).length();
    d.visible = !d.secret && distance < LOCK_RANGE && !city.raycast(eye, to.divideScalar(distance), distance - d.radius);
  }

  const push = new THREE.Vector3();
  const combat = {
    drones, particles, burst, blocked,
    /** Enemies added by missions; they move themselves. */
    foes: [] as Foe[],
    /** Bodies the hero cannot walk or fly through: upright cylinders from the feet up, solid while they are shown. */
    solids: [] as Solid[],
    /** What the next missiles will chase: the car in the sight, or the drones ahead, nearest first. */
    locked: [] as Prey[],
    destroyed: 0,
    /** Where the last blow of the hero that hit nothing alive ended, and how many there were. */
    mark: new THREE.Vector3(),
    marks: 0,
    /** 0..1, 1 = ready to fire. */
    ready: 1,
    /** The city plus the drones and solid bodies, for the hero. */
    world: {
      ...city,
      struck(at) { combat.mark.copy(at); combat.marks++; },
      groundHeight(x, z, fromY) {
        let floor = city.groundHeight(x, z, fromY);
        for (const { object: { visible, position: p }, radius, height } of combat.solids) {
          const top = p.y + height;
          if (visible && top <= fromY && top > floor && Math.hypot(x - p.x, z - p.z) < radius) floor = top;
        }
        return floor;
      },
      collide(pos, radius, height) {
        let touched: THREE.Vector3 | null = null;
        for (const s of combat.solids) {
          const p = s.object.position, reach = s.radius + radius;
          const dx = pos.x - p.x, dz = pos.z - p.z, d = Math.hypot(dx, dz), drop = pos.y + height - p.y;
          if (!s.object.visible || d >= reach || drop <= 0 || pos.y >= p.y + s.height) continue;
          touched = push;
          // Whoever rises under a hovering body bumps the head; anyone else goes out by the side.
          if (drop < reach - d && pos.y - drop >= city.groundHeight(pos.x, pos.z, pos.y)) { push.set(0, -1, 0); pos.y -= drop; continue; }
          if (d > 1e-6) push.set(dx / d, 0, dz / d); else push.set(1, 0, 0);
          pos.addScaledVector(push, reach - d);
        }
        // The city has the last word, so that no body pushes the hero into a wall.
        return city.collide(pos, radius, height) ?? touched;
      },
      within(at, radius): Prey[] {
        return [...drones, ...combat.foes].filter((d) => d.wait <= 0 && Math.hypot(d.position.x - at.x, d.position.z - at.z) <= radius);
      },
      raycast(origin, dir, max) {
        let best: Hit | null = city.raycast(origin, dir, max);
        for (const list of [drones, combat.foes]) for (const d of list) {
          if (d.wait > 0) continue;
          to.subVectors(d.position, origin);
          const along = to.dot(dir), miss = to.lengthSq() - along * along, inside = d.radius ** 2 - miss;
          if (miss > (d.radius * level.target) ** 2) continue;
          // A near miss that counts lands beside the enemy, at the closest point.
          const distance = along - Math.sqrt(Math.max(inside, 0));
          if (distance < 0 || distance > (best ? best.distance : max)) continue;
          best = { distance, point: origin.clone().addScaledVector(dir, distance), normal: dir.clone().negate(), target: d };
        }
        return best;
      },
    } satisfies World as World,
    /** Where the player is looking, since the last update. */
    view,
    /** Call after hero.update, so the pods are where they are drawn. */
    update(dt: number, fire: boolean, aim: THREE.Vector3) {
      view.copy(aim);
      time += dt;
      cone = Math.cos(LOCK_CONE * level.lock);
      eye.copy(hero.position);
      eye.y += 1.9;

      // Sight is checked for a few drones per frame; the rest keep their last answer.
      for (let n = 0; n < SIGHTS; n++) {
        check = (check + 1) % DRONES;
        look(drones[check]);
      }
      if (combat.foes.length) look(combat.foes[++checkFoe % combat.foes.length]);
      const { locked } = combat;
      locked.length = 0;
      for (let i = 0; i < DRONES; i++) {
        const d = drones[i];
        if (d.wait > 0) { d.wait -= dt; if (d.wait <= 0) place(d); }
        else wander(d, dt);
        d.flash = Math.max(0, d.flash - 5 * dt);
        if (d.wait > 0) matrix.makeScale(0, 0, 0);
        else matrix.makeRotationY(time * 0.8 + i).scale(probe.setScalar(1 + d.flash * 0.25)).setPosition(d.position);
        droneMesh.setMatrixAt(i, matrix);
        if (d.wait <= 0 && d.visible && inCone(d, aim)) locked.push(d);
      }
      droneMesh.instanceMatrix.needsUpdate = true;
      sendDrones?.(DRONES);
      const hostile = combat.foes.filter((d) => d.wait <= 0 && d.visible && inCone(d, aim));
      if (hostile.length) locked.splice(0, Infinity, ...hostile);
      const car = hostile.length ? null : carInSight(aim);
      if (car && !locked.some((d) => centred(d, aim) > centred(car, aim))) { locked.length = 0; locked.push(car); }
      locked.sort((a, b) => a.position.distanceToSquared(eye) - b.position.distanceToSquared(eye));
      locked.forEach((d, i) => lockPos.setXYZ(i, d.position.x, d.position.y, d.position.z));
      lockPos.needsUpdate = true;
      lockGeo.setDrawRange(0, locked.length);
      locks.visible = locked.length > 0;

      if (queued === 0) combat.ready = Math.min(1, combat.ready + dt / (RELOAD * level.recharge));
      if (fire && combat.ready >= 1) { queued = SALVO; stagger = 0; combat.ready = 0; }
      stagger -= dt;
      while (queued > 0 && stagger <= 0) { launch(aim); queued--; stagger += STAGGER; }

      missiles.forEach((m, i) => {
        if (m.live) fly(m, dt);
        if (m.live) matrix.compose(m.at, quat.setFromUnitVectors(FORWARD, m.dir), ONE); else matrix.makeScale(0, 0, 0);
        missileMesh.setMatrixAt(i, matrix);
      });
      missileMesh.instanceMatrix.needsUpdate = true;
      burn(dt);
      particles.update(dt);
    },
  };
  return combat;
}
