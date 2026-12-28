import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import test from 'node:test';
import { depth, picture, SCENES } from './scenes.ts';

test('every cover scene has its picture and depth, light enough to load first', () => {
  for (const { name, focus } of Object.values(SCENES).flat()) {
    assert.ok(focus > 0 && focus < 1);
    assert.ok(statSync(`public${picture(name)}`).size < 500_000, name);
    assert.ok(statSync(`public${picture(name, true)}`).size < 1_600_000, name);
    assert.ok(statSync(`public${depth(name)}`).size < 10_000, name);
  }
});
