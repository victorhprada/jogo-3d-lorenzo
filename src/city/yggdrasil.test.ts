import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { YGGDRASIL } from './asgard.ts';
import { createLayout } from './layout.ts';
import { createPhysics } from './physics.ts';
import { readYggdrasil } from './yggdrasil.ts';

const file = readFileSync(new URL('../../public/modelos/yggdrasil.glb', import.meta.url));
const { scene } = await new GLTFLoader().parseAsync(new Uint8Array(file).buffer, '');
const { wood, near, far, tufts } = readYggdrasil(scene), { x: tx, z: tz } = YGGDRASIL;
const p = wood.attributes.position;

test('yggdrasil is light, valid and stands on its spot', (t) => {
  const sizes = [p.count / 3, near.index!.count / 3, far.index!.count / 3];
  t.diagnostic(`wood ${sizes[0]}, ${tufts.length} tufts of ${sizes[1]} or ${sizes[2]} triangles, ${Math.round(file.length / 1024)} kB`);
  assert.ok(sizes[0] + tufts.length * sizes[1] < 110_000 && sizes[0] + tufts.length * sizes[2] < 60_000 && file.length < 1_400_000);
  for (const [g, names] of [[wood, ['position', 'normal', 'color', 'aMat', 'aBark']], [near, ['position', 'normal', 'uv', 'color']], [far, ['position', 'normal', 'uv', 'color']]] as const)
    for (const name of names) assert.ok(g.getAttribute(name).count === g.attributes.position.count && g.getAttribute(name).array.every(Number.isFinite), name);
  wood.computeBoundingBox();
  const { min, max } = wood.boundingBox!;
  assert.ok(min.y < 0 && max.y > 150 && max.y < 220 && Math.max(tx - min.x, max.x - tx, tz - min.z, max.z - tz) < 121);
});

test('every tuft of yggdrasil hangs on a twig', () => {
  for (const o of tufts) {
    let gap = Infinity;
    for (let i = 0; i < p.count; i += 3) gap = Math.min(gap, (p.getX(i) - o.x) ** 2 + (p.getY(i) - o.y) ** 2 + (p.getZ(i) - o.z) ** 2);
    assert.ok(Math.sqrt(gap) < o.scale * 0.4, `${Math.sqrt(gap)} m from the wood`);
  }
});

test('the solids of yggdrasil follow the drawn wood', (t) => {
  const physics = createPhysics(createLayout(1889, true)), mesh = new Mesh(wood, new MeshBasicMaterial()), seen = new Raycaster();
  // Rays towards the trunk from all round, at the height of roots, trunk and boughs. The front faces must be the outer ones.
  let worst = 0, sum = 0, n = 0;
  for (const y of [1.2, 6, 15, 30, 45]) for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12, from = new Vector3(tx + Math.cos(a) * 60, y, tz + Math.sin(a) * 60), dir = new Vector3(-Math.cos(a), 0, -Math.sin(a));
    seen.set(from, dir);
    const drawn = seen.intersectObject(mesh)[0], solid = physics.raycast(from, dir, 60);
    assert.ok(drawn && solid, `no trunk at ${y} m`);
    // Low rays may meet a thin root that only one of the two has, further out.
    if (y < 10) continue;
    const gap = Math.abs(drawn.distance - solid.distance);
    worst = Math.max(worst, gap); sum += gap; n++;
  }
  t.diagnostic(`trunk: ${(sum / n).toFixed(2)} m apart on average, ${worst.toFixed(2)} m at most`);
  assert.ok(worst < 2.6 && sum / n < 1);
  // From below, boughs and the underside: whatever stops a ray is drawn there.
  let hits = 0, most = 0;
  const face = new Triangle(), spot = new Vector3();
  for (let x = -60; x <= 60; x += 6) for (let z = -60; z <= 60; z += 6) {
    const from = new Vector3(tx + x, 45, tz + z), up = new Vector3(0, 1, 0), solid = Math.hypot(x, z) > 14 ? physics.raycast(from, up, 80) : null;
    if (!solid) continue;
    hits++;
    let gap = Infinity;
    for (let i = 0; i < p.count; i += 3) gap = Math.min(gap, face.setFromAttributeAndIndices(p, i, i + 1, i + 2).closestPointToPoint(solid.point, spot).distanceTo(solid.point));
    most = Math.max(most, gap);
    assert.ok(gap < 2, `solid ${gap} m from the wood`);
  }
  t.diagnostic(`boughs: ${hits} met, solids at most ${most.toFixed(2)} m apart from the wood`);
  assert.ok(hits > 15, `${hits} boughs met`);
});
