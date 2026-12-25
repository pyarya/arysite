import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const post = (draft, at) => `---\ntitle: t\npubDate: 2020-01-01T00:00:00Z\ndraft: ${draft}\n${at ? `publishAt: ${at}\n` : ''}---\n\ndraft: true\npublishAt: in the text\n`;

test('only drafts that are due get published', () => {
  const dir = mkdtempSync(join(tmpdir(), 'posts-'));
  const past = '2021-02-03T09:00:00-06:00';
  const posts = { due: post(true, past), later: post(true, '2999-01-01T09:00:00-06:00'), plain: post(true), live: post(false, past), noOffset: post(true, '2021-02-03T09:00:00') };
  for (const [name, text] of Object.entries(posts)) writeFileSync(join(dir, `${name}.md`), text);
  const run = spawnSync(process.execPath, ['scripts/publish-scheduled.mjs', dir], { encoding: 'utf8' });
  const read = (name) => readFileSync(join(dir, `${name}.md`), 'utf8');
  assert.equal(read('due'), post(false).replace('2020-01-01T00:00:00Z', past));
  for (const name of ['later', 'plain', 'live', 'noOffset']) assert.equal(read(name), posts[name], name);
  assert.equal(run.status, 1); // the time without an offset is reported
  assert.match(run.stderr, /noOffset\.md/);
});
