# Round Nine

A 3 minute browser game about the tech job hunt. Nine rounds of interviews, all run by Rachel. Dodge vague recruiter emails, answer absurd questions before the timer runs out, pick an offer, and share the result card. In English, 中文, français and español at /, /zh/, /fr/ and /es/.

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
3. Analytics. The site is on Cloudflare Pages, so Vercel Analytics does not apply; keep `vercelAnalytics: false` and turn on Cloudflare Web Analytics in the Pages dashboard instead, which needs no code. The in-game events start, answer, dodge, offer, end and share stay wired for later.
4. Skit links. Fill `channels.x`, `channels.xiaohongshu`, `channels.youtube`. Empty ones are hidden.
5. Deploy: `npm run deploy` builds and uploads `dist` to Cloudflare Pages, project `round-nine-game`. Then run `npm run e2e:live` for the play-through against production. Security headers and redirects live in `public/_headers` and `public/_redirects`.

If the domain ever changes, update `siteUrl` in `src/config.ts` and redeploy. `index.html` and `public/privacy.html` use `%SITE_URL%`, and `robots.txt` and `sitemap.xml` are generated at build time by `scripts/site-plugin.ts`.

## Code map

- `src/core/`: platform free, no DOM, storage or browser APIs, enforced by a unit test. A WeChat or Douyin mini game shell can reuse it as is.
  - `engine.ts`, `rng.ts`, `order.ts`, `progress.ts`: seeded game rules, answer order and streaks.
  - `content.ts`, `content/weekly/*.ts`, `lines.ts`: every joke in EN and 中文. Each weekly batch is one dated file.
  - `messages.ts`: UI strings in EN and 中文. `strings.ts`: one stable key per string. `locales/fr.json`, `locales/es.json`: French and Spanish.
  - `tokens.ts`: Radix Colors tokens and the type scale. `seo.ts`: per-locale page metadata.
- `src/screens/`: one file per screen: home, round (intro, question, reaction), dodge, offers, result.
- `src/ui/`: the web shell: `screen()` mount helper, language detection and lazy locale loading, storage, timers, HUD, icons, share text, ads.
- `src/state.ts`: the current run and saved progress. `src/card.ts`: the share image.
- `scripts/`: balance simulation, content and string export, build-time pages per locale with hreflang and sitemap, daily live and freshness checks.

## Languages

The URL path or `?lang=` decides first, then the saved choice, then the browser language, then English. To change a string, edit the EN and 中文 source, run `npx tsx scripts/i18n-export.ts /tmp/src.json`, and update `src/core/locales/fr.json` and `es.json`. `npm test` fails if a locale misses a key or drops a placeholder.

## Freshness

Copy the newest file in `src/core/content/weekly/`, rename it to the new date, write the questions, and add it to `WEEKLY` in `src/core/content.ts`. New questions wear a New tag for two weeks, the home screen counts them, and the daily includes at least one of them each day. The daily CI job runs `scripts/content-check.ts`, which fails once nothing new has shipped for 21 days, `scripts/live-check.ts`, and the play-through against production. GitHub emails the repo owner when the scheduled job fails.

## Content

`npx tsx scripts/export-content.ts content.md` dumps every joke for review. A unit test fails if any answer beats another on both meters, so every pick stays a trade.

All companies and people are fictional.
