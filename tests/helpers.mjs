import { readFileSync } from 'node:fs';

// The built HTML of a page, e.g. page('posts/udev-rules'). Run `npm run build` first.
export const page = (path) => readFileSync(new URL(`../dist/${path ? `${path}/` : ''}index.html`, import.meta.url), 'utf8');
