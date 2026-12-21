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
- 2026-12-20 | OBSERVE | **~4.5 hours after sitemap submission** (19 Dec 20:11 to 20 Dec 00:52 IST): `site:kandarpraval.com` shows 5 indexed pages, including the Hindi and Gujarati homepages.
- 2026-12-20 | OBSERVE | Google search "Kandarp Raval": kandarpraval.com is the **first organic result**, with title, description and portrait thumbnail as written. At least 4 other people share the name (biotech leader in the US, a poet/host, an assistant professor, a government PA).
- 2026-12-20 | OBSERVE | Google **AI Overview** lists several people named Kandarp Raval and puts "SEO specialist, Kalol, Gujarat" **first**, citing kandarpraval.com.
- 2026-12-20 | OBSERVE | Google Images for the name already shows the site's portrait and the FAQ preview image, marked "4 hours ago".
- 2026-12-20 | LEARN | RQ1 hypothesis (homepage in 2-7 days) was wrong: it took hours. Likely helped by a clean sitemap, fast static pages, and Google having already crawled the domain during the noindex phase.
- 2026-12-20 | OBSERVE | Hindi homepage snippet pulled footer text with no spaces between links ("LinkedInGitHubInstagramYouTube..."). Fix: real spaces between menu and footer links.
- 2026-12-20 | OBSERVE | Lighthouse CI on GitHub's shared runner scored the homepage 94 for Performance (PageSpeed Insights: 100). Lab scores vary by machine.
- 2026-12-20 | ACTION | CI target set to Performance ≥ 90 using the median of 3 runs; Accessibility, Best Practices and SEO stay at 100.
- 2026-12-20 | OBSERVE | AI baseline (prompt: "Kandarp Raval", fresh chats). ChatGPT: correct, cited kandarpraval.com. Copilot: correct, from LinkedIn. Gemini: partial, from LinkedIn, "could not verify". Claude and Perplexity: picked other people with the same name.
- 2026-12-20 | LEARN | Assistants with live web search differ: ChatGPT picked up the new site within hours; others still rely on LinkedIn or on the most prominent namesake. Off-page mentions are likely needed for Claude and Perplexity (RQ4, RQ8).
- 2026-12-20 | OBSERVE | Inconsistency found: LinkedIn title "Growth Operations Manager" vs site "Digital Marketing & Growth Executive". AI answers mixed sources. To fix: one title everywhere.
- 2026-12-20 | ACTION | Entity consistency: one headline everywhere ("SEO Specialist"). Added verified partner numbers (100+ rehab centres, 800+ car rental partners) to site, FAQ and CV, matching LinkedIn.
- 2026-12-21 | OBSERVE | Cloudflare AI Crawl Control, first ~2 days: 357 AI-crawler requests, 325 allowed, 32 unsuccessful (mostly redirects). By company: Google 113, Anthropic 111 (ClaudeBot 105), Apple 77, OpenAI 16 (incl. ChatGPT-User), Microsoft 8, Perplexity 0, ByteDance 0, Common Crawl 0. Most crawled file: the site's small JavaScript file (31 hits).
- 2026-12-21 | LEARN | RQ5: Perplexity's crawler never visited, which matches Perplexity not knowing the name. ClaudeBot visited 111 times, yet Claude still named someone else: being crawled is not the same as being used in answers.
- 2026-12-21 | ACTION | Tracking set up: Google Alerts (name in English, Hindi, Gujarati), Cloudflare Crawler Hints (IndexNow) on.
