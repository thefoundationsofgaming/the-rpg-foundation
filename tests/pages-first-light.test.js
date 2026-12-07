import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pages} from '../docs/play/menu.js';
import {loadPublicCanon, genesisSources} from '../docs/runtime/src/storage/default-canon.js';

const base = 'https://thefoundationsofgaming.github.io/the-rpg-foundation/runtime/src/storage/default-canon.js';

test('GitHub Pages reads bundled genesis without probing for a backend', async () => {
  let reads = 0;
  await loadPublicCanon({base, fetcher: () => assert.fail('unexpected backend request'), sources: () => {
    reads++;
    return genesisSources();
  }});
  assert.equal(reads, 1);
});

test('GitHub Pages still uses an explicitly configured canon API', async () => {
  await assert.rejects(loadPublicCanon({base, origin: 'https://api.example.test', fetcher: async url => {
    assert.equal(url.href, 'https://api.example.test/canon/definitions');
    return {ok: false, status: 404};
  }, sources: () => assert.fail('unexpected SQL fallback')}), /Public canon unavailable: HTTP 404/);
});

test('landing page First Light links all target the demo', async () => {
  const html = await readFile(new URL('../docs/index.html', import.meta.url), 'utf8');
  for (const label of ['First Light', 'Step into First Light →', 'See First Light →']) {
    const link = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].find(match => match[2] === label);
    assert.equal(link?.[1], 'play/first-light/', label);
  }
});

test('traveler start screen identifies itself separately from the First Light demo', async () => {
  const html = await readFile(new URL('../docs/play/index.html', import.meta.url), 'utf8');
  assert.equal(pages.main.title, 'Begin your journey');
  assert.ok(html.includes('<title>The RPG Foundation</title>'));
  assert.ok(html.includes('<h2 id="menu-title" tabindex="-1">Begin your journey</h2>'));
});
