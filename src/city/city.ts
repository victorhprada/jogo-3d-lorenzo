import * as THREE from 'three';
import type { CreateCity } from '../contracts.ts';
import { detail } from './detail.ts';
import { ASGARD, createLayout, NATAL, VIRADA } from './layout.ts';
import { createCityMap, createEnvironment, createNoise, createSigns, FOG, shared, SUN } from './materials.ts';
import { createPhysics } from './physics.ts';
import { createRoads } from './roads.ts';
import { createScenery } from './scenery.ts';
import { createCull } from './sight.ts';
import type { Sight } from './sight.ts';
import { createSplashes } from './splash.ts';
import { waterLevel } from './water.ts';

const SHADOW_SIZE = 200;
const CROWN = 4.2; // metres from the trunk to the outermost leaves of a tree of scale 1

function createSun() {
  const light = VIRADA ? new THREE.DirectionalLight(0x9db6ff, 1.5) : ASGARD ? new THREE.DirectionalLight(0xffc98a, 4.6) : new THREE.DirectionalLight(0xffb070, 9.5);
  light.shadow.normalBias = 0.12;
  light.shadow.bias = -0.0004;
  const camera = light.shadow.camera;
  camera.left = camera.bottom = -SHADOW_SIZE / 2;
  camera.right = camera.top = SHADOW_SIZE / 2;
  camera.near = 1;
  camera.far = 900;
  const right = new THREE.Vector3(0, 1, 0).cross(SUN).normalize();
  const up = new THREE.Vector3().crossVectors(SUN, right);
  let texel = 1;
  const snap = (v: number) => Math.round(v / texel) * texel;
  /** Side of the shadow map in pixels; 0 turns it off and leaves the shadows painted on the city. */
  const resize = (side: number) => {
    light.castShadow = side > 0;
    if (!side || light.shadow.mapSize.x === side) return;
    texel = SHADOW_SIZE / side;
    light.shadow.mapSize.set(side, side);
    light.shadow.map?.dispose();
    light.shadow.map = null;
  };
  resize(2048);
  /** Moves the shadow box in whole texels so edges do not shimmer. */
  const follow = (focus: THREE.Vector3) => {
    light.target.position.copy(right).multiplyScalar(snap(focus.dot(right)))
      .addScaledVector(up, snap(focus.dot(up))).addScaledVector(SUN, focus.dot(SUN));
    light.position.copy(light.target.position).addScaledVector(SUN, 600);
  };
  /** The box the shadow map is drawn from, as the renderer will work it out for this frame. */
  const box = () => {
    light.updateMatrixWorld();
    light.target.updateMatrixWorld();
    light.shadow.updateMatrices(light);
    return light.shadow.getFrustum();
  };
  return { light, follow, resize, box };
}

/** Falling flakes in a box that wraps around the camera, so a few thousand fill the whole sky. */
function createSnow() {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: 18000 }, Math.random), 3));
  const snow = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms: { uTime: shared.uTime }, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
uniform float uTime;
void main() {
  vec3 p = position * 60.;
  p.y -= uTime * (2. + fract(position.x * 37.) * 1.5);
  p.x += sin(uTime * .7 + position.z * 40.) * .6;
  vec4 v = viewMatrix * vec4(cameraPosition + mod(p - cameraPosition, 60.) - 30., 1.);
  gl_Position = projectionMatrix * v;
  gl_PointSize = clamp(90. / -v.z, 1.5, 12.);
}`,
    fragmentShader: /* glsl */`
void main() {
  float d = length(gl_PointCoord - .5);
  gl_FragColor = vec4(${VIRADA ? '.62, .68, .9, .5' : '1., 1., 1., .85'} * smoothstep(.5, .2, d));
}`,
  }));
  snow.frustumCulled = false;
  return snow;
}

export const createCity: CreateCity = (scene) => {
  const layout = createLayout();
  const physics = createPhysics(layout);
  shared.uNoise.value = createNoise();
  shared.uCity.value = createCityMap(layout);
  // Without a DOM (tests) signs stay blank.
  shared.uSigns.value = typeof document === 'undefined' ? null : createSigns();
  const scenery = createScenery(layout);
  const sun = createSun(), splashes = createSplashes(scene);
  const update = (dt: number, focus: THREE.Vector3) => {
    shared.uTime.value += dt;
    shared.uFocus.value.copy(focus);
    scenery.update(dt, focus);
    splashes.update(dt);
    sun.follow(focus);
  };
  update(0, physics.spawn);
  scene.add(scenery.group, sun.light, sun.light.target);
  if (NATAL) scene.add(createSnow());
  // Without it the hero and the enemies are only shapes in the dark.
  if (VIRADA) scene.add(new THREE.HemisphereLight(0xa9b8ff, 0xffb27a, 0.8));
  scene.fog = new THREE.FogExp2(0, FOG.density);
  scene.fog.color.copy(FOG.color);
  scene.environment = createEnvironment();
  const { cars } = scenery, nearRoad = createRoads(layout.streets);
  const sight = { view: new THREE.Frustum(), shadow: null as THREE.Frustum | null }, seen = new THREE.Matrix4(), watched: ((sight: Sight) => void)[] = [];
  return {
    ...physics, moor(berth) { physics.moor?.(berth); scenery.moor(berth); }, update, cars, scare: scenery.crowd.scare, fadeRed: scenery.fadeRed, growStar: scenery.growStar, water: waterLevel, splash: splashes.splash,
    raycast(origin, dir, max) {
      const hit = physics.raycast(origin, dir, max);
      return cars.raycast(origin, dir, hit ? hit.distance : max) ?? hit;
    },
    groundHeight: (x, z, fromY) => cars.groundHeight(x, z, fromY, physics.groundHeight(x, z, fromY)),
    crownGap(x, z) {
      let least = Infinity;
      for (const t of layout.trees) {
        const dx = t.x - x, dz = t.z - z;
        least = Math.min(least, Math.sqrt(dx * dx + dz * dz) - CROWN * t.scale);
      }
      return least;
    },
    nearRoad,
    view(camera) {
      camera.updateMatrixWorld();
      sight.view.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      sight.shadow = sun.light.castShadow ? sun.box() : null;
      scenery.view(sight);
      for (const cull of watched) cull(sight);
    },
    watch(mesh) {
      const { send, cull } = createCull(mesh);
      watched.push(cull);
      return send;
    },
    detail(shadows, reach) {
      sun.resize(shadows);
      detail.reach = reach;
      scenery.refill();
    },
    // Buildings go last, so a car never leaves the hero inside a wall.
    collide(pos, radius, height) {
      const car = cars.collide(pos, radius, height);
      return physics.collide(pos, radius, height) ?? car;
    },
  };
};
