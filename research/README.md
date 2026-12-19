# kandarpraval.com: an open SEO research project

**Researcher:** Kandarp Raval · **Day 0:** 19 December 2026 (site opened to Google)

This site is not only a portfolio. It is a live experiment. Every question below was written down **before** the results existed, so the answers can't be invented after the fact.

## The core question

> How does a brand-new person, with no prior search footprint, become known to Google and to AI assistants, and which actions actually move that?

## Research questions

| # | Question | My hypothesis (Day 0) | Metric | How I measure |
|---|---|---|---|---|
| RQ1 | How long until Google indexes a new site after sitemap submission? | Homepage in 2-7 days, all 43 URLs in 2-4 weeks | Days to first indexed URL; % of sitemap indexed | Search Console > Pages, URL Inspection |
| RQ2 | How long until the site ranks #1 for "Kandarp Raval"? | Under 3 weeks, because the name has little competition | Position for the exact name; which URL ranks | Search Console > Performance (query filter), manual incognito check |
| RQ3 | Do structured data and consistent profiles produce a Knowledge Panel? | Not within 90 days without third-party mentions | KG entity exists (yes/no); panel visible (yes/no) | Google Knowledge Graph Search API, manual search |
| RQ4 | When do AI assistants answer "Who is Kandarp Raval?" correctly? | Perplexity and Copilot first (live search), ChatGPT/Claude/Gemini later | Correct / partial / wrong / unknown per assistant | Weekly fixed prompt set (see `ai-visibility.md`) |
| RQ5 | Which AI crawlers visit first, and do they read `llms.txt`? | GPTBot and ClaudeBot within 2 weeks; llms.txt rarely fetched | First visit date per bot; llms.txt hits | Cloudflare > AI Crawl Control / logs |
| RQ6 | Do Hindi and Gujarati pages rank for the name in native script? | Yes, faster than English, due to near-zero competition | Position for "कंदर्प रावल", "કંદર્પ રાવલ" | Search Console, manual search |
| RQ7 | Do the media photos appear in Google Images for the name? | Within 4-6 weeks | Image results showing site photos (yes/no, count) | Google Images, Search Console (search type: Image) |
| RQ8 | Which off-page actions move rankings first: profiles, articles or backlinks? | Consistent profiles (sameAs) matter most for a name query | Ranking/impression change within 14 days after each action | Action log + Search Console |
| RQ9 | Which page types earn impressions: FAQ, case study, article, or language pages? | FAQ and About first, case studies later | Impressions and clicks by URL | Search Console > Pages report |
| RQ10 | Does a 100 PageSpeed score hold as content grows? | Yes, if every change is tested | Lighthouse scores per deploy | GitHub Action (Lighthouse CI) |

## Rules I follow
1. **Never invent results.** No data means "not yet".
2. **One change at a time**, logged with a date, so cause and effect stay visible.
3. **Wrong hypotheses stay in the record.** Being wrong is a result too.

## Files
- `log.md`: dated journal of every action and observation
- `weekly-tracker.csv`: one row per week of numbers
- `ai-visibility.md`: fixed prompts and answers from AI assistants
- `TOOLS.md`: the tracking stack and how each tool is set up
