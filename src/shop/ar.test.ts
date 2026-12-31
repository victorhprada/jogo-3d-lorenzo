import { test } from 'node:test';
import assert from 'node:assert/strict';
import { viewerFor } from './ar.ts';

test('each device opens the keepsakes its own way', () => {
  const tablet = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
  assert.equal(viewerFor(tablet, false, true), 'scene-viewer', 'an Android tablet that says it is a computer');
  assert.equal(viewerFor(tablet, false, false), 'file', 'a real Linux computer');
  assert.equal(viewerFor('Mozilla/5.0 (Linux; Android 14; SM-X710) Chrome/140.0.0.0 Safari/537.36', false, true), 'scene-viewer');
  assert.equal(viewerFor('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15', true, true), 'quick-look', 'an iPad');
  assert.equal(viewerFor('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1', false, true), 'quick-look');
  assert.equal(viewerFor('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0.0.0 Safari/537.36', false, false), 'file');
});
