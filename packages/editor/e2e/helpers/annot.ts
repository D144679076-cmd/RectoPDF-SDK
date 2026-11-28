import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { EditorPage } from './editor';
import { yellowPixels } from './pixels';

/** Page object for the Annotate / Redact / Forms tools. Only locators and real gestures. */
export class ToolsPage extends EditorPage {
  readonly annotTool: Locator;
  readonly redactTool: Locator;
  readonly formsTool: Locator;
  readonly commentItems: Locator;

  constructor(page: Page) {
    super(page);
    this.annotTool = page.locator('[data-tool="annotate"]');
    this.redactTool = page.locator('[data-tool="redact"]');
    this.formsTool = page.locator('[data-tool="forms"]');
    this.commentItems = page.locator('[data-annot-item]');
  }

  /** Select a tool button and wait for its (lazy) panel. */
  async useTool(tool: Locator, panelTestId: string): Promise<void> {
    await tool.click();
    await expect(tool).toHaveAttribute('aria-pressed', 'true');
    await expect(this.page.getByTestId(panelTestId)).toBeVisible();
  }

  async annotSubTool(name: string): Promise<void> {
    const b = this.page.locator(`[data-annot-tool="${name}"]`);
    await b.click();
    await expect(b).toHaveAttribute('aria-pressed', 'true');
  }

  /** Centre of the current search hit as a user would aim at it (search is then cleared). */
  async hitCentre(query: string, nth = 0): Promise<{ x: number; y: number; box: { x: number; y: number; width: number; height: number } }> {
    await this.find(query);
    for (let i = 0; i < nth; i++) await this.search.press('Enter');
    const hit = this.page.locator('.pdfe-hit.is-current');
    await expect(hit).toBeVisible();
    const box = (await hit.boundingBox())!;
    await this.search.fill('');
    await expect(this.page.locator('.pdfe-hit')).toHaveCount(0);
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
  }

  async yellow(pageIndex: number): Promise<number> {
    const p = this.pages.nth(pageIndex);
    await expect(p).toHaveAttribute('data-rendered', 'true');
    return yellowPixels(await p.screenshot());
  }

  /** Wait until the page has been repainted after an edit (data-rendered toggles during the repaint). */
  async settle(): Promise<void> {
    await this.page.waitForTimeout(400);
    await expect(this.pages.first()).toHaveAttribute('data-rendered', 'true');
  }
}
