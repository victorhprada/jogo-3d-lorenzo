import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCampaign, SEASON_LENGTH, SEASONS, STEPS } from './campaign.ts';
import { rosterOf } from './villain-body.ts';
import { isVillain } from './missions.ts';

const CHAPTERS = SEASONS.flatMap((s) => s.chapters), steps = CHAPTERS.flatMap((c) => c.steps);

test('the campaign goes on only with the mission of the story, in order, to the end', () => {
  const campaign = createCampaign(0);
  assert.equal(campaign.win('ferrugem'), null, 'a mission from further on does not count');
  assert.equal(campaign.done, 0);
  for (const chapter of CHAPTERS) chapter.steps.forEach((step, i) => {
    assert.equal(campaign.step, step);
    assert.equal(campaign.win(step.kind), i === chapter.steps.length - 1 ? 'chapter' : 'step');
  });
  assert.equal(campaign.step, null);
  assert.equal(campaign.done, STEPS);
  assert.equal(campaign.win('tour'), null);
});

test('every line is told once, with time to read it, and then the panel rests', () => {
  const campaign = createCampaign(0), heard: string[] = [];
  const listen = () => { for (let t = 0; t < 120; t += 0.1) { if (campaign.line && heard.at(-1) !== campaign.line) heard.push(campaign.line); campaign.update(0.1); } };
  listen();
  for (const step of steps) { campaign.win(step.kind); listen(); }
  assert.deepEqual(heard, steps.flatMap((s) => [...s.before, ...s.after]));
  assert.equal(campaign.line, '');
  assert.equal(campaign.title, '');
});

test('it picks up where the browser left it, also when finished or beyond the end', () => {
  const half = createCampaign(2);
  assert.equal(half.step, steps[2]);
  assert.equal(half.line, steps[2].before[0]);
  for (const done of [STEPS, STEPS + 9]) {
    const over = createCampaign(done);
    assert.deepEqual([over.step, over.line, over.title, over.done], [null, '', '', STEPS]);
  }
});

test('no step depends on a villain who is only here in December', () => {
  for (const { kind } of steps) if (isVillain(kind)) assert.ok(rosterOf(false).includes(kind));
});

test('the end of a chapter is told under its own title, before the next one opens', () => {
  const [first, second] = CHAPTERS, campaign = createCampaign(first.steps.length - 1), last = first.steps.at(-1)!;
  assert.equal(campaign.win(last.kind), 'chapter');
  for (const line of last.after) {
    assert.deepEqual([campaign.line, campaign.title, campaign.goal], [line, `Capítulo 1: ${first.name}`, 'Capítulo completo!']);
    campaign.update(60);
  }
  assert.deepEqual([campaign.line, campaign.title], [second.steps[0].before[0], `Capítulo 2: ${second.name}`]);
});

test('each chapter ends in its villain, and only the season being written may be short', () => {
  for (const chapter of CHAPTERS) assert.equal(chapter.steps.at(-1)!.kind, chapter.villain);
  SEASONS.forEach(({ chapters }, i) => assert.ok(i < SEASONS.length - 1 ? chapters.length === SEASON_LENGTH : chapters.length <= SEASON_LENGTH));
});
