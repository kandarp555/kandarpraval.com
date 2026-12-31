/**
 * AI Search Checker: the rules. Pure functions, no network, so every rule can be tested.
 * Tests: worker/check.test.js (npm test)
 */

/** Bots that decide whether a page can appear in an AI answer. These count towards the score. */
export const ANSWER_BOTS = [
  { ua: 'OAI-SearchBot', who: 'ChatGPT search' },
  { ua: 'Claude-SearchBot', who: 'Claude search' },
  { ua: 'PerplexityBot', who: 'Perplexity' },
  { ua: 'Googlebot', who: 'Google, AI Overviews and AI Mode' },
  { ua: 'Bingbot', who: 'Bing and Copilot' },
];

/** Bots that open one page because a person asked for it in a chat. Shown, not scored. */
export const USER_BOTS = [
  { ua: 'ChatGPT-User', who: 'ChatGPT' },
  { ua: 'Claude-User', who: 'Claude' },
  { ua: 'Perplexity-User', who: 'Perplexity' },
];

/** Bots that collect training data. Blocking them is a choice, not a mistake, so no points. */
export const TRAINING_BOTS = [
  { ua: 'GPTBot', who: 'OpenAI' },
  { ua: 'ClaudeBot', who: 'Anthropic' },
  { ua: 'Google-Extended', who: 'Google Gemini' },
  { ua: 'Applebot-Extended', who: 'Apple' },
  { ua: 'CCBot', who: 'Common Crawl' },
];

/** robots.txt -> groups. Follows RFC 9309: consecutive user-agent lines share one group. */
export function parseRobots(txt) {
  const groups = [];
  const sitemaps = [];
  let cur = null;
  let open = false;
  for (const raw of txt.split(/\r?\n/).slice(0, 5000)) {
    const line = raw.split('#')[0].trim();
    const i = line.indexOf(':');
    if (i < 1) continue;
    const key = line.slice(0, i).trim().toLowerCase();
    const value = line.slice(i + 1).trim();
    if (key === 'user-agent') {
      if (!open) { cur = { agents: [], rules: [] }; groups.push(cur); open = true; }
      cur.agents.push(value.toLowerCase());
    } else if (key === 'allow' || key === 'disallow') {
      open = false;
      if (cur && value) cur.rules.push({ allow: key === 'allow', path: value });
    } else if (key === 'sitemap') {
      if (value) sitemaps.push(value);
    }
  }
  return { groups, sitemaps };
}

/** Does a robots.txt path pattern match? Supports * and a final $. Linear, no regex backtracking. */
export function matches(pattern, path) {
  const end = pattern.endsWith('$');
  const parts = (end ? pattern.slice(0, -1) : pattern).split('*');
  if (!path.startsWith(parts[0])) return false;
  let pos = parts[0].length;
  for (let i = 1; i < parts.length; i++) {
    const last = i === parts.length - 1;
    if (last && end) return path.length - parts[i].length >= pos && path.endsWith(parts[i]);
    const at = path.indexOf(parts[i], pos);
    if (at < 0) return false;
    pos = at + parts[i].length;
  }
  return end ? pos === path.length : true;
}

/** Longest matching rule wins. On a tie, allow wins. No rule means allowed. */
export function isAllowed(robots, ua, path) {
  const name = ua.toLowerCase();
  let groups = robots.groups.filter((g) => g.agents.includes(name));
  const named = groups.length > 0;
  if (!named) groups = robots.groups.filter((g) => g.agents.includes('*'));
  let best = null;
  for (const r of groups.flatMap((g) => g.rules)) {
    if (!matches(r.path, path)) continue;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
  }
  return { allowed: best ? best.allow : true, rule: best, named };
}

const decode = (s) => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' })[e]);
const attrs = (tag) => {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '').trim();
  return out;
};
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => attrs(m[0]));

/** Cut out <tag>...</tag> blocks without regex backtracking. Returns the rest and the inner parts. */
function cut(html, name) {
  const low = html.toLowerCase();
  const inner = [];
  let rest = '';
  let pos = 0;
  for (;;) {
    let a = low.indexOf(`<${name}`, pos);
    while (a >= 0 && /[a-z0-9-]/.test(low[a + name.length + 1] ?? '')) a = low.indexOf(`<${name}`, a + 1);
    if (a < 0) return { rest: rest + html.slice(pos), inner };
    rest += html.slice(pos, a);
    const start = low.indexOf('>', a);
    const b = start < 0 ? -1 : low.indexOf(`</${name}`, start);
    if (b < 0) return { rest, inner };
    inner.push({ open: attrs(html.slice(a, start + 1)), body: html.slice(start + 1, b) });
    const close = low.indexOf('>', b);
    pos = close < 0 ? html.length : close + 1;
    rest += ' ';
  }
}

const SCRIPTS = [
  ['Devanagari', /[\u0900-\u097F]/g, ['hi', 'mr', 'ne', 'sa', 'kok', 'mai', 'bho']],
  ['Bengali', /[\u0980-\u09FF]/g, ['bn', 'as']],
  ['Gurmukhi', /[\u0A00-\u0A7F]/g, ['pa']],
  ['Gujarati', /[\u0A80-\u0AFF]/g, ['gu']],
  ['Odia', /[\u0B00-\u0B7F]/g, ['or']],
  ['Tamil', /[\u0B80-\u0BFF]/g, ['ta']],
  ['Telugu', /[\u0C00-\u0C7F]/g, ['te']],
  ['Kannada', /[\u0C80-\u0CFF]/g, ['kn']],
  ['Malayalam', /[\u0D00-\u0D7F]/g, ['ml']],
];

/** Everything we need from the HTML the server sent, before any JavaScript runs. */
export function readHtml(html) {
  const scripts = cut(html, 'script');
  let body = scripts.rest;
  for (const t of ['style', 'noscript', 'template', 'svg']) body = cut(body, t).rest;
  const title = cut(body, 'title').inner[0]?.body ?? '';
  const afterHead = body.search(/<body\b/i);
  const visible = afterHead >= 0 ? body.slice(afterHead) : body;
  const text = decode(visible.replace(/<!--[^>]*-->/g, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  const meta = tags(body, 'meta');
  const metaOf = (n) => meta.find((m) => (m.name ?? m.property ?? '').toLowerCase() === n)?.content ?? '';
  const jsonLd = scripts.inner.filter((s) => (s.open.type ?? '').toLowerCase().startsWith('application/ld+json'));
  const nodes = [];
  let broken = 0;
  const walk = (x, depth = 0) => {
    if (!x || typeof x !== 'object' || depth > 8 || nodes.length > 400) return;
    if (Array.isArray(x)) return x.forEach((y) => walk(y, depth + 1));
    if (x['@type']) nodes.push(x);
    Object.values(x).forEach((y) => walk(y, depth + 1));
  };
  for (const s of jsonLd) { try { walk(JSON.parse(s.body)); } catch { broken++; } }

  const letters = (text.match(/\p{L}/gu) ?? []).length || 1;
  const script = SCRIPTS.map(([name, re, langs]) => ({ name, langs, share: (text.match(re) ?? []).length / letters })).sort((a, b) => b.share - a.share)[0];

  return {
    title: decode(title).replace(/\s+/g, ' ').trim(),
    description: metaOf('description'),
    robots: [metaOf('robots'), metaOf('googlebot')].join(',').toLowerCase(),
    canonical: tags(body, 'link').find((l) => (l.rel ?? '').toLowerCase().split(/\s+/).includes('canonical'))?.href ?? '',
    lang: tags(body, 'html')[0]?.lang ?? '',
    h1: (body.match(/<h1\b/gi) ?? []).length,
    words: text ? text.split(' ').length : 0,
    chars: text.length,
    types: [...new Set(nodes.flatMap((n) => [n['@type']].flat()).filter((t) => typeof t === 'string'))],
    sameAs: nodes.some((n) => [n.sameAs].flat().filter(Boolean).length > 0),
    jsonLd: jsonLd.length,
    broken,
    date: metaOf('article:modified_time') || metaOf('article:published_time') || nodes.map((n) => n.dateModified ?? n.datePublished).find((d) => typeof d === 'string') || '',
    script: script.share > 0.4 ? script : null,
  };
}

const IDENTITY = /(Person|Organization|Business|Corporation|Store|Hospital|Clinic|Physician|Dentist|Restaurant|Hotel|School|University|NGO|Brand|Agency|Service|Attorney)$/;
const item = (id, group, label, max, got, state, found, fix = '') => ({ id, group, label, max, got, state, found, fix });

/**
 * facts -> checks + score.
 * facts: { url, status, https, hops, headerRobots, robots, robotsStatus, html, canonical: {url,status,location}|null, sitemap, llms }
 */
export function score(f) {
  const h = f.html;
  const path = new URL(f.url).pathname + new URL(f.url).search;
  const out = [];

  // 1. Can they get in?
  out.push(f.https
    ? item('open', 'access', 'The page opens', 10, 10, 'pass', `Answered 200 over HTTPS${f.hops ? `, after ${f.hops} redirect${f.hops > 1 ? 's' : ''}` : ''}.`)
    : item('open', 'access', 'The page opens', 10, 5, 'warn', 'Answered 200, but over plain HTTP.', 'Serve the site over HTTPS and redirect HTTP to it.'));

  const ask = (b, job) => {
    const r = f.robots ? isAllowed(f.robots, b.ua, path) : { allowed: f.robotsStatus < 500, rule: null };
    return { ua: b.ua, who: b.who, job, allowed: r.allowed, rule: r.rule && !r.allowed ? `Disallow: ${r.rule.path.slice(0, 80)}` : '' };
  };
  const bots = ANSWER_BOTS.map((b) => ask(b, 'search'));
  const shut = bots.filter((b) => !b.allowed);
  out.push(item('bots', 'access', 'AI search bots are allowed', 20, 20 - shut.length * 4, shut.length ? 'fail' : 'pass',
    f.robotsStatus >= 500 ? `robots.txt answered ${f.robotsStatus}. Crawlers may treat that as "keep out".`
      : shut.length ? `Blocked in robots.txt: ${shut.map((b) => `${b.ua} (${b.who})`).join(', ')}.`
      : `${f.robots ? 'robots.txt lets in' : 'There is no robots.txt, so nothing blocks'} ${bots.map((b) => b.ua).join(', ')}.`,
    shut.length ? 'Remove the Disallow rule for these bots. They are for search and answers, not for training.' : ''));

  const directives = `${h.robots},${f.headerRobots}`.toLowerCase();
  const noindex = /\b(noindex|none)\b/.test(directives);
  const nosnippet = /\bnosnippet\b|max-snippet\s*:\s*0\b/.test(directives);
  out.push(noindex
    ? item('index', 'access', 'The page may be indexed', 10, 0, 'fail', 'The page says "noindex".', 'Remove noindex from the robots meta tag or the X-Robots-Tag header.')
    : nosnippet
      ? item('index', 'access', 'The page may be indexed', 10, 4, 'warn', 'Indexing is allowed, but snippets are switched off.', 'Google needs to be able to show a snippet before it can use a page in AI features. Remove nosnippet or max-snippet:0.')
      : item('index', 'access', 'The page may be indexed', 10, 10, 'pass', 'No noindex and no snippet block.'));

  // 2. Can they read it?
  // Low bar on purpose: a short contact page is fine, an empty JavaScript shell is not.
  const t = h.chars >= 500 ? [15, 'pass'] : h.chars >= 200 ? [8, 'warn'] : [0, 'fail'];
  out.push(item('text', 'read', 'The words are in the HTML', 15, t[0], t[1], `${h.words.toLocaleString('en-US')} words without running JavaScript.`,
    t[1] === 'pass' ? '' : 'Put the main text in the HTML the server sends. A crawler that does not run JavaScript sees only that.'));
  out.push(h.title ? item('title', 'read', 'Title', 5, 5, 'pass', `"${h.title.slice(0, 90)}"`) : item('title', 'read', 'Title', 5, 0, 'fail', 'No title tag.', 'Add one short title that says what the page is about.'));
  out.push(h.h1 === 1 ? item('h1', 'read', 'One main heading', 5, 5, 'pass', 'Exactly one H1.')
    : item('h1', 'read', 'One main heading', 5, h.h1 ? 3 : 0, h.h1 ? 'warn' : 'fail', h.h1 ? `${h.h1} H1 headings.` : 'No H1 heading.', 'Use one H1 that states the topic of the page.'));
  out.push(h.description ? item('desc', 'read', 'Description', 5, 5, 'pass', `${h.description.length} characters.`)
    : item('desc', 'read', 'Description', 5, 0, 'warn', 'No meta description.', 'Write one or two plain sentences that answer "what will I find here?"'));

  // 3. Can they tell what it is?
  const c = f.canonical;
  if (!h.canonical) out.push(item('canonical', 'know', 'Canonical address', 12, 6, 'warn', 'No canonical tag.', 'Add a canonical link that points to the one address you want to be known by.'));
  else if (!c) out.push(item('canonical', 'know', 'Canonical address', 12, 0, 'fail', `The canonical "${h.canonical.slice(0, 120)}" is not a valid address.`, 'Use a full address that starts with https://.'));
  else if (c.status >= 300 && c.status < 400) out.push(item('canonical', 'know', 'Canonical address', 12, 0, 'fail', `The canonical points to ${c.url}, which redirects (${c.status}).`, 'Point it at the final address. My own site had this bug, and a Lighthouse SEO score of 100 did not show it.'));
  else if (c.status === 0) out.push(item('canonical', 'know', 'Canonical address', 12, 6, 'warn', `Could not open the canonical ${c.url}.`, 'Open it in a browser and check that it loads.'));
  else if (c.status !== 200) out.push(item('canonical', 'know', 'Canonical address', 12, 0, 'fail', `The canonical points to ${c.url}, which answers ${c.status}.`, 'Point it at a page that exists.'));
  else out.push(item('canonical', 'know', 'Canonical address', 12, 12, 'pass', c.self ? 'Points to itself.' : `Points to ${c.url}, which opens. If that is a different page, that one gets the credit.`));

  const ok = h.types.length > 0;
  const who = h.types.filter((x) => IDENTITY.test(x));
  if (h.broken) out.push(item('schema', 'know', 'Structured data', 8, 0, 'fail', `${h.broken} JSON-LD block${h.broken > 1 ? 's are' : ' is'} broken and cannot be read.`, 'Fix the JSON. One missing comma hides the whole block.'));
  else if (who.length) out.push(item('schema', 'know', 'Structured data', 8, 8, 'pass', `Says who is behind the page: ${who.slice(0, 4).join(', ')}${h.sameAs ? ', with links to other profiles' : ''}.`));
  else out.push(item('schema', 'know', 'Structured data', 8, ok ? 5 : 0, 'warn', ok ? `Found ${h.types.slice(0, 4).join(', ')}, but nothing that says who is behind the page.` : 'None found.', 'Add Organization or Person data with sameAs links. Google does not require it for AI features, but it removes doubt about who you are.'));

  const code = h.lang.toLowerCase().split('-')[0];
  if (!h.lang) out.push(item('lang', 'know', 'Language', 4, 0, 'warn', 'The page does not state its language.', 'Add a lang attribute to the html tag, for example lang="en" or lang="hi".'));
  else if (h.script && !h.script.langs.includes(code)) out.push(item('lang', 'know', 'Language', 4, 0, 'fail', `The text is mostly in ${h.script.name} script, but the page says lang="${h.lang}".`, `Set lang to the real language, for example lang="${h.script.langs[0]}".`));
  else out.push(item('lang', 'know', 'Language', 4, 4, 'pass', `lang="${h.lang}"${h.script ? ` matches the ${h.script.name} text` : ''}.`));

  out.push(h.date ? item('date', 'know', 'A date machines can read', 3, 3, 'pass', h.date.slice(0, 10)) : item('date', 'know', 'A date machines can read', 3, 0, 'warn', 'No published or modified date found.', 'Add dateModified in the structured data, or an article:modified_time tag.'));
  out.push(f.sitemap ? item('sitemap', 'know', 'Sitemap', 3, 3, 'pass', f.sitemap) : item('sitemap', 'know', 'Sitemap', 3, 0, 'warn', 'Not listed in robots.txt and not found at /sitemap.xml.', 'Publish a sitemap and list it in robots.txt.'));

  const info = [
    { label: 'llms.txt', found: `${f.llms ? 'Found' : 'Not found'}. Google says it ignores this file, so it gets no points here.` },
  ];
  const total = out.reduce((s, x) => s + x.got, 0);
  // Lines the owner can paste into robots.txt. Only for search bots that a rule really blocks.
  const paste = f.robots && shut.length ? shut.map((b) => `User-agent: ${b.ua}\nAllow: /`).join('\n\n') : '';
  return {
    score: noindex ? Math.min(total, 40) : total,
    checks: out,
    bots: [...bots, ...USER_BOTS.map((b) => ask(b, 'user')), ...TRAINING_BOTS.map((b) => ask(b, 'training'))],
    paste,
    info,
  };
}
