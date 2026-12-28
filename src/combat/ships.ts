// Ships made in Blender (scripts in blender/, files in public/modelos), as geometry for instanced meshes.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type ShipName = 'couracado' | 'ferrao' | 'drone';

/** One geometry out of the parts of a model: vertex colours as painted in Blender, and aMat with roughness, metalness and glow. Lamps have aCentre, the middle of each. */
export function join(models: THREE.Object3D[], painted: boolean) {
  const parts: THREE.BufferGeometry[] = [];
  for (const model of models) model.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const from = o.geometry as THREE.BufferGeometry, geo = new THREE.BufferGeometry().setIndex(from.index), n = from.attributes.position.count;
    geo.setAttribute('position', from.attributes.position);
    if (painted) {
      const { roughness, metalness, emissive, emissiveIntensity } = o.material as THREE.MeshStandardMaterial;
      const mat = [roughness, metalness, emissive.getHex() ? emissiveIntensity : 0];
      geo.setAttribute('normal', from.attributes.normal);
      // A model that comes with a texture has no painted corners: white leaves the texture as it is.
      geo.setAttribute('color', from.attributes.color ?? new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      if (from.attributes.uv) geo.setAttribute('uv', from.attributes.uv);
      geo.setAttribute('aMat', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => mat).flat(), 3));
    }
    geo.applyMatrix4(o.matrixWorld);
    if (!painted) {
      geo.computeBoundingBox();
      const centre = geo.boundingBox!.getCenter(new THREE.Vector3()).toArray();
      geo.setAttribute('aCentre', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => centre).flat(), 3));
    }
    parts.push(geo);
  });
  return mergeGeometries(parts)!;
}

/** The hull, and the lamps where the model has them. */
export function shipParts(model: THREE.Object3D) {
  model.updateWorldMatrix(true, true);
  const named = (part: string) => model.children.filter((o) => o.name.includes(part));
  const hull = named('-casco'), lamps = named('-luz');
  if (!hull.length) throw new Error('model without a hull');
  return { hull: join(hull, true), lamps: lamps.length ? join(lamps, false) : undefined };
}

/** Smooth, unlike the flat material of the simple shapes: the chamfers carry their own normals. */
export function createShipMaterial() {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aMat; varying vec3 vMat;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMat;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= vMat.x;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= vMat.y;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vMat.z;');
  };
  return material;
}

/** The game stretches the lamps of a ship before it shoots. Each one swells in its place, instead of moving away from the hull. */
export function lampsInPlace(lamps: THREE.Material) {
  const material = lamps.clone();
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aCentre;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  transformed += aCentre * (length(instanceMatrix[2].xyz) / vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)) - 1.0);
#endif`);
  };
  return material;
}

/** The coin of the shop is built like a ship. Puts the model into meshes that show a simple shape until it arrives, and keep it if it never does. */
export async function dressShip(name: ShipName | 'moeda', material: THREE.Material, hull: THREE.Mesh, lamps?: THREE.Mesh) {
  if (typeof document === 'undefined') return; // tests read the files themselves
  try {
    const parts = shipParts((await new GLTFLoader().loadAsync(`/modelos/${name}.glb`)).scene);
    hull.geometry.dispose();
    hull.geometry = parts.hull;
    hull.material = material;
    if (!lamps || !parts.lamps) return;
    lamps.geometry.dispose();
    lamps.geometry = parts.lamps;
    lamps.material = lampsInPlace(lamps.material as THREE.Material);
  } catch (error) {
    console.error(`Modelo ${name}:`, error);
  }
}
