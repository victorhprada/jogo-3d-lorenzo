// The carved front of Valhalla, made in Blender (blender/portal-valhalla.py): a portal on each long wall, posts and a frieze all round.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PORTAL, valhallaBays } from './asgard.ts';
import { CURB } from './layout.ts';
import { flatten } from './models.ts';
import { merge } from './props.ts';

/** Length of the piece of frieze in the model. */
const BAY = 5.5;

/** The south and the north half of the hall, apart so that the one behind the camera is not drawn. The models look along +Z. */
export function placePortals(model: THREE.Object3D) {
  const [portal, post, frieze] = ['Portal', 'Pilar', 'Friso'].map((name) => flatten(model.getObjectByName(name)!));
  return [1, -1].map((side) => {
    const parts = [portal.clone().translate(0, CURB, PORTAL.wall).rotateY(side > 0 ? 0 : Math.PI)];
    for (const { x, z, nx, nz, length, post: stands } of valhallaBays()) {
      if ((z || nx) * side < 0) continue; // the bay in the middle of a gable goes with the wall it faces
      const set = (g: THREE.BufferGeometry) => parts.push(g.rotateY(Math.atan2(nx, nz)).translate(x, CURB, z));
      set(frieze.clone().scale(length / BAY, 1, 1));
      if (stands) set(post.clone());
    }
    return merge(parts);
  });
}

export const loadPortals = async () => placePortals((await new GLTFLoader().loadAsync('/modelos/portal-valhalla.glb')).scene);
