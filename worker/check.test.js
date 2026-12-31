import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRobots, isAllowed, matches, readHtml, score } from './check.js';
import { cleanUrl } from './index.js';

const page = (o = {}) => `<!doctype html><html lang="${o.lang ?? 'en'}"><head><title>${o.title ?? 'Hello'}</title><meta name="description" content="A page"><link rel="canonical" href="https://x.com/">${o.head ?? ''}</head><body><h1>Hi</h1><p>${o.text ?? 'word '.repeat(300)}</p></body></html>`;
const facts = (html, o = {}) => ({ url: 'https://x.com/', https: true, hops: 0, headerRobots: '', robots: null, robotsStatus: 404, html: readHtml(html), canonical: { url: 'https://x.com/', status: 200, self: true }, sitemap: 'https://x.com/sitemap.xml', llms: false, ...o });
const find = (r, id) => r.checks.find((c) => c.id === id);

test('robots: a named group replaces the * group', () => {
  const r = parseRobots('User-agent: *\nDisallow: /\n\nUser-agent: OAI-SearchBot\nAllow: /');
  assert.equal(isAllowed(r, 'OAI-SearchBot', '/a').allowed, true);
  assert.equal(isAllowed(r, 'PerplexityBot', '/a').allowed, false);
});
test('robots: shared groups, comments, case and empty disallow', () => {
  const r = parseRobots('user-agent: gptbot # training\nUser-Agent: ClaudeBot\nDISALLOW: /\nUser-agent: *\nDisallow:');
  assert.equal(isAllowed(r, 'GPTBot', '/').allowed, false);
  assert.equal(isAllowed(r, 'ClaudeBot', '/').allowed, false);
  assert.equal(isAllowed(r, 'Claude-SearchBot', '/').allowed, true);
});
test('robots: longest rule wins, allow wins a tie', () => {
  const r = parseRobots('User-agent: *\nDisallow: /shop\nAllow: /shop/open\nDisallow: /same\nAllow: /same');
  assert.equal(isAllowed(r, 'Bingbot', '/shop/x').allowed, false);
  assert.equal(isAllowed(r, 'Bingbot', '/shop/open/1').allowed, true);
  assert.equal(isAllowed(r, 'Bingbot', '/same').allowed, true);
});
test('robots: wildcards', () => {
  assert.equal(matches('/*.pdf$', '/a/b.pdf'), true);
  assert.equal(matches('/*.pdf$', '/a/b.pdf?x'), false);
  assert.equal(matches('/a*b', '/a-x-b-y'), true);
  assert.equal(matches('/$', '/'), true);
  assert.equal(matches('/$', '/a'), false);
});
test('a good page scores high', () => {
  const r = score(facts(page({ head: '<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Person","name":"A","sameAs":["https://b.com"]},{"@type":"WebPage","dateModified":"2026-12-31"}]}</script>' })));
  assert.equal(r.score, 100);
});
test('noindex caps the score, in the tag or in the header', () => {
  assert.ok(score(facts(page({ head: '<meta name="robots" content="noindex">' }))).score <= 40);
  assert.equal(find(score(facts(page(), { headerRobots: 'noindex' })), 'index').state, 'fail');
});
test('max-snippet:-1 is fine, max-snippet:0 is not', () => {
  assert.equal(find(score(facts(page({ head: '<meta name="robots" content="index, follow, max-snippet:-1">' }))), 'index').state, 'pass');
  assert.equal(find(score(facts(page({ head: '<meta name="robots" content="max-snippet:0">' }))), 'index').state, 'warn');
});
test('a canonical that redirects fails', () => {
  assert.equal(find(score(facts(page(), { canonical: { url: 'https://x.com/index', status: 307, self: false } })), 'canonical').state, 'fail');
});
test('text that only exists in JavaScript is not counted', () => {
  const r = score(facts('<html lang="en"><head><title>App</title></head><body><div id="root"></div><script>const a = "' + 'word '.repeat(900) + '"</script></body></html>'));
  assert.equal(find(r, 'text').state, 'fail');
});
test('Gujarati text marked as English fails, marked as gu passes', () => {
  const text = 'આ એક ગુજરાતી પાનું છે. '.repeat(60);
  assert.equal(find(score(facts(page({ text }))), 'lang').state, 'fail');
  assert.equal(find(score(facts(page({ text, lang: 'gu' }))), 'lang').state, 'pass');
});
test('broken JSON-LD is reported', () => {
  assert.equal(find(score(facts(page({ head: '<script type="application/ld+json">{"@type":"Person",}</script>' }))), 'schema').state, 'fail');
});
test('blocking training bots costs nothing, blocking a search bot does', () => {
  const free = score(facts(page()));
  const training = score(facts(page(), { robotsStatus: 200, robots: parseRobots('User-agent: GPTBot\nDisallow: /') }));
  const search = score(facts(page(), { robotsStatus: 200, robots: parseRobots('User-agent: OAI-SearchBot\nDisallow: /') }));
  assert.equal(training.score, free.score);
  assert.equal(search.score, free.score - 4);
});
test('every bot is listed, with the rule that blocks it and lines to paste', () => {
  const r = score(facts(page(), { robotsStatus: 200, robots: parseRobots('User-agent: *\nDisallow: /') }));
  assert.equal(r.bots.length, 13);
  assert.equal(r.bots[0].rule, 'Disallow: /');
  assert.match(r.paste, /User-agent: OAI-SearchBot\nAllow: \//);
  // The pasted lines must really fix it
  const fixed = parseRobots('User-agent: *\nDisallow: /\n\n' + r.paste);
  assert.equal(isAllowed(fixed, 'OAI-SearchBot', '/a').allowed, true);
  assert.equal(score(facts(page())).paste, '');
});
test('only public addresses are opened', () => {
  for (const bad of ['', 'localhost', 'http://127.0.0.1', 'http://[::1]/', 'http://10.0.0.1', 'file:///etc/passwd', 'javascript:alert(1)', 'http://a.internal', 'https://u:p@x.com', 'https://x.com:8443', 'http://2130706433', 'intranet']) assert.equal(cleanUrl(bad), null, bad);
  assert.equal(cleanUrl('example.com').href, 'https://example.com/');
  assert.equal(cleanUrl(' HTTP://Example.com/a#b ').href, 'http://example.com/a');
});
test('big pages stay fast', () => {
  const t = performance.now();
  readHtml('<body>' + '<div class="a" data-x="<'.repeat(20000) + '<p>x</p>'.repeat(20000));
  assert.ok(performance.now() - t < 500);
});
