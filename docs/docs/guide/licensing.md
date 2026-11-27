---
title: Licensing
description: How Recto licensing works for customers - what the Free, Pro and Enterprise tiers include, how to buy and activate a key, domain locks and localhost development keys, expiry and renewal, license error codes, and what the Elastic License 2.0 allows.
---

# Licensing

Recto has three tiers. Free is $0 and covers viewing, text extraction and search, but files saved from the browser carry a trial watermark. Pro costs $150 per year and unlocks all editing features without a watermark, with a key locked to your domain. Enterprise adds PAdES signatures, PDF/A, PDF/UA, encryption and the REST API; contact us for a quote.

Keys are signed with Ed25519 and verified offline, in your user's browser or on your server. There is no license server and no network call, so your users' documents and your key are never sent anywhere.

## Tiers

| Tier | Price | What you get |
|---|---|---|
| Free | $0 | Viewing, rendering, text extraction and search (plain and regular expression). Saved files are watermarked. |
| Pro | $150 per year | Everything in Free, all editing features, no watermark, domain-locked key. |
| Enterprise | Contact us | Everything in Pro, plus PAdES digital signatures, PDF/A conversion, PDF/UA tagged-PDF generation, password encryption on save, the REST API server and XFA data extraction. |

### What each tier unlocks in the engine

This table follows the checks in the engine code, not marketing copy. "Pro" means a Pro or Enterprise key.

| Capability | Free | Pro | Enterprise |
|---|---|---|---|
| Open, render, extract text, search, outline, metadata | yes | yes | yes |
| Open a password-protected PDF (you know the password) | yes | yes | yes |
| Save from the browser (`save()`) | with a trial watermark on every page | no watermark | no watermark |
| In-place text editing, drawing, images, page add/delete/move/rotate/crop, metadata | usable, but saved with the watermark | yes | yes |
| Annotations (highlight, underline, strikeout, ink, text box, note, link) and flattening them | no | yes | yes |
| Form filling, FDF/XFDF export, form flattening | no | yes | yes |
| Redaction | no | yes | yes |
| Text and image watermarks | no | yes | yes |
| Merge documents, extract pages | no | yes | yes |
| Optimise file size | no | yes | yes |
| PAdES signing | no | no | yes |
| PDF/A conversion | no | no | yes |
| Tagged PDF / PDF/UA generation | no | no | yes |
| Encrypt on save | no | no | yes |
| REST API server (`pdf-server`), XFA data extraction | no | no | yes |

A call that needs a higher tier fails with an error such as `feature 'merge' requires a Pro license`; the message names the lowest tier that unlocks the feature (`an Enterprise license` for Enterprise-only features).

## How to buy

1. Open the [Recto pricing page](%%PRICING_URL%%) and choose Pro (or contact us for Enterprise).
2. Tell us the domain or domains where you will run Recto, for example `app.example.com` and `*.example.com`. The key is locked to them. Ask for `localhost` too if you want a key that works in development.
3. After payment you receive your key by email. It is a single line of text that starts with `PDL`.

Keep the key in your own configuration. It is safe to ship in your front-end code, because it is only useful on the domains it is locked to, but do not post it publicly.

## Activate a key

::: code-group

```html [Web component]
<pdf-editor src="/doc.pdf" license-key="PDL..." style="height: 100vh"></pdf-editor>
```

```ts [SDK]
import { initPdfSdk, activateLicense, currentLicenseInfo, PdfLicenseError } from '@rectopdf/sdk';

await initPdfSdk();
try {
  activateLicense(import.meta.env['VITE_RECTO_KEY'] as string);
  console.log(currentLicenseInfo()); // { tier: "Pro", licensee: "Acme Corp", expiry: 1798761600 }
} catch (e) {
  if (e instanceof PdfLicenseError) console.warn(e.code, e.message); // e.g. "license_expired"
}
```

```rust [Rust]
use rectopdf::license::{activate, validate_license_key};

fn main() -> Result<(), rectopdf::PdfError> {
    let key = std::env::var("RECTO_KEY").unwrap_or_default();
    let license = validate_license_key(&key)?;
    activate(license)?;
    Ok(())
}
```

:::

A process or page can activate one key. Activating a second one fails with `already_activated`. The `<pdf-editor>` element does this for you from the `license-key` attribute when it opens its first document, and shows a banner if the key is rejected.

The Rust crate needs the `crypto` feature for the `license` module; see [Rust crate](./rust). The REST server reads its key from the `RECTOPDF_LICENSE` environment variable (this variable name will follow the product rename) or from an `Authorization: Bearer` or `X-API-Key` header, and requires an Enterprise key.

## Domain-locked keys

A key can list host names. In the browser the engine reads `location.hostname` (the window, or `self.location` inside a worker) and accepts the key only if it matches a listed host.

- `app.example.com` matches that host only. Case and port are ignored, so `App.Example.com:8443` matches too.
- `*.example.com` matches any subdomain at any depth (`a.example.com`, `a.b.example.com`), but **not** `example.com` itself and not look-alikes such as `evil-example.com`. Ask for both `example.com` and `*.example.com` to cover both.
- `localhost` is **not** special. A key only works on `localhost` if it lists `localhost`, and on a LAN address only if it lists that address. Ask us for a development key that lists `localhost` and `127.0.0.1`, or request a separate key for your staging domain.
- A key with no domains works everywhere.
- Server and native builds ignore domains.
- A key can list at most 16 domains.

If the page's host name cannot be read (for example in an environment with no `location`), a domain-locked key is rejected with `domain_unavailable`.

::: warning Not DRM
The domain check runs in the visitor's browser and can be patched out. Its purpose is to stop a key from being casually copied to another site, not to defeat a determined attacker. Your license agreement is what binds you.
:::

## Expiry and renewal

A key has an expiry date, or none. The browser compares it with the device clock when the key is activated. When a key has expired:

- activation fails with `expired`;
- Recto continues in the Free tier: viewing and search keep working, and saved files get the trial watermark again.

To renew, buy or request a new key and replace the old string in your configuration. It is a new key, not an extension of the old one. Old keys are not revoked early, because verification is offline; to limit risk we issue keys with an expiry. Put a reminder in your calendar a few weeks before the date so your users never see the watermark.

If you change your domain, ask us for a new key that lists it.

## Error codes

When a key is rejected, `activateLicense` throws a `PdfLicenseError` with a `kind` and a `code` (`license_` plus the kind). `<pdf-editor>` reports the same reason in `detail.licenseKind` of its `error` event (with `code: "license"`) and shows a banner.

| `kind` | `code` | Meaning | What to do |
|---|---|---|---|
| `expired` | `license_expired` | The key is past its expiry date. | Renew. |
| `wrong_domain` | `license_wrong_domain` | The key is locked to other host names. | Use a key issued for this domain, or ask us to add it. |
| `domain_unavailable` | `license_domain_unavailable` | The key is domain-locked but the page host cannot be read. | Load the SDK on a page or worker that has a `location`. |
| `bad_signature` | `license_bad_signature` | The key was altered, truncated or issued by someone else. | Copy the whole key again without extra characters. |
| `malformed` | `license_malformed` | The text is not a valid key. | Check for missing or extra characters. |
| `v1_format` | `license_v1_format` | An old key format that is no longer accepted. | Request a new key. |
| `already_activated` | `license_already_activated` | A key is already active in this page or process. | Activate only once, or reload the page to use another key. |
| `no_release_key` | `license_no_release_key` | This build contains no release verification key, so no key can be accepted. | Use an official build of the package. |
| `unknown` | `license_unknown` | An error that did not come with a known reason (SDK only). | Contact support with the message text. |

Feature errors are different from key errors: a missing tier at call time raises an ordinary SDK error whose message names the feature (for example `feature 'encryption' requires an Enterprise license`). Check your tier with `currentLicenseTier()`.

## The source license: Elastic License 2.0

The Recto packages and the Rust crate are source-available under the Elastic License 2.0 (ELv2). This is not an open-source license. In plain words:

**You may**

- use Recto in your own products and sites, including commercial ones;
- copy it, change it and distribute it, as long as the terms below are kept;
- receive a patent license for what the software does.

**You may not**

1. Offer Recto to others as a hosted or managed service where the service gives users access to a substantial set of Recto's features. Building your own product that uses Recto is fine; reselling Recto itself as a PDF-editing API is not.
2. Move, change, disable or circumvent the license key functionality, or remove or hide features that the license key protects. That includes patching out the watermark or the tier checks.
3. Remove or hide the licensor's license, copyright or other notices.

**You must**

- pass on a copy of the license terms to anyone you give the software to;
- mark clearly any copy you modified.

If you break these terms your license ends. If we tell you about the problem and you stop within 30 days, it is reinstated. ELv2 does not make a Pro or Enterprise key free: a key unlocks features and removes the watermark, and the terms above are what keep that mechanism in place.

This summary is for orientation, not legal advice. The text of the license, shipped as the `LICENSE` file in every package, is the binding document.
