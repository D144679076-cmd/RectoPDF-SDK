# Releasing

The Rust crate (`pdf-core`) and the six npm packages are versioned and released **independently**, each
with its own tag family. A shared `v*` tag no longer triggers anything.

| Tag | Publishes | Must equal |
|---|---|---|
| `crate-vX.Y.Z` | `pdf-core` to crates.io | `version` in `pdf-editor-rust-core/Cargo.toml` |
| `npm-vX.Y.Z` | `@pdf-core/viewer`, `sdk`, `pdf-ui-core`, `editor`, `pdf-react`, `pdf-vue` | `version` in **every** one of those `package.json` files |

`.github/workflows/publish.yml` fails the job before publishing if the tag and the version(s) disagree.
The six npm packages share one version; `node scripts/check-versions.mjs` (also run in CI) enforces this and
checks that internal ranges such as `@pdf-core/sdk: ^0.2.0` match it.

## Before the first release: release license key

The first release is blocked until the release license **public** key is committed. Follow "For maintainers"
in [Licensing](./licensing.md): generate the key pair with `keygen --generate-keypair`, paste the public key
into `pdf-editor-rust-core/src/license/release_pubkey.rs`, commit it, and keep the private key offline.
While the all-zero placeholder is committed, both publish jobs fail (build.rs guard and
`scripts/check-license-artifact.mjs --release`).

## Release steps

1. **Bump versions.**
   - Crate: `version` in `pdf-editor-rust-core/Cargo.toml` (pre-1.0: breaking changes bump the minor).
   - npm: the same new version in all six `packages/*/package.json`, and the internal dependency ranges.
     Run `node scripts/check-versions.mjs`.
2. **Update the changelog** (`pdf-editor-rust-core/CHANGELOG.md` for the crate; release notes for npm).
3. **Run the gates.**
   ```bash
   cd pdf-editor-rust-core
   cargo fmt --check
   cargo clippy -- -D warnings
   cargo clippy --features render,ua,forms,signatures,search,crypto,trust-roots -- -D warnings
   cargo test && cargo test --features render,ua,forms,signatures,search,crypto,trust-roots
   cargo build --target wasm32-unknown-unknown
   cargo audit
   cargo publish --dry-run      # crate release
   cd ../packages/<pkg> && npm pack --dry-run   # npm release, every package
   ```
4. **Commit** (submodule first, then the pointer bump in the parent repo) and push the branch.
5. **Tag** the release commit and push the tag (the maintainer does this):
   ```bash
   git tag crate-v0.3.0 && git push origin crate-v0.3.0   # crate
   git tag npm-v0.2.0   && git push origin npm-v0.2.0     # npm packages
   ```

## Required secrets

Repository secrets, entered by the maintainer only (never by an agent or in a commit):

- `NPM_TOKEN` — npm automation token with publish rights to the `@pdf-core` scope.
- `CARGO_REGISTRY_TOKEN` — crates.io API token for `pdf-core`.

No license secret is needed: only the public key is compiled in, and it is committed.
