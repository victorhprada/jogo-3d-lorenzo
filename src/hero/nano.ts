import * as THREE from 'three';
import type { Kind } from './kit.ts';

const WAIT = 0.7, SPREAD = 2, CLOSED = WAIT + SPREAD;
const CORE = new THREE.Vector3(0, 1.4, 0), REACH = 1.45;

/** The armour grows out of the sternum in small cells and closes over the face last. */
export function createNano() {
  const front = { value: 2 };
  /** Runs up while the armour closes and back down to WAIT while it retracts. */
  let clock = CLOSED, worn = true;

  /** Adds the growth effect on top of the material's own shader changes. */
  const patch = (material: THREE.Material) => {
    const before = material.onBeforeCompile, key = material.customProgramCacheKey();
    material.onBeforeCompile = (shader, renderer) => {
      before.call(material, shader, renderer);
      shader.uniforms.nanoFront = front;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float nanoOrder; varying float vOrder; varying vec3 vCell; uniform float nanoFront;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vOrder = nanoOrder; vCell = position;
          transformed += normal * 0.035 * (1.0 - smoothstep(0.0, 0.22, nanoFront - nanoOrder));`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying float vOrder; varying vec3 vCell; uniform float nanoFront;
          float nanoHash(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float nanoAge = nanoFront - vOrder - 0.14 * nanoHash(floor(vCell * 75.0));
          if (nanoAge < 0.0) discard;`)
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
          gl_FragColor.rgb += vec3(0.12, 0.6, 1.0) * 2.0 * (1.0 - smoothstep(0.0, 0.07, nanoAge));`);
    };
    material.customProgramCacheKey = () => `nano ${key}`;
  };

  const reach = (at: THREE.Vector3) => Math.min(1, at.distanceTo(CORE) / REACH) * 0.85;
  const over = (at: THREE.Vector3) => 0.7 + at.y * 0.4 - at.z * 1.1;
  const setOrder = (geometry: THREE.BufferGeometry, order: (at: THREE.Vector3) => number) => {
    const pos = geometry.getAttribute('position'), at = new THREE.Vector3();
    geometry.setAttribute('nanoOrder', new THREE.BufferAttribute(Float32Array.from({ length: pos.count }, (_, i) => order(at.fromBufferAttribute(pos, i))), 1));
  };

  /** Hides the person wherever the armour has already closed. */
  const cover = (mesh: THREE.Mesh, isHead: boolean) => {
    setOrder(mesh.geometry, isHead ? over : reach);
    const material = mesh.material as THREE.Material, before = material.onBeforeCompile;
    material.onBeforeCompile = (shader, renderer) => {
      before.call(material, shader, renderer);
      shader.uniforms.nanoFront = front;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float nanoOrder; varying float vOrder;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOrder = nanoOrder;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vOrder; uniform float nanoFront;')
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (nanoFront - vOrder > 0.2) discard;');
    };
  };

  /** Call once in the rest pose. `head` closes last. */
  const bake = (root: THREE.Object3D, head: THREE.Object3D, materials: Partial<Record<Kind, THREE.Material>>) => {
    root.updateMatrixWorld(true);
    const shells: THREE.Mesh[] = [];
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !Object.values(materials).includes(mesh.material as THREE.Material)) return;
      shells.push(mesh);
      setOrder(mesh.geometry, mesh.parent === head ? over : (at) => reach(at.applyMatrix4(mesh.matrixWorld)));
    });
    return shells;
  };

  return {
    patch, bake, cover,
    start() { worn = true; clock = 0; },
    /** Takes the armour off or puts it back on; ignored while it is still moving. */
    toggle() {
      if (worn && clock === CLOSED) worn = false;
      else if (!worn && clock === WAIT) this.start();
    },
    /** The armour works from the moment it starts to grow. */
    get powered() { return worn && clock >= WAIT; },
    /** 0 without the armour, 1 when it is closed. */
    get grown() { return Math.max(0, clock - WAIT) / SPREAD; },
    /** The hand is on the reactor. */
    get pressing() { return worn && clock < WAIT + 0.2; },
    /** No armour at all is showing. */
    get bare() { return clock <= WAIT; },
    /** Returns true while the pilot is still partly uncovered. */
    update(dt: number) {
      clock = worn ? Math.min(clock + dt, CLOSED) : Math.max(clock - dt, WAIT);
      front.value = clock <= WAIT ? -1 : clock === CLOSED ? 2 : ((clock - WAIT) / SPREAD) * 1.3;
      return clock !== CLOSED;
    },
  };
}
