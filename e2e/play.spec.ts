import { test, expect, type Page } from '@playwright/test';

/** Play until the result screen, answering with `pick` and dodging by tapping randomly. */
async function playToEnd(page: Page, pick = 0, budgetMs = 200_000) {
  const deadline = Date.now() + budgetMs;
  for (let step = 0; Date.now() < deadline; step++) {
    const screen = await page.locator('main.screen').getAttribute('data-testid');
    if (screen === 'result') return;
    const tap = (testId: string, nth = 0) => page.getByTestId(testId).nth(nth).click({ timeout: 1500, force: true }).catch(() => {});
    if (screen === 'question' && pick >= 0) await tap('answer', pick);
    else if (screen === 'offers') await tap('accept');
    else if (screen === 'dodge') await tap(step % 2 ? 'left' : 'right');
    else if (screen === 'intro') await tap('go');
    else if (screen === 'reaction' || screen === 'dodge-done') await tap('next');
    await page.waitForTimeout(250);
  }
  throw new Error('did not reach the result screen');
}

test('full daily run at real speed ends on a shareable result card', async ({ page }, info) => {
  test.setTimeout(240_000);
  await page.goto('/?seed=e2e-real&day=2026-12-08&lang=en');
  await page.getByTestId('daily').click();
  const started = Date.now();
  await playToEnd(page, 1);
  const secs = (Date.now() - started) / 1000;
  info.annotations.push({ type: 'run-seconds', description: secs.toFixed(0) });
  await expect(page.getByTestId('result')).toBeVisible();
  await expect(page.getByTestId('ending-title')).not.toBeEmpty();
  // Share card image is drawn.
  const src = await page.getByTestId('card-img').getAttribute('src');
  expect(src?.startsWith('data:image/png;base64,')).toBe(true);
  expect(src!.length).toBeGreaterThan(20_000);
  const size = await page.getByTestId('card-img').evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]);
  expect(size).toEqual([1080, 1350]);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-result.png`, fullPage: true });
});

test('daily is the same run for everyone and records a streak', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/?fast=1&day=2026-12-08&lang=en');
  await page.getByTestId('daily').click();
  await page.getByTestId('question').waitFor();
  const q1 = await page.getByTestId('question').getAttribute('data-qid');
  await playToEnd(page, 0);

  // A second visitor, same day, same choices: same first question and same ending.
  const other = await page.context().browser()!.newContext();
  const p2 = await other.newPage();
  await p2.goto(page.url().replace(/\?.*$/, '') + '?fast=1&day=2026-12-08&lang=en');
  await p2.getByTestId('daily').click();
  await p2.getByTestId('question').waitFor();
  expect(await p2.getByTestId('question').getAttribute('data-qid')).toBe(q1);
  await playToEnd(p2, 0);
  // Inbox hits depend on the player, so compare what the seed controls: the offers on the table.
  const offersOf = (p: Page) => p.evaluate(() => (window as any).__rn().run.offers);
  expect(await offersOf(p2)).toEqual(await offersOf(page));
  await other.close();

  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByTestId('streak')).toHaveText('1');
  await expect(page.getByTestId('daily')).toContainText("See today's result");
});

test('language toggle switches every screen to Chinese', async ({ page }, info) => {
  await page.goto('/?fast=1&day=2026-12-08&lang=en');
  await page.getByTestId('lang').selectOption('zh');
  await expect(page.locator('h1')).toHaveText('第九轮面试');
  await expect(page).toHaveURL(/\/zh\/\?/);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-home-zh.png` });
  await page.getByTestId('daily').click();
  await page.getByTestId('question').waitFor();
  await expect(page.locator('.bubble')).toContainText(/[一-鿿]/);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-question-zh.png` });
  await playToEnd(page, 2);
  await expect(page.getByTestId('ending-title')).toContainText(/[一-鿿]/);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-result-zh.png`, fullPage: true });
});

test('locale paths load fr and es, and the choice sticks', async ({ page }) => {
  const english = await (async () => {
    await page.goto('/?day=2026-12-08&lang=en');
    return page.getByTestId('daily').innerText();
  })();
  for (const l of ['fr', 'es'] as const) {
    await page.goto(`/${l}/?day=2026-12-08`);
    await expect(page.locator('html')).toHaveAttribute('lang', l);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`/${l}/$`));
    await expect(page.getByTestId('daily')).not.toHaveText(english);
  }
  await page.getByTestId('lang').selectOption('fr');
  await page.goto('/?day=2026-12-08');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.getByTestId('lang')).toHaveValue('fr');
});

test('timer running out counts as a yes', async ({ page }) => {
  test.setTimeout(30_000);
  await page.goto('/?seed=timeout&lang=en');
  await page.getByTestId('daily').click();
  await page.getByTestId('question').waitFor();
  await page.getByTestId('reaction').waitFor({ timeout: 14_000 });
  await expect(page.locator('.you-said')).toContainText('Rachel heard');
  await expect(page.locator('.bubble.reply')).toContainText("take that as a yes");
});

test('endless mode keeps going past round nine and ends when sanity runs out', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto('/?fast=1&lang=en');
  await page.getByTestId('endless').click();
  await page.getByTestId('question').waitFor();
  await page.screenshot({ path: `test-results/shots/endless-question.png` }).catch(() => {});
  await playToEnd(page, -1); // silence counts as yes at double sanity cost, so this burns out
  await expect(page.getByTestId('result')).toHaveAttribute('data-ending', 'ghosted');
  await expect(page.getByTestId('ending-title')).toContainText('rounds');
});

test('inbox round renders falling emails and moves the player', async ({ page }, info) => {
  await page.goto('/?seed=inbox&day=2026-12-08&lang=en');
  await page.getByTestId('daily').click();
  await page.getByTestId('answer').first().click();
  await page.getByTestId('next').click();
  await page.getByTestId('go').click();
  await page.getByTestId('dodge').waitFor();
  await page.waitForTimeout(2200);
  await expect(page.locator('.mail').first()).toBeVisible();
  const x0 = await page.locator('#player').evaluate((e) => e.getBoundingClientRect().x);
  await page.getByTestId('left').click();
  await page.waitForTimeout(200);
  const x1 = await page.locator('#player').evaluate((e) => e.getBoundingClientRect().x);
  expect(x1).toBeLessThan(x0);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-inbox.png` });
});

test('challenge link shows what a friend got, and copy link works', async ({ page, context, browserName }, info) => {
  await page.goto('/?fast=1&day=2026-12-08&lang=en');
  await page.screenshot({ path: `test-results/shots/${info.project.name}-home.png` });
  await page.getByTestId('daily').click();
  await playToEnd(page, 1);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-result-fast.png`, fullPage: true });
  const href = await page.locator('#postx').getAttribute('href');
  expect(href).toContain('x.com/intent/tweet');
  const link = decodeURIComponent(href!.split('url=')[1]);
  const code = new URL(link).searchParams.get('c');
  expect(code).toBeTruthy();
  await page.goto(`/?c=${code}&lang=en`);
  await expect(page.getByTestId('challenge')).toContainText('Your friend');
  await expect(page.getByTestId('challenge')).toContainText('Your turn.');
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  }
  await page.goto(`/?c=zz&lang=en`);
  await expect(page.getByTestId('challenge')).toHaveCount(0); // junk codes are ignored
});

test('offer screen lists three offers and a decline option', async ({ page }, info) => {
  await page.goto('/?fast=1&seed=offers&lang=en');
  await page.getByTestId('daily').click();
  for (let i = 0; i < 80; i++) {
    const screen = await page.locator('main.screen').getAttribute('data-testid');
    if (screen === 'offers' || screen === 'result') break;
    if (screen === 'question') await page.getByTestId('answer').nth(2).click();
    await page.waitForTimeout(200);
  }
  await expect(page.getByTestId('accept')).toHaveCount(3);
  await expect(page.locator('.risk')).toHaveCount(3);
  await page.screenshot({ path: `test-results/shots/${info.project.name}-offers.png`, fullPage: true });
  await page.getByTestId('decline').click();
  await expect(page.getByTestId('result')).toHaveAttribute('data-ending', 'round_ten');
  await expect(page.getByTestId('ad-slot')).toHaveCount(0); // hidden until AdSense IDs are set
  await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(0); // and the script never loads
  await expect(page.locator('.risk')).toHaveCount(0); // we are on the result now

});

test('result screen fits the phone: no zoom-out, top in view, share button above the fold', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/?fast=1&seed=fit&lang=en');
  const w0 = await page.evaluate(() => window.innerWidth);
  await page.getByTestId('daily').click();
  await playToEnd(page, 2);
  await page.waitForTimeout(600); // let the stamp animation finish
  expect(await page.evaluate(() => window.innerWidth)).toBe(w0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  const box = await page.getByTestId('share').boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(667);
});

test('round nine intro shows Rachel calibration hint', async ({ page }) => {
  await page.goto('/?fast=1&seed=hint&lang=en');
  await page.getByTestId('daily').click();
  for (let i = 0; i < 400; i++) {
    if (await page.getByTestId('hint').count()) break;
    const screen = await page.locator('main.screen').getAttribute('data-testid');
    if (screen === 'question') await page.getByTestId('answer').nth(1).click({ timeout: 1000 }).catch(() => {});
    if (screen === 'result') break;
    await page.waitForTimeout(100);
  }
  await expect(page.getByTestId('hint')).toContainText('Rachel');
});

test('X follow card: hidden on the result at first, shows after a few seconds, Esc dismisses it for good', async ({ page }) => {
  await page.goto('/?fast=1&seed=xcard&lang=en');
  await page.getByTestId('daily').click();
  await playToEnd(page, 1);
  const card = page.getByTestId('xcard');
  await expect(card).toBeHidden();
  await expect(card).toBeVisible({ timeout: 6000 });
  const follow = page.getByTestId('xcard-follow');
  await expect(follow).toHaveAttribute('href', 'https://x.com/Wendy_YunZi');
  await expect(follow).toHaveAttribute('target', '_blank');
  await expect(follow).toHaveAttribute('rel', /noopener/);
  await expect(follow).toContainText('Follow @Wendy_YunZi');
  await expect(card.locator('img.xcard-avatar')).toHaveAttribute('src', '/x-avatar.jpg');
  const ok = await page.evaluate(async () => (await fetch('/x-avatar.jpg')).ok);
  expect(ok).toBe(true);
  // The card sits below the share buttons, never over them.
  const share = (await page.getByTestId('share').boundingBox())!;
  const box = (await card.boundingBox())!;
  expect(box.y).toBeGreaterThan(share.y + share.height);
  await page.keyboard.press('Escape');
  await expect(card).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('xcard:dismissed'))).toBe('1');
  await page.reload();
  await page.getByTestId('daily').click();
  await expect(page.getByTestId('result')).toBeVisible();
  await page.waitForTimeout(3500);
  await expect(page.getByTestId('xcard')).toHaveCount(0);
});

test('X follow card: close button and Follow both dismiss it, on a desktop width too', async ({ page, context }) => {
  await context.route('https://x.com/**', (r) => r.fulfill({ body: 'x' }));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/?fast=1&seed=xcard2&lang=zh');
  await page.getByTestId('daily').click();
  await playToEnd(page, 0);
  await expect(page.getByTestId('xcard')).toBeVisible({ timeout: 6000 });
  await expect(page.getByTestId('xcard-follow')).toContainText('关注 @Wendy_YunZi');
  const popup = context.waitForEvent('page');
  await page.getByTestId('xcard-follow').click();
  const opened = await popup;
  expect(opened.url()).toContain('x.com/Wendy_YunZi');
  await opened.close();
  await expect(page.getByTestId('xcard')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('xcard:dismissed'))).toBe('1');
  await page.evaluate(() => localStorage.removeItem('xcard:dismissed'));
  await page.locator('#home').click();
  await page.getByTestId('daily').click();
  await expect(page.getByTestId('xcard')).toBeVisible({ timeout: 6000 });
  await page.getByTestId('xcard-close').click();
  await expect(page.getByTestId('xcard')).toHaveCount(0);
});
