#!/usr/bin/env node
/**
 * Archive ke saare domains check karta hai: kaunse abhi bhi khulte hain.
 * Use: npm run check-archive
 * Result: scripts/archive-report.csv (domain, status, final URL, page title)
 * Ye script archive.json ko KHUD nahi badalti. Report dekh ke jo site sach mein
 * tumhara kaam dikhati hai, uske liye archive.json mein "verified": true karo.
 *
 * npm run check-archive -- --apply
 *   Verified sites ka final URL (redirect ke baad wala) archive.json mein "url" bana deta hai,
 *   taaki archive page pe koi link redirect na ho. Jo verified site 4xx/5xx/DOWN de, uski list dikhata hai.
 */
import { readFile, writeFile } from 'node:fs/promises';

const list = JSON.parse(await readFile(new URL('../src/data/archive.json', import.meta.url), 'utf8'));
const rows = [['domain', 'status', 'final_url', 'title']];

async function check(domain) {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 12000);
    const res = await fetch(`https://${domain}`, { redirect: 'follow', signal: ctrl.signal, headers: { 'user-agent': 'Mozilla/5.0 (archive check)' } });
    clearTimeout(t);
    const html = res.ok ? await res.text() : '';
    const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? '').trim().replace(/\s+/g, ' ');
    return [domain, String(res.status), res.url, title];
  } catch (e) {
    return [domain, 'DOWN', '', e.name === 'AbortError' ? 'timeout' : e.cause?.code ?? e.message];
  }
}

const queue = [...list.map((i) => i.domain)];
const workers = Array.from({ length: 10 }, async () => {
  while (queue.length) {
    const d = queue.shift();
    const r = await check(d);
    rows.push(r);
    console.log(r[1].padEnd(5), d, r[3] ? `- ${r[3].slice(0, 60)}` : '');
  }
});
await Promise.all(workers);

const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
await writeFile(new URL('./archive-report.csv', import.meta.url), csv + '\n');
const up = rows.slice(1).filter((r) => r[1].startsWith('2')).length;
console.log(`\n✓ ${up} of ${rows.length - 1} domains answered with 2xx. Report: scripts/archive-report.csv`);

if (process.argv.includes('--apply')) {
  const byDomain = new Map(rows.slice(1).map((r) => [r[0], r]));
  let fixed = 0;
  const broken = [];
  for (const item of list) {
    if (!item.verified) continue;
    const [, status, finalUrl] = byDomain.get(item.domain) ?? [];
    if (status?.startsWith('2') && finalUrl) {
      const clean = finalUrl.replace(/\/$/, '');
      if (clean !== `https://${item.domain}`) { item.url = clean; fixed++; } else delete item.url;
    } else broken.push(`${item.domain} (${status})`);
  }
  await writeFile(new URL('../src/data/archive.json', import.meta.url), JSON.stringify(list, null, 1) + '\n');
  console.log(`\n✓ ${fixed} verified links now point to their final URL.`);
  if (broken.length) console.log(`⚠ Verified but not answering 2xx (set "verified": false?):\n  ${broken.join('\n  ')}`);
}
