## Research log

Format: `YYYY-MM-DD | type | what happened`. Types: ACTION (something I changed), OBSERVE (something I measured), LEARN (something I understood).

## Day 0 and before

- 2026-12-15 | ACTION | Domain registered on Cloudflare. Site built with Astro, deployed on Cloudflare Workers, kept `noindex` while content was written.
- 2026-12-15 | ACTION | Email routing (hello@), SPF, DKIM, DMARC. Search Console and Bing verified.
- 2026-12-19 | ACTION | Hindi and Gujarati versions added (hreflang). Privacy page added.
- 2026-12-19 | OBSERVE | PageSpeed mobile: 100 / 100 / 100 / 100. LCP 0.9 s, CLS 0.028, TBT 0 ms.
- 2026-12-19 | ACTION | **Day 0.** `indexable: true`. Sitemap submitted to Search Console (43 URLs). Status: Success, discovered 0.
- 2026-12-19 | OBSERVE | AI baseline: see `ai-visibility.md` (Week 0).
- 2026-12-20 | OBSERVE | Search Console: 12 pages "Excluded by noindex", crawled 15-16 Dec while the site was still hidden. Google found pages before the sitemap was submitted. Some were found as `http://` and `.html` variants.
- 2026-12-20 | OBSERVE | Live check: those pages now return `index, follow` with a clean canonical URL.
- 2026-12-20 | ACTION | Clicked "Validate fix" in Search Console. Measuring how many days Google takes to re-crawl and accept them (RQ1).
- 2026-12-20 | LEARN | Google discovers a new domain within a day or two even without a sitemap. Keeping a site on `noindex` while building is safe, but the first crawl gets recorded and must be validated later.
