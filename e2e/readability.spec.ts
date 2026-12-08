import { test, expect, type Page } from '@playwright/test';

// Guards the owner's main complaint: nothing too small, nothing too tight to tap, nothing spilling sideways.
// Decorative bits are exempt: the 1 2 3 key hints, the struck-through "0 KB" on fake mail, the ad label.
const EXEMPT = '.key, .clip, .ad-label, .sr-only, .card-preview, svg';

async function audit(page: Page, min: number) {
  return page.evaluate(([exempt, min]) => {
    const small: string[] = [];
    const tiny: string[] = [];
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
    };
    for (const el of document.querySelectorAll('main *')) {
      if (el.closest(exempt) || !visible(el)) continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      if (own && parseFloat(getComputedStyle(el).fontSize) < min) small.push(`${el.className || el.tagName}:${getComputedStyle(el).fontSize}`);
    }
    for (const el of document.querySelectorAll('main button, main a')) {
      if (!visible(el) || (el as HTMLButtonElement).disabled) continue;
      const r = el.getBoundingClientRect();
      if (r.height < 48 || r.width < 48) tiny.push(`${el.textContent!.trim().slice(0, 20)}:${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    const overflow = document.scrollingElement!.scrollWidth - window.innerWidth;
    return { small, tiny, overflow };
  }, [EXEMPT, min] as const);
}

async function walk(page: Page, url: string, min: number, label: string) {
  await page.goto(url);
  const seen = new Set<string>();
  const deadline = Date.now() + 200_000;
  let step = 0;
  while (Date.now() < deadline) {
    const screen = (await page.locator('main.screen').getAttribute('data-testid')) ?? 'home';
    if (!seen.has(screen)) {
      seen.add(screen);
      await page.waitForTimeout(300);
      const a = await audit(page, min);
      expect.soft(a.small, `${label} ${screen}: text under ${min}px`).toEqual([]);
      expect.soft(a.tiny, `${label} ${screen}: tap targets under 48px`).toEqual([]);
      expect.soft(a.overflow, `${label} ${screen}: sideways overflow`).toBeLessThanOrEqual(0);
    }
    if (screen === 'result') break;
    const tap = (id: string, nth = 0) => page.getByTestId(id).nth(nth).click({ timeout: 1500, force: true }).catch(() => {});
    if (screen === 'home') await tap('daily');
    else if (screen === 'intro') await tap('go');
    else if (screen === 'question') await tap('answer', 0);
    else if (screen === 'reaction' || screen === 'dodge-done') await tap('next');
    else if (screen === 'offers') await tap('accept');
    else if (screen === 'dodge') await tap(step % 2 ? 'left' : 'right');
    step++;
    await page.waitForTimeout(250);
  }
  expect([...seen]).toEqual(expect.arrayContaining(['home', 'intro', 'question', 'reaction', 'dodge', 'dodge-done', 'offers', 'result']));
}

// Phones: body text 17px or more in every language.
for (const lang of ['en', 'zh', 'fr', 'es']) {
  test(`every screen is readable and tappable on a phone, ${lang}`, async ({ page }) => {
    test.setTimeout(240_000);
    await walk(page, `/?seed=e2e-read&day=2026-12-08&lang=${lang}`, 17, lang);
  });
}

// Tablet and desktop: 17px on a tablet, 18px from 1024px. Run once, on the first project.
for (const [w, h, min] of [
  [768, 1024, 17],
  [1280, 800, 18],
  [1440, 900, 18],
] as const) {
  test(`every screen is readable at ${w}px`, async ({ page }, info) => {
    test.skip(info.project.name !== 'iphone', 'width check runs once');
    test.setTimeout(240_000);
    await page.setViewportSize({ width: w, height: h });
    for (const [i, lang] of (['en', 'fr'] as const).entries()) await walk(page, `/?seed=e2e-read&day=2026-12-0${8 + i}&lang=${lang}`, min, `${lang} ${w}`);
  });
}

// All three answers stay on screen on a small phone while the timer runs, in every language.
test('answers fit at 375x667 in every language', async ({ page }, info) => {
  test.skip(info.project.name !== 'iphone', 'fold check runs once');
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 375, height: 667 });
  for (const lang of ['en', 'zh', 'fr', 'es'])
    for (let i = 0; i < 4; i++) {
      await page.goto(`/?fast=1&lang=${lang}&seed=fold${i}&day=2026-12-0${i + 1}`);
      await page.getByTestId('daily').click();
      await page.getByTestId('go').click();
      await page.getByTestId('question').waitFor();
      const bottom = await page.evaluate(() => Math.max(...[...document.querySelectorAll('.answers .answer')].map((e) => e.getBoundingClientRect().bottom)));
      expect(bottom, `${lang} fold${i}`).toBeLessThanOrEqual(667);
    }
});
