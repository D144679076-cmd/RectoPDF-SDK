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
Only the **public** key is compiled into the library and the WASM files; the private key is kept by the
maintainer and read by the `keygen` tool from a file or `PDF_CORE_LICENSE_PRIVATE_KEY`.

```bash
# once: create the release key pair (private key file is written with mode 0600, public key is printed)
cargo run --features license-signing --bin keygen -- --generate-keypair --out release.key
# issue a key
cargo run --features license-signing --bin keygen -- --private-key-file release.key \
  --tier pro --licensee "Acme Corp" --expiry 2027-01-01 --domain app.acme.com --domain '*.acme.io'
# release build: embed the public key; the build fails if it is missing
PDF_CORE_LICENSE_PUBKEY=<public key hex> PDF_CORE_REQUIRE_LICENSE_PUBKEY=1 make wasm-sdk
```

`publish.yml` reads the public key from the `PDF_CORE_LICENSE_PUBKEY` secret and fails without it.
Dev and CI builds embed a committed **test** public key (`pdf-editor-rust-core/tests/fixtures/license/`) that must
never be used for released artifacts.
