import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pageMeta } from './page-meta.js';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('every page in the sitemap may be indexed under its own address and title', () => {
  const addresses = [...read('public/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  const pages = addresses.map((address) => pageMeta(new URL(address).pathname));
  assert.ok(addresses.length > 0);
  assert.deepEqual(pages.map((page) => page.canonical), addresses);
  assert.ok(pages.every((page) => page.robots === null));
  assert.equal(new Set(pages.map((page) => page.title)).size, pages.length);
});

test('private and unknown pages stay out of search results', () => {
  for (const path of ['/dashboard', '/dashboard/settings', '/view-capsule/abc', '/create-capsule', '/nope', '/constructor']) {
    assert.equal(pageMeta(path).robots, 'noindex');
    assert.equal(pageMeta(path).canonical, null);
  }
});

test('a slash at the end does not make another page', () => {
  assert.equal(pageMeta('/login/').canonical, pageMeta('/login').canonical);
});

test('the page as served has the same title and description as the home page', () => {
  const html = read('index.html');
  const { title, description } = pageMeta('/');
  assert.ok(html.includes(`<title>${title}</title>`));
  assert.ok(html.includes(`<meta name="description" content="${description}" />`));
});
