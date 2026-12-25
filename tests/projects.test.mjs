import { test } from 'node:test';
import assert from 'node:assert/strict';
import { page } from './helpers.mjs';

test('projects is complete', () => {
  const h = page('projects');
  assert.equal(h.match(/<article/g).length, 6);
  assert.equal(h.match(/<dialog/g).length, 6);
  assert.equal(h.match(/id="pf-optout"/g).length, 1);
  assert.ok(!h.includes('I spent four years on ARVP'));
});

test('no footer', () => {
  for (const p of ['', 'projects', 'posts', 'art']) assert.ok(!page(p).includes('<footer'), p || 'home');
});
