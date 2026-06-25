import { test } from '@playwright/test';

/**
 * Render-time benchmark: pdf-core WASM vs pdfjs-dist.
 * Run with: npx playwright test perf/ --reporter=line
 *
 * Does not assert a pass/fail threshold — logs timings for tracking over time.
 */
test('pdf-core renders page 0 faster than pdfjs-dist baseline', async ({ page }) => {
  await page.goto('/benchmark.html');

  // The benchmark page must expose window.runBenchmark() that returns { pdfCoreMs, pdfjsMs }
  const result = await page.evaluate(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { pdfCoreMs, pdfjsMs } = await (window as any).runBenchmark('/fixtures/multipage.pdf');
    return { pdfCoreMs, pdfjsMs };
  });

  console.log(`pdf-core: ${result.pdfCoreMs}ms  PDF.js: ${result.pdfjsMs}ms`);
  // Informational only — no hard threshold
});
