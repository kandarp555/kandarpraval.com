import { getCollection } from 'astro:content';

/** Draft posts sirf `npm run dev` mein dikhte hain, live site pe kabhi nahi. */
const visible = ({ data }: { data: { draft?: boolean } }) => import.meta.env.DEV || !data.draft;

export async function getWritings() {
  const all = await getCollection('writings', visible);
  return all.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getWork() {
  const all = await getCollection('work', visible);
  return all.sort((a, b) => a.data.order - b.data.order);
}

export async function getLab() {
  const all = await getCollection('lab', visible);
  return all.sort((a, b) => a.data.order - b.data.order);
}

export async function getFaq() {
  const all = await getCollection('faq');
  return all.map((f) => f.data).sort((a, b) => a.order - b.order);
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** Reading time - ~200 words/min */
export const readingTime = (body = '') => Math.max(1, Math.round(body.trim().split(/\s+/).length / 200));
