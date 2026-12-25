import test from 'node:test';
import assert from 'node:assert/strict';
import { page } from './helpers.mjs';

test('every page has the icons and no taskbar', () => {
  for (const [p, cur] of [['', '/'], ['projects', '/projects/'], ['projects-b', '/projects/'], ['posts/udev-rules', '/posts/'], ['art', '/art/']]) {
    const h = page(p);
    assert.ok(!h.includes('taskbar') && !h.includes('startmenu'));
    assert.equal(h.match(/data-icon=/g).length, 4);
    assert.match(h, new RegExp(`<a[^>]*data-icon="${cur}"[^>]*aria-current="page"`));
    assert.ok(h.includes('class="resume"'));
  }
});
