import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { CAST } from '../cast.ts';
import { BOOKS } from './books.ts';

const folder = new URL('../../public/livros/', import.meta.url);

test('every book belongs to a character, and every page has its picture and few words', () => {
  const used = new Set<string>();
  for (const [id, { cover, pages }] of Object.entries(BOOKS)) {
    assert.ok(CAST.some((who) => who.id === id), id);
    for (const picture of [cover, ...pages.map((page) => page.picture)]) { assert.ok(!used.has(picture), `${picture} twice`); used.add(picture); }
    for (const { title, text, list = [] } of pages) assert.ok([...text, ...list].join(' ').length <= 460, `${title}: too long for a page on a phone`);
  }
  assert.deepEqual(readdirSync(folder).sort(), [...used].map((picture) => `${picture}.webp`).sort());
});

test('the pictures stay light: a whole book is fetched when it is opened, and kept', () => {
  for (const file of readdirSync(folder)) assert.ok(statSync(new URL(file, folder)).size <= 320_000, file);
});
