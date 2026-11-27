# Plan — Close Remaining 🟡 Gaps: PAdES Enterprise Depth + Render Residuals

**Date:** 2026-11-15
**Scope:** §3.1 signatures (rank 3 in competitive report §6) + §3.2/§3.4 render residuals. XFA deliberately excluded (see "Non-goal").
**Base:** offline LTV foundation shipped in `2119eb8` (chain.rs, revocation.rs, dss.rs, cms_parse.rs).
**Sequencing rule:** each phase ships independently; verification gates per repo rules (R2/R3/R5/R12) at the end.

## Non-goal — XFA

Full XFA is a separate XML layout engine; deprecated in ISO 32000-2. Keep detect + extract + LibreOffice shell-out. Optional cheap win only: parse XFA data model for field values in Rust (drop shell-out dependency for data-only flows). No engine work.

---

## Part 1 — Signatures: TSA client + network fetch + trust store + PAdES profiles (~6–8 wk)

### Design decision (do first): injected HTTP transport, not baked-in network

The core stays network-free (WASM-safe, privacy-first default preserved). Define:

```rust
// signatures/transport.rs
pub trait HttpTransport {
    fn post(&self, url: &str, content_type: &str, body: &[u8]) -> Result<Vec<u8>, PdfError>;
}
```

Hosts inject an impl: REST server (native), JS binding (browser `fetch` via wasm glue), CLI/tests (mock). Feature flag `signatures-net` gates the *clients* (TSA/OCSP/CRL fetchers); without it, everything degrades to today's offline behaviour — no breaking change, no mandatory dependency.

### Phase A — RFC 3161 TSA client + sign-time timestamping (1.5–2 wk)

- **Files:** new `src/signatures/tsp.rs`; extend `signatures/signer.rs`.
- Build `TimeStampReq` (ASN.1 via existing `der`-based cms.rs patterns), POST to caller-supplied TSA URL via injected transport, parse `TimeStampResp` → embed token as `id-aa-timeStampSignature` (content-timestamp, PAdES §B-T) or CMS signing-time attribute ordering per PAdES.
- Reuse: `cms_parse.rs` already extracts `id-aa-timeStampToken`; `verifier.rs` already validates embedded tokens offline (`timestamp_trusted`) — verify side needs no change.
- Tests (R5): happy path against recorded TSA response fixture (deterministic bytes, no live network in CI), malformed-response error path, nonce/hash mismatch rejection, offline (no transport) fallback.
- Unblocks: PAdES **B-T** level.

### Phase B — OCSP/CRL network fetch (AIA chasing) (1–1.5 wk)

- **Files:** new `src/signatures/fetch.rs`; extend `signatures/revocation.rs`, `chain.rs`.
- Read AIA (`1.3.6.1.5.5.7.1.1`) + CRL distribution points (`2.5.29.31`) extensions from `x509-cert` parsed certs (extension OID extraction only — no new heavy dep).
- On verify-with-transport: if revocation material missing from DSS/CMS pool, fetch OCSP (POST per RFC 6960) / CRL (GET), validate, and cache into DSS via existing `write_dss`.
- Same on sign: `SignatureOptions.ltv + transport` auto-populates pools (caller-supplied `ltv_crls`/`ltv_ocsps` remain the offline path — unchanged).
- Tests: fixture-recorded responses, URL-parse/unsupported-protocol error paths, fallback-to-offline when transport absent.

### Phase C — Trust-anchor store + path constraints (1.5–2 wk)

- **Files:** extend `signatures/chain.rs`; new `signatures/trust.rs`; `Cargo.toml` (data asset).
- Bundle Mozilla root CA set as DER data (pure-Rust `webpki-roots`-style; license = MPL-2.0 data, WASM-safe, ~100 KB compressed — watch bundle size, separate feature `trust-roots`).
- Replace "self-signed root in pool = complete" with: root must match a trust anchor (by DER bytes or SPKI hash).
- Constraint checks during path build: name constraints (RFC 5280 §4.2.1.10 — minimal subset: DNS/URI excluded+permitted subtrees), basic constraints pathLen, key-usage (digitalSignature/nonRepudiation), EKU enforcement for OCSP responders (id-kp-OCSPSigning or id-pkix-OCSP-nocheck handling).
- `ChainOutcome` gains `trust: Trusted / Untrusted / AnchoredUnknown` — never a positive "trusted" assertion without a matching anchor.
- Tests: trusted-chain fixture (real chain signed by bundled root — e.g. Let's Encrypt chain), constraint-violation error paths, untrusted-root path.

### Phase D — PAdES profile layer + DocTimeStamp (2 wk)

- **Files:** extend `signatures/signer.rs`, new `signatures/pades.rs`; `verifier.rs` profile reporting.
- Profile enum on signer: `PadesLevel::Bb / Bt / Blt / Blta` — sequencing of what already exists:
  - B-B: baseline CMS (shipped).
  - B-T: B-B + TSA content timestamp (Phase A).
  - B-LT: B-T + DSS embed (shipped logic) **after** timestamp.
  - B-LTA: B-LT + periodic archive timestamps (new signatures appended by caller/cron — engine provides `add_archive_timestamp`).
- `DocTimeStamp` signature type: CMS SignedData with **no SignerInfo** (RFC 3161 token as signed content, type `ETSI.RFC3161` in `/Type`), covered by its own ByteRange; verifier gains doc-timestamp handling (validate like today's token check, over the ByteRange instead of messageDigest).
- Verifier reports detected profile (`SignatureVerification.pades_level`) — buyers see conformance, not vibes.
- Tests: per-level sign→verify round-trips; DocTimeStamp fixture; profile-downgrade detection (e.g. B-T claim without token → reported B-B).

### Phase E — WASM LTV API (0.5 wk)

- **Files:** `src/wasm/editor.rs`, JS glue in `packages/`.
- Expose `ltv`, `ltv_crls`, `ltv_ocsps`, `tsa_url` in sign options JSON; browser transport impl via `fetch` behind `wasm` feature.
- Verify JSON already carries `timestamp_trusted`/`chain`/`revocation` — add `pades_level`.

**Exit criterion Part 1:** fixture chain test — sign with intermediate cert + real TSA response fixture + bundled-root trust → verify reports `pades_level: B-LT`, `trust: Trusted`, `revocation: Good`. Full gate: `rtk cargo test`, `rtk cargo build --target wasm32-unknown-unknown`, clippy clean, `.doc/signatures-pades-<date>.md` (R12).

---

## Part 2 — Render residuals (~2–3 wk, parallel track)

### Phase F — JPX: ROI, precincts, HT blocks (~1 wk)

- **Files:** `src/parser/jpx/*` (8 files, `ad932ee` base).
- ROI (`RGN` maxshift decode), precinct partitions (packet sequencing by precinct — T2 layer change only), HT block decoder (BYPASS/empty codeblocks at minimum; full HT if crate surface allows — timebox, HT is rare in scans).
- Verify vs glymur parity harness (`tests/jpx_parity.rs`, ≤2 abs diff rule).

### Phase G — JBIG2: huffman+refinement, halftone operators (~1 wk)

- **Files:** `src/parser/jbig2*` (`ec0981c` base).
- Refinement + Huffman symbol/generic combos; halftone skip flag + non-OR operators (existing rejected-as-error paths become implementations); intermediate text/halftone region (4/20) storage.
- pdf.js parity fixtures via existing node validation harness (`tests/gen_jbig2_fixtures.py`).

### Phase H — Font residuals (~0.5–1 wk)

- `/W2` vertical metrics in CID fonts (Type0 vertical writing advances).
- Versioned CMap names (`Adobe-GB1-4` etc.) → resolve to base collection + version ranges.
- CID-font shaping enable: route CID spans with complex-script codepoints through rustybuzz with `vert`/`palt` features when font has GSUB/GPOS (currently skipped).
- Native-only system-font discovery chain in `font_resolver.rs` (`#[cfg(not(wasm))]`, font-kit-style dirs; plan Phase 6.2 already sketched).

**Exit criterion Part 2:** snapshot harness (MuPDF golden master) stays green; one new fixture per feature; parity rules as in existing codec phases.

---

## Risk register

| Risk | Mitigation |
|---|---|
| HTTP in core violates "no network" purity | Injected trait + `signatures-net` feature; offline remains default (R3) |
| Live-TSA flakiness in CI | Recorded-response fixtures only; live TSA behind `#[ignore]` |
| Mozilla roots data size | `trust-roots` feature; gzip asset (782 KB CMap precedent, `a1ded35`) |
| HT-block JPX scope creep | Timebox; ship BYPASS/minimal HT, reject exotic as typed error |
| MSRV resolution of new deps | Check `x509-cert` AIA-extraction API + `webpki-roots` version first (open question 4 from prior plan) |

## Suggested order

A → C → B → D → E (trust store before fetch so fetched material is actually judged) ; Part 2 interleaved in review gaps.
