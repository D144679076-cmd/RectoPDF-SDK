// Lint rules for the Playwright UI suite. The suite must behave like a user:
// no calling the component's API, no evaluating script in the page, no
// synthetic event dispatch. The only exemption is the drag-and-drop helper,
// which builds a DataTransfer carrying a real File (a browser cannot receive a
// file drag from the OS in automation).
import tseslint from 'typescript-eslint';

const API_NAMES = 'load|save|setTool|editor|undo|redo|markDirty|setZoom|zoomIn|zoomOut|fitWidth|goToPage|strings|state';

export const apiRules = [
  {
    selector: `MemberExpression[property.name=/^(${API_NAMES})$/]`,
    message: 'UI tests must not call <pdf-editor> methods/properties — drive the UI like a user (click, keyboard, setInputFiles, drop).',
  },
];

export const scriptRules = [
  {
    selector: 'CallExpression[callee.property.name=/^(evaluate|evaluateHandle|evaluateAll|\\$eval|\\$\\$eval|waitForFunction|addInitScript|addScriptTag|exposeFunction|exposeBinding|dispatchEvent)$/]',
    message: 'No page.evaluate / $eval / dispatchEvent in UI tests: read the DOM through locators and act through real input.',
  },
  {
    selector: 'CallExpression[callee.name=/^(evaluate|evaluateHandle)$/]',
    message: 'No evaluate in UI tests.',
  },
];

export default [
  { ignores: ['dist/**', 'node_modules/**', 'coverage/**', 'test-results/**', 'playwright-report/**', 'src/**', '*.config.ts', 'scripts/**'] },
  {
    files: ['e2e/**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    rules: { 'no-restricted-syntax': ['error', ...apiRules, ...scriptRules] },
  },
  {
    // Allow-list: the single helper that synthesises a file drop.
    files: ['e2e/helpers/synthetic-drop.ts'],
    languageOptions: { parser: tseslint.parser },
    rules: { 'no-restricted-syntax': ['error', ...apiRules] },
  },
];
