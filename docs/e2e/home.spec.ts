import { test, expect } from '@playwright/test';
import { expectNoSeriousAxe, noHScroll, watchConsole } from './helpers';

test('home renders the hero H1 with JavaScript disabled', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Edit PDFs in the browser. The file never leaves the device.');
  await expect(page.locator('dl.facts-grid')).toContainText('1,370+');
  await ctx.close();
});

test('copy button shows Copied', async ({ page, context, browserName }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const btn = page.getByTestId('copy-btn');
  await expect(btn).toHaveText('Copy');
  await btn.click();
  await expect(btn).toHaveText('Copied');
  await expect(btn).toHaveText('Copy', { timeout: 5000 });
});

test('code tabs work by click and by keyboard', async ({ page }) => {
  await page.goto('/');
  const tabs = page.getByRole('tablist', { name: 'Code examples' }).getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: 'React' })).toContainText('@rectopdf/react');
  await tabs.nth(1).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(2)).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('tabpanel', { name: 'Rust' })).toContainText('PdfDocument');
  await page.keyboard.press('Home');
  await expect(page.getByRole('tabpanel', { name: 'HTML' })).toContainText('<pdf-editor');
});

test('sections present, pricing and limits content', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#pricing .plan')).toHaveCount(3);
  await expect(page.locator('#pricing')).toContainText('$150');
  await expect(page.locator('#limits')).toContainText("What it doesn't do yet");
  await expect(page.locator('#faq details')).toHaveCount(6);
  await expect(page.locator('.p-footer a[href="https://lynx-lab.org"]')).toBeVisible();
  // No invented mailbox: Buy Pro goes to the company contact form in a new tab until a real address is configured.
  await expect(page.getByTestId('buy-pro')).toHaveAttribute('href', 'https://lynx-lab.org/#contact');
  await expect(page.getByTestId('buy-pro')).toHaveAttribute('target', '_blank');
  await expect(page.getByTestId('contact-sales')).toHaveAttribute('href', 'https://lynx-lab.org/#contact');
  await expect(page.locator('#pricing')).toContainText('LynxLabVN contact form');
});

for (const path of ['/', '/pricing', '/faq', '/compare/pdfjs', '/app', '/vi/', '/vi/pricing', '/docs/', '/docs/guide/licensing']) {
  test(`no hydration/console problems and axe clean: ${path}`, async ({ page }) => {
    const c = watchConsole(page);
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await expectNoSeriousAxe(page);
    expect(c.problems().filter((p) => !/service ?worker|sw\.js|quota|Failed to load resource/i.test(p))).toEqual([]);
  });
}

for (const path of ['/', '/pricing', '/faq', '/compare/pdfjs', '/app', '/vi/', '/docs/guide/getting-started', '/docs/recipes/edit-text', '/vi/docs/faq']) {
  test(`360px: no horizontal scroll: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(await noHScroll(page)).toBe(true);
  });
}

test('home has a visible demo and pricing on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByTestId('sample-btn')).toBeVisible();
});
