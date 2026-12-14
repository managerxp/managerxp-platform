import { test, expect } from '@playwright/test';

// The homepage hero's promises, on every device in playwright.config.js.

test('hero CTAs sit inside the first screen', async ({ page }) => {
  await page.goto('/');
  const cta = page.getByRole('link', { name: /Build with ManagerXP/ });
  await expect(cta).toBeVisible();
  const box = await cta.boundingBox();
  const vh = page.viewportSize().height;
  expect(box.y + box.height, 'primary CTA is below the fold').toBeLessThanOrEqual(vh);
});

test('desktop nav stays on one line', async ({ page }) => {
  test.skip(page.viewportSize().width < 1024, 'phones and tablets use the menu button');
  await page.goto('/');
  const bar = page.locator('nav[aria-label="Main"] > .wrap');
  const height = (await bar.boundingBox()).height;
  expect(height, 'nav bar wrapped onto a second line').toBeLessThanOrEqual(80);
  for (const label of ['Custom Development', "Let's build together", 'Sign in']) {
    const link = page.locator('nav[aria-label="Main"] > .wrap').getByText(label, { exact: true }).first();
    const lines = await link.evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
    expect(lines, `"${label}" wraps`).toBeLessThanOrEqual(1);
  }
});

test('product console: tabs switch, reduced motion holds still', async ({ browser }, info) => {
  const device = info.project.use;
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const ctx = await browser.newContext({ ...device, reducedMotion });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(4);
    // Reduced motion: no auto-advance, so the first tab stays selected.
    if (reducedMotion === 'reduce') {
      await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
      await page.waitForTimeout(1500);
      await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    }
    // The consent panel can cover the console on phones; answer it first.
    const decline = page.getByRole('button', { name: 'Decline' });
    if (await decline.isVisible()) await decline.click();
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toContainText('tells you what to do next');
    await tabs.nth(2).click();
    await expect(page.getByRole('tabpanel')).toContainText('front desk to ledger');
    await expect(page.getByText('Sample data, for illustration.')).toBeVisible();
    expect(errors).toEqual([]);
    await ctx.close();
  }
});
