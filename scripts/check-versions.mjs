#!/usr/bin/env node
// Asserts that all published npm packages share one version and that internal
// @rectopdf/* dependency ranges (dependencies, peerDependencies, devDependencies,
// optionalDependencies) accept that version. Usage: node scripts/check-versions.mjs [packagesDir]
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PACKAGES = ['sdk', 'viewer', 'pdf-ui-core', 'editor', 'pdf-react', 'pdf-vue'];
const root = process.argv[2]
  ? resolve(process.argv[2])
  : join(dirname(fileURLToPath(import.meta.url)), '..', 'packages');

const pkgs = PACKAGES.map((d) => JSON.parse(readFileSync(join(root, d, 'package.json'), 'utf8')));
const errors = [];
const versions = new Set(pkgs.map((p) => p.version));
if (versions.size !== 1) {
  errors.push(`versions differ: ${pkgs.map((p) => `${p.name}@${p.version}`).join(', ')}`);
}
const version = pkgs[0].version;
const names = new Set(pkgs.map((p) => p.name));

// Accepts exact "X.Y.Z", "^X.Y.Z" or "~X.Y.Z" where X.Y.Z equals the release version
// (pre-1.0 caret/tilde ranges are only satisfied by the same minor, so require equality).
const rangeOk = (r) => [version, `^${version}`, `~${version}`].includes(r);

for (const p of pkgs) {
  for (const field of ['dependencies', 'peerDependencies', 'devDependencies', 'optionalDependencies']) {
    for (const [dep, range] of Object.entries(p[field] ?? {})) {
      if (names.has(dep) && !rangeOk(range) && !range.startsWith('workspace:')) {
        errors.push(`${p.name} ${field}.${dep} = "${range}" does not match ${version}`);
      }
    }
  }
}

if (errors.length) {
  for (const e of errors) console.error(`check-versions: ${e}`);
  process.exit(1);
}
console.log(`check-versions: OK (${pkgs.length} packages at ${version})`);
