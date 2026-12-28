import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AREAS, VERSIONS } from './versions.ts';

test('the history goes from the newest day to the oldest, once for each pull request', () => {
  assert.equal(new Set(VERSIONS.map(({ pull }) => pull)).size, VERSIONS.length);
  VERSIONS.forEach(({ pull, day, area, title, news }, i) => {
    assert.match(day, /^\d{4}-\d\d-\d\d$/, `day of ${pull}`);
    assert.ok(!Number.isNaN(Date.parse(day)) && (i === 0 || day <= VERSIONS[i - 1].day), `order of ${pull}`);
    assert.ok(area in AREAS && title && news.length && news.every(Boolean), `texts of ${pull}`);
  });
});
