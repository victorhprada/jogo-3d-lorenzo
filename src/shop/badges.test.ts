import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Box3, Mesh, Vector3 } from 'three';
import { CAMPAIGNS, SEASON_LENGTH, seasonsDone } from '../missions/campaign.ts';
import { shownOn, awardBadges, awardParty, badgeOf, badgeState, dayOf, howToEarn, seasonOf } from './badges.ts';
import { itemsOn } from './catalog.ts';
import { createMedal, outlines } from './medal.ts';
import { createWallet } from './wallet.ts';

let text: string | null = null;
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => text, setItem: (_: string, value: string) => { text = value; } }, configurable: true });
const steps = (world: 'porto' | 'asgard', season = 1) => CAMPAIGNS[world].seasons.slice(0, season).flatMap((s) => s.chapters.flatMap((c) => c.steps)).length;

test('finishing the season in time gives its insignia, free, once, and it survives a reload', () => {
  text = null;
  const wallet = createWallet(), id = 'insignia-asgard-1', day = '2027-01-31';
  assert.deepEqual(awardBadges(wallet, { campaign: 0, saga: steps('asgard') - 1 }, day), []);
  assert.equal(badgeState(id, wallet, day), 'open');
  assert.equal(wallet.buy(id), false, 'nobody takes it before finishing');
  assert.deepEqual(awardBadges(wallet, { campaign: 0, saga: steps('asgard') }, day), [id]);
  assert.deepEqual(awardBadges(wallet, { campaign: 0, saga: steps('asgard') }, day), []);
  // It waits for the player, also after the season is over.
  const later = createWallet();
  assert.equal(badgeState(id, later, '2027-06-01'), 'ready');
  assert.ok(later.buy(id));
  const again = createWallet();
  assert.deepEqual([again.coins, again.look.badge, again.owns(id), again.prize(id)?.day], [0, id, true, day]);
  assert.match(again.prize(id)!.code, /^ASGARD-1-[A-Z2-9]{6}$/);
});

test('after the last day the insignia is gone, and each world has its own', () => {
  text = null;
  const wallet = createWallet(), all = { campaign: steps('porto'), saga: steps('asgard') };
  assert.deepEqual(awardBadges(wallet, all, '2027-02-01'), []);
  assert.equal(badgeState('insignia-porto-1', wallet, '2027-02-01'), 'over');
  assert.deepEqual(awardBadges(wallet, { ...all, saga: 0 }, '2027-01-02'), ['insignia-porto-1']);
  text = '{"owned":["insignia-porto-1"],"look":{"badge":"insignia-porto-1"},"prizes":{"insignia-porto-1":{"day":3}}}';
  const broken = createWallet();
  assert.deepEqual([broken.owns('insignia-porto-1'), { ...broken.look }], [false, {}]);
});

test('every insignia belongs to a season with a last day, and a season still being told is never finished', () => {
  for (const id of itemsOn('badge')) {
    assert.equal(badgeOf(id).price, 0);
    assert.match(seasonOf(id).until, /^\d{4}-\d\d-\d\d$/);
    assert.match(howToEarn(id), badgeOf(id).party ? /(em 31 de dezembro ou 1 de janeiro|de 16 a 24 de janeiro)\.$/ : /até \d+ de [a-zç]+\.$/);
  }
  for (const world of ['porto', 'asgard'] as const) CAMPAIGNS[world].seasons.forEach(({ chapters }, i) => assert.equal(seasonsDone(world, 999).includes(i + 1), chapters.length === SEASON_LENGTH));
  assert.equal(dayOf(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
});

test('the insignia of the party is won only in its two days, and finishing a season does not give it', () => {
  text = null;
  const wallet = createWallet(), id = 'insignia-virada-2027';
  assert.ok(!awardBadges(wallet, { campaign: 999, saga: 999 }, '2026-12-31').includes(id));
  for (const day of ['2026-12-30', '2027-01-02', '2027-12-31']) assert.equal(awardParty(wallet, day), false, day);
  assert.deepEqual(['2026-12-30', '2026-12-31', '2027-03-01'].map((day) => shownOn('badge', day).includes(id)), [false, true, true]);
  assert.equal(badgeState(id, wallet, '2027-01-01'), 'open');
  assert.equal(badgeState(id, wallet, '2027-01-02'), 'over');
  assert.equal(awardParty(wallet, '2027-01-01'), true);
  assert.equal(awardParty(wallet, '2027-01-01'), false);
  assert.ok(createWallet().buy(id));
  assert.match(createWallet().prize(id)!.code, /^VIRADA-2027-[A-Z2-9]{6}$/);
});

test('the insignia of the kites is a secret until the festival, and is won only while it lasts', () => {
  text = null;
  const wallet = createWallet(), id = 'insignia-pipas-2027';
  assert.deepEqual(['2027-01-01', '2027-01-15', '2027-01-16'].map((day) => shownOn('badge', day).includes(id)), [false, false, true]);
  for (const day of ['2027-01-15', '2027-01-25']) assert.equal(awardParty(wallet, day), false, day);
  assert.equal(awardParty(wallet, '2027-01-24'), true);
  assert.match(wallet.prize(id)!.code, /^PIPAS-2027-/);
});

test('the medals are light, one metre across and carry their whole drawing', () => {
  assert.equal(outlines('M0 0H10V10ZM20 20 30 20 30 30Z').length, 2);
  for (const id of itemsOn('badge')) {
    const medal = createMedal(badgeOf(id)), size = new Box3().setFromObject(medal).getSize(new Vector3());
    let triangles = 0;
    medal.traverse((o) => { if (o instanceof Mesh) triangles += (o.geometry.index?.count ?? o.geometry.getAttribute('position').count) / 3; });
    assert.ok(Math.abs(size.x - 1) < 0.06 && Math.abs(size.y - 1) < 0.06 && size.z < 0.2, `${id} ${size.toArray()}`);
    assert.ok(triangles < 9000, `${id}: ${triangles} triangles`);
  }
});
