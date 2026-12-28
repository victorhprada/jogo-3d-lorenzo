// Emblems: badges of enamel with a golden rim, in relief, laid over the plates of the back and of both shoulders.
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
  const sheet = () => { const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256; return canvas.getContext('2d')!; };
  const ctx = sheet(), high = sheet(), picture = new THREE.CanvasTexture(ctx.canvas), relief = new THREE.CanvasTexture(high.canvas);
  picture.colorSpace = THREE.SRGBColorSpace;
  picture.anisotropy = relief.anisotropy = 8;
  // The relief is only in the light: the rim stands above the enamel, and both above the plate.
  const material = new THREE.MeshStandardMaterial({ map: picture, bumpMap: relief, bumpScale: 3, metalness: 0.75, roughness: 0.3, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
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
      const path = new Path2D(item.path), css = (color: THREE.Color) => `#${color.getHexString()}`, enamel = new THREE.Color(item.color);
      for (const c of [ctx, high]) {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, 256, 256);
        c.setTransform(2.2, 0, 0, 2.2, 18, 18);
        c.lineJoin = 'round';
      }
      /** From the outside in: [width of the line, its colour, how high it stands]. */
      const rings: [number, string, number][] = [[13, '#0c0b16', 0.25], [10, '#a86a14', 0.7], [6, '#ffd166', 1], [2, '#c98a1e', 0.75]];
      for (const [width, color, height] of rings) {
        ctx.lineWidth = high.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.stroke(path);
        high.strokeStyle = `rgb(${height * 255} ${height * 255} ${height * 255})`;
        high.stroke(path);
      }
      // The enamel is lighter where the light of the sky would fall on it.
      const shade = ctx.createLinearGradient(0, 0, 0, 100);
      shade.addColorStop(0, css(enamel.clone().lerp(new THREE.Color(0xffffff), 0.35)));
      shade.addColorStop(0.55, css(enamel));
      shade.addColorStop(1, css(enamel.clone().multiplyScalar(0.6)));
      ctx.fillStyle = shade;
      ctx.fill(path);
      high.fillStyle = 'rgb(140 140 140)';
      high.fill(path);
      picture.needsUpdate = relief.needsUpdate = true;
    },
    update(dt: number, hero: Hero) {
      closed = hero.suited ? closed + dt : 0;
      for (const mesh of decals ?? []) mesh.visible = worn && closed >= CLOSING;
    },
  };
}
