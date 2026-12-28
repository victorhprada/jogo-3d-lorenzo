import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { createWatch, loadChoice, QUALITIES, saveChoice } from './quality.ts';

const stores = ['localStorage', 'sessionStorage'] as const;
function use(kind: (typeof stores)[number], value: unknown) { Object.defineProperty(globalThis, kind, { value, configurable: true }); }
function memory() {
  const kept = new Map<string, string>();
  return { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v); } };
}
afterEach(() => { for (const kind of stores) use(kind, undefined); });
const feed = (watch: ReturnType<typeof createWatch>, fps: number, seconds: number) => { for (let i = 0; i < seconds; i++) watch.sample(fps); };

test('each level is lighter than the one above', () => {
  const { alto, medio, baixo } = QUALITIES;
  for (const [a, b] of [[alto, medio], [medio, baixo]]) {
    assert.ok(b.shadows < a.shadows && b.reach < a.reach && b.most < a.most && b.least <= a.least);
    assert.ok(a.least <= a.most);
  }
  assert.equal(baixo.post, 'none');
});

test('a fast machine keeps the best picture, and one hiccup changes nothing', () => {
  const watch = createWatch('auto', false, 2);
  feed(watch, 60, 30);
  feed(watch, 20, 2);
  feed(watch, 60, 5);
  feed(watch, 50, 2);
  assert.deepEqual([watch.name, watch.ratio], ['alto', 1.25]);
});

test('a machine that fewer pixels make faster loses pixels first and then goes down a level', () => {
  const watch = createWatch('auto', false, 2);
  feed(watch, 35, 3);
  assert.deepEqual([watch.name, watch.ratio], ['alto', 1]);
  feed(watch, 40, 3);
  assert.deepEqual([watch.name, watch.ratio], ['alto', 0.75]);
  feed(watch, 46, 2);
  assert.equal(watch.sample(46), true);
  assert.deepEqual([watch.name, watch.ratio], ['medio', 1]);
});

test('pixels that bring no speed are given back, and the level pays instead', () => {
  const watch = createWatch('auto', false, 2);
  feed(watch, 45, 3);
  assert.deepEqual([watch.name, watch.ratio], ['alto', 1]);
  feed(watch, 46, 3);
  assert.deepEqual([watch.name, watch.ratio], ['medio', 1], 'down a level, with all the pixels of the new one');
  // A tablet held at 47 fps by something else: at the lowest level it keeps a sharp picture.
  feed(watch, 47, 60);
  assert.deepEqual([watch.name, watch.ratio], ['baixo', QUALITIES.baixo.most]);
  assert.equal(watch.sample(47), false);
});

test('fifty frames a second is fast enough to be left alone', () => {
  const watch = createWatch('auto', true, 2);
  feed(watch, 52, 60);
  assert.deepEqual([watch.name, watch.ratio], ['medio', 1]);
});

test('a crawling tablet reaches the lowest level in seconds and stays there', () => {
  const watch = createWatch('auto', true, 2.25);
  assert.equal(watch.name, 'medio');
  let seconds = 0;
  while ((watch.name as string) !== 'baixo' && seconds < 60) { watch.sample(15); seconds++; }
  assert.ok(seconds <= 5, `${seconds} s`);
  // Each cut in pixels makes it a little faster, so it gives up all it can.
  for (let fps = 15; watch.ratio > QUALITIES.baixo.least && fps < 40; fps += 3) feed(watch, fps, 3);
  assert.deepEqual([watch.name, watch.ratio], ['baixo', QUALITIES.baixo.least]);
  feed(watch, 26, 3);
  feed(watch, 20, 60);
  assert.deepEqual([watch.name, watch.ratio], ['baixo', QUALITIES.baixo.least], 'a heavier scene later takes nothing back');
  feed(watch, 60, 60);
  assert.equal(watch.name, 'baixo', 'never climbs back');
});

test('the seconds after a change of level do not count against it', () => {
  const watch = createWatch('auto', false, 1);
  feed(watch, 10, 3);
  assert.equal(watch.name, 'medio');
  feed(watch, 5, 2);
  feed(watch, 60, 1);
  feed(watch, 5, 2);
  assert.equal(watch.name, 'medio');
});

test('a level chosen by hand only loses pixels, and only those that help', () => {
  const watch = createWatch('alto', true, 3);
  for (let fps = 10; fps < 40; fps += 3) feed(watch, fps, 3);
  assert.deepEqual([watch.name, watch.ratio], ['alto', QUALITIES.alto.least]);
  const stuck = createWatch('alto', true, 3);
  feed(stuck, 10, 60);
  assert.deepEqual([stuck.name, stuck.ratio], ['alto', QUALITIES.alto.most]);
  assert.equal(createWatch('baixo', false, 3).ratio, QUALITIES.baixo.most);
});

test('a screen with few pixels never draws more than it has', () => {
  assert.equal(createWatch('auto', false, 1).ratio, 1);
});

test('choices are remembered, and damaged or blocked storage never stops the game', () => {
  assert.equal(loadChoice(null), 'auto');
  assert.equal(loadChoice('baixo'), 'baixo');
  assert.equal(loadChoice('ultra'), 'auto');
  assert.equal(saveChoice('medio'), 'medio');
  use('localStorage', memory());
  use('sessionStorage', memory());
  assert.equal(saveChoice('ultra'), null);
  assert.equal(saveChoice('baixo'), 'baixo');
  assert.equal(loadChoice('alto'), 'baixo', 'the saved choice wins over the address');
  saveChoice('auto');
  // The level found is kept for the reload that changes hero or world.
  feed(createWatch('auto', false, 1), 10, 3);
  assert.equal(createWatch('auto', false, 1).name, 'medio');
  assert.equal(createWatch('alto', false, 1).name, 'alto');
  localStorage.setItem('carcara-graficos', '{');
  assert.equal(loadChoice(null), 'auto');
  use('localStorage', { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } });
  assert.equal(loadChoice('medio'), 'medio');
  assert.equal(saveChoice('alto'), 'alto');
});
