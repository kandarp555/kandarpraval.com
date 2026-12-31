#!/usr/bin/env node
/**
 * Every Friday GitHub runs this (.github/workflows/weekly.yml). No hand work.
 * It opens every page in the live sitemap, runs the AI Search Checker rules on it,
 * asks PageSpeed Insights for the home page score, and adds one row to research/auto-weekly.csv.
 * A number that could not be measured stays empty. It never writes a guess.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import worker from '../worker/index.js';

const SITE = 'https://kandarpraval.com';
const FILE = new URL('../research/auto-weekly.csv', import.meta.url);
const HEAD = 'date,pages_in_sitemap,pages_checked,checker_average,pages_at_100,psi_mobile_performance,psi_mobile_seo';
const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u} answered ${r.status}`); return r.text(); };
const locs = (xml) => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

const maps = locs(await get(`${SITE}/sitemap-index.xml`));
const pages = (await Promise.all(maps.map(get))).flatMap(locs);

const scores = [];
for (const [i, page] of pages.entries()) {
  // A different visitor id per page, so the tool's own per-minute limit does not stop the run
  const req = new Request(`${SITE}/api/check?url=${encodeURIComponent(page)}`, { headers: { 'cf-connecting-ip': `weekly-${i}` } });
  const r = await (await worker.fetch(req, {}, { waitUntil() {} })).json();
  if (r.error) console.log(`! ${page}: ${r.error}`);
  else { scores.push(r.score); if (r.score < 100) console.log(`${r.score} ${page}: ${r.checks.filter((c) => c.state !== 'pass').map((c) => c.id).join(', ')}`); }
}

let perf = '';
let seo = '';
try {
  const key = process.env.PSI_KEY ? `&key=${process.env.PSI_KEY}` : '';
  const j = JSON.parse(await get(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(SITE + '/')}&strategy=mobile&category=performance&category=seo${key}`));
  perf = Math.round(j.lighthouseResult.categories.performance.score * 100);
  seo = Math.round(j.lighthouseResult.categories.seo.score * 100);
} catch (e) { console.log(`PageSpeed not measured: ${e.message.replace(/key=[^&\s]+/, 'key=...')}`); }

if (!scores.length) { console.error('No page could be checked. Nothing written.'); process.exit(1); }
const date = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // India time
const average = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
const row = [date, pages.length, scores.length, average, scores.filter((s) => s === 100).length, perf, seo].join(',');
const old = existsSync(FILE) ? readFileSync(FILE, 'utf8').trim().split(/\r?\n/).slice(1).filter((l) => !l.startsWith(date)) : [];
writeFileSync(FILE, [HEAD, ...old, row].join('\n') + '\n');
console.log(`✓ ${row}`);
