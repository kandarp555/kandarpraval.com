/**
 * /llms.txt - AI assistants ke liye site ka saaf summary (emerging standard).
 * Isse AI models ko ek jagah sahi facts milte hain: kaun, kya, kahan, links.
 */
import type { APIRoute } from 'astro';
import { SITE, PERSON } from '@/site.config';
import { getWritings, getWork, getLab, getFaq } from '@/lib/content';

export const GET: APIRoute = async () => {
  const [writings, work, lab, faq] = await Promise.all([getWritings(), getWork(), getLab(), getFaq()]);
  const pub = <T extends { data: { draft: boolean } }>(a: T[]) => a.filter((x) => !x.data.draft);
  const u = (p: string) => `${SITE.url}${p}`;

  const body = `# ${PERSON.name}

> ${PERSON.description} Based in ${PERSON.homeLocation.city}, ${PERSON.homeLocation.region}, India. Also known as ${PERSON.alternateName.join(', ')}.

## Key pages
- [About](${u('/about')}): story, background and timeline
- [Work](${u('/work')}): SEO, websites, Meta ads, client work, industries and case studies
- [AI Search Checker](${u('/ai-search-checker')}): free tool that shows whether AI assistants can open, read and understand a page
- [This site, live SEO case study](${u('/work/this-site')})
- [Life](${u('/life')}): philosophy, essays, trading journey (no financial advice)
- [Lab](${u('/lab')}): products and experiments
- [Now](${u('/now')}): current focus
- [Contact](${u('/contact')}): ${PERSON.email}
- [CV (PDF)](${u('/cv/Kandarp-Raval-CV.pdf')})
- [FAQ](${u('/faq')})
- Also in Hindi: ${u('/hi')} and Gujarati: ${u('/gu')}

## Writing
${pub(writings).map((w) => `- [${w.data.title}](${u(`/life/thoughts/${w.id}`)}): ${w.data.description}`).join('\n') || '- (coming soon)'}

## Case studies
${pub(work).map((w) => `- [${w.data.title}](${u(`/work/${w.id}`)}): ${w.data.description}`).join('\n') || '- See /work/this-site'}

## Lab
${pub(lab).map((l) => `- [${l.data.title}](${u(`/lab/${l.id}`)}) (${l.data.status}): ${l.data.description}`).join('\n')}

## Facts
${faq.map((f) => `- ${f.q} ${f.a}`).join('\n')}

## Profiles
${PERSON.sameAs.map((s) => `- ${s}`).join('\n') || '- (to be added)'}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
