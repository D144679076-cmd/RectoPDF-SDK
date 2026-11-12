#!/usr/bin/env node
/**
 * Generate a Markdown E2E report from Playwright's JSON output.
 *
 * Input:  e2e/results/e2e-results.json  (written by the 'json' reporter)
 * Output: .doc/e2e-report-<YYYY-MM-DD>.md  (overwrites same-day report)
 *
 * Usage: node scripts/make-report.mjs [resultsJson] [outPath]
 * Exits 0 when the report was written (regardless of test outcome).
 */
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const E2E_DIR = resolve(__dirname, '..');
const ROOT = resolve(E2E_DIR, '..');

const resultsPath = process.argv[2] ?? join(E2E_DIR, 'results/e2e-results.json');
const date = new Date().toISOString().slice(0, 10);
const outPath = process.argv[3] ?? join(ROOT, '.doc', `e2e-report-${date}.md`);

if (!existsSync(resultsPath)) {
  console.error(`make-report: ${resultsPath} not found — run Playwright with the 'json' reporter first`);
  process.exit(1);
}

/** @type {any} */
const data = JSON.parse(readFileSync(resultsPath, 'utf8'));

// ── flatten suites → rows ────────────────────────────────────────────────────
const rows = [];
function walk(suite, file, describe) {
  const f = suite.file ?? file;
  const d = suite.title ?? describe;
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests ?? []) {
      const results = t.results ?? [];
      const last = results[results.length - 1];
      let status = last?.status ?? t.status ?? 'unknown';
      const retried = results.length > 1;
      if (status === 'passed' && retried) status = 'flaky';
      rows.push({
        file: f,
        describe: d,
        title: spec.title,
        project: t.projectName ?? '',
        status,
        duration: Math.round((last?.duration ?? 0)),
        error: last?.error?.message ?? '',
        retries: Math.max(0, results.length - 1),
      });
    }
  }
  for (const child of suite.suites ?? []) walk(child, f, d);
}
for (const s of data.suites ?? []) walk(s, '', '');

const stats = data.stats ?? {};
const count = (s) => rows.filter((r) => r.status === s).length;
const passed = count('passed') + count('flaky');
const failed = count('failed') + count('timedOut') + count('interrupted');
const skipped = count('skipped');
const total = rows.length || (stats.total ?? 0);
const ok = failed === 0 && total > 0;

const fmtMs = (ms) => (ms >= 60_000 ? `${(ms / 60_000).toFixed(1)}m` : `${(ms / 1000).toFixed(1)}s`);
const runDuration = stats.duration ? fmtMs(stats.duration) : '—';

// ── render markdown ──────────────────────────────────────────────────────────
const L = [];
L.push(`# E2E Report — Web Editor UI`);
L.push('');
L.push(`**Run date:** ${new Date().toISOString()}  `);
L.push(`**Projects:** ${[...new Set(rows.map((r) => r.project).filter(Boolean))].join(', ') || '—'}  `);
L.push(`**Result:** ${ok ? '✅ ALL PASSED' : `❌ ${failed} FAILED`}  `);
L.push(`**Total:** ${total} · Passed: ${passed} · Failed: ${failed} · Skipped: ${skipped} · Duration: ${runDuration}`);
L.push('');
L.push('| Spec | Test | Project | Status | Duration |');
L.push('|------|------|---------|--------|----------|');
for (const r of rows) {
  const icon = r.status === 'passed' ? '✅' : r.status === 'flaky' ? '⚠️' : r.status === 'skipped' ? '⏭️' : '❌';
  const file = (r.file ?? '').replace(/^.*tests\//, 'tests/');
  const test = [r.describe, r.title].filter(Boolean).join(' › ');
  L.push(`| ${file} | ${test} | ${r.project} | ${icon} ${r.status}${r.retries ? ` (${r.retries} retry)` : ''} | ${r.duration >= 1000 ? `${(r.duration / 1000).toFixed(1)}s` : `${r.duration}ms`} |`);
}
if (rows.length === 0) {
  L.push('| (no test rows found in results JSON) | | | | |');
}

const failures = rows.filter((r) => !['passed', 'flaky', 'skipped'].includes(r.status));
if (failures.length > 0) {
  L.push('');
  L.push('## Failures');
  for (const f of failures) {
    L.push('');
    L.push(`### ❌ ${f.describe} › ${f.title} (${f.project})`);
    const msg = (f.error || '').split('\n').slice(0, 10).join('\n');
    if (msg) {
      L.push('```');
      L.push(msg);
      L.push('```');
    }
  }
}

L.push('');
L.push('## Artifacts');
const art = [
  ['HTML report', join(E2E_DIR, 'playwright-report/index.html')],
  ['JSON results', resultsPath],
  ['Traces / screenshots', join(E2E_DIR, 'test-results')],
];
L.push('| Artifact | Path |');
L.push('|----------|------|');
for (const [name, p] of art) {
  const exists = existsSync(p);
  const size = exists ? ` (${(statSync(p).size / 1024).toFixed(0)} KB)` : '';
  L.push(`| ${name} | \`${p.replace(ROOT + '/', '')}${exists ? '' : ' (missing)'}${exists && size ? size : ''}\` |`);
}
L.push('');
L.push('## Reproduce');
L.push('```bash');
L.push(`cd e2e && npx playwright test --project=chromium`);
L.push('node scripts/make-report.mjs');
L.push('```');
L.push('');
L.push('- Update visual baselines: `npx playwright test --update-snapshots`');
L.push('- Re-run one spec: `npx playwright test tests/search.spec.ts`');
L.push('');

writeFileSync(outPath, L.join('\n'));
console.log(`make-report: wrote ${outPath} (${total} tests, ${failed} failed)`);
process.exit(0);
