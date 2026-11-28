# Recto: hướng dẫn vận hành nội bộ

Tài liệu nội bộ cho người duy trì (maintainer) Recto. **Không đưa lên site docs, không đăng công khai.** Thư mục `docs-internal/` nằm ngoài `docs/` nên VitePress không build nó.

Quy tắc ràng buộc: `CLAUDE.md` (R1 đến R22). Những quy tắc hay gặp ở đây: R13 (push, tag, publish, đăng bài công khai, đổi cài đặt repo đều cần maintainer đồng ý), R16 (commit từng phần xanh, submodule commit trước rồi mới commit con trỏ ở repo cha), R20 (không công bố số liệu chưa đo), R22 (vệ sinh phát hành).

> Tên package trong tài liệu này dùng tên cuối cùng (`@rectopdf/*`, crate `rectopdf`). Việc đổi tên sang Recto đã xong trong repo: crate `rectopdf`, các package `@rectopdf/*`. Thư mục `pdf-editor-rust-core/`, các thư mục `packages/*`, các binary `keygen`/`pdf-inspect`/`pdf-server` và repo GitHub giữ nguyên tên cũ. Đường dẫn và tên lệnh dưới đây là tên **hiện có trong repo**.

## Mục lục

1. [Cấp khóa giấy phép](#1-cấp-khóa-giấy-phép)
2. [Sổ cấp khóa, gia hạn, đổi tên miền](#2-sổ-cấp-khóa-gia-hạn-đổi-tên-miền)
3. [Khóa riêng bị lộ: quy trình xoay khóa](#3-khóa-riêng-bị-lộ-quy-trình-xoay-khóa)
4. [Quy trình phát hành](#4-quy-trình-phát-hành)
5. [Site sản phẩm recto.lynx-lab.org: WASM demo, build, triển khai](#5-site-sản-phẩm-rectolynx-laborg-wasm-demo-build-triển-khai)
6. [Checklist SEO/GEO hằng tháng](#6-checklist-seogeo-hằng-tháng)
7. [Thanh toán](#7-thanh-toán)
8. [Phụ lục: vị trí các thứ](#8-phụ-lục-vị-trí-các-thứ)

---

## 1. Cấp khóa giấy phép

### Nguyên tắc về khóa riêng

- Khóa riêng Ed25519 của bản phát hành nằm ở `~/pdf-core-release.key` (64 ký tự hex, là seed 32 byte). Tên file sẽ đổi theo đợt đổi tên sản phẩm nếu bạn muốn, nhưng phải giữ nguyên nội dung.
- **Không bao giờ commit** file này, không đặt trong repo, không dán vào chat, email, issue, log CI hay bất kỳ công cụ AI nào. Chỉ công cụ `keygen` đọc nó, ở máy của bạn.
- Chỉ có khóa **công khai** nằm trong thư viện và WASM (`pdf-editor-rust-core/src/license/release_pubkey.rs`). Không ai suy ra được khóa riêng từ đó.
- Sao lưu: ít nhất hai bản, mã hóa (ví dụ `age` hoặc `gpg`), một bản trong trình quản lý mật khẩu, một bản trên USB để offline. Mất khóa riêng nghĩa là không cấp được khóa mới nào khớp với bản đã phát hành (xem mục 3).
- Kiểm tra bản sao lưu còn đúng: in khóa công khai từ file rồi so với hằng số đã commit (`ef6325057a2d73f73e91caf1c80a6059dcb84b7108ce7787414264712df7fec6`, ghi trong chú thích của `release_pubkey.rs`):

```bash
cd pdf-editor-rust-core
cargo run --features license-signing --bin keygen -- --private-key-file ~/pdf-core-release.key --print-pubkey
```

### Công cụ `keygen`

`keygen` chỉ build khi bật feature `license-signing` và **không bao giờ** nằm trong bản phát hành. Chạy từ thư mục `pdf-editor-rust-core/`:

```bash
cd pdf-editor-rust-core
cargo run --features license-signing --bin keygen -- \
  --private-key-file ~/pdf-core-release.key \
  --tier pro \
  --licensee "Acme Corp" \
  --expiry 2027-12-01 \
  --domain app.acme.com --domain '*.acme.io'
```

Lệnh in đúng một dòng: khóa (base64url, bắt đầu bằng `PDL`). Đó là thứ gửi cho khách.

| Cờ | Ý nghĩa |
|---|---|
| `--private-key-file <đường dẫn>` | File khóa riêng. Nếu bỏ, đọc biến môi trường `RECTOPDF_LICENSE_PRIVATE_KEY` (không khuyến nghị, vì lịch sử shell có thể lộ khóa) |
| `--tier free\|pro\|enterprise` | Bắt buộc |
| `--licensee "<tên>"` | Bắt buộc. Tên khách, tối đa 64 byte UTF-8 |
| `--expiry YYYY-MM-DD` | Ngày hết hạn. Bỏ cờ này = khóa **vĩnh viễn** (xem lưu ý) |
| `--domain <host>` | Một tên miền; lặp lại cờ để thêm nhiều tên |
| `--domains a.com,b.com` | Danh sách phân cách bằng dấu phẩy |
| `--print-pubkey` | In khóa công khai tương ứng rồi thoát |
| `--generate-keypair --out <file>` | Tạo cặp khóa mới; file khóa riêng ghi với quyền 0600 và không ghi đè file có sẵn |

**Ví dụ**

```bash
# Pro, 1 năm, hai tên miền (tên miền chính và mọi tên miền con)
cargo run --features license-signing --bin keygen -- --private-key-file ~/pdf-core-release.key \
  --tier pro --licensee "Acme Corp" --expiry 2027-12-01 --domains acme.com,'*.acme.com'

# Khóa phát triển cho khách: có localhost (ngắn hạn)
cargo run --features license-signing --bin keygen -- --private-key-file ~/pdf-core-release.key \
  --tier pro --licensee "Acme Corp (dev)" --expiry 2026-12-31 --domains localhost,127.0.0.1

# Enterprise, không giới hạn tên miền (server-side, bản native bỏ qua tên miền)
cargo run --features license-signing --bin keygen -- --private-key-file ~/pdf-core-release.key \
  --tier enterprise --licensee "Beta Bank" --expiry 2027-06-30
```

**Lưu ý quan trọng**

- `--expiry` được hiểu là **0 giờ UTC của ngày đó**, và khóa bị coi là hết hạn khi thời điểm hiện tại lớn hơn mốc này. Muốn khách dùng được **trọn ngày 30/11/2027**, cấp `--expiry 2027-12-01`.
- Khóa **không thu hồi được** sau khi đã cấp (xác minh ngoại tuyến). Vì vậy luôn đặt hạn, 12 tháng cho Pro theo giá hiện tại. Khóa vĩnh viễn chỉ cấp khi có hợp đồng và lý do rõ ràng.
- Tên miền: chữ thường `a-z`, `0-9`, `-`, dấu chấm; tối đa 16 tên miền một khóa; mỗi nhãn tối đa 63 ký tự; dạng `*.example.com` khớp mọi tên miền con ở mọi cấp nhưng **không** khớp `example.com` (hãy cấp cả hai); `localhost` không đặc biệt, phải liệt kê nếu cần; một mình `*` bị từ chối.
- Khóa không có tên miền thì chạy ở mọi nơi. Gói Pro theo bảng giá là "khóa gắn tên miền", nên **luôn nhập tên miền** cho Pro trừ khi có thỏa thuận khác.
- Kiểm tra đầu vào: xác nhận chính tả tên miền với khách trước khi cấp. Sai một ký tự là khách sẽ gặp `wrong_domain`.
- Dự kiến thông báo lỗi hiển thị cho khách xem ở `docs/guide/licensing.md` (bảng mã lỗi).

### Kiểm tra khóa vừa cấp trước khi gửi

Cách nhanh: chạy `pdf-server` với khóa Enterprise và đọc log "License activated: tier=..., licensee=..." (log ghi cảnh báo nếu khóa sai):

```bash
cd pdf-editor-rust-core
RECTOPDF_LICENSE='PDL...' RUST_LOG=info cargo run --features server --bin pdf-server
```

Với khóa Pro (không dùng được cho server), dán vào trang thử có `<pdf-editor license-key="...">` trên một trong các tên miền của khóa và kiểm tra không có banner "License problem" cũng như file lưu ra không có dấu mờ. Nhớ rằng bản WASM dựng cho dev/e2e (`LICENSE_TEST=1`) dùng khóa kiểm thử, **không** chấp nhận khóa thật; hãy thử bằng bản WASM phát hành.

---

## 2. Sổ cấp khóa, gia hạn, đổi tên miền

### Sổ cấp khóa (CSV, **ngoài repo**)

Ghi mọi khóa đã cấp vào một file CSV ngoài repo, ví dụ `~/recto-license-ledger.csv` (đặt `chmod 600`, sao lưu cùng chỗ với khóa riêng). Không bao giờ để file này trong thư mục repo.

Cột đề xuất:

```
issued_at_utc,licensee,contact_email,tier,domains,expiry_utc,invoice_or_order,amount_usd,paid_at,key,notes
```

Thêm một dòng (ví dụ):

```bash
printf '%s\n' '2026-11-27T09:00Z,"Acme Corp",it@acme.com,pro,"acme.com;*.acme.com",2027-12-01,INV-2026-014,150,2026-11-27,PDL...,"first purchase"' >> ~/recto-license-ledger.csv
```

Sổ này là nguồn duy nhất để: nhắc gia hạn, cấp lại khóa sau khi xoay khóa riêng (mục 3), tra cứu khi khách mất khóa.

### Nhắc gia hạn

Mỗi tháng lọc các dòng có `expiry_utc` trong 45 ngày tới và gửi mail gia hạn (mẫu ở mục 7). Đặt lịch nhắc 45 và 14 ngày trước hạn.

### Gia hạn

Gia hạn là **cấp khóa mới** với `--expiry` mới và cùng `--licensee`, `--domain`. Khách thay chuỗi trong cấu hình; khóa cũ cứ để tự hết hạn. Ghi một dòng mới vào sổ (không sửa dòng cũ).

### Đổi tên miền, thêm tên miền

Khóa không sửa được. Cấp khóa mới liệt kê danh sách tên miền đầy đủ (cũ và mới), giữ nguyên `--expiry` của hợp đồng hiện tại (không kéo dài thêm trừ khi khách mua gia hạn). Ghi sổ ghi chú "domain change from <khóa cũ> row".

### Khóa phát triển và staging

Cấp khóa riêng, hạn ngắn (30 đến 90 ngày), liệt kê `localhost`, `127.0.0.1` hoặc tên miền staging. Không gộp `localhost` vào khóa production của khách.

### Thu hồi

Không có cơ chế thu hồi. Nếu khách vi phạm giấy phép, xử lý qua hợp đồng; khóa chỉ ngừng hoạt động khi hết hạn, hoặc khi bạn xoay khóa riêng (mục 3) và khách không được cấp lại.

---

## 3. Khóa riêng bị lộ: quy trình xoay khóa

Nghi ngờ lộ (mất máy, nhầm commit, dán nhầm vào chat) thì coi là **đã lộ**. Hậu quả: ai có khóa riêng cấp được khóa Enterprise vĩnh viễn hợp lệ cho mọi bản phát hành hiện tại.

Các bước (R13: các bước push, tag, publish chỉ làm khi maintainer đồng ý):

1. **Ghi lại** thời điểm phát hiện và phạm vi (ai/cái gì có thể đã thấy khóa). Nếu khóa đã vào git, coi lịch sử là bị lộ vĩnh viễn: việc xóa commit không đủ.
2. **Tạo cặp khóa mới** (file chưa tồn tại, quyền 0600):

   ```bash
   cd pdf-editor-rust-core
   cargo run --features license-signing --bin keygen -- --generate-keypair --out ~/pdf-core-release-v2.key
   ```

   Lệnh in khóa công khai (64 ký tự hex). Sao lưu file mới ngay (mục 1).
3. **Cập nhật khóa công khai trong mã**: dán 32 byte mới vào `RELEASE_PUBKEY` trong `pdf-editor-rust-core/src/license/release_pubkey.rs` (dạng mảng `0x..`), sửa chú thích (hex mới, ngày tạo). Chạy `cargo test license` và bộ gate đầy đủ (mục 4). Commit trong submodule trước, sau đó commit con trỏ ở repo cha (R16).
4. **Cấp lại toàn bộ khóa còn hạn** từ sổ cấp khóa bằng khóa mới (cùng tên miền, cùng hạn), gửi cho từng khách kèm hướng dẫn thay khóa và phiên bản tối thiểu cần nâng cấp.
5. **Phát hành bản mới** của crate và npm (mục 4). Khóa **cũ** vẫn hợp lệ trên các bản đã phát hành trước đây; khóa **mới** chỉ hợp lệ từ bản này trở đi. Vì vậy:
   - nhờ maintainer deprecate các bản npm cũ và yank các bản crate cũ;
   - thông báo khách nâng cấp trước một hạn chót;
   - kiểm tra WASM phát hành chứa khóa công khai mới và không chứa khóa kiểm thử: `cd pdf-editor-rust-core && node scripts/check-license-artifact.mjs ../packages/sdk/pkg/rectopdf_bg.wasm --release` (xem `publish.yml`).
6. **Hủy khóa riêng cũ** sau khi mọi khách đã chuyển (hoặc giữ ở nơi cực kỳ an toàn nếu cần đối chiếu), cập nhật sổ cấp khóa, ghi một `.fix_plan/known-limitations-*.md` entry nếu có tồn đọng.
7. Rà soát nguyên nhân (không để lặp lại).

Nếu **mất** khóa riêng (không lộ, nhưng không còn bản sao): không cấp được khóa mới khớp với bản hiện hành. Thực hiện đúng quy trình trên từ bước 2 (xoay khóa), vì lúc này cũng cần khóa công khai mới.

---

## 4. Quy trình phát hành

Crate Rust và sáu package npm được đánh phiên bản và phát hành **độc lập**, mỗi bên một họ tag. Tag chung `v*` không kích hoạt gì.

| Tag | Phát hành | Phải bằng |
|---|---|---|
| `crate-vX.Y.Z` | crate `rectopdf` lên crates.io | `version` trong `pdf-editor-rust-core/Cargo.toml` |
| `npm-vX.Y.Z` | `@rectopdf/viewer`, `sdk`, `ui-core`, `editor`, `react`, `vue` | `version` trong **cả sáu** `package.json` |

`.github/workflows/publish.yml` sẽ thất bại trước khi publish nếu tag và phiên bản lệch nhau. Sáu package npm dùng chung một phiên bản; `node scripts/check-versions.mjs` (cũng chạy trong CI) kiểm tra việc đó và các khoảng phụ thuộc nội bộ.

### Điều kiện tiên quyết

- Khóa công khai phát hành đã commit (không phải giá trị 0). Nếu còn là giá trị placeholder, cả hai job publish thất bại (`build.rs` và `check-license-artifact.mjs --release`).
- Secrets do **maintainer** nhập vào repo, không ai khác và không agent: `NPM_TOKEN` (quyền publish scope npm), `CARGO_REGISTRY_TOKEN` (crates.io). Không cần secret cho khóa giấy phép.

### Các bước

1. **Tăng phiên bản.**
   - Crate: `version` trong `pdf-editor-rust-core/Cargo.toml` (trước 1.0: thay đổi phá vỡ tăng minor, R10).
   - npm: cùng phiên bản mới ở cả sáu `packages/*/package.json` và các khoảng phụ thuộc nội bộ. Chạy `node scripts/check-versions.mjs`.
2. **Cập nhật changelog**: `pdf-editor-rust-core/CHANGELOG.md` cho crate; ghi chú phát hành cho npm; cập nhật `docs/changelog.md` (R10, R22).
3. **Chạy các gate** (cả tổ hợp không-feature và đủ-feature, R22):

   ```bash
   cd pdf-editor-rust-core
   cargo fmt --check
   cargo clippy -- -D warnings
   cargo clippy --features render,ua,forms,signatures,search,crypto,trust-roots -- -D warnings
   cargo test && cargo test --features render,ua,forms,signatures,search,crypto,trust-roots
   cargo build --target wasm32-unknown-unknown
   cargo audit
   cargo publish --dry-run                      # khi phát hành crate
   cd ../packages/<gói> && npm pack --dry-run   # khi phát hành npm, từng gói
   cd ../.. && npm --prefix docs run docs:check # snippet trong docs còn biên dịch được
   ```

   Không tin báo cáo "test pass" nếu chưa tự chạy lại (R14). Kiểm tra số liệu dung lượng: `make check-size` và cập nhật `docs/guide/wasm-bundle-size.md` nếu thay đổi (R20).
4. **Commit** (submodule trước, rồi con trỏ ở repo cha; chỉ stage đúng file; R16). Chưa push.
5. **Maintainer** push nhánh, rồi tạo tag và push tag (R13):

   ```bash
   git tag crate-v0.3.0 && git push origin crate-v0.3.0   # crate
   git tag npm-v0.2.0   && git push origin npm-v0.2.0     # các package npm
   ```

6. Sau khi CI publish xong: kiểm tra trang npm/crates.io, cài thử từ registry vào một dự án trống (Vite) và chạy ví dụ ở `docs/guide/getting-started.md`.
7. Triển khai lại docs và site nếu số liệu hoặc API đổi (mục 5).


---

## 5. Site sản phẩm recto.lynx-lab.org: WASM demo, build, triển khai

Site sản phẩm (landing `/`, docs `/docs/*`, `/pricing`, `/faq`, `/compare/pdfjs`, web Free `/app`, bản tiếng Việt `/vi/*`) là VitePress trong `docs/`. Nó chạy trên **Cloudflare Pages project `recto`** (custom domain `recto.lynx-lab.org`, CNAME → `recto-c01.pages.dev`), cùng tài khoản Cloudflare với zone `lynx-lab.org`. Trang công ty `lynx-lab.org` (repo BrandingPage, Pages project `brandingpage`, không đụng vào) chỉ có thẻ và link dẫn sang đây. Cấu hình tên, URL, giá, khóa web Free, `QUOTA_URL`, `CONTACT_EMAIL`, `PAYMENT_URL`, `REPO_URL`: `docs/.vitepress/recto.ts`.

### 5.1 Dựng lại WASM cho demo và `/app` (khi engine hoặc editor đổi)

Luôn dựng từ **worktree sạch** (không lẫn WIP của ai), bản **release** (không `LICENSE_TEST`), target dir riêng dưới `~/.cache` (`/tmp` là tmpfs 3,9 GB). Commit nguồn và số đo của lần dựng gần nhất ghi trong `docs/public/demo/README.md`.

1. Worktree: `git worktree add --detach ~/.cache/recto-rel HEAD`, rồi `git -C pdf-editor-rust-core worktree add --detach ~/.cache/recto-rel/pdf-editor-rust-core <commit engine>`.
2. Trong `~/.cache/recto-rel/pdf-editor-rust-core`, với `CARGO_TARGET_DIR=~/.cache/recto-rel-target`: `make wasm-viewer` và `make wasm-sdk-no-js`, sau đó `node scripts/check-license-artifact.mjs pkg/rectopdf_bg.wasm --release` (phải pass: không có khóa test, có khóa release).
3. Editor tự chứa: `cd ~/.cache/recto-rel/packages/editor`, link `node_modules` từ checkout chính, rồi `npm run build:webapp` → `dist-webapp/pdf-editor.js` + `dist-webapp/assets/*.js` (render worker và các module công cụ tải lười: chú thích, biểu mẫu, che giấu).
4. Chép, không sửa nội dung:
   - `packages/viewer/pkg/rectopdf_viewer.js`, `rectopdf_viewer_bg.wasm` → `docs/public/demo/`
   - `pdf-editor-rust-core/pkg/rectopdf.js`, `rectopdf_bg.wasm` và `dist-webapp/pdf-editor.js` → `docs/public/editor/`; toàn bộ `dist-webapp/assets/*.js` → `docs/public/editor/assets/` (xóa chunk cũ; chunk phải nằm ở `assets/` cạnh `pdf-editor.js`; thiếu chunk công cụ thì Annotate/Forms/Redact không mở được).
5. Cập nhật commit nguồn và số đo (raw/brotli) trong `docs/public/demo/README.md`; nếu dung lượng đổi, cập nhật `docs/docs/guide/wasm-bundle-size.md` (R20, chỉ số đo thật).
6. Chạy e2e của site (lệnh ở `HANDOFF-product-site.md`, mục "Build and test"), rồi commit.

### 5.2 Build và triển khai site

```bash
npm --prefix docs run docs:check          # snippet TS + Rust phải xanh
npm --prefix docs run build:pages         # bản production, cho phép index
apps/quota-worker/node_modules/.bin/wrangler pages deploy docs/.vitepress/dist \
  --project-name recto --branch main
node scripts/docs-indexnow.mjs            # báo IndexNow (Bing, Yandex…) các URL trong sitemap
```

- `PREVIEW_NOINDEX=1 npm --prefix docs run build:pages` chỉ dùng cho bản xem thử: nó ghi `_headers` (`X-Robots-Tag: noindex`) và `robots.txt` chặn toàn bộ. **Không** dùng cho bản production.
- `wrangler` đăng nhập bằng OAuth (`wrangler login`, maintainer bấm xác nhận trong trình duyệt). Token OAuth này không có quyền sửa DNS; việc DNS làm trên dashboard.
- `.github/workflows/docs.yml` chỉ build để kiểm tra, không triển khai.
- Kiểm tra sau triển khai: `/`, `/docs/`, `/vi/`, `/app`, `/sitemap.xml`, `/robots.txt`, `/llms.txt` đều 200 và không có header `X-Robots-Tag`; mở `/` và `/app` trong trình duyệt, demo viewer và editor tải được (`data-render-worker="on"`), console không lỗi.
- Bản `.md` của từng trang nằm ngay cạnh (`/docs/guide/getting-started.md`); `llms.txt` và `llms-full.txt` ở gốc site.

### 5.3 Worker hạn mức web Free (`/quota/*`)

`apps/quota-worker` (Worker `recto-quota`, route `recto.lynx-lab.org/quota/*`, KV binding `QUOTA_KV`, `ALLOWED_ORIGINS = https://recto.lynx-lab.org`). Web Free `/app` dùng khóa Pro khóa theo tên miền `recto.lynx-lab.org` và gọi `/quota/claim` trước lần sửa đầu tiên của mỗi file (3 file mỗi ngày theo IP đã băm). Worker lỗi hoặc mất mạng thì **từ chối sửa** (fail-closed).

```bash
cd apps/quota-worker
openssl rand -hex 32 | npx wrangler secret put QUOTA_SALT   # một lần; maintainer tự chạy
npx wrangler deploy                                          # khi mã Worker đổi
curl -s https://recto.lynx-lab.org/quota/health               # {"ok":true}
```

Chưa có `QUOTA_SALT` thì `/quota/claim` trả 500 `misconfigured` và mọi thao tác sửa trên `/app` bị chặn. Khóa web Free hết hạn sau 1 năm: cấp lại bằng `keygen` (mục 1) cho đúng tên miền, thay `FREE_APP_LICENSE_KEY` trong `docs/.vitepress/recto.ts`, build và triển khai lại.

---

## 6. Checklist SEO/GEO hằng tháng

Áp dụng cho `https://recto.lynx-lab.org` (sitemap: `/sitemap.xml`, gồm cả bản `/vi/`).

Mỗi tháng, một lần:

- [ ] **Search Console và Bing Webmaster**: trạng thái lập chỉ mục của `/`, `/docs/`, `/vi/`, `/pricing`; lỗi thu thập; truy vấn hiển thị. Gửi lại `sitemap.xml` nếu có trang mới.
- [ ] **IndexNow**: sau mỗi lần triển khai chạy `node scripts/docs-indexnow.mjs` (cả sitemap) hoặc `node scripts/docs-indexnow.mjs /pricing /docs/...` (chỉ trang đã sửa).
- [ ] **Dữ liệu có cấu trúc**: kiểm tra JSON-LD (TechArticle, HowTo ở công thức mẫu, SoftwareApplication ở trang chủ) bằng công cụ kiểm tra của Google. Cập nhật `LAST_UPDATED`/`dateModified` khi nội dung đổi.
- [ ] **`llms.txt` / `llms-full.txt`** ở gốc site: truy cập được, link `.md` sống, mô tả đúng.
- [ ] **Liên kết gãy**: build docs (VitePress báo dead link khi build) và chạy e2e của landing.
- [ ] **Số liệu và tuyên bố (R20)**: đo lại dung lượng nếu engine đổi; rà soát mọi so sánh với sản phẩm khác (chỉ giữ cái đã có trong báo cáo cạnh tranh đã kiểm chứng); cập nhật `.fix_plan/known-limitations-*.md` và mục "Giới hạn hiện tại" trong `docs/guide/pdf-editor.md` khi tính năng thay đổi.
- [ ] **GEO (công cụ trả lời AI)**: hỏi một bộ câu cố định (tiếng Anh và tiếng Việt) trên vài công cụ, ví dụ "client-side PDF SDK WebAssembly", "Rust PDF editor in the browser", "PDF editor web component"; ghi lại Recto có được nhắc/trích dẫn không, nguồn nào được trích, nội dung có đúng không. Sai thì sửa nguồn (FAQ, trang chủ), không "tranh luận" với công cụ.
- [ ] **FAQ**: thêm câu hỏi mới từ email hỗ trợ và truy vấn tìm kiếm; câu trả lời bắt đầu bằng câu trả lời trực tiếp.
- [ ] **Changelog và phiên bản**: trang changelog khớp bản phát hành; ngày "cập nhật" đúng.
- [ ] **Hiệu năng trang**: Lighthouse/Core Web Vitals của `/`, `/app` và một trang docs (WASM chỉ tải khi cần).
- [ ] **Bài đăng bên ngoài** (HN, Reddit, mạng xã hội, thư mục công cụ): chỉ khi maintainer đồng ý từng bài (R13); chỉ dùng sự kiện có trong báo cáo đã kiểm chứng (R20).

---

## 7. Thanh toán

### Các lựa chọn

| Lựa chọn | Ưu | Nhược / việc phải tự làm |
|---|---|---|
| **LemonSqueezy / Paddle** (Merchant of Record) | Họ bán thay bạn, **tự xử lý thuế bán hàng/VAT** theo từng nước, xuất hóa đơn cho khách, có sẵn trang thanh toán và webhook | Phí cao hơn cổng thuần; bạn nhận tiền từ họ theo kỳ; quy định về giao khóa tự động: cần webhook hoặc làm thủ công. Kiểm tra bảng phí hiện hành trước khi chọn |
| **Stripe** | Linh hoạt, nhiều phương thức thanh toán, API tốt | Bạn là người bán: **tự lo thuế/VAT** (có thể dùng Stripe Tax, tính phí riêng), hóa đơn, hoàn tiền. Cần pháp nhân phù hợp |
| **Chuyển khoản ngân hàng** | Không phí cổng, phù hợp khách doanh nghiệp (Enterprise) và khách Việt Nam | Thủ công: hóa đơn, đối soát, cấp khóa. Hóa đơn điện tử/VAT theo quy định Việt Nam: hỏi kế toán |

Chưa quyết định. Cho đến khi chọn, trên site nút "Mua Pro" mở form liên hệ (`PAYMENT_URL` rỗng trong `docs/.vitepress/recto.ts`; khi `CONTACT_EMAIL` cũng rỗng, nút dẫn tới `https://lynx-lab.org/#contact`); đặt URL khi có cổng thanh toán.

### Quy trình thủ công hiện tại

**Liên hệ → hóa đơn → chuyển khoản → cấp khóa → gửi email.**

1. **Liên hệ**: khách gửi form hoặc email. Thu thập: tên công ty/người dùng (sẽ là `--licensee`), email nhận khóa, **danh sách tên miền production** (và staging, `localhost` nếu cần khóa dev), gói (Pro hoặc Enterprise), số năm.
2. **Báo giá và hóa đơn**: Pro $150 mỗi năm; Enterprise theo thỏa thuận. Lập hóa đơn/proforma theo quy định thuế áp dụng cho bạn (hỏi kế toán). Ghi mã hóa đơn.
3. **Chuyển khoản**: khách chuyển tiền; bạn xác nhận **tiền đã về tài khoản** (không dựa vào ảnh chụp màn hình).
4. **Cấp khóa**: dùng `keygen` (mục 1) với `--tier`, `--licensee`, `--expiry` (ngày thanh toán + 1 năm, nhớ quy tắc 0 giờ UTC), `--domain`. Kiểm tra khóa (mục 1).
5. **Gửi email** cho khách (mẫu bên dưới), kèm khóa trong nội dung hoặc file đính kèm văn bản. Không gửi khóa riêng, không gửi qua kênh công khai.
6. **Ghi sổ** (mục 2) và đặt nhắc gia hạn 45 ngày trước hạn.

### Mẫu email gửi khóa (tiếng Việt)

> Chủ đề: Khóa giấy phép Recto Pro cho <công ty>
>
> Chào <tên>,
>
> Cảm ơn bạn đã mua Recto Pro. Khóa giấy phép của bạn:
>
> `<KHÓA>`
>
> - Gói: Pro, hiệu lực đến hết ngày <ngày hết hạn trừ 1 ngày>
> - Tên miền: <danh sách>
>
> Cách dùng: `<pdf-editor src="/file.pdf" license-key="<KHÓA>"></pdf-editor>`. Hướng dẫn đầy đủ và bảng mã lỗi: https://recto.lynx-lab.org/vi/docs/guide/licensing. Khóa được kiểm tra ngoại tuyến trong trình duyệt, không gửi dữ liệu nào về máy chủ của chúng tôi.
>
> Nếu bạn đổi tên miền, cần khóa cho `localhost`, hoặc cần gia hạn, hãy trả lời email này. Chúng tôi sẽ nhắc bạn trước khi khóa hết hạn.
>
> Trân trọng, LynxLabVN

(Bản tiếng Anh: giữ cấu trúc tương tự, link tới `https://recto.lynx-lab.org/docs/guide/licensing`.)

### Mẫu email nhắc gia hạn

> Khóa Recto của <công ty> sẽ hết hạn vào <ngày>. Gia hạn bằng cách trả lời email này; sau khi thanh toán chúng tôi gửi khóa mới (thay chuỗi `license-key` trong cấu hình). Sau ngày hết hạn, Recto tiếp tục chạy ở gói Free: file lưu ra có dấu mờ dùng thử.

---

## 8. Phụ lục: vị trí các thứ

| Thứ | Vị trí |
|---|---|
| Khóa riêng phát hành (không commit, sao lưu) | `~/pdf-core-release.key` |
| Khóa công khai trong mã | `pdf-editor-rust-core/src/license/release_pubkey.rs` |
| Công cụ cấp khóa | `pdf-editor-rust-core/src/bin/keygen.rs` (`--features license-signing`) |
| Sổ cấp khóa | `~/recto-license-ledger.csv` (ngoài repo) |
| Cấu hình tên, URL, giá của docs | `docs/.vitepress/recto.ts` |
| Docs công khai | `docs/` (build ra `docs/.vitepress/dist`) |
| Kiểm tra snippet docs | `npm --prefix docs run docs:check` (CI nên gọi lệnh này) |
| Site sản phẩm, demo WASM, web Free | `docs/` (`docs/public/demo/`, `docs/public/editor/`), Cloudflare Pages project `recto` |\n| Worker hạn mức web Free | `apps/quota-worker/` (Worker `recto-quota`) |
| Giới hạn đã biết | `.fix_plan/known-limitations-*.md` |
| Workflow phát hành | `.github/workflows/publish.yml` |

**Không làm** (trừ khi maintainer cho phép từng việc): push, tạo tag, publish, đăng bài công khai, đổi cài đặt repo; commit khóa riêng; nhập token/mật khẩu thay maintainer; công bố số đo hoặc so sánh chưa kiểm chứng.
