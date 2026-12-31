---
title: Kalol King
description: "A small experiment in local products: a digital map of my hometown where people put their name on a plot. Gujarati first."
pubDate: 2026-12-15
updatedDate: 2026-12-31
status: prototype
stack: [Cloudflare Workers, D1 database, OpenStreetMap]
order: 3
tags: [local, maps, gujarati, kalol]
summary:
  - "A map of Kalol divided into small hexagonal plots."
  - "People put their name on plots, and the biggest share of the map each month gets a title."
  - "The title is honour only. No cash and no prizes."
  - "In testing. Not launched yet."
---

## The question

Can a product work if it is made for one town only? Most apps are built for everyone. I wanted to try the opposite: something only people from Kalol would understand, in Gujarati first.

## What I built

- **The map.** OpenStreetMap data for Kalol, divided into a grid of hexagons. Each hexagon is a plot that can carry a name.
- **No accounts.** Most local users would leave at a sign-up form, so there isn't one.
- **Every name is checked by hand** before it appears on the map.
- **Two languages.** Gujarati by default, English one tap away.
- **Light to run.** The site and its database sit on Cloudflare, so it costs very little when nobody is using it.

## The rules

The monthly title is honour only: no cash prizes, vouchers or gifts. It is for people aged 18 and above.

## Where it stands

It is in testing. The map works. What is still open is the fair way to run it: what should be free, what can be paid, and how the title is decided.

## What I'm learning

Building it was the easy part. Rules, trust and explaining the idea in one line take longer than the code.
