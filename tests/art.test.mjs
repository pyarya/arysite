import test from 'node:test';
import assert from 'node:assert/strict';
import { page } from './helpers.mjs';

test('art viewer is a 98 dialog', () => assert.match(page('art'), /<dialog[^>]*id="viewer"[^>]*class="window dlg98/));
