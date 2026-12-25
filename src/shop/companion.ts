// The object bought in the shop: a small, friendly copy of an enemy ship that flies at the hero's left shoulder.
import * as THREE from 'three';
import type { Hero } from '../contracts.ts';
import { createShipMaterial, dressShip } from '../combat/ships.ts';
import type { Companion } from './catalog.ts';

const PLACE = new THREE.Vector3(-1, 2, 0.2), UP = new THREE.Vector3(0, 1, 0);

export function createCompanion(scene: THREE.Scene) {
  const body = new THREE.Group(), material = createShipMaterial(), lamps = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.4, 3.2) });
  body.name = 'companion';
  body.visible = false;
  scene.add(body);
  const ships = new Map<string, THREE.Group>(), offset = PLACE.clone(), goal = new THREE.Vector3();
  let time = 0, now: Companion | undefined;

  function build({ ship, size }: Companion) {
    const group = new THREE.Group(), hull = new THREE.Mesh(new THREE.BufferGeometry(), material), light = new THREE.Mesh(new THREE.BufferGeometry(), lamps);
    hull.castShadow = true;
    group.add(hull, light);
    void dressShip(ship, material, hull, light).then(() => {
      hull.geometry.computeBoundingBox();
      const { min, max } = hull.geometry.boundingBox!;
      if (max.x > min.x) group.scale.setScalar(size / (max.x - min.x));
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
    },
  };
}
