import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadProgress, saveProgress } from './progress.ts';

const use = (storage: unknown) => Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });

test('progress survives a reload, and damaged or blocked storage never stops the game', () => {
  let text: string | null = null;
  use({ getItem: () => text, setItem: (_: string, value: string) => { text = value; } });
  assert.deepEqual(loadProgress(), { missions: 0, drones: 0, villains: [], campaign: 0, saga: 0 });
  saveProgress({ missions: 3, drones: 12, villains: ['ferrugem'], campaign: 2, saga: 1 });
  assert.deepEqual(loadProgress(), { missions: 3, drones: 12, villains: ['ferrugem'], campaign: 2, saga: 1 });
  for (text of ['{', 'null', '[]', '{"missions":"9","drones":-1}', '{"missions":1.5,"villains":3,"campaign":"2","saga":-1}']) assert.deepEqual(loadProgress(), { missions: 0, drones: 0, villains: [], campaign: 0, saga: 0 });
  const blocked = () => { throw new Error('blocked'); };
  use({ getItem: blocked, setItem: blocked });
  assert.deepEqual(loadProgress(), { missions: 0, drones: 0, villains: [], campaign: 0, saga: 0 });
  saveProgress({ missions: 1, drones: 1, villains: [], campaign: 0, saga: 0 });
});
