// Draws only the copies of a model that can show in this frame, instead of all those around the hero.
import * as THREE from 'three';

/** What can show in this frame: the camera's view and, with a shadow map, the box the sun's shadows are drawn from. */
export interface Sight { view: THREE.Frustum; shadow: THREE.Frustum | null }

const SEEN = 0, SHADOW = 1, HIDDEN = 2;
const box = new THREE.Box3(), ball = new THREE.Sphere();
let kinds = new Uint8Array(1024), spare = new Float32Array(16384);

const inside = (planes: THREE.Plane[], x: number, y: number, z: number, r: number) => {
  for (let i = 0; i < 6; i++) { const { normal, constant } = planes[i]; if (normal.x * x + normal.y * y + normal.z * z + constant < -r) return false; }
  return true;
};

/**
 * Sorts the copies of an instanced mesh: first those the camera sees, then those only the shadow map needs. The camera
 * draws the first group and the shadow map both, so a tree behind the camera still casts its shadow in front of it.
 * `send` takes the place of setting `mesh.count`; until `cull` is first called, all copies are drawn.
 */
export function createCull(mesh: THREE.InstancedMesh) {
  let total = 0, seen = 0, kept = 0, sent = 0, fresh = false;
  let measured: unknown = null, cx = 0, cy = 0, cz = 0, radius = 0;
  const parts = () => [mesh.instanceMatrix, ...Object.values(mesh.geometry.attributes).filter((a): a is THREE.InstancedBufferAttribute => 'isInstancedBufferAttribute' in a)];
  const upload = (count: number) => {
    for (const a of parts()) { a.clearUpdateRanges(); a.addUpdateRange(0, count * a.itemSize); a.needsUpdate = true; }
    sent = count;
    fresh = false;
  };
  const show = () => { mesh.count = seen; mesh.visible = kept > 0; };
  mesh.onBeforeShadow = () => { mesh.count = kept; };
  mesh.onAfterShadow = show;
  /** The model's bounds, measured again when the model is changed for another. */
  const measure = () => {
    const { position } = mesh.geometry.attributes;
    if (position === measured) return;
    measured = position;
    box.setFromBufferAttribute(position as THREE.BufferAttribute).getBoundingSphere(ball);
    ({ x: cx, y: cy, z: cz } = ball.center);
    radius = ball.radius;
  };
  return {
    /** The first `count` copies were written. */
    send(count: number) {
      total = seen = kept = count;
      fresh = true;
      show();
      upload(count);
    },
    cull({ view, shadow }: Sight) {
      if (!total) return;
      measure();
      const m = mesh.instanceMatrix.array, casts = shadow && mesh.castShadow ? shadow.planes : null;
      if (kinds.length < total) kinds = new Uint8Array(total * 2);
      let sorted = true, last = SEEN;
      seen = kept = 0;
      for (let i = 0, o = 0; i < total; i++, o += 16) {
        const x = m[o] * cx + m[o + 4] * cy + m[o + 8] * cz + m[o + 12], y = m[o + 1] * cx + m[o + 5] * cy + m[o + 9] * cz + m[o + 13], z = m[o + 2] * cx + m[o + 6] * cy + m[o + 10] * cz + m[o + 14];
        const scale = Math.sqrt(Math.max(m[o] ** 2 + m[o + 1] ** 2 + m[o + 2] ** 2, m[o + 4] ** 2 + m[o + 5] ** 2 + m[o + 6] ** 2, m[o + 8] ** 2 + m[o + 9] ** 2 + m[o + 10] ** 2));
        // Room for what the shaders move: limbs, a runner leaning forwards.
        const r = radius * scale * 1.1 + 0.5;
        const kind = inside(view.planes, x, y, z, r) ? SEEN : casts && inside(casts, x, y, z, r) ? SHADOW : HIDDEN;
        if (kind === SEEN) seen++;
        if (kind !== HIDDEN) kept++;
        if (kind < last) sorted = false;
        kinds[i] = last = kind;
      }
      show();
      // A still camera leaves the order as it was: nothing to send again.
      if (sorted) { if (fresh || kept > sent) upload(kept); return; }
      for (const a of parts()) {
        const size = a.itemSize, array = a.array, n = total * size;
        if (spare.length < n) spare = new Float32Array(n * 2);
        spare.set(array.subarray(0, n));
        let to = 0;
        for (let kind = SEEN; kind <= HIDDEN; kind++) for (let i = 0; i < total; i++) {
          if (kinds[i] !== kind) continue;
          for (let k = 0, from = i * size; k < size; k++) array[to++] = spare[from + k];
        }
      }
      upload(kept);
    },
  };
}
