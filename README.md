# kandarpraval.com

Source code of [kandarpraval.com](https://kandarpraval.com), the personal site of Kandarp Raval, an SEO specialist from Gujarat, India.

The site is also an open experiment: how fast can a brand-new name get found and understood by Google and by AI assistants, using only on-page work done right? Every step is written down in [`research/`](research/) and shown live at [kandarpraval.com/research](https://kandarpraval.com/research).

## Results so far

| Check | Result |
|---|---|
| PageSpeed Insights, mobile | 100 / 100 / 100 / 100, LCP 0.9 s |
| Google, "Kandarp Raval" | #1 about 4.5 hours after the sitemap was submitted |
| Ahrefs Site Audit | Health Score 100, 0 errors |
| Ahrefs AI Discoverability | 94 |
| Languages | English, Hindi, Gujarati (hreflang on every translated page) |

Weekly numbers: [`research/weekly-tracker.csv`](research/weekly-tracker.csv). Every bug and decision: [`research/log.md`](research/log.md).

## How it is built

- **Astro, fully static.** Every page is plain HTML. CSS is inlined, there is almost no JavaScript, and the only script that blocks is a tiny language-memory check.
- **Cloudflare Workers (static assets).** Deployed on every push to `main`. `wrangler.jsonc` turns off the workers.dev and preview URLs, so only one copy of the site exists.
- **Structured data as one graph.** `src/lib/schema.ts` builds a single JSON-LD `@graph` per page: Person, WebSite, WebPage, plus ProfilePage, Article, CollectionPage, FAQPage, BreadcrumbList where they fit. All nodes point to the same Person `@id`.
- **Three languages without a framework.** `src/i18n/` holds the strings, `src/views/` holds one view per page that takes a `lang` prop, and `src/pages/hi/` and `src/pages/gu/` are thin wrappers. The chosen language is remembered and only applied where a translation exists.
- **Clean URLs everywhere.** One helper turns `/index.html`, `/about.html` and `/hi/` into `/`, `/about` and `/hi`, and the canonical, hreflang, social image and sitemap all use it. (This helper exists because a crawler found that the home page canonical pointed to `/index`. Lighthouse did not catch it. See the log for 21 Dec 2026.)
- **Content rules enforced at build time.** `src/content.config.ts` fails the build if a title is over 70 characters or a description is outside 50 to 160.
- **For AI crawlers.** `robots.txt` allows the major AI bots, and `/llms.txt` gives a plain-text summary of the site.

## AI Search Checker

[kandarpraval.com/ai-search-checker](https://kandarpraval.com/ai-search-checker) is a free tool that shows whether AI assistants can open, read and understand a page. The rules are pure functions in [`worker/check.js`](worker/check.js) with tests next to them (`npm test`). A small Cloudflare Worker serves `/api/check`; every page of the site is still a static file.

## Folder map

```
src/
  pages/        routes (thin wrappers for /hi and /gu)
  views/        page layouts shared by all three languages
  layouts/      Base.astro: head, canonical, hreflang, JSON-LD, social tags
  lib/schema.ts structured data builders
  i18n/         translations and language helpers
  content/      case studies, lab projects, essays (Markdown)
  data/         FAQ, metrics, work archive (JSON)
worker/         AI Search Checker: rules, tests, API
research/       research questions, log, weekly tracker, tools
scripts/        PageSpeed fetch, archive link checker, CV generator
```

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check and build to dist/
```

Other scripts: `npm run metrics` (PageSpeed numbers into the dashboard), `npm run check-archive` (live check of every archive link).

## License

Code is MIT. Writing, photos, the CV and research notes are all rights reserved. See [LICENSE](LICENSE).

Contact: hello@kandarpraval.com
