import test from 'node:test';
import assert from 'node:assert/strict';
import { page } from './helpers.mjs';

test('a post opens as an email', () => {
  const h = page('posts/udev-rules');
  for (const s of ['From:', 'Subject:', 'Date:', '2024-03-23']) assert.ok(h.includes(s), s);
});
