import assert from 'node:assert/strict';
import test from 'node:test';
import { createPadLog } from './pad-log.ts';

test('logs every press and release once, also of pads the game ignores', () => {
  const lines: string[] = [], log = createPadLog(null, (line) => lines.push(line));
  const pad = (index: number, mapping: GamepadMappingType, down: number[]) => ({ index, id: 'Pad', mapping, buttons: Array.from({ length: 18 }, (_, i) => ({ pressed: down.includes(i), touched: false, value: 0 })) });
  const show = (down: number[]) => { const used = pad(0, 'standard', down); log.update([used, null, pad(2, '', down)], used, 'pronta'); };
  show([]);
  assert.match(lines[0], /#0 .*em uso\n#2 .*desconhecido, ignorado/);
  lines.length = 0;
  show([10]); show([10]); show([]);
  assert.deepEqual(lines, ['#0 L3 (10) apertado', '#2 L3 (10) apertado', '#0 L3 (10) solto', '#2 L3 (10) solto'].map((l) => `[controle] ${l}`));
});
