import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATALOG, itemsOn, SHELVES, type Shelf } from './catalog.ts';
import { createWallet, missionPay } from './wallet.ts';

const use = (storage: unknown) => Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
function memory(start: string | null = null) {
  const store = { text: start, getItem: () => store.text, setItem: (_: string, value: string) => { store.text = value; } };
  use(store);
  return store;
}

test('coins buy an item once, dress the hero and survive a reload', () => {
  memory();
  const wallet = createWallet(), { price } = CATALOG['skin-oceano'];
  wallet.earn(price - 1);
  assert.equal(wallet.buy('skin-oceano'), false);
  assert.deepEqual([wallet.coins, wallet.owns('skin-oceano')], [price - 1, false]);
  wallet.earn(price + 1);
  assert.equal(wallet.buy('skin-oceano'), true);
  assert.equal(wallet.buy('skin-oceano'), false); // never paid for twice
  assert.deepEqual([wallet.coins, wallet.look.skin], [price, 'skin-oceano']);
  assert.equal(wallet.buy('skin-selva'), true);
  const again = createWallet();
  assert.deepEqual([again.coins, again.look.skin, again.owns('skin-oceano')], [0, 'skin-selva', true]);
  again.toggle('skin-selva');
  assert.equal(createWallet().look.skin, undefined);
  again.toggle('skin-ouro'); // not owned
  assert.equal(again.look.skin, undefined);
});

test('damaged or blocked storage gives an empty wallet that still works', () => {
  for (const text of ['{', 'null', '[]', '3', '{"coins":-5,"owned":3,"look":7}', '{"coins":1.5,"owned":["nada","toString"],"look":{"skin":"skin-ouro"}}']) {
    memory(text);
    const wallet = createWallet();
    assert.deepEqual([wallet.coins, { ...wallet.look }, wallet.owns('skin-ouro')], [0, {}, false], text);
  }
  memory('{"owned":["skin-gelo"],"look":{"emblem":"skin-gelo"}}');
  assert.deepEqual({ ...createWallet().look }, {}); // on the wrong shelf
  const blocked = () => { throw new Error('blocked'); };
  use({ getItem: blocked, setItem: blocked });
  const wallet = createWallet();
  wallet.earn(100);
  assert.ok(wallet.buy('emblema-raio'));
});

test('harder levels pay more and the first win over a villain has a bonus', () => {
  assert.ok(missionPay('race', false, 'facil') < missionPay('race', false, 'medio') && missionPay('race', false, 'medio') < missionPay('race', false, 'dificil'));
  assert.equal(missionPay('ferrugem', true, 'medio') - missionPay('ferrugem', false, 'medio'), 150);
  assert.ok(missionPay('ferrugem', false, 'facil') > missionPay('guard', false, 'facil'));
});

test('every shelf has goods, and something a beginner can soon pay for', () => {
  for (const shelf of (Object.keys(SHELVES) as Shelf[]).filter((s) => s !== 'badge')) {
    const prices = itemsOn(shelf).map((id) => CATALOG[id].price);
    assert.ok(prices.length >= 3 && prices.every((p) => Number.isInteger(p) && p > 0) && Math.min(...prices) <= 250, shelf);
  }
});
