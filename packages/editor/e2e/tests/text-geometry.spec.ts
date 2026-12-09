import { expect, test } from '@playwright/test';
import { EditorPage } from '../helpers/editor';
import { viFixture } from '../helpers/fixtures';

/**
 * One page with two lines that look the same size on the page but use very
 * different raw `Tf` values:
 *   - `Tf 20` under `Tm 0.5` -> 10 pt on the page
 *   - `Tf 10` under `Tm 2`   -> 20 pt on the page
 * The edit overlay used to size the box/caret from the raw `Tf` operand, so the
 * first line got a box twice as tall as its text and the second one too short.
 */
function scaledTextPdf(): Buffer {
  const content = [
    'BT /F1 20 Tf 0.5 0 0 0.5 60 700 Tm (Scaled half line one) Tj ET',
    'BT /F1 10 Tf 2 0 0 2 60 620 Tm (Scaled double line two) Tj ET',
  ].join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    `<< /Length ${Buffer.byteLength(content, 'ascii')} >>\nstream\n${content}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'ascii');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'ascii');
}

test.describe('text edit overlay geometry', () => {
  for (const c of [
    { name: 'half', query: 'Scaled half' },
    { name: 'double', query: 'Scaled double' },
  ]) {
    test(`box and caret follow the page-space font size (${c.name})`, async ({ page }) => {
      const ed = new EditorPage(page);
      await ed.goto();
      await ed.openFile({ name: 'scaled-text.pdf', mimeType: 'application/pdf', buffer: scaledTextPdf() });
      await ed.expectOpen(1);
      await ed.useTextTool();

      await ed.find(c.query);
      const hit = page.locator('.pdfe-hit.is-current');
      await expect(hit).toBeVisible();
      const hitBox = await hit.boundingBox();
      if (!hitBox) throw new Error('search hit has no box');
      await ed.search.fill('');
      await expect(page.locator('.pdfe-hit')).toHaveCount(0);

      await page.mouse.dblclick(hitBox.x + hitBox.width / 2, hitBox.y + hitBox.height / 2);
      await expect(ed.textInput).toBeVisible();

      const box = await page.locator('.pdfe-tl-box').boundingBox();
      const caret = await page.locator('.pdfe-tl-caret').boundingBox();
      if (!box || !caret) throw new Error('edit chrome has no box');

      // The caret marks the line's real page-space text height; it must agree with
      // the engine's search rectangle even when raw Tf differs from the page size.
      expect(caret.height).toBeGreaterThan(hitBox.height * 0.75);
      expect(caret.height).toBeLessThan(hitBox.height * 1.35);
      // The outline adds 3 px padding on each side; it must not span extra lines.
      expect(box.height).toBeLessThan(hitBox.height * 2);
      expect(box.y).toBeLessThanOrEqual(caret.y + 0.5);
      expect(box.y + box.height).toBeGreaterThanOrEqual(caret.y + caret.height - 0.5);
    });
  }

  test('Vietnamese fixture: the box does not span the line above', async ({ page }) => {
    test.slow();
    const ed = new EditorPage(page);
    await ed.goto();
    await ed.openFile(viFixture('tieng-viet.pdf'));
    await expect(ed.pages.first()).toHaveAttribute('data-rendered', 'true', { timeout: 90_000 });
    await ed.useTextTool();

    await ed.find('Tiếng Việt');
    const hit = page.locator('.pdfe-hit.is-current');
    await expect(hit).toBeVisible();
    const hitBox = await hit.boundingBox();
    if (!hitBox) throw new Error('search hit has no box');
    await ed.search.fill('');
    await expect(page.locator('.pdfe-hit')).toHaveCount(0);

    await page.mouse.dblclick(hitBox.x + hitBox.width / 2, hitBox.y + hitBox.height / 2);
    await expect(ed.textInput).toBeVisible();

    const box = await page.locator('.pdfe-tl-box').boundingBox();
    const caret = await page.locator('.pdfe-tl-caret').boundingBox();
    if (!box || !caret) throw new Error('edit chrome has no box');
    expect(caret.height).toBeGreaterThan(hitBox.height * 0.75);
    expect(caret.height).toBeLessThan(hitBox.height * 1.35);
    expect(box.height).toBeLessThan(hitBox.height * 2);
  });
});
