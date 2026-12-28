import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { SKINS } from './skin.ts';
import { bodyParts, HAND_MADE, VILLAINS, type Villain } from './villain-body.ts';

// Node cannot open pictures: the textures of a model arrive blank, which is enough to measure it.
const noPictures = () => ({ name: 'EXT_texture_webp', loadTexture: async () => new Texture() });

test('every skin belongs to a villain and is in use', () => {
  const files = readdirSync(new URL('./skins/', import.meta.url)).map((f) => f.replace('.ts', ''));
  assert.deepEqual(Object.keys(SKINS).sort(), files.sort());
  for (const name of files) assert.ok((VILLAINS as readonly string[]).includes(name), name);
});

for (const [name, skin] of Object.entries(SKINS)) test(`the skin of ${name} finds its materials in the model`, async () => {
  const made = HAND_MADE[name as Villain], file = made ? null : readFileSync(new URL(`../../public/modelos/${name}.glb`, import.meta.url));
  const parts = bodyParts(made ? made() : (await new GLTFLoader().register(noPictures).parseAsync(new Uint8Array(file!).buffer, '')).scene), found = new Set<number>();
  for (const { name: part, geometry: { attributes: { aSkin, position } } } of parts) {
    assert.equal(aSkin.count, position.count, part);
    for (let i = 0; i < aSkin.count; i++) {
      found.add(aSkin.getX(i));
      assert.ok(aSkin.getY(i) > 0 && aSkin.getY(i) <= 2, `${part}: ${aSkin.getY(i)}`);
    }
  }
  skin!.parts.forEach((part, i) => assert.ok(found.has(i), `no ${part} in the model`));
  for (const [, part] of skin!.code.matchAll(/\bk_(\w+)/g)) assert.ok(skin!.parts.some((p) => p.replaceAll('-', '_') === part), part);
});
