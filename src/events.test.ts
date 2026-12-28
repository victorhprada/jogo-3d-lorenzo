import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EVENT_IDS, EVENTS, inOrder, turnOf } from './events.ts';
import { itemsOn } from './shop/catalog.ts';
import { badgeOf, dayOf } from './shop/badges.ts';

test('there is never more than one event on the same day, and the next turn is always ahead', () => {
  for (const d = new Date(2026, 11, 1, 12); d.getFullYear() < 2028; d.setDate(d.getDate() + 1)) {
    assert.ok(EVENT_IDS.filter((id) => turnOf(id, d).on).length <= 1, dayOf(d));
    for (const id of EVENT_IDS) assert.ok(turnOf(id, d).end > d);
  }
  assert.deepEqual(inOrder(new Date(2026, 11, 28)), ['natal', 'virada', 'pipas']);
  assert.deepEqual(inOrder(new Date(2027, 0, 2)), ['pipas', 'natal', 'virada']);
  assert.deepEqual([new Date(2027, 0, 15, 23, 59), new Date(2027, 0, 16), new Date(2027, 0, 24, 23, 59), new Date(2027, 0, 25)].map((d) => turnOf('pipas', d).on), [false, true, true, false]);
});

test('the insignia of an event is won in the days of the event', () => {
  for (const id of itemsOn('badge')) {
    const { party } = badgeOf(id);
    if (!party) continue;
    const event = EVENT_IDS.find((e) => EVENTS[e].name === party.name)!, { start, end } = turnOf(event, new Date(`${party.from}T12:00:00`));
    assert.deepEqual([party.from, party.until], [dayOf(start), dayOf(new Date(end.getTime() - 1))], id);
  }
});
