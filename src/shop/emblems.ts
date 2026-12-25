// Emblems: decals laid over the plates of the back and of both shoulders.
import * as THREE from 'three';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import type { Hero } from '../contracts.ts';
import type { Emblem } from './catalog.ts';

const CLOSING = 1.9; // seconds the armour takes to close: the emblem waits for the plate under it

/** The geometry of a decal on the piece of a joint, where a ray from `from` (in the joint's space) towards its middle axis lands. */
function decal(joint: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, size: number) {
  const plate = joint.children.find((o): o is THREE.Mesh => o instanceof THREE.Mesh)!;
  const still = new THREE.Mesh(plate.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const way = to.clone().sub(from).normalize(), hit = new THREE.Raycaster(from, way).intersectObject(still)[0];
  if (!hit) return null;
  const looks = new THREE.Object3D();
  looks.lookAt(way.clone().negate());
  return new DecalGeometry(still, hit.point, looks.rotation, new THREE.Vector3(size, size, 0.14));
}

export function createEmblems({ outfit: { chest, shoulders } }: Hero) {
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d')!, picture = new THREE.CanvasTexture(canvas);
  canvas.width = canvas.height = 256;
  picture.colorSpace = THREE.SRGBColorSpace;
  picture.anisotropy = 8;
  const material = new THREE.MeshBasicMaterial({ map: picture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
  let decals: THREE.Mesh[] | undefined, worn = false, closed = CLOSING;

  function lay() {
    const places = [
      [chest, new THREE.Vector3(0, 0.27, 2), new THREE.Vector3(0, 0.27, 0), 0.24],
      ...shoulders.map((joint) => [joint, new THREE.Vector3(2, 0.75, 0.45), new THREE.Vector3(0.03, -0.02, 0), 0.15] as const),
    ] as const;
    return places.flatMap(([joint, from, to, size], i) => {
      const geometry = decal(joint, from, to, size);
      if (!geometry) return [];
      // The left arm is a mirrored copy of the right one.
      if (i === 2) { const uv = geometry.getAttribute('uv'); for (let k = 0; k < uv.count; k++) uv.setX(k, 1 - uv.getX(k)); }
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = 'emblem';
      joint.add(mesh);
      return [mesh];
    });
  }

  return {
    set(item?: Emblem) {
      worn = !!item;
      if (!item) return;
      decals ??= lay();
      const path = new Path2D(item.path);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, 256, 256);
      ctx.setTransform(2.2, 0, 0, 2.2, 18, 18);
      ctx.lineJoin = 'round';
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#0c0b16';
      ctx.stroke(path);
      ctx.fillStyle = `#${item.color.toString(16).padStart(6, '0')}`;
      ctx.fill(path);
      picture.needsUpdate = true;
    },
    update(dt: number, hero: Hero) {
      closed = hero.suited ? closed + dt : 0;
      for (const mesh of decals ?? []) mesh.visible = worn && closed >= CLOSING;
    },
  };
}
