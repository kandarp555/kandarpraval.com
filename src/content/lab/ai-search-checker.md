---
title: "AI Search Checker: how it was built"
description: "A free tool that shows which AI crawlers can read a page. It began with a bug on this site that a score of 100 had missed."
pubDate: 2026-12-31
status: live
stack: [JavaScript, Cloudflare Workers, Astro]
order: 0
tags: [seo, ai-search, tool, open-source]
summary:
  - "Enter a page and see what ChatGPT, Claude, Perplexity and Google can read."
  - "13 crawlers, 12 checks, 100 points. The same page always gets the same score."
  - "Free, open source, no sign-up."
---

[Open the tool](/ai-search-checker)

## Where it came from

On 21 December the home page of this site had a hidden fault. It told search engines that its real address was a different page, and that page redirected back. Lighthouse still gave it 100 for SEO, because it reads the tag but doesn't open the address inside it. A crawler found the problem.

That raised a simple question: what else can look fine and still confuse a machine?

## Think of an inspector

The tool works like an inspector visiting a shop. He asks three questions, in this order:

1. **Can I get in?** Is the door open, and does the notice outside let me in?
2. **Can I read it?** Are the prices written down, or do I have to wait for someone to come and tell me?
3. **Do I know whose shop this is?** Is there a name and an address on the board, and does the address exist?

If the door is locked, the rest doesn't matter. That is why getting in is worth the most points.

## What happens when you press Check

1. Your browser sends the address to a small program on Cloudflare.
2. The program refuses anything that isn't a public website.
3. It opens the page once and keeps only the HTML the server sent. It never runs the page's JavaScript.
4. Then it opens robots.txt, looks for a sitemap, and visits the canonical address.
5. The rules turn those facts into 12 checks, each with fixed points.
6. Your browser shows the result. The page itself is never copied or saved.

## Choices, and the reason for each

| Choice | Reason |
| --- | --- |
| Search bots and training bots are scored differently | Blocking a search bot can remove you from answers. Blocking a training bot is a decision about your content, so it costs nothing. |
| llms.txt gets no points | Google says it ignores the file. Giving points for it would be misleading. |
| The canonical address is opened, not just read | This is the exact fault that started the project. |
| The language tag is compared with the script on the page | A page can be fully in Gujarati while its template still says "English". |
| No AI model in the scoring | A score should be the same today and tomorrow, and anyone should be able to check why. |

## How I know it works

There are 15 automatic tests, for example: a page that is empty without JavaScript must fail, and a Gujarati page marked as English must fail. The first real run was on this site. It found 23 pages without a date that machines can read. It also showed that one of the tool's own rules was too strict, and that rule was changed.

## What it can't do

It doesn't see firewalls, it doesn't check a whole site, and it can't say whether an assistant will mention you. It only shows whether something is in the way.

## How it was made

I built it with AI assistance: Claude wrote most of the code. The [code and tests](https://github.com/kandarp555/kandarpraval.com/tree/main/worker) are public, and so is the [research log](/research) it came out of.
