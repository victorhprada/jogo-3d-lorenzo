// The insignia in use, pinned to the left side of the chest plate; to the right one on Estrondo, whose fur covers the left.
import * as THREE from 'three';
import type { Hero } from '../contracts.ts';
import type { Badge } from './catalog.ts';
import { createMedal } from './medal.ts';

const CLOSING = 1.9, SIZE = 0.13; // it waits for the armour to close, like the emblems; metres across

export function createPin({ outfit: { chest, shoulders } }: Hero) {
  const pin = new THREE.Group(), medals = new Map<Badge, THREE.Group>();
  let worn: Badge | undefined, placed = false, closed = CLOSING;
  pin.name = 'insignia';
  pin.scale.setScalar(SIZE);
  function place() {
    placed = true;
    const plate = chest.children.find((o): o is THREE.Mesh => o instanceof THREE.Mesh)!, from = new THREE.Vector3(shoulders.length > 1 ? -0.15 : 0.15, 0.36, -2), way = new THREE.Vector3(0, 0, 1);
    const hit = new THREE.Raycaster(from, way).intersectObject(new THREE.Mesh(plate.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })))[0];
    if (!hit) return;
    // Turned halfway to the slope of the plate, so that it is seen from the front and does not sink in.
    const normal = hit.face!.normal.clone();
    if (normal.z > 0) normal.negate();
    normal.add(new THREE.Vector3(0, 0, -1)).normalize();
    pin.position.copy(hit.point).addScaledVector(normal, SIZE * 0.12);
    pin.lookAt(pin.position.clone().add(normal));
    chest.add(pin);
  }
  return {
    set(item?: Badge) {
      worn = item;
      if (!item) return;
      if (!placed) place();
      if (!medals.has(item)) { const medal = createMedal(item); medals.set(item, medal); pin.add(medal); }
      for (const [badge, medal] of medals) medal.visible = badge === item;
    },
    update(dt: number, hero: Hero) {
      closed = hero.suited ? closed + dt : 0;
      pin.visible = !!worn && closed >= CLOSING;
    },
  };
}
