import { expect } from '@playwright/test';
import type { Download, Locator, Page } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dropFile } from './synthetic-drop';
import { inkPixels, redPixels, strongInkPixels } from './pixels';

/**
 * Page object for the harness. Every member is a locator or a real user
 * gesture (click, keyboard, wheel, file picker, drop) — never component API.
 */
export class EditorPage {
  readonly fileInput: Locator;
  readonly dropzone: Locator;
  readonly pages: Locator;
  readonly renderedPages: Locator;
  readonly thumbs: Locator;
  readonly scroller: Locator;
  readonly pageIndicator: Locator;
  readonly zoomLevel: Locator;
  readonly zoomInBtn: Locator;
  readonly zoomOutBtn: Locator;
  readonly fitWidthBtn: Locator;
  readonly search: Locator;
  readonly searchCount: Locator;
  readonly saveButton: Locator;
  readonly openButton: Locator;
  readonly fileName: Locator;
  readonly status: Locator;
  readonly dirty: Locator;
  readonly errorState: Locator;
  readonly emptyState: Locator;
  readonly passwordDialog: Locator;
  readonly passwordInput: Locator;
  readonly passwordError: Locator;
  readonly eventLog: Locator;
  readonly header: Locator;
  readonly sidebar: Locator;
  readonly textTool: Locator;
  readonly doneButton: Locator;
  readonly cancelButton: Locator;
  readonly textInput: Locator;
  readonly textMessage: Locator;
  readonly undoButton: Locator;
  readonly redoButton: Locator;
  readonly matchAccents: Locator;
  readonly fmtBold: Locator;
  readonly fmtItalic: Locator;
  readonly fmtUnderline: Locator;
  readonly fmtStrike: Locator;
  readonly fmtFont: Locator;
  readonly fmtSize: Locator;
  readonly fmtColor: Locator;

  constructor(readonly page: Page) {
    this.fileInput = page.locator('[data-testid="file-input"]');
    this.dropzone = page.locator('[data-testid="dropzone"]');
    this.pages = page.locator('.pdfe-page');
    this.renderedPages = page.locator('.pdfe-page[data-rendered="true"]');
    this.thumbs = page.locator('.pdfe-thumb');
    this.scroller = page.locator('.pdfe-scroll');
    this.pageIndicator = page.locator('[data-testid="page-indicator"]');
    this.zoomLevel = page.locator('[data-testid="zoom-level"]');
    this.zoomInBtn = page.getByRole('button', { name: 'Zoom in' });
    this.zoomOutBtn = page.getByRole('button', { name: 'Zoom out' });
    this.fitWidthBtn = page.locator('[data-testid="fit-width"]');
    this.search = page.getByRole('searchbox', { name: 'Search in document' });
    this.searchCount = page.locator('.pdfe-count');
    this.saveButton = page.getByRole('button', { name: 'Save PDF' });
    this.openButton = page.locator('[data-action="open"]');
    this.fileName = page.locator('.pdfe-name');
    this.status = page.locator('.pdfe-status');
    this.dirty = page.locator('[data-testid="dirty-indicator"]');
    this.errorState = page.locator('[data-testid="error-state"]');
    this.emptyState = page.locator('[data-testid="empty-state"]');
    this.passwordDialog = page.locator('[data-testid="password-dialog"]');
    this.passwordInput = page.locator('.pdfe-dialog input[type="password"]');
    this.passwordError = page.locator('.pdfe-dialog .pdfe-err');
    this.eventLog = page.locator('[data-testid="event-log"]');
    this.header = page.locator('.pdfe-header');
    this.sidebar = page.locator('.pdfe-side');
    this.textTool = page.locator('[data-tool="text"]');
    this.doneButton = page.locator('[data-action="text-done"]');
    this.cancelButton = page.locator('[data-action="text-cancel"]');
    this.textInput = page.locator('.pdfe-tl-input');
    this.textMessage = page.locator('[data-testid="text-message"]');
    this.undoButton = page.getByRole('button', { name: 'Undo' });
    this.redoButton = page.getByRole('button', { name: 'Redo' });
    this.matchAccents = page.getByRole('checkbox', { name: 'Match accents' });
    this.fmtBold = page.getByRole('button', { name: 'Bold' });
    this.fmtItalic = page.getByRole('button', { name: 'Italic' });
    this.fmtUnderline = page.getByRole('button', { name: 'Underline' });
    this.fmtStrike = page.getByRole('button', { name: 'Strikethrough' });
    this.fmtFont = page.getByLabel('Font', { exact: true });
    this.fmtSize = page.getByLabel('Font size');
    this.fmtColor = page.getByLabel('Text colour');
  }

  /** Load the harness page; `params` become attributes on <pdf-editor> (e.g. `{ src: '/fixtures/multipage.pdf' }`). */
  async goto(params: Record<string, string> = {}): Promise<void> {
    const qs = new URLSearchParams(params).toString();
    await this.page.goto(`/harness.html${qs ? `?${qs}` : ''}`);
    await expect(this.dropzone).toBeVisible();
  }

  /** Choose a file in the Open dialog (the visible file input behind the Open button). */
  async openFile(path: string | { name: string; mimeType: string; buffer: Buffer }): Promise<void> {
    await this.fileInput.setInputFiles(path);
  }

  /** Drop a file on the editor. */
  async drop(path: string): Promise<void> {
    await dropFile(this.page, this.dropzone, path);
  }

  /** Wait until a document with `n` pages is displayed and its first page is painted. */
  async expectOpen(n: number): Promise<void> {
    await expect(this.pageIndicator).toHaveText(new RegExp(`^Page \\d+ / ${n}$`));
    await expect(this.pages).toHaveCount(n);
    await expect(this.thumbs).toHaveCount(n);
    await expect(this.pages.first()).toHaveAttribute('data-rendered', 'true');
  }

  /** Click Save and capture the browser download. */
  async saveViaButton(): Promise<Download> {
    const [download] = await Promise.all([this.page.waitForEvent('download'), this.saveButton.click()]);
    return download;
  }

  /** Focus the page area and press Ctrl+S. */
  async saveViaShortcut(): Promise<Download> {
    await this.scroller.click({ position: { x: 5, y: 5 } });
    const [download] = await Promise.all([this.page.waitForEvent('download'), this.page.keyboard.press('Control+S')]);
    return download;
  }

  /** Persist a download to a temp file and return its path (so it can be re-opened through the UI). */
  async keep(download: Download): Promise<string> {
    const dir = mkdtempSync(join(tmpdir(), 'pdfe-'));
    const path = join(dir, download.suggestedFilename());
    await download.saveAs(path);
    return path;
  }

  /** Dark-pixel count of a rendered page (0 = blank). */
  async ink(pageIndex: number): Promise<number> {
    const page = this.pages.nth(pageIndex);
    await expect(page).toHaveAttribute('data-rendered', 'true');
    return inkPixels(await page.screenshot());
  }

  /** Solid-stroke (near-black) pixel count of a rendered page: grows when text gets bold or bigger. */
  async strongInk(pageIndex: number): Promise<number> {
    const page = this.pages.nth(pageIndex);
    await expect(page).toHaveAttribute('data-rendered', 'true');
    return strongInkPixels(await page.screenshot());
  }

  /** Red-pixel count of a rendered page. */
  async redInk(pageIndex: number): Promise<number> {
    const page = this.pages.nth(pageIndex);
    await expect(page).toHaveAttribute('data-rendered', 'true');
    return redPixels(await page.screenshot());
  }

  /** Type a query and press Enter in the search box. */
  async find(query: string): Promise<void> {
    await this.search.fill(query);
    await this.search.press('Enter');
  }

  /** Scroll the page area with the mouse wheel. */
  async wheel(dy: number): Promise<void> {
    const box = await this.scroller.boundingBox();
    if (!box) throw new Error('scroll area not visible');
    await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await this.page.mouse.wheel(0, dy);
  }

  /**
   * Double-click the centre of the n-th (0-based) search hit of `query` with a real mouse,
   * as a user would on a word they can see. The search highlight is cleared first.
   */
  async dblclickHit(query: string, nth = 0): Promise<void> {
    await this.find(query);
    for (let i = 0; i < nth; i++) await this.search.press('Enter');
    const hit = this.page.locator('.pdfe-hit.is-current');
    await expect(hit).toBeVisible();
    const box = await hit.boundingBox();
    if (!box) throw new Error('search hit not visible');
    await this.search.fill('');
    await expect(this.page.locator('.pdfe-hit')).toHaveCount(0);
    await this.page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
  }

  /** Align button by side (`left` / `center` / `right`). */
  alignButton(side: 'left' | 'center' | 'right'): Locator {
    return this.page.locator(`[data-align="${side}"]`);
  }

  /** Select all text of the open block (real keyboard). */
  async selectAllText(): Promise<void> {
    await this.page.keyboard.press('Control+A');
  }

  /** Switch to the Edit text tool with a click. */
  async useTextTool(): Promise<void> {
    await this.textTool.click();
    await expect(this.textTool).toHaveAttribute('aria-pressed', 'true');
  }
}
