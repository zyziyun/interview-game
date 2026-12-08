# Round Nine

A 3 minute browser game about the tech job hunt. Nine rounds of interviews, all run by Rachel. Dodge vague recruiter emails, answer absurd questions before the timer runs out, pick an offer, and share the result card. EN and 中文.

- Daily loop: the date seeds the questions, inbox patterns, offers and twist, so everyone plays the same loop that day.
- Endless loop: rounds keep coming and get faster until Sanity hits zero.
- No backend. Progress stays in localStorage.

## Run

```bash
npm install
npm run dev
```

## Test

```bash
npm test          # unit tests for game state, balance and content rules
npm run e2e       # Playwright playthroughs on iPhone 14 (WebKit) and Pixel 7 (Chromium)
npx tsx scripts/simulate.ts   # ending distribution per strategy
```

Useful URL params for testing: `?fast=1` short inbox rounds and reactions, `?seed=abc` fixed seed, `?day=2026-12-08` pretend date, `?lang=zh`.

## Owner settings

Everything you fill in lives in `src/config.ts`: site URL, PayPal tip link, AdSense IDs, links to the skit channels, and the Vercel Analytics switch. Placeholders stay hidden until filled.

## Content

All jokes are in `src/content.ts`. `npx tsx scripts/export-content.ts content.md` dumps them for review. A unit test fails if any answer beats another on both meters, so every pick stays a trade.

All companies and people are fictional.
