import { test, expect, type Page } from '@playwright/test';

// Guards the owner's main complaint: nothing too small, nothing too tight to tap, nothing spilling sideways.
// Decorative bits are exempt: the 1 2 3 key hints, the struck-through "0 KB" on fake mail, the ad label.
const EXEMPT = '.key, .clip, .ad-label, .sr-only, .card-preview, svg';

async function audit(page: Page) {
  return page.evaluate((exempt) => {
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
      if (own && parseFloat(getComputedStyle(el).fontSize) < 15) small.push(`${el.className || el.tagName}:${getComputedStyle(el).fontSize}`);
    }
    for (const el of document.querySelectorAll('main button, main a')) {
      if (!visible(el) || (el as HTMLButtonElement).disabled) continue;
      const r = el.getBoundingClientRect();
      if (r.height < 48 || r.width < 48) tiny.push(`${el.textContent!.trim().slice(0, 20)}:${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    const overflow = document.scrollingElement!.scrollWidth - window.innerWidth;
    return { small, tiny, overflow };
  }, EXEMPT);
}

for (const lang of ['en', 'zh']) {
  test(`every screen is readable and tappable on a phone, ${lang}`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.goto(`/?seed=e2e-read&day=2026-12-08&lang=${lang}`);
    const seen = new Set<string>();
    const deadline = Date.now() + 200_000;
    let step = 0;
    while (Date.now() < deadline) {
      const screen = (await page.locator('main.screen').getAttribute('data-testid')) ?? 'home';
      if (!seen.has(screen)) {
        seen.add(screen);
        await page.waitForTimeout(300);
        const a = await audit(page);
        expect.soft(a.small, `${screen}: text under 15px`).toEqual([]);
        expect.soft(a.tiny, `${screen}: tap targets under 48px`).toEqual([]);
        expect.soft(a.overflow, `${screen}: sideways overflow`).toBeLessThanOrEqual(0);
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
  });
}
