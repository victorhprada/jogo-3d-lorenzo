// Models made in Blender (scripts in blender/, files in public/modelos), turned into geometry for the prop material.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RIDGE } from './asgard.ts';
import { merge, part } from './props.ts';

/** One geometry out of all meshes of a model. Colours, roughness, metalness and glow come from its materials; textures are ignored. */
export function flatten(model: THREE.Object3D) {
  const parts: THREE.BufferGeometry[] = [];
  model.updateMatrixWorld(true);
  model.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const { color, roughness, metalness, emissive, emissiveIntensity } = o.material as THREE.MeshStandardMaterial;
    const glow = emissive.getHex() ? emissiveIntensity : 0;
    parts.push(part(o.geometry.clone().applyMatrix4(o.matrixWorld), color.getHex(), [roughness, metalness, glow, 0]));
  });
  return merge(parts);
}

/** The dragon looks along +X from the end of the ridge; the second one is turned to the west. */
export const placeDragons = (dragon: THREE.BufferGeometry) =>
  merge([0, Math.PI].map((turn) => dragon.clone().translate(RIDGE.x, RIDGE.y, 0).rotateY(turn)));

export const loadDragons = async () => placeDragons(flatten((await new GLTFLoader().loadAsync('/modelos/cabeca-dragao.glb')).scene));
