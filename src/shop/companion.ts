// The object bought in the shop: a small copy of an enemy ship, repainted as a friend, that flies at the hero's left shoulder over a ring of light.
import * as THREE from 'three';
import type { Hero } from '../contracts.ts';
import { createShipMaterial, dressShip } from '../combat/ships.ts';
import type { Companion } from './catalog.ts';

const PLACE = new THREE.Vector3(-1, 2, 0.2), UP = new THREE.Vector3(0, 1, 0);

/** The enemy's paint gives way to the friend's: what had colour takes the new one, and the bare metal stays. */
export function repainted(paint: number) {
  const material = createShipMaterial(), enemy = material.onBeforeCompile, color = { value: new THREE.Color(paint) };
  material.onBeforeCompile = (shader, renderer) => {
    enemy.call(material, shader, renderer);
    shader.uniforms.friend = color;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 friend;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float most = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), least = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
        diffuseColor.rgb = mix(diffuseColor.rgb, friend * clamp(most * 2.6 + .08, 0., 1.), smoothstep(.18, .4, (most - least) / max(most, .001))); }`)
      // A toy fresh from the box: smoother than a ship of war.
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = roughnessFactor * .6 + .12;');
  };
  material.customProgramCacheKey = () => 'friend';
  return material;
}

export function createCompanion(scene: THREE.Scene) {
  const body = new THREE.Group();
  body.name = 'companion';
  body.visible = false;
  scene.add(body);
  const ships = new Map<string, THREE.Group>(), offset = PLACE.clone(), goal = new THREE.Vector3();
  let time = 0, now: Companion | undefined;

  function build({ ship, size, paint, glow }: Companion) {
    const shine = new THREE.Color(glow), material = repainted(paint), lamps = new THREE.MeshBasicMaterial({ color: shine.clone().multiplyScalar(3) });
    const group = new THREE.Group(), hull = new THREE.Mesh(new THREE.BufferGeometry(), material), light = new THREE.Mesh(new THREE.BufferGeometry(), lamps);
    // The ring of light it floats on.
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 6, 28).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: shine.clone().multiplyScalar(2), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.name = 'ring';
    ring.visible = false;
    hull.castShadow = true;
    group.add(hull, light, ring);
    void dressShip(ship, material, hull, light).then(() => {
      hull.geometry.computeBoundingBox();
      const { min, max } = hull.geometry.boundingBox!;
      if (max.x <= min.x) return;
      group.scale.setScalar(size / (max.x - min.x));
      ring.position.set((min.x + max.x) / 2, min.y - (max.y - min.y) * 0.25, (min.z + max.z) / 2);
      ring.userData.wide = Math.min(max.x - min.x, max.z - min.z) * 0.3;
      ring.visible = true;
    });
    body.add(group);
    return group;
  }

  return {
    set(item?: Companion) {
      now = item;
      if (item && !ships.has(item.ship)) ships.set(item.ship, build(item));
      for (const [ship, group] of ships) group.visible = ship === item?.ship;
      body.visible = !!item;
    },
    update(dt: number, hero: Hero) {
      if (!now) return;
      time += dt;
      const yaw = hero.object.rotation.y;
      // Only its place around the hero lags behind, so it keeps up at any speed.
      offset.lerp(goal.copy(PLACE).applyAxisAngle(UP, yaw), 1 - Math.exp(-5 * dt));
      body.position.copy(hero.position).add(offset);
      body.position.y += Math.sin(time * 2.2) * 0.09;
      body.rotation.set(Math.sin(time * 1.4) * 0.06, yaw + Math.PI, Math.sin(time * 1.7) * 0.1);
      const ring = ships.get(now.ship)?.getObjectByName('ring');
      ring?.scale.setScalar((ring.userData.wide ?? 0) * (1 + Math.sin(time * 3) * 0.12));
    },
  };
}
