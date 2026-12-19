# Tracking stack (all free)

| Area | Tool | What it tells me | Set up |
|---|---|---|---|
| Indexing & rankings | Google Search Console | Indexed pages, queries, positions, clicks | ✅ |
| Indexing (Bing, ChatGPT search, Copilot) | Bing Webmaster Tools | Bing index, backlinks | ✅ |
| Fast indexing on Bing/Yandex | IndexNow via Cloudflare Crawler Hints | Pings search engines on every change | ☐ Cloudflare > Caching > Configuration > Crawler Hints: On |
| Speed (lab) | PageSpeed Insights / Lighthouse | Scores and Core Web Vitals | ✅ |
| Speed (every deploy) | Lighthouse CI (GitHub Action) | Fails the check if any score drops below target | ☐ needs repo on GitHub (`.github/workflows/lighthouse.yml`) |
| Speed (real users) | Chrome UX Report (in PageSpeed) | Real-visitor vitals, once traffic exists | Automatic |
| Visitors | Cloudflare Web Analytics | Visits, pages, countries, no cookies | ✅ |
| AI crawlers | Cloudflare AI Crawl Control | Which AI bots visit, how often | ☐ check it's set to allow |
| Backlinks & site audit | Ahrefs Webmaster Tools | Backlinks, broken links, on-page issues | ☐ verify via Search Console |
| Crawl audit | Screaming Frog SEO Spider (free up to 500 URLs) | Titles, headings, canonicals, hreflang errors | ☐ run monthly |
| Structured data | Rich Results Test, Schema.org validator | Whether schema is valid and readable | ☐ run after every schema change |
| Entity | Google Knowledge Graph Search API | Whether Google holds an entity for the name | ☐ free API key |
| Brand mentions | Google Alerts: "Kandarp Raval" | New mentions anywhere on the web | ☐ |
| Uptime | UptimeRobot | Alerts if the site goes down | ☐ |
