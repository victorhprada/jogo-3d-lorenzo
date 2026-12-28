import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BoxGeometry, DirectionalLight, Frustum, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshBasicMaterial, PerspectiveCamera, Scene, Vector3 } from 'three';
import type { Camera, WebGLRenderer } from 'three';
import { createCity } from './city.ts';
import { createCull } from './sight.ts';
import type { Sight } from './sight.ts';

const frustumOf = (camera: Camera) => {
  camera.updateMatrixWorld();
  return new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
};
/** What the renderer does around the shadow map's draw of a mesh. */
const inShadowPass = (mesh: InstancedMesh) => {
  const none = undefined as unknown as WebGLRenderer;
  (mesh.onBeforeShadow as (r: WebGLRenderer) => void)(none);
  const { count } = mesh;
  (mesh.onAfterShadow as (r: WebGLRenderer) => void)(none);
  return count;
};

test('the camera draws what it sees, and the shadow map also what casts from outside the view', () => {
  // Ten boxes in a row along x, one every 10 m; each carries its own number.
  const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial(), 10), id = new InstancedBufferAttribute(new Float32Array(10), 1);
  mesh.geometry.setAttribute('aId', id);
  mesh.castShadow = true;
  const { send, cull } = createCull(mesh);
  const fill = () => { for (let i = 0; i < 10; i++) { mesh.setMatrixAt(i, new Matrix4().makeTranslation(i * 10, 0, 0)); id.array[i] = i; } send(10); };
  fill();
  assert.equal(mesh.count, 10, 'all drawn until a view is given');

  // Looks down -z at box 7 from 20 m: only boxes 6 to 8 fit in the view.
  const camera = new PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.set(70, 0, 20);
  const view = frustumOf(camera);
  const lamp = new PerspectiveCamera(60, 1, 0.1, 100);
  lamp.position.set(10, 0, 20);
  const sight: Sight = { view, shadow: frustumOf(lamp) };
  cull(sight);
  const drawn = () => [...id.array.slice(0, mesh.count)], numbers = (n: number) => [...id.array.slice(0, n)];
  assert.deepEqual(drawn(), [6, 7, 8]);
  assert.deepEqual(numbers(inShadowPass(mesh)), [6, 7, 8, 0, 1, 2], 'the shadow map also gets those around the lamp');
  assert.equal(mesh.count, 3, 'and the camera goes back to its own');
  for (let i = 0; i < 6; i++) assert.equal(new Vector3().setFromMatrixPosition(new Matrix4().fromArray(mesh.instanceMatrix.array, i * 16)).x, id.array[i] * 10, 'each number stays with its box');
  assert.deepEqual([...id.array].sort(), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 'none is lost for the next frame');

  // The camera turns round: what was hidden comes back.
  camera.position.set(40, 0, 20);
  sight.view = frustumOf(camera);
  cull(sight);
  assert.deepEqual(drawn().sort(), [3, 4, 5]);
  // Without the shadow map, or on a mesh that casts none, only the view counts.
  sight.shadow = null;
  cull(sight);
  assert.equal(inShadowPass(mesh), 3);
  // A still camera sends nothing again.
  const version = mesh.instanceMatrix.version;
  cull(sight);
  assert.equal(mesh.instanceMatrix.version, version);
  fill();
  assert.equal(mesh.count, 10);
  cull(sight);
  assert.deepEqual(drawn(), [3, 4, 5]);
});

test('with a camera the city draws less, and all of it again without one', () => {
  const scene = new Scene(), city = createCity(scene), camera = new PerspectiveCamera(62, 16 / 9, 0.1, 4000);
  const drawn = () => { let n = 0; scene.traverse((o) => { if (o instanceof InstancedMesh && o.visible) n += o.count; }); return n; };
  city.update(0.016, city.spawn);
  const all = drawn();
  camera.position.copy(city.spawn).add(new Vector3(0, 2, 6));
  city.view!(camera);
  const ahead = drawn();
  assert.ok(ahead > all * 0.1 && ahead < all * 0.7, `${ahead} of ${all}`);
  // Looking the other way shows the rest: both halves together are at least the whole.
  camera.rotation.y = Math.PI;
  city.view!(camera);
  assert.ok(ahead + drawn() < all * 1.2);
  assert.ok(scene.children.some((o) => o instanceof DirectionalLight && o.castShadow));
  // People and cars are written again in each update; the rings only when the hero has moved.
  city.detail!(2048, 1);
  city.update(0.016, city.spawn);
  assert.ok(Math.abs(drawn() - all) < all * 0.02);
});
