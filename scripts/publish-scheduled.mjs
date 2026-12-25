// Publishes drafts whose `publishAt` has passed. Run hourly by .github/workflows/publish-scheduled.yml.
// Usage: node scripts/publish-scheduled.mjs [posts folder]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2] ?? 'src/content/posts';

for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
  const path = join(dir, file);
  const text = readFileSync(path, 'utf8');
  const front = text.match(/^---\n[\s\S]*?\n---\n/)?.[0];
  const at = front?.match(/^publishAt: *(.*?) *$/m)?.[1];
  if (!at || !/^draft: *true *$/m.test(front)) continue;
  // the job runs in UTC, so a time without an offset would publish hours off
  if (!/T.*(Z|[+-]\d\d:\d\d)$/.test(at) || Number.isNaN(Date.parse(at))) {
    console.error(`${file}: publishAt must look like 2026-12-28T09:00:00-06:00, not "${at}"`);
    process.exitCode = 1;
    continue;
  }
  if (Date.parse(at) > Date.now()) continue;
  const published = front
    .replace(/^publishAt:.*\n/m, '')
    .replace(/^draft:.*$/m, 'draft: false')
    .replace(/^pubDate:.*$/m, `pubDate: ${at}`);
  writeFileSync(path, published + text.slice(front.length));
  console.log(`Published ${file}`);
}
