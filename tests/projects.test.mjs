import { test } from 'node:test';
import assert from 'node:assert/strict';
import { page } from './helpers.mjs';

for (const [path, windows] of [['projects', 0], ['projects-b', 6]])
  test(`${path} is complete`, () => {
    const h = page(path);
    assert.equal(h.match(/<article/g).length, 6);
    assert.equal((h.match(/<article class="window/g) ?? []).length, windows);
    assert.equal(h.match(/<dialog/g).length, 6);
    assert.equal(h.match(/id="pf-optout"/g).length, 1);
    assert.ok(!h.includes('I spent four years on ARVP'));
  });

test('no footer', () => {
  for (const p of ['', 'projects', 'posts', 'art']) assert.ok(!page(p).includes('<footer'), p || 'home');
});
