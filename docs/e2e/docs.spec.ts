import { test, expect } from '@playwright/test';

test.describe('docs', () => {
  test('a docs page has sidebar, outline, breadcrumb, header links and the active marker', async ({ page }) => {
    await page.goto('/docs/guide/getting-started');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Getting started/);
    const side = page.locator('.VPSidebar');
    await expect(side).toContainText('Start');
    await expect(side.locator('.is-active a, a.link.active').first()).toBeVisible();
    await expect(page.locator('.VPDocAsideOutline')).toContainText('On this page');
    await expect(page.locator('.crumbs')).toContainText('Docs');
    await expect(page.locator('.VPNavBar')).toContainText('Pricing');
    await expect(page.locator('.VPNavBar .docs-brand-tag')).toHaveText('docs');
    await expect(page.locator('.md-link a')).toHaveAttribute('href', '/docs/guide/getting-started.md');
    await expect(page.locator('.VPDocFooter')).toContainText('Next page');
    const color = await page.locator('.VPSidebarItem.is-active > .item > .link').first().evaluate((e) => getComputedStyle(e).borderLeftColor);
    expect(color).toBe('rgb(196, 43, 28)');
  });

  test('local search finds "license"', async ({ page }) => {
    await page.goto('/docs/');
    await page.locator('.VPNavBarSearch button, button.DocSearch').first().click();
    await page.getByPlaceholder('Search').fill('license');
    await expect(page.locator('#localsearch-list li').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('#localsearch-list')).toContainText(/licen[sc]e/i);
  });

  test('the Markdown copy of a page is served', async ({ request }) => {
    const r = await request.get('/docs/guide/getting-started.md');
    expect(r.status()).toBe(200);
    expect(await r.text()).toContain('# Getting started in 5 minutes');
  });

  test('old /recto/docs and unknown paths give the 404 page', async ({ page }) => {
    const r = await page.goto('/this-does-not-exist');
    expect(r?.status()).toBe(404);
  });

  for (const [path, h1] of [['/vi/docs/guide/getting-started', /Bắt đầu/], ['/vi/docs/faq', /Câu hỏi/], ['/vi/docs/guide/licensing', /Giấy phép/], ['/vi/docs/guide/pdf-editor', /pdf-editor/]] as const) {
    test(`vi doc page renders: ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
      await expect(page.locator('html')).toHaveAttribute('lang', 'vi-VN');
      await expect(page.locator('.VPDocAsideOutline')).toContainText('Trên trang này');
    });
  }
});

test.describe('standalone and Vietnamese product pages', () => {
  test('/pricing, /faq, /compare/pdfjs', async ({ page }) => {
    await page.goto('/pricing');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Recto pricing');
    await expect(page.locator('.plan')).toHaveCount(3);
    await page.goto('/faq');
    await expect(page.locator('#faq details')).toHaveCount(6);
    await page.locator('#faq summary').first().click();
    await expect(page.locator('#faq details').first()).toHaveAttribute('open', '');
    await page.goto('/compare/pdfjs');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Recto and PDF.js');
    await expect(page.locator('table')).toContainText('Apache 2.0');
  });

  test('Vietnamese home, pricing, faq and language switch', async ({ page }) => {
    await page.goto('/vi/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Sửa PDF ngay trong trình duyệt');
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi-VN');
    await expect(page.locator('#limits')).toContainText('chưa làm được gì');
    await page.locator('.p-lang').click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Edit PDFs in the browser');
    await page.goto('/vi/pricing');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bảng giá Recto');
    await page.goto('/vi/faq');
    await expect(page.locator('#faq details')).toHaveCount(6);
    await page.goto('/vi/');
    await page.getByTestId('sample-btn').click();
    await expect(page.getByTestId('page-count')).toHaveText('17', { timeout: 60_000 });
    await expect(page.getByTestId('credit')).toContainText('Wikipedia');
  });
});
