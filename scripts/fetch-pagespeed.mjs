#!/usr/bin/env node
/**
 * PageSpeed Insights se live scores laake src/data/metrics.json update karta hai.
 * Use:  PSI_KEY=your_google_api_key npm run metrics
 * (Key free hai: Google Cloud Console → APIs → "PageSpeed Insights API" enable → API key)
 * Fail hone pe purana data jaisa tha waisa rehta hai — kabhi fake number nahi likhta.
 */
import { readFile, writeFile } from 'node:fs/promises';

const URL_TO_TEST = process.env.SITE_URL || 'https://kandarpraval.com/';
const KEY = process.env.PSI_KEY || '';
const FILE = new URL('../src/data/metrics.json', import.meta.url);

async function run(strategy) {
  const api = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
  api.searchParams.set('url', URL_TO_TEST);
  api.searchParams.set('strategy', strategy);
  for (const c of ['performance', 'accessibility', 'best-practices', 'seo']) api.searchParams.append('category', c);
  if (KEY) api.searchParams.set('key', KEY);
  const res = await fetch(api);
  if (!res.ok) throw new Error(`${strategy}: HTTP ${res.status}`);
  const json = await res.json();
  const cat = json.lighthouseResult.categories;
  const audits = json.lighthouseResult.audits;
  const score = (k) => Math.round((cat[k]?.score ?? 0) * 100);
  return {
    performance: score('performance'),
    accessibility: score('accessibility'),
    bestPractices: score('best-practices'),
    seo: score('seo'),
    lcpMs: Math.round(audits['largest-contentful-paint']?.numericValue ?? 0),
    cls: Number((audits['cumulative-layout-shift']?.numericValue ?? 0).toFixed(3)),
  };
}

const data = JSON.parse(await readFile(FILE, 'utf8'));
try {
  const [mobile, desktop] = await Promise.all([run('mobile'), run('desktop')]);
  data.pagespeed.mobile = { ...data.pagespeed.mobile, ...mobile };
  data.pagespeed.desktop = {
    performance: desktop.performance,
    accessibility: desktop.accessibility,
    bestPractices: desktop.bestPractices,
    seo: desktop.seo,
  };
  data.pagespeed.checkedAt = new Date().toISOString();
  await writeFile(FILE, JSON.stringify(data, null, 2) + '\n');
  console.log('✓ metrics.json updated', { mobile, desktop });
} catch (err) {
  console.error('✗ PageSpeed fetch failed, metrics.json unchanged:', err.message);
  process.exitCode = 1;
}
