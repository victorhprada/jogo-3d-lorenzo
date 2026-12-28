import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { CATALOG, itemOf, TRAILS, type ItemId } from './catalog.ts';

const folder = new URL('../../public/loja/', import.meta.url), ids = Object.keys(CATALOG) as ItemId[];

test('every thing of the shop has its keepsake, light enough for a phone', () => {
  for (const id of ids) {
    const file = new URL(`${id}.glb`, folder);
    assert.ok(existsSync(file), `${id}: run node loja/lembrancas.mjs`);
    const bytes = readFileSync(file), limit = itemOf(id).shelf === 'skin' ? 2100 : 700;
    assert.equal(bytes.subarray(0, 4).toString(), 'glTF', id);
    assert.ok(bytes.length <= limit * 1024, `${id}: ${Math.round(bytes.length / 1024)} kB of ${limit}`);
  }
  // Nothing left behind by an item that is gone.
  assert.deepEqual(readdirSync(folder).sort(), ids.map((id) => `${id}.glb`).sort());
});

test('each item has a look of its own', () => {
  for (const id of ids) {
    const item = itemOf(id);
    if (item.shelf === 'trail') assert.ok(TRAILS.includes(item.style), id);
    if (item.shelf === 'skin') for (const value of [...item.finish.rough, ...item.finish.metal, ...(item.finish.glow ?? []), item.finish.frost ?? 0]) assert.ok(value >= 0 && value <= 1, id);
  }
  // Two skins, two trails or two companions never look the same.
  const looks = ids.map((id) => { const { name: _name, price: _price, about: _about, ...look } = itemOf(id); return JSON.stringify(look); });
  assert.equal(new Set(looks).size, looks.length);
});
