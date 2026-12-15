---
title: Nityamani B2B ordering system
description: "A wholesale ordering system I built for my family's spiritual gems business: a dealer app, an admin panel, invoices, stock and dispatch tracking."
pubDate: 2026-12-15
status: live
stack: [Expo (Android + web), Admin panel on Vercel, PDF invoices, Excel reports]
order: 0
tags: [b2b, app, automation, ecommerce]
---

## The problem

Nityamani is my uncle's wholesale business in spiritual gems, navratna, rudraksha and bracelets. Dealers had to call or message to ask what was new, what was in stock and where their parcel was. Every order, quotation and dispatch update was handled by hand.

## What I built

A complete B2B ordering system with two parts.

**A dealer app, on Android and the web.** Dealers register their business once, then:

- browse a live catalogue by category, with wholesale price, stock and minimum order quantity (MOQ)
- add items to a cart and send an order request
- see their invoice, pay, and follow the order through seven stages: Requested, Invoice Ready, Payment Received, Processing, Ready, Dispatched, Delivered
- get the courier name and tracking number the moment an order ships
- watch product videos and receive business announcements

**An admin panel for the owner.** One place to run the business day to day:

- add products with photos, a short video and a seller guide
- manage stock only through Add and Adjust actions, so every change is logged with a reason in the inventory history
- turn order requests into quotations and invoices, confirm payment, and record dispatch
- send notifications and update contact details and policies
- download a full Excel report with separate sheets for orders, items, customers, stock, inventory history, invoices, categories and shipments

## Design decisions

- **No app updates for daily changes.** Products, prices, stock, videos and order status all come from live data. The owner never needs a developer for normal work.
- **Records you can trust.** Stock can't be overwritten by hand, and old orders keep their original details.
- **Built for non-technical users.** I wrote a short admin manual and a customer guide so the business could start using it without training.

## Result

The system is live and used by Nityamani's dealers. Manual calls and messages about stock, orders and parcels are replaced by one app.

*The app is private to Nityamani's registered dealers, so it isn't linked here.*
