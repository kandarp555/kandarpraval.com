/**
 * Cloudflare Worker. Only /api/* runs here; every page is still a static file.
 * GET /api/check?url=example.com -> JSON for the AI Search Checker.
 *
 * The fetched page is never returned to the visitor, only the results.
 */
import { parseRobots, readHtml, score } from './check.js';

const OWN = 'kandarpraval.com';
const AGENT = `Mozilla/5.0 (compatible; KandarpRavalChecker/1.0; +https://${OWN}/ai-search-checker)`;
const MAX = 700_000;

const json = (data, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache, 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' } });

/** Only public web addresses: http(s), a real domain name, the normal port, no login. */
export function cleanUrl(input) {
  let s = (input ?? '').trim();
  if (!s || s.length > 2000) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s) || /^[^/]+:\d/.test(s)) s = `https://${s}`;
  let u;
  try { u = new URL(s); } catch { return null; }
  if (!['http:', 'https:'].includes(u.protocol) || u.port || u.username || u.password) return null;
  const h = u.hostname.toLowerCase().replace(/\.$/, '');
  if (!/^([a-z0-9_-]+\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(h) || /(^|\.)(localhost|local|internal|test|invalid|onion|home|lan|arpa)$/.test(h)) return null;
  u.hash = '';
  return u;
}

async function get(env, url, method = 'GET') {
  const init = { method, redirect: 'manual', headers: { 'User-Agent': AGENT, Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5', 'Accept-Language': 'en,hi;q=0.8,*;q=0.5' }, signal: AbortSignal.timeout(8000) };
  // A Worker asking for its own domain reads the static files directly.
  if (new URL(url).hostname === OWN && env.ASSETS) return env.ASSETS.fetch(new Request(url, init));
  return fetch(url, init);
}

async function text(res, limit = MAX) {
  const reader = res.body?.getReader();
  if (!reader) return '';
  const dec = new TextDecoder();
  let out = '';
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    out += dec.decode(value, { stream: true });
    if (size > limit) { await reader.cancel(); break; }
  }
  return out;
}

async function follow(env, start) {
  let url = start;
  for (let hops = 0; hops <= 5; hops++) {
    const res = await get(env, url.href);
    const to = res.status >= 300 && res.status < 400 && res.headers.get('location');
    if (!to) return { res, url, hops };
    await res.body?.cancel();
    const next = cleanUrl(new URL(to, url).href);
    if (!next) return { error: 'The page redirects to an address I will not open.' };
    url = next;
  }
  return { error: 'Too many redirects.' };
}

const quiet = async (fn, fallback) => { try { return await fn(); } catch { return fallback; } };

async function check(env, input) {
  const start = cleanUrl(input);
  if (!start) return json({ error: 'Please enter a public web address, for example example.com.' }, 400);

  const page = await quiet(() => follow(env, start), { error: `Could not open ${start.hostname}. Check the spelling, or the site may be down or refusing automated visits.` });
  if (page.error) return json({ error: page.error }, 200);
  const { res, url, hops } = page;
  if (res.status !== 200) {
    await res.body?.cancel();
    const blocked = [401, 403, 429, 503].includes(res.status);
    return json({ error: `${url.hostname} answered ${res.status}.${blocked ? ' It may be turning away automated visitors. If it does that to me, it may do the same to AI bots, so check your firewall or bot settings.' : ' AI assistants cannot use a page that does not open.'}` }, 200);
  }
  if (!/html/i.test(res.headers.get('content-type') ?? 'text/html')) { await res.body?.cancel(); return json({ error: 'That address is not a web page (HTML).' }, 200); }

  const html = readHtml(await text(res));
  const origin = url.origin;

  let canonical = null;
  const target = html.canonical ? cleanUrl(quietUrl(html.canonical, url)) : null;
  const [robotsRes, llms, canonicalRes] = await Promise.all([
    quiet(async () => { const r = await get(env, `${origin}/robots.txt`); return { status: r.status, body: r.status === 200 ? await text(r, 200_000) : '' }; }, { status: 0, body: '' }),
    quiet(async () => { const r = await get(env, `${origin}/llms.txt`, 'HEAD'); return r.status === 200 && !/html/i.test(r.headers.get('content-type') ?? ''); }, false),
    target && target.href !== url.href ? quiet(async () => { const r = await get(env, target.href); await r.body?.cancel(); return r.status; }, 0) : 200,
  ]);
  if (target) canonical = { url: target.href, status: canonicalRes, self: target.href === url.href };

  const robots = robotsRes.status === 200 ? parseRobots(robotsRes.body) : null;
  let sitemap = robots?.sitemaps[0] ?? '';
  if (!sitemap && (await quiet(async () => { const r = await get(env, `${origin}/sitemap.xml`, 'HEAD'); return r.status === 200 && !/html/i.test(r.headers.get('content-type') ?? ''); }, false))) sitemap = `${origin}/sitemap.xml`;

  const result = score({ url: url.href, https: url.protocol === 'https:', hops, headerRobots: res.headers.get('x-robots-tag') ?? '', robots, robotsStatus: robotsRes.status, html, canonical, sitemap, llms });
  return json({ url: url.href, checkedAt: new Date().toISOString(), ...result }, 200, 'public, max-age=300');
}

function quietUrl(href, base) { try { return new URL(href, base).href; } catch { return ''; } }

// Soft limit per visitor, per Worker instance. Enough to stop a runaway loop.
const seen = new Map();
function tooMany(ip) {
  const now = Date.now();
  const hits = (seen.get(ip) ?? []).filter((t) => now - t < 60_000);
  hits.push(now);
  if (seen.size > 5000) seen.clear();
  seen.set(ip, hits);
  return hits.length > 12;
}

export default {
  async fetch(request, env, ctx) {
    const u = new URL(request.url);
    if (u.pathname !== '/api/check') return u.pathname.startsWith('/api/') ? json({ error: 'Not found' }, 404) : env.ASSETS.fetch(request);
    if (request.method !== 'GET') return json({ error: 'Use GET.' }, 405);
    if (tooMany(request.headers.get('cf-connecting-ip') ?? 'local')) return json({ error: 'That is a lot of checks in one minute. Please wait a little and try again.' }, 429);
    const target = cleanUrl(u.searchParams.get('url'));
    const cache = globalThis.caches?.default;
    const key = target && new Request(`https://${OWN}/api/check?url=${encodeURIComponent(target.href)}`);
    // The cache is a bonus. If it fails, check the page anyway.
    const hit = key && cache && (await quiet(() => cache.match(key), null));
    if (hit) return hit;
    try {
      const res = await check(env, u.searchParams.get('url'));
      if (key && cache && res.headers.get('cache-control')?.startsWith('public')) ctx.waitUntil(quiet(() => cache.put(key, res.clone()), null));
      return res;
    } catch {
      return json({ error: 'Something went wrong while checking that page. Please try again.' }, 500);
    }
  },
};
