import test from 'node:test';
import assert from 'node:assert/strict';
import { page } from './helpers.mjs';

test('X goes through the router, so the window can minimize', () => {
  for (const [p, to] of [['projects', '/'], ['posts', '/'], ['posts/udev-rules', '/posts/'], ['art', '/']]) {
    const h = page(p);
    assert.match(h, new RegExp(`aria-label="Close" data-href="${to}"`), p);
    assert.ok(!h.includes('onclick="location'), p);
    assert.ok(h.includes('desk-close') && h.includes('desk-open') && h.includes('view-transition-name: win98'), p);
  }
});
