import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet } from '../functions/Aryan_Aryal_Resume.pdf.js';

// Plays Overleaf (one compile answer per call) and Cloudflare's cache.
async function visit({ compiles = [], cached, cacheLater } = {}) {
  let stored = cached;
  let looks = 0;
  globalThis.caches = { default: { match: async () => (looks++ && cacheLater ? cacheLater : stored)?.clone(), put: async (_, r) => void (stored = r) } };
  const asked = [];
  globalThis.fetch = async (url, opts) => {
    url = new URL(url);
    asked.push(url);
    if (url.pathname.endsWith('/grant')) {
      assert.equal(opts.headers.cookie, 'sid=a=b');
      return Response.json({ redirect: '/project/0123456789abcdef01234567' });
    }
    if (url.pathname.endsWith('/compile')) {
      const status = compiles.shift();
      return Response.json({ status, outputFiles: status === 'success' ? [{ path: 'output.pdf', url: '/p/output.pdf' }] : [], pdfDownloadDomain: 'https://pdf.test/zone', compileGroup: 'standard', clsiServerId: 's1' });
    }
    if (url.pathname.endsWith('output.pdf')) return new Response('%PDF-new');
    return new Response('<meta name="ol-csrfToken" content="t">', { headers: { 'set-cookie': 'sid=a=b; Path=/' } });
  };
  const env = { ASSETS: { fetch: async () => new Response('%PDF-local') } };
  const res = await onRequestGet({ request: new Request('https://site.test/Aryan_Aryal_Resume.pdf?x'), env, waitUntil() {} });
  assert.equal(res.headers.get('cache-control'), 'no-cache');
  return { from: res.headers.get('x-resume'), body: await res.text(), asked };
}
const copy = (age) => new Response('%PDF-old', { headers: { 'x-compiled': String(Date.now() - age) } });

test('the resume comes from Overleaf, keeping the path of its download domain', async () => {
  const { from, body, asked } = await visit({ compiles: ['success'] });
  assert.deepEqual([from, body], ['overleaf', '%PDF-new']);
  assert.equal(asked.at(-1).href, 'https://pdf.test/zone/p/output.pdf?compileGroup=standard&clsiserverid=s1');
});

test('a copy under a minute old skips Overleaf; an older one does not', async () => {
  const { from, asked } = await visit({ cached: copy(1000) });
  assert.deepEqual([from, asked.length], ['cached', 0]);
  assert.equal((await visit({ cached: copy(120_000), compiles: ['success'] })).from, 'overleaf');
});

test('when Overleaf fails, the last good copy is served, else the local one', async () => {
  assert.equal((await visit({ cached: copy(120_000), compiles: ['failure'] })).from, 'stale');
  assert.equal((await visit({ compiles: ['failure'] })).body, '%PDF-local');
});

test('when Overleaf is busy, it waits for the other request or asks again', async () => {
  assert.equal((await visit({ compiles: ['too-recently-compiled'], cacheLater: copy(0) })).from, 'cached');
  assert.equal((await visit({ compiles: ['too-recently-compiled', 'success'] })).from, 'overleaf');
});
