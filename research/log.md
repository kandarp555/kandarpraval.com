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
- 2026-12-21 | ACTION | Set up: Always Use HTTPS on; workers.dev and preview links off (wrangler.jsonc), so only kandarpraval.com serves the site; UptimeRobot on / and /contact; Ahrefs Webmaster Tools verified, weekly Site Audit (no Ahrefs analytics script, to keep speed and privacy page unchanged).
- 2026-12-21 | OBSERVE | RQ8 Day 0 (Ahrefs Site Explorer): 888 referring domains, 935 backlinks, DR 0. All of the top referring domains are flagged SPAM by Ahrefs: numbered .live and .xyz domains (432566xxx.live etc.) first seen 18-21 Dec, plus link-selling sites (backlinker.shop, buybacklinks.agency). Each sends 1 link and 0 dofollow links, 0 traffic. A few were first seen before launch (Oct 2025 to Jul 2026), so the domain name was already in spam lists.
- 2026-12-21 | DECIDE | No disavow. These links are nofollow, from spam networks, and were not built by me; Google ignores such links. Real backlink count for the experiment = 0. Every earned link from now on will be logged separately from this spam baseline.
- 2026-12-21 | OBSERVE | Ahrefs Site Explorer showed HTTP 403 for the home page, probably from a crawl before launch; Site Audit gets 200 now. Recheck next week.
- 2026-12-21 | OBSERVE | First full Ahrefs Site Audit (45 HTML pages, after fixing the 1-page crawl limit): AI Discoverability Score 99 (bot access 100, machine readability 88, freshness 100).
- 2026-12-21 | BUG | The home page canonical was `https://kandarpraval.com/index` (which redirects back to /), so Ahrefs marked the home page "not indexable". Cause: with Astro build.format 'file', the home page pathname is /index.html and the code only stripped .html. The same bug made the home page use the default social image instead of og/home.png. Lighthouse SEO 100 and PageSpeed did not catch it; a crawler did. Google ranked the page #1 anyway, most likely because `/index` redirects to `/` and Google picked / itself.
- 2026-12-21 | FIX | Canonical and OG image now use one clean path (strips .html, /index and trailing slash). This also clears 3 linked issues: hreflang to non-canonical (/hi, /gu), non-canonical page in sitemap, canonical points to redirect.
- 2026-12-21 | FIX | /hi/now and /gu/now meta descriptions were 82-86 characters, now about 128. Life pages (all 3 languages) now have CollectionPage schema listing their essays. Now page updated.
- 2026-12-21 | OBSERVE | "Slow page" on /gu/work (TTFB 1339 ms) and /gu/life/trading-journey (707 ms): first, uncached requests from Ahrefs servers. Not a code issue; recheck next weekly audit.
- 2026-12-21 | OBSERVE | Ahrefs re-crawl after the canonical fix: Health Score 80 -> 100, 0 errors. AI Discoverability 99 -> 89, because the home page now counts as indexable and lacked a page-level node with a modified date (machine readability 60, freshness 60).
- 2026-12-21 | FIX | Every page now has a WebPage node in its JSON-LD (language, author, image, and dateModified where the page sets one: home and Now). Ahrefs also asks for Organization schema on the home page; not added, because this is a personal site and Person is the honest type.
- 2026-12-21 | OBSERVE | Ahrefs 20:10 crawl: Health 100, AI Discoverability 89 -> 94 (freshness 60 -> 100 after adding dateModified). Machine readability still 60.
- 2026-12-21 | FIX | Article pages (case studies, lab, essays, philosophy, trading journey, research, this-site) now expose machine-readable dates: article:published_time meta plus datePublished/dateModified in the WebPage node. Hindi and Gujarati Article schema now say hi-IN / gu-IN instead of en-IN.
- 2026-12-21 | FIX | Archive: novarealty.in and mdconsult.in now answer 403 to crawlers, so they are listed as text, not links (56 links left). The research page had a link to /index (307) because this log mentioned that URL as plain text and Markdown turned it into a link; it is now in code format.
- 2026-12-21 | NOTE | 19 archive links answer 301 (the sites moved to https or www). Fix: archive entries can now carry a final `url`; `npm run check-archive -- --apply` fills it in from a live check.
- 2026-12-21 | OBSERVE | Ahrefs 20:30 crawl: Health 100, 0 errors, issues 20 -> 8 (1 warning, 7 notices), AI Discoverability 94. External 4XX rose to 15: the archive links now go straight to the sites' final www URLs, and some of those sites answer 4XX to the Ahrefs bot while a normal browser check (check-archive) got 200 for all 56. Bot protection on those clients' hosting, not a site issue. Recheck in the weekly audit.
- 2026-12-21 | SUMMARY | Day 2 audit work: Health 80 -> 100 in about 2 hours; real bugs found only by a crawler: home canonical pointing to /index, wrong social image on home, en-IN on hi/gu articles, a Markdown autolink to a redirect.
- 2026-12-22 | ACTION | Source repo made public (github.com/kandarp555/kandarpraval.com) after a full-history scan for secrets, phone numbers and private files found nothing. English README and LICENSE added (code MIT, content all rights reserved). Old college repos set to private, GitHub profile README and bio updated to match the site and LinkedIn.
- 2026-12-22 | DECIDE | Lighthouse CI: performance changed from error to warning. On GitHub's shared runners the home page scored below 0.9 twice while PageSpeed Insights gives 100; the runner is noisy, not the site. Accessibility, best practices and SEO stay strict at 100.
