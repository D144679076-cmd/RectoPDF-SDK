# Test fixtures (TEST ONLY)

- `test-ed25519.key` is a **verbatim copy of the committed TEST seed**
  `pdf-editor-rust-core/tests/fixtures/license/test-ed25519.key` (64 hex characters; public half
  `e8f73b1da84debdf09a3b17c67ec0920de7dcce5fd6c307029e94a0cc1799a7d`). It protects nothing; the engine
  only trusts its public half in test builds. It is copied here because the Worker tests run inside
  workerd and cannot read the other submodule. It is NOT a release key and never may be one.
- `golden-keys.json` holds fixed license-key inputs and the keys the **reference encoder**
  (`packages/editor/scripts/gen-test-license.mjs`, a `node:crypto` port of the Rust
  `encode_license_key_with`) produces for them with the TEST seed. `test/license.test.ts` asserts that the
  Worker's own encoder + WebCrypto signer reproduce each key byte for byte, and that the signatures verify
  with the TEST public key.

## Regenerate

```bash
cd apps/key-server
npm run gen:golden        # node scripts/gen-golden.mjs
```

The script refreshes the seed copy from the engine fixture (when the submodule is checked out), checks
that the derived public key is the documented one, then rewrites `golden-keys.json`. Regenerating must
not change the file unless the key format or the fixture inputs change; any diff in `git` means the
Worker and the engine disagree and needs a review.

Optional second opinion from the Rust encoder (needs the `keygen` binary built from
`pdf-editor-rust-core` with `--features license-signing`; its `--expiry` takes a date, so every golden
expiry is a midnight-UTC date or 0). Each case maps to flags like this one:

```bash
cd pdf-editor-rust-core
./target/debug/keygen --private-key-file tests/fixtures/license/test-ed25519.key \
  --tier enterprise --licensee "Acme Corp" --expiry 2027-01-17
# prints the key of "enterprise-plan-no-domain-list"; add --domain <pattern> once per domain
```

On 2026-12-12 all five golden keys were reproduced byte for byte by that Rust `keygen` binary as well
(Rust encoder == JS reference == Worker encoder).
