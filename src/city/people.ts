// Passers-by made in Blender (blender/pedestres.py, public/modelos/pedestres.glb), as the people material reads them.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const LOOKS = ['casaco', 'vestido', 'mochila'];
/** For each look, its geometry from very near, near and far away. */
export type People = THREE.BufferGeometry[][];

/** The place of each person in the file is only for viewing it in Blender, so it is left out. */
export const readPeople = (scene: THREE.Object3D): People => LOOKS.map((look) => [0, 1, 2].map((level) => {
  const parts: THREE.BufferGeometry[] = [];
  scene.getObjectByName(`${look}-${level}`)!.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const { index, attributes: { position, normal, _body } } = o.geometry as THREE.BufferGeometry;
    parts.push(new THREE.BufferGeometry().setIndex(index).setAttribute('position', position).setAttribute('normal', normal).setAttribute('aBody', _body));
  });
  return mergeGeometries(parts)!;
}));

export const loadPeople = async () => readPeople((await new GLTFLoader().loadAsync('/modelos/pedestres.glb')).scene);
