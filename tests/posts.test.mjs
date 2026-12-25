import { test } from 'node:test';
import assert from 'node:assert/strict';
import { page } from './helpers.mjs';

test('the inbox sorts by date, newest first, and has no tag filter', () => {
  const h = page('posts');
  assert.match(h, /<th[^>]*aria-sort="descending"[^>]*><button[^>]*>Received/);
  assert.ok(!h.includes('tag-filter'));
  const dates = [...h.matchAll(/<td class="rcv"[^>]*>([\d-]+)/g)].map((m) => m[1]);
  assert.ok(dates.length > 1);
  assert.deepEqual(dates, dates.toSorted().reverse());
});
