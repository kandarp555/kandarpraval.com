---
title: "Kalol King: my strangest experiment so far"
description: "A digital map of my hometown where anyone can put their name on a plot. How it works, what could go wrong, and why I'm trying it anyway."
pubDate: 2026-12-15
updatedDate: 2027-01-01
status: prototype
stack: [Cloudflare Workers, D1 database, OpenStreetMap, Overture Maps]
order: 3
tags: [local, maps, gujarati, kalol, experiment]
summary:
  - "A map of Kalol, cut into hexagons. Pick one and put your name on it."
  - "Plots are digital and start at ₹19. They are not real land."
  - "It may work. It may flop. I'll write down both."
---

## The idea, in one breath

Take a map of my town. Cut it into hexagons. Let people put their name on one.

That's it. That's the whole idea.

Would anyone pay ₹19 to see their name on a map of their own town? I honestly don't know. That's why I built it.

## Why I'm trying it

When something creative comes to my mind, I like to try it, not just talk about it. Most ideas look clever in the head. The real world is a better judge.

And this one wouldn't leave me alone. We all like seeing our own name: on a shop board, on a trophy, on the last page of a school magazine. So why not on our own street?

Most apps are made for the whole world. This one is made for Kalol, in Gujarati first. If you're from Mumbai, it's not for you. Sorry, Mumbai.

## How it works inside

It looks like a simple map. It wasn't.

| The problem | What I did |
| --- | --- |
| The open map I used knows Kalol's roads and temples, but not where the town ends | The first version was a circle, 2.6 km around the centre. Not perfect, but nobody was left out. |
| Everyone spells the same temple differently | Place names come from two open datasets, and the search forgives spelling. It was tested on 45 difficult ones. |
| How do I know who paid, without a big payment system? | Every order gets its own amount, like ₹19.44. When exactly that amount arrives, I know whose plot it is. |
| People leave when they see a sign-up form | There isn't one. You get a private link that opens your account. |
| Somebody will surely write something rude | I read every name before it goes on the map. |
| It should cost almost nothing on a quiet day | It runs on Cloudflare. Useful, because there will be quiet days. |

I built it with AI assistance, like most of my projects.

## What could go wrong

Every experiment has risks. Here are mine, starting with the most likely.

1. **Nobody comes.** A very real possibility. Then I'll have the most detailed empty map of Kalol ever made.
2. **Someone thinks it's real land.** In Gujarat, "plot" is a serious word. So the site says it clearly: this is a digital plot, and it gives you no right to any land.
3. **People expect a prize.** There isn't one. Plots come with points, and each month the name with the most points gets the title "Kalol King", a digital certificate and the right to show off. No cash, no gifts, no vouchers.
4. **I've got a rule wrong.** I'm not a lawyer. If something has to change, I'll change it.
5. **The town doesn't like it.** Kalol is small. If it's a bad idea, I'll hear about it at the tea stall before I see it in the data.

What can I lose? A domain name, a little ad money and some sleep. I can live with that.

## What I'm watching

- Do people look for their own street first?
- Do they send it to a friend without being asked?
- Does anyone come back in the second month?

If the answer is no three times, I'll write that here too. A flop with good notes is still a good experiment.

## Where it stands

The map works, and the first test payment went through. Now comes the hard part: real people.

## What it has taught me already

The code was the easy part. Explaining the idea in one line took longer. If my neighbour doesn't get it in ten seconds, the problem isn't my neighbour.
