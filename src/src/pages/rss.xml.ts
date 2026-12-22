import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '@/site.config';
import { getWritings } from '@/lib/content';

export async function GET(context: APIContext) {
  const posts = (await getWritings()).filter((p) => !p.data.draft);
  return rss({
    title: `${SITE.name} - Writing`,
    description: 'Thoughts, philosophy and lessons from Kandarp Raval (KD).',
    site: context.site ?? SITE.url,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      link: `/life/thoughts/${p.id}`,
      categories: [p.data.category, ...p.data.tags],
    })),
    customData: '<language>en-in</language>',
  });
}
