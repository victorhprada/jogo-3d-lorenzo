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
  /** Centre and radius of each copy in the world, worked out once for the copies that stay where they are. */
  let balls = new Float32Array(mesh.instanceMatrix.count * 4), known = false;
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
    known = false;
    box.setFromBufferAttribute(position as THREE.BufferAttribute).getBoundingSphere(ball);
    ({ x: cx, y: cy, z: cz } = ball.center);
    radius = ball.radius;
  };
  const locate = () => {
    const m = mesh.instanceMatrix.array;
    if (balls.length < total * 4) balls = new Float32Array(mesh.instanceMatrix.count * 4);
    for (let i = 0, o = 0, b = 0; i < total; i++, o += 16, b += 4) {
      balls[b] = m[o] * cx + m[o + 4] * cy + m[o + 8] * cz + m[o + 12];
      balls[b + 1] = m[o + 1] * cx + m[o + 5] * cy + m[o + 9] * cz + m[o + 13];
      balls[b + 2] = m[o + 2] * cx + m[o + 6] * cy + m[o + 10] * cz + m[o + 14];
      const scale = Math.sqrt(Math.max(m[o] ** 2 + m[o + 1] ** 2 + m[o + 2] ** 2, m[o + 4] ** 2 + m[o + 5] ** 2 + m[o + 6] ** 2, m[o + 8] ** 2 + m[o + 9] ** 2 + m[o + 10] ** 2));
      // Room for what the shaders move: limbs, a runner leaning forwards.
      balls[b + 3] = radius * scale * 1.1 + 0.5;
    }
    known = true;
  };
  /** Puts the copies of one kind after the other, keeping the order within each. Those seen only slide down in place. */
  const sort = (array: THREE.TypedArray, size: number) => {
    const n = total * size;
    if (spare.length < n) spare = new Float32Array(n * 2);
    let to = 0, shadows = 0, hidden = n;
    for (let i = 0, from = 0; i < total; i++, from += size) {
      const kind = kinds[i];
      if (kind === SEEN) {
        if (to !== from) for (let k = 0; k < size; k++) array[to + k] = array[from + k];
        to += size;
      } else if (kind === SHADOW) {
        for (let k = 0; k < size; k++) spare[shadows + k] = array[from + k];
        shadows += size;
      } else {
        hidden -= size;
        for (let k = 0; k < size; k++) spare[hidden + k] = array[from + k];
      }
    }
    for (let k = 0; k < shadows; k++) array[to++] = spare[k];
    // The hidden ones were put aside from the end backwards.
    for (let from = n - size; from >= hidden; from -= size, to += size) for (let k = 0; k < size; k++) array[to + k] = spare[from + k];
  };
  return {
    /** The first `count` copies were written. */
    send(count: number) {
      total = seen = kept = count;
      fresh = true;
      known = false;
      show();
      upload(count);
    },
    cull({ view, shadow }: Sight) {
      if (!total) return;
      measure();
      if (!known) locate();
      const casts = shadow && mesh.castShadow ? shadow.planes : null;
      if (kinds.length < total) kinds = new Uint8Array(total * 2);
      let sorted = true, last = SEEN;
      seen = kept = 0;
      for (let i = 0, b = 0; i < total; i++, b += 4) {
        const x = balls[b], y = balls[b + 1], z = balls[b + 2], r = balls[b + 3];
        const kind = inside(view.planes, x, y, z, r) ? SEEN : casts && inside(casts, x, y, z, r) ? SHADOW : HIDDEN;
        if (kind === SEEN) seen++;
        if (kind !== HIDDEN) kept++;
        if (kind < last) sorted = false;
        kinds[i] = last = kind;
      }
      show();
      // A still camera leaves the order as it was: nothing to send again.
      if (sorted) { if (fresh || kept > sent) upload(kept); return; }
      for (const a of parts()) sort(a.array, a.itemSize);
      sort(balls, 4);
      upload(kept);
    },
  };
}
