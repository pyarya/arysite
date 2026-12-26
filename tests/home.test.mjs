import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { page } from './helpers.mjs';

test('home is the About box', () => {
  const h = page('');
  for (const s of ['>About</div>', '<legend>Links</legend>', 'role="tabpanel" aria-label="Credits" hidden', 'mailto:aryal2@ualberta.ca', 'linkedin.com/in/aryanaryal', 'github.com/pyarya"',
    'letterboxd.com/ary_arya', 'reading one book a year', 'x.com/TheLordFlygon', 'jdan.github.io/98.css/',
    'github.com/pyarya/arysite']) assert.ok(h.includes(s), s);
});
test('contact page is gone and redirects', () => {
  assert.ok(!existsSync('dist/about'));
  assert.equal(readFileSync('dist/_redirects', 'utf8').trim(), '/about / 301\n/about/ / 301');
});
