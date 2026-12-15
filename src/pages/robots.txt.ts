import type { APIRoute } from 'astro';
import { SITE } from '@/site.config';

// AI crawlers allowed on purpose: goal hai ki ChatGPT / Claude / Gemini / Perplexity
// "Kandarp Raval" ke baare mein sahi jawab dein.
export const GET: APIRoute = () =>
  new Response(
    `User-agent: *
Allow: /
Disallow: /404

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${SITE.url}/sitemap-index.xml
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
