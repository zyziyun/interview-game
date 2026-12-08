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

## Owner settings: turning money and analytics on

Everything lives in `src/config.ts`. Anything left as a placeholder stays hidden, so the live site never shows a broken link or an empty ad box.

1. Tip link. Set `paypalUrl` to your PayPal.Me link. The "Tip the panel" link appears in the footer once it no longer contains `YOUR_HANDLE`.
2. Ads. Set `adsenseClient` (ca-pub-...) and `adsenseSlot` from your AdSense account. The script then loads and one responsive ad renders on the result screen. Also:
   - add `public/ads.txt` with the line AdSense gives you, for example `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`;
   - in AdSense, turn on the Google consent message for EEA, UK and Switzerland visitors under Privacy and messaging.
3. Analytics. In the Vercel dashboard open the round-nine-game project, Analytics, Enable. Then set `vercelAnalytics: true`. Events sent: start, answer, dodge, offer, end, share.
4. Skit links. Fill `channels.x`, `channels.xiaohongshu`, `channels.youtube`. Empty ones are hidden.
5. Deploy: `vercel --prod` from the repo root.

If the domain ever changes, update `siteUrl` in `src/config.ts` and redeploy. `index.html` and `public/privacy.html` use `%SITE_URL%`, and `robots.txt` and `sitemap.xml` are generated at build time by `scripts/site-plugin.ts`.

## Code map

- `src/engine.ts`: pure game rules, seeded and fully unit tested. No DOM.
- `src/content.ts`, `src/lines.ts`: every joke, in EN and 中文. `src/i18n.ts`: UI strings.
- `src/screens/`: one file per screen: home, round (intro, question, reaction), dodge, offers, result.
- `src/ui/`: shared screen pieces: DOM helpers, timers, HUD, share text, ads.
- `src/state.ts`: the current run and saved progress. `src/card.ts`: the share image.
- `scripts/`: balance simulation, content export, build-time SEO files, daily live and freshness checks.

## Freshness

New questions get `added: 'YYYY-MM-DD'`. The home screen shows how many shipped this week and new ones wear a New tag for two weeks. The daily CI job in `.github/workflows/ci.yml` runs `scripts/content-check.ts`, which fails once nothing new has shipped for 21 days, and `scripts/live-check.ts`, which checks the production site.

## Content

All jokes are in `src/content.ts`. `npx tsx scripts/export-content.ts content.md` dumps them for review. A unit test fails if any answer beats another on both meters, so every pick stays a trade.

All companies and people are fictional.
