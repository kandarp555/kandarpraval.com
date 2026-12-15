#!/usr/bin/env node
/**
 * Archive ke saare domains check karta hai: kaunse abhi bhi khulte hain.
 * Use: npm run check-archive
 * Result: scripts/archive-report.csv (domain, status, final URL, page title)
 * Ye script archive.json ko KHUD nahi badalti. Report dekh ke jo site sach mein
 * tumhara kaam dikhati hai, uske liye archive.json mein "verified": true karo.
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
    console.log(r[1].padEnd(5), d, r[3] ? `— ${r[3].slice(0, 60)}` : '');
  }
});
await Promise.all(workers);

const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
await writeFile(new URL('./archive-report.csv', import.meta.url), csv + '\n');
const up = rows.slice(1).filter((r) => r[1].startsWith('2')).length;
console.log(`\n✓ ${up} of ${rows.length - 1} domains answered with 2xx. Report: scripts/archive-report.csv`);
