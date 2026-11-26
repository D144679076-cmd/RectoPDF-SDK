# Licensing

pdf-core is free to use for viewing. Editing features (Pro) and signatures, PDF/A, encryption
and the REST API (Enterprise) need a license key. Keys are verified **offline** in your user's
browser or on your server; there is no license server and no network call.

## Tiers

| Tier | Includes |
|---|---|
| Free | Viewing, text extraction, search. Saved files carry a trial watermark. |
| Pro | All editing features, no watermark. |
| Enterprise | Pro plus PAdES signatures, PDF/A, PDF/UA, encryption, REST API. |

## Using a key

```html
<pdf-editor src="/doc.pdf" license-key="PDL..."></pdf-editor>
```

```ts
import { activateLicense, PdfLicenseError } from '@pdf-core/sdk';
try {
  activateLicense(key);
} catch (e) {
  if (e instanceof PdfLicenseError) console.warn(e.code, e.message); // e.g. "license_expired"
}
```

`<pdf-editor>` also shows a banner for a rejected key and sets `detail.licenseKind` on the `error`
event (`code: "license"`).

| `kind` / `code` | Meaning | What to do |
|---|---|---|
| `expired` / `license_expired` | Key past its expiry | Renew |
| `wrong_domain` / `license_wrong_domain` | Key is locked to other host names | Use a key issued for this domain |
| `domain_unavailable` | Key is domain-locked but the page host cannot be read | Load the SDK on a page or worker with `location` |
| `v1_format` / `license_v1_format` | Old HMAC-era key | Request a new key |
| `bad_signature` / `license_bad_signature` | Key was altered or issued by another authority | Check the key was copied completely |
| `no_release_key` / `license_no_release_key` | This build has no release license key configured (Free tier only) | Use an official build |
| `malformed` | Not a valid key string | |
| `already_activated` | A key is already active in this session | |

## Domain-locked keys

A key may list host names. In the browser the engine reads `location.hostname` (the window, or
`self.location` in a worker) and accepts the key only if it equals a listed host or matches a
wildcard.

- `app.example.com` matches that host only (case-insensitive; any port is ignored).
- `*.example.com` matches any subdomain at any depth, **not** `example.com` itself and not look-alikes such as `evil-example.com`. List both `example.com` and `*.example.com` to cover both.
- `localhost` is **not** special: ask for a key that lists `localhost` (and `127.0.0.1`) for development.
- A key with no domains works everywhere. Server/native builds ignore domains.

::: warning Not DRM
The check runs in the visitor's browser and can be patched out. Its purpose is to stop a key from being
casually copied to another site, not to defeat a determined attacker.
:::

## For maintainers: key format and release builds

Keys are Ed25519 signatures (format v2, base64url): `"PDL\x02" | tier | expiry | licensee | domains | signature`.
Only a **public** key is compiled into the library and the WASM files. It is committed in
`pdf-editor-rust-core/src/license/release_pubkey.rs`, so every build from source (including crates.io)
verifies against the same key; there is no build-time variable or CI secret for it. The private key stays
with the maintainer and is read by the `keygen` tool from a file or `PDF_CORE_LICENSE_PRIVATE_KEY`.

**One-time setup (no secret goes into the repo or CI):**

```bash
# 1. create the release key pair (private key file is written with mode 0600, public key is printed)
cargo run --features license-signing --bin keygen -- --generate-keypair --out release.key
# 2. paste the printed 64-hex public key, as bytes, into src/license/release_pubkey.rs and commit it
# 3. keep release.key offline / in your password manager; never commit it
```

**Issuing keys:**

```bash
cargo run --features license-signing --bin keygen -- --private-key-file release.key \
  --tier pro --licensee "Acme Corp" --expiry 2027-01-01 --domain app.acme.com --domain '*.acme.io'
```

Until step 2 is done the key is an all-zero placeholder: activation fails closed with
`[license:no_release_key]` (`no_release_key` in the SDK) and the Free tier keeps working.
`cargo publish`/`cargo package` and `publish.yml` refuse to run while the placeholder is committed or the
`license-test-key` feature is enabled, and `scripts/check-license-artifact.mjs --release` verifies that a
shipped WASM embeds the committed release key and not the test key.

Dev and e2e builds that must accept test-signed keys use the non-default feature `license-test-key`
(`make wasm-sdk-no-js LICENSE_TEST=1`). The committed test key pair lives in
`pdf-editor-rust-core/tests/fixtures/license/` and is never valid for a release build.
