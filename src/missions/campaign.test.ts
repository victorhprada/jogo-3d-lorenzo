import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAMPAIGNS, createCampaign, SEASON_LENGTH, type Line, type WorldName } from './campaign.ts';
import { rosterOf } from './villain-body.ts';
import { isVillain } from './missions.ts';

const { seasons } = CAMPAIGNS.porto, CHAPTERS = seasons.flatMap((s) => s.chapters), steps = CHAPTERS.flatMap((c) => c.steps), STEPS = steps.length;
const WORLDS = Object.keys(CAMPAIGNS) as WorldName[], stepsOf = (world: WorldName) => CAMPAIGNS[world].seasons.flatMap((s) => s.chapters.flatMap((c) => c.steps)), textOf = (line: Line) => (typeof line === 'string' ? line : line.text);

test('the campaign goes on only with the mission of the story, in order, to the end', () => {
  const campaign = createCampaign('porto', 0);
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
  const campaign = createCampaign('porto', 0), heard: string[] = [];
  const listen = () => { for (let t = 0; t < 200; t += 0.1) { if (campaign.line && heard.at(-1) !== campaign.line) heard.push(campaign.line); campaign.update(0.1); } };
  listen();
  for (const step of steps) { campaign.win(step.kind); listen(); }
  assert.deepEqual(heard, steps.flatMap((s) => [...s.before, ...s.after].map(textOf)));
  assert.equal(campaign.line, '');
  assert.equal(campaign.title, '');
});

test('it picks up where the browser left it, also when finished or beyond the end', () => {
  const half = createCampaign('porto', 2);
  assert.equal(half.step, steps[2]);
  assert.equal(half.line, textOf(steps[2].before[0]));
  for (const done of [STEPS, STEPS + 9]) {
    const over = createCampaign('porto', done);
    assert.deepEqual([over.step, over.line, over.title, over.done], [null, '', '', STEPS]);
  }
});

test('no step depends on a villain from another world, or who is only here in December', () => {
  for (const world of WORLDS) for (const { kind } of stepsOf(world)) if (isVillain(kind)) assert.ok(rosterOf(false, world === 'asgard').includes(kind), `${kind} is not in ${world}`);
});

test('the end of a chapter is told under its own title, before the next one opens', () => {
  const [first, second] = CHAPTERS, campaign = createCampaign('porto', first.steps.length - 1), last = first.steps.at(-1)!;
  assert.equal(campaign.win(last.kind), 'chapter');
  for (const line of last.after) {
    assert.deepEqual([campaign.line, campaign.title, campaign.goal], [textOf(line), `Capítulo 1: ${first.name}`, 'Capítulo completo!']);
    campaign.update(60);
  }
  assert.deepEqual([campaign.line, campaign.title], [textOf(second.steps[0].before[0]), `Capítulo 2: ${second.name}`]);
});

test('each chapter ends in its villain, and only the season being written may be short', () => {
  for (const { seasons } of Object.values(CAMPAIGNS)) seasons.forEach(({ chapters }, i) => {
    for (const chapter of chapters) assert.equal(chapter.steps.at(-1)!.kind, chapter.villain);
    assert.ok(i < seasons.length - 1 ? chapters.length === SEASON_LENGTH : chapters.length <= SEASON_LENGTH);
  });
});

test('Asgard tells a story of its own, with its own voice', () => {
  const asgard = stepsOf('asgard'), campaign = createCampaign('asgard', 0), porto = new Set(steps.flatMap((s) => [...s.before, ...s.after]).map(textOf));
  assert.ok(asgard.length && CAMPAIGNS.asgard.speaker !== CAMPAIGNS.porto.speaker);
  for (const line of asgard.flatMap((s) => [...s.before, ...s.after])) assert.ok(!porto.has(textOf(line)), textOf(line));
  const ends = new Set(CAMPAIGNS.asgard.seasons.flatMap((s) => s.chapters.map((c) => c.steps.at(-1))));
  for (const step of asgard) {
    assert.equal(campaign.step, step);
    assert.equal(campaign.win(step.kind), ends.has(step) ? 'chapter' : 'step');
  }
  assert.equal(campaign.step, null);
});

test('whoever is not the usual speaker says so', () => {
  const campaign = createCampaign('porto', 0), heard = new Map<string, string>();
  const listen = () => { while (campaign.line) { heard.set(campaign.line, campaign.speaker); campaign.update(60); } };
  listen();
  for (const step of steps) { campaign.win(step.kind); listen(); }
  for (const line of steps.flatMap((s) => [...s.before, ...s.after])) assert.equal(heard.get(textOf(line)), typeof line === 'string' ? CAMPAIGNS.porto.speaker : line.who);
});
