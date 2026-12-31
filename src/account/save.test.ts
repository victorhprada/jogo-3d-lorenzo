import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { merge, readLocal, tidy, writeLocal, type Save } from './save.ts';
import { isBehind, sync, type Row, type Store } from './sync.ts';

/** A device is its storage: the tests go from one to another. */
let disk = new Map<string, string>();
const device = (map = new Map<string, string>()) => (disk = map);
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => { disk.set(k, v); }, removeItem: (k: string) => { disk.delete(k); } } });
beforeEach(() => { device(); });

const save = (part: object): Save => tidy(part);
function account() {
  const it = { row: null as Row | null, lose: false, before: null as (() => void) | null };
  const store: Store = {
    get: async () => structuredClone(it.row),
    async put(data, was) {
      it.before?.();
      it.before = null;
      if ((it.row?.revision ?? null) !== was) return false;
      it.row = { data: structuredClone(data), revision: (was ?? 0) + 1 };
      if (it.lose) { it.lose = false; throw new Error('no answer'); }
      return true;
    },
  };
  return Object.assign(it, { store });
}
const yes = () => true, no = () => false;

test('the first login takes to the account what was played without one', async () => {
  const cloud = account();
  writeLocal(save({ name: 'Ana', coins: 300, owned: ['skin-gelo'], progress: { missions: 4, campaign: 2, villains: ['ferrugem'] } }));
  assert.equal(await sync('ana', cloud.store, yes), false);
  assert.equal(isBehind(), false);
  device();
  assert.equal(await sync('ana', cloud.store, yes), true);
  assert.deepEqual(readLocal(), save({ name: 'Ana', coins: 300, owned: ['skin-gelo'], progress: { missions: 4, campaign: 2, villains: ['ferrugem'] } }));
});

test('two devices add up, and syncing again changes nothing', async () => {
  const cloud = account();
  writeLocal(save({ coins: 500 }));
  await sync('ana', cloud.store, yes);
  const tablet = disk, phone = device();
  await sync('ana', cloud.store, yes);
  writeLocal(save({ coins: 100, owned: ['skin-gelo'], progress: { drones: 3 } })); // spent 400
  await sync('ana', cloud.store, yes);
  device(tablet);
  writeLocal(save({ coins: 550, progress: { drones: 2, saga: 1 } })); // earned 50, still without the item
  await sync('ana', cloud.store, yes);
  await sync('ana', cloud.store, yes);
  assert.deepEqual(readLocal(), save({ coins: 150, owned: ['skin-gelo'], progress: { drones: 5, saga: 1 } }));
  device(phone);
  await sync('ana', cloud.store, yes);
  assert.equal(readLocal().coins, 150);
});

test('during a game progress only goes up, and nothing is counted twice when the rest comes down', async () => {
  const cloud = account();
  writeLocal(save({ coins: 10 }));
  await sync('ana', cloud.store, yes);
  cloud.row = { data: { ...save({ coins: 110 }) }, revision: 2 }; // 100 more from another device
  writeLocal(save({ coins: 15 }));
  assert.equal(await sync('ana', cloud.store, no), false);
  assert.deepEqual([readLocal().coins, tidy(cloud.row!.data).coins], [15, 115]);
  writeLocal(save({ coins: 20 }));
  await sync('ana', cloud.store, no);
  assert.equal(await sync('ana', cloud.store, yes), true);
  assert.deepEqual([readLocal().coins, tidy(cloud.row!.data).coins], [120, 120]);
});

test('a write whose answer was lost, or that another device overtook, does not pay twice', async () => {
  const cloud = account();
  writeLocal(save({ coins: 70 }));
  cloud.lose = true;
  await assert.rejects(sync('ana', cloud.store, yes));
  writeLocal(save({ coins: 75 }));
  const here = disk;
  device();
  await sync('ana', cloud.store, yes);
  writeLocal(save({ coins: 71 })); // another device writes before this one comes back
  await sync('ana', cloud.store, yes);
  device(here);
  cloud.before = () => { const { data, revision } = cloud.row!; cloud.row = { data: { ...(data as Save), coins: 170 }, revision: revision + 1 }; };
  await sync('ana', cloud.store, yes);
  assert.equal(readLocal().coins, 175);
});

test('the progress of one account never goes into another', async () => {
  const ana = account(), bia = account();
  writeLocal(save({ coins: 900, name: 'Ana' }));
  await sync('ana', ana.store, yes);
  await sync('bia', bia.store, no);
  assert.equal(bia.row, null);
  assert.equal(await sync('bia', bia.store, yes), true);
  assert.deepEqual([readLocal(), tidy(bia.row!.data)], [save({}), save({})]);
});

test('damaged data becomes empty, and items of a newer version survive', () => {
  for (const raw of [null, 3, [], { coins: -1, owned: 'x', look: [], progress: 7, prizes: null, name: 4 }]) assert.deepEqual(tidy(raw), save({}));
  assert.deepEqual(merge(save({ owned: ['do-futuro'] }), save({}), save({})).owned, ['do-futuro']);
});
