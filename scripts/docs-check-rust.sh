#!/usr/bin/env bash
# Compile-check every ```rust block in docs/**/*.md against the engine crate.
#
#   bash scripts/docs-check-rust.sh
#
# Each block is a complete set of items (use `fn main` or helper functions; `?` needs a
# `Result` return type) and becomes one module of a temporary crate that depends on
#   rectopdf = { package = "pdf-core", path = "<repo>/pdf-editor-rust-core", features = [...] }
# (the crate is still called pdf-core in the repository; the rename task changes that).
# Opt-out: `<!-- docs-check: skip <reason> -->` on the line before a fence; skips are listed.
# Uses its own CARGO_TARGET_DIR under /tmp so it never touches the engine's target directory.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK="${DOCS_CHECK_RUST_DIR:-/tmp/recto-docs-check-rust}"
export CARGO_TARGET_DIR="${DOCS_CHECK_RUST_TARGET:-/tmp/recto-docs-check-rust-target}"
FEATURES='"render", "writer", "forms", "crypto", "search", "signatures", "ua"'

rm -rf "$WORK/src"
mkdir -p "$WORK/src"

node - "$ROOT" "$WORK" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const [root, work] = process.argv.slice(2);
const docs = path.join(root, 'docs');
const skipDirs = new Set(['node_modules', '.vitepress', '.docs-check']);
const skipFiles = [/^status-report-/, /^competitive-feature-report-/, /^README\.md$/];
const files = [];
(function walk(d) {
  for (const n of fs.readdirSync(d)) {
    if (skipDirs.has(n)) continue;
    const p = path.join(d, n);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (n.endsWith('.md') && !skipFiles.some((r) => r.test(n))) files.push(p);
  }
})(docs);

let mods = '';
let count = 0;
const skipped = [];
for (const file of files) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = /^\s*```+\s*([A-Za-z0-9_+-]*)/.exec(lines[i]);
    if (!m || !m[1]) continue;
    const fence = /^\s*(```+)/.exec(lines[i])[1];
    let j = i + 1;
    while (j < lines.length && !lines[j].trim().startsWith(fence)) j++;
    if (m[1].toLowerCase() === 'rust') {
      let p = i - 1;
      while (p >= 0 && lines[p].trim() === '') p--;
      const skip = p >= 0 ? /<!--\s*docs-check:\s*skip\s*(.*?)\s*-->/.exec(lines[p]) : null;
      const where = `${path.relative(root, file)}:${i + 2}`;
      if (skip) skipped.push(`${where}: ${skip[1] || '(no reason given)'}`);
      else {
        count += 1;
        mods += `// ${where}\n#[allow(dead_code, unused)]\nmod snippet_${count} {\n${lines.slice(i + 1, j).join('\n')}\n}\n\n`;
      }
    }
    i = j;
  }
}
fs.writeFileSync(path.join(work, 'src', 'lib.rs'), mods || '// no rust blocks\n');
fs.writeFileSync(path.join(work, 'count.txt'), `${count}\n${skipped.join('\n')}\n`);
NODE

cat > "$WORK/Cargo.toml" <<TOML
[package]
name = "recto-docs-check"
version = "0.0.0"
edition = "2021"
publish = false

[lib]
path = "src/lib.rs"

[dependencies]
rectopdf = { package = "pdf-core", path = "$ROOT/pdf-editor-rust-core", features = [$FEATURES] }
TOML

COUNT="$(head -n1 "$WORK/count.txt")"
echo "docs-check-rust: $COUNT rust snippets"
tail -n +2 "$WORK/count.txt" | sed '/^$/d' | sed 's/^/  skipped /'

if [ "$COUNT" = "0" ]; then echo "docs-check-rust: OK (nothing to check)"; exit 0; fi
cd "$WORK"
cargo check --quiet --lib --message-format short
echo "docs-check-rust: OK"
