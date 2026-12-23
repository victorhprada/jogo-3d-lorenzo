import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InstancedMesh, Mesh, Scene, ShaderLib, Texture, Vector3 } from 'three';
import type { Material, WebGLProgramParametersWithUniforms, WebGLRenderer } from 'three';
import { createCity } from './city.ts';
import { PARK, createLayout } from './layout.ts';
import { photoBark, photoLeaves, treeShapes } from './trees.ts';

const compiled = (material: Material) => {
  const { vertexShader, fragmentShader } = ShaderLib.standard, shader = { uniforms: {}, vertexShader, fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as unknown as WebGLRenderer);
  return shader;
};

test('the photographs find their places in the shaders', () => {
  const leaves = compiled(photoLeaves(new Texture())), bark = compiled(photoBark(new Texture(), new Texture()));
  for (const part of ['.72 * vTint', 'smoothstep(0., .8, through)', 'vec2 texel']) assert.ok(leaves.fragmentShader.includes(part), part);
  for (const part of ['uniform sampler2D uBark', 'texture2D(uBark, vBark)', 'texture2D(uBarkN, vBark)']) assert.ok(bark.fragmentShader.includes(part), part);
  for (const part of ['attribute vec2 aBark', 'vBark = aBark']) assert.ok(bark.vertexShader.includes(part), part);
});

test('trees are sound and keep the city within its budget', (t) => {
  const shapes = treeShapes(), count = Object.values(shapes).map((g) => g.index!.count / 3);
  t.diagnostic(`triangles: ${count.join(', ')}`);
  for (const g of Object.values(shapes)) {
    assert.ok(g.attributes.position.array.every(Number.isFinite) && g.attributes.normal.array.every(Number.isFinite));
    assert.ok(g.index!.array.every((i) => i < g.attributes.position.count));
    g.computeBoundingBox();
    const top = g.boundingBox!.max.y; // the large cards in the distance have clear corners above the crown
    assert.ok(top > 5 && top < 12, `${top} m tall`);
  }
  // The scene test counts the simple trees, since the photographs need a browser: put what these ones cost in their place.
  const scene = new Scene(), city = createCity(scene), { trees, spawn } = createLayout(), { near, far, distant, wood } = shapes;
  const park = (PARK.x0 + PARK.x1) / 2, places = [spawn, { x: park, y: 0, z: PARK.z0 + 120 }, { x: park, y: 0, z: PARK.z1 - 120 }];
  for (const { x, y, z } of places) {
    city.update(0.016, new Vector3(x, y, z));
    let triangles = 0;
    let ring = 0;
    scene.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      // The first rings of trees, in the order of scenery.ts; the trunks far away stay simple.
      const swapped = o instanceof InstancedMesh && o.instanceMatrix.count === trees.length ? [near, far, distant, wood][ring++] : undefined;
      const g = swapped ?? o.geometry;
      triangles += (g.index ?? g.attributes.position).count / 3 * (o instanceof InstancedMesh ? o.count : 1);
    });
    assert.equal(ring, 5);
    t.diagnostic(`${Math.round(triangles)} triangles at ${Math.round(x)}, ${Math.round(z)}`);
    assert.ok(triangles < 1_200_000);
  }
});
