#!/usr/bin/env node
/**
 * Case study ke charts. Data: research/data/*.csv  ->  HTML seedha Markdown mein.
 *
 *   npm run charts
 *
 * Markdown mein <!--chart:naam--> aur <!--/chart--> ke beech ka hissa ye script likhti hai.
 * Koi JavaScript page pe nahi jata: bars CSS hain, lines SVG hain, aur har chart ke neeche data table hai.
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const csv = (p) => {
  const [head, ...rows] = readFileSync(new URL(p, root), 'utf8').trim().split('\n').map((l) => l.split(','));
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
};
const daily = csv('research/data/search-console-daily.csv').map((r) => ({ ...r, clicks: +r.clicks, impressions: +r.impressions }));
const partners = csv('research/data/car-partners-monthly.csv');
const network = csv('research/data/car-network-may-2026.csv');
const n = (x) => x.toLocaleString('en-US');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const mLabel = (m) => `${MON[+m.slice(5) - 1]} ${m.slice(0, 4)}`;

const monthly = (site, key, from, to) => {
  const out = {};
  for (const r of daily) {
    const m = r.date.slice(0, 7);
    if (r.site === site && m >= from && m <= to) out[m] = (out[m] ?? 0) + r[key];
  }
  return Object.entries(out);
};

const table = (heads, rows) =>
  `<details class="chart-data"><summary>Show the numbers</summary><div class="chart-scroll"><table><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></details>`;

/** Mahine ke bars. label = kin bars pe number dikhana hai (index). */
function bars({ title, note, unit, rows, label = [], hot = [], source }) {
  const max = Math.max(...rows.map((r) => r[1]));
  const cols = rows.map(([m, v], i) => {
    const show = label.includes(i) ? `<b>${n(v)}</b>` : '';
    const tick = i === 0 || i === rows.length - 1 || m.endsWith('-01') ? `<i>${MON[+m.slice(5) - 1]}${i === 0 || m.endsWith('-01') ? ` ’${m.slice(2, 4)}` : ''}</i>` : '';
    return `<li title="${mLabel(m)}: ${n(v)} ${unit}"${hot.includes(i) ? ' class="hot"' : ''}><span style="height:${Math.max((v / max) * 100, 0.6).toFixed(1)}%">${show}</span>${tick}</li>`;
  }).join('');
  return `<figure class="chart"><figcaption><strong>${title}</strong><span>${note}</span></figcaption><ul class="bars" aria-hidden="true">${cols}</ul>${table(['Month', unit[0].toUpperCase() + unit.slice(1)], rows.map(([m, v]) => [mLabel(m), n(v)]))}<p class="chart-src">Source: ${source}</p></figure>`;
}

/** Leti hui bars: ek naam, ek bar, ek number. Compare karne ke liye. */
function rows({ title, note, items, heads, table: tr, source }) {
  const max = Math.max(...items.map((i) => i[1]));
  const li = items.map(([name, v]) => `<li><b>${name}</b><span><s style="width:${((v / max) * 100).toFixed(1)}%"></s></span><em>${n(v)}</em></li>`).join('');
  return `<figure class="chart"><figcaption><strong>${title}</strong><span>${note}</span></figcaption><ul class="hbars">${li}</ul>${table(heads, tr)}<p class="chart-src">Source: ${source}</p></figure>`;
}

/** 4 chhote line charts, ek hi samay, ek hi line pe 21 August */
function panels({ title, note, items, from, to, mark, markLabel, source }) {
  const day = 864e5;
  const t0 = Date.parse(from), span = (Date.parse(to) - t0) / day;
  const x = (d) => (((Date.parse(d) - t0) / day / span) * 100).toFixed(2);
  const html = items.map(({ site, name, sub, calm }) => {
    const pts = daily.filter((r) => r.site === site && r.date >= from && r.date <= to);
    const max = Math.max(...pts.map((p) => p.impressions));
    const line = pts.map((p) => `${x(p.date)},${(100 - (p.impressions / max) * 100).toFixed(1)}`).join(' ');
    return `<div class="panel${calm ? ' calm' : ''}"><p><b>${name}</b><span>${sub}</span></p><div class="plot"><em class="max">${n(max)}</em><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${line}"/></svg><s style="left:${x(mark)}%"></s></div></div>`;
  }).join('');
  const months = [];
  for (let d = new Date(from); d <= new Date(to); d.setUTCMonth(d.getUTCMonth() + 1)) months.push(`<i style="left:${x(d.toISOString().slice(0, 10))}%">${MON[d.getUTCMonth()]}</i>`);
  const sum = (site, a, b) => daily.filter((r) => r.site === site && r.date >= a && r.date <= b).reduce((t, r) => t + r.impressions, 0);
  const rows = items.map(({ site, name }) => {
    const a = sum(site, '2026-08-06', '2026-08-19'), b = sum(site, '2026-08-21', '2026-09-03');
    return [name, n(a), n(b), `${(((b - a) / a) * 100).toFixed(1)}%`];
  });
  return `<figure class="chart"><figcaption><strong>${title}</strong><span>${note}</span></figcaption><div class="panels">${html}</div><div class="axis"><div>${months.join('')}</div></div><p class="chart-key"><s></s>${markLabel}</p>${table(['Site', '6 to 19 Aug', '21 Aug to 3 Sep', 'Change'], rows)}<p class="chart-src">Source: ${source}</p></figure>`;
}

const GSC = 'Google Search Console, exported 24 December 2026';
const charts = {
  'cr91-clicks': () => bars({
    title: 'CarRentals91: clicks from Google per month', note: 'September 2025 to November 2026', unit: 'clicks',
    rows: monthly('carrentals91.com', 'clicks', '2025-09', '2026-11'), label: [3, 14], hot: [12, 13, 14], source: GSC,
  }),
  'car-network': () => rows({
    title: 'Clicks from Google, nine car rental sites', note: 'Late November 2025 to 26 May 2026',
    items: network.map((r) => [r.site, +r.clicks]),
    heads: ['Site', 'Clicks', 'Impressions', 'Average position'],
    table: network.map((r) => [r.site, n(+r.clicks), n(+r.impressions), r.avg_position]),
    source: 'Google Search Console, screenshots taken in May 2026. Figures are rounded by Google.',
  }),
  'cr91-partners': () => bars({
    title: 'Car rental partners signed up, running total', note: 'September 2025 to March 2026', unit: 'partners',
    rows: partners.map((p) => [p.month, +p.total_partners]), label: [0, 3, 6], source: 'partner records from my CRM, counted by unique phone number',
  }),
  'aug-drop': () => panels({
    title: 'Google impressions per day, four sites', note: 'Each panel has its own scale, so compare the shapes', from: '2026-07-01', to: '2026-10-31', mark: '2026-08-21', markLabel: '21 August 2026',
    items: [
      { site: 'carrentals91.com', name: 'carrentals91.com', sub: 'about 145,000 pages' },
      { site: 'talkwithastro.in', name: 'talkwithastro.in', sub: 'about 186,000 pages' },
      { site: 'fulldaycab.in', name: 'fulldaycab.in', sub: 'about 157,000 pages' },
      { site: 'jporthorobotic.in', name: 'jporthorobotic.in', sub: '220 pages', calm: true },
    ], source: GSC,
  }),
  'jp-impressions': () => bars({
    title: 'JP Hospital: Google impressions per month', note: 'September 2025 to November 2026', unit: 'impressions',
    rows: monthly('jporthorobotic.in', 'impressions', '2025-09', '2026-11'), label: [0, 10, 14], source: GSC,
  }),
};

const dir = new URL('src/content/work/', root);
let count = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) {
  const p = new URL(f, dir);
  const old = readFileSync(p, 'utf8');
  const next = old.replace(/<!--chart:([a-z0-9-]+)-->[\s\S]*?<!--\/chart-->/g, (_, id) => {
    if (!charts[id]) throw new Error(`Chart "${id}" nahi mila (${f})`);
    count++;
    return `<!--chart:${id}-->\n${charts[id]()}\n<!--/chart-->`;
  });
  if (next !== old) writeFileSync(p, next);
}
console.log(`✓ ${count} charts likhe gaye.`);
