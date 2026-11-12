# KẾ HOẠCH 90 NGÀY — GO-TO-MARKET CHO `pdf-core`

**Ngày:** 2026-11-10
**Phạm vi:** Biến `pdf-core` (Rust PDF engine) thành sản phẩm có khách hàng thật — trong 13 tuần.
**Cơ sở:** `docs/status-report-2026-11-07.md` (tình trạng code) + `.doc/market-analysis-pdf-niche-2026-11-10.md` mục 8–9 (cơ chế đối thủ, benchmark doanh thu).
**Repo:** github.com/D144679076-cmd/RustPDF-SDK · Engine: `pdf-editor-rust-core` (`pdf-core` v0.2.0) · JS SDK: `@pdf-core/sdk` v0.1.0 · License: **ELv2**

![Gantt 90 ngày](charts/10-ke-hoach-90-ngay.png)

---

## 1. MỤC TIÊU & 3 CỔNG QUYẾT ĐỊNH

| | Thời điểm | PASS | FAIL |
|---|---|---|---|
| **Gate A** | Cuối W4 | Docs live + crates.io/npm publish + CI xanh + analytics có data | Dừng mọi marketing, sửa kỹ thuật trước |
| **Gate B** | Cuối W8 | ≥1.000 visitor/tuần + ≥100 email + ≥50 GitHub star mới | Đổi hook positioning, test lại 2 tuần |
| **Gate C** | Cuối W13 | ≥3 demo call hoặc ≥1 LOI/khách thử | Chuyển mạnh B2B hoặc thu hẹp segment (fintech/legal) |

**Mục tiêu doanh thu neo** (từ benchmark mục 9 báo cáo): W13 = 1 LOI · tháng 6 = $10K ARR (10 khách × $990) · tháng 12–24 = $100K ARR.

---

## 2. HIỆN TRẠNG — ĐIỂM XUẤT PHÁT CỤ THỂ

### 2.1. Đã có (chỉ cần khai thác)

| Tài sản | Đường dẫn thật | Việc cần làm |
|---|---|---|
| Engine 53k LOC, **828 test pass**, Phase 4+ | `pdf-editor-rust-core/src/*` | Giữ CI xanh |
| WASM bridge ~101 `wasm_bindgen` fn | `pdf-editor-rust-core/src/wasm/*` | Build artifact (xem S1) |
| JS SDK code-complete | `packages/sdk/` (`@pdf-core/sdk` 0.1.0) | Publish npm |
| Docs VitePress đã có nội dung | `docs/index.md`, `docs/guide/` (5 bài), `docs/recipes/` (8 bài), `docs/api/` (3 bài), `docs/frameworks/` (4 bài) | Deploy + SEO on-page |
| License + watermark module | `src/license/*` | Dùng cho tier Pro |
| REST server axum 16+ endpoint | `src/server/*` | Dùng cho tier Enterprise |
| Benchmark | `pdf-editor-rust-core/benches/render_bench.rs` | Làm nội dung blog #1 |
| Clients Python/.NET/Java | `clients/` | Mention trong docs |
| Phase docs đã lên kế hoạch | `phase/sdk-phase0-npm-publish.md`, `phase1-licensing.md`, `phase3-rest-api.md` | Đọc + làm đúng |

### 2.2. Chưa có (phải xây trong 90 ngày)

1. **P2 blocker:** `--all-features` không compile, wasm test crate broken, wasm32 target chưa verify → S1 sửa.
2. Chưa deploy docs, chưa có domain, analytics, Search Console, email capture.
3. Chưa publish crates.io / npm.
4. Chưa có pricing page, trial key, comparison page, blog, launch nào.

---

## 3. THÔNG ĐIỆP (dùng lại mọi nơi)

- **Tagline:** *"The PDF engine that runs where your users are — the browser."*
- **3 bullet:**
  1. Pure-Rust, compiles to WASM — render/edit/sign PDFs **100% client-side, no server round-trip, no upload**.
  2. Full engine: parse → render → edit → forms → AES-256 → digital signatures, 828 tests, PDF 1.0–2.0.
  3. ELv2 free for self-host; commercial license from **$999/year** (vs Apryse $1,500 entry, iText custom).
- **Khác biệt so với đối thủ (dùng ở comparison pages):**
  - vs **pdf.js**: pdf.js chỉ xem/render (JS, ~1MB+ bundle) — pdf-core thêm edit/sign/forms + benchmark nhanh hơn (chứng minh bằng `render_bench`).
  - vs **iText/Apryse**: họ server-side Java/.NET, giá $1,500+, không có WASM-native — pdf-core chạy trong browser, giá <$1K.
  - vs **PSPDFKit/Nutrient**: họ custom quote — pdf-core giá niêm yết công khai.

---

## 4. DANH SÁCH TRANG ĐÍNH CỤ THỂ (15 trang — 1 trang = 1 intent)

| # | URL | Từ khóa mục tiêu | H1 đề xuất | Nguồn nội dung sẵn có |
|---|---|---|---|---|
| 1 | `/` (landing) | rust pdf library | PDF Engine in Rust for Web & Server | README + §3 |
| 2 | `/why-rust` | pdf library rust | Why a Rust PDF Engine Beats Java/JS in the Browser | mới viết |
| 3 | `/demo/markdown` | pdf to markdown | PDF to Markdown — Runs in Your Browser, No Upload | **lead magnet** (§5) |
| 4 | `/recipes/export-text/` | extract text from pdf rust | Extract Text from a PDF in Rust | `docs/recipes/export-text.md` |
| 5 | `/recipes/open-and-render/` | render pdf in browser | Render a PDF Page in the Browser (WASM) | `docs/recipes/open-and-render.md` |
| 6 | `/recipes/fill-a-form/` | fill pdf form javascript | Fill PDF Forms Programmatically | `docs/recipes/fill-a-form.md` |
| 7 | `/recipes/merge-documents/` | merge pdf rust | Merge PDFs in Rust | `docs/recipes/merge-documents.md` |
| 8 | `/recipes/redact-content/` | redact pdf | Forensic-Safe PDF Redaction | `docs/recipes/redact-content.md` |
| 9 | `/recipes/watermark/` | watermark pdf api | Add Watermarks to PDFs | `docs/recipes/watermark.md` |
| 10 | `/compare/pdfjs` | pdf.js alternative | pdf.js Alternative: Rust + WASM (Benchmark Inside) | mới + `render_bench` |
| 11 | `/compare/itext` | itext alternative | iText Alternative — Open License, Web-Native | mới |
| 12 | `/compare/pspdfkit` | pspdfkit alternative | PSPDFKit Alternative with Public Pricing | mới |
| 13 | `/compare/pdftron` | pdftron alternative | PDFTron/AprYse Alternative from $999/yr | mới |
| 14 | `/pricing` | pdf sdk commercial license | Simple Pricing: Free Self-Host, Pro $999/yr | §9 |
| 15 | `/blog/*` | (10 tiêu đề ở §7) | — | mới |

**On-page checklist mỗi trang:** title tag ≤60 ký tự có từ khóa · H1 duy nhất · meta description ≤155 · 1 FAQ block (FAQPage schema) · internal link ≥2 · ảnh có alt.

---

## 5. LEAD MAGNET — DEMO `PDF → Markdown` (spec cụ thể)

| Hạng mục | Quyết định |
|---|---|
| URL | `https://<domain>/demo/markdown` (đề xuất mua **pdfcore.dev** hoặc **pdf-core.dev**, ~$10–15/năm) |
| Flow | Kéo-thả file → xử lý **trong browser qua WASM** (không upload) → hiện preview Markdown → nút *Copy* / *Download .md* / *Try with sample PDF* |
| Code | Dùng sẵn `src/text/extractor.rs` + `src/text/layout.rs` + WASM bindgen; bundle qua `wasm-pack build --target web` |
| Giới hạn free | ≤10 MB/file, ≤50 trang — quá limit → hiện *"Pro: unlimited — $999/yr"* (freemium theo cơ chế iLovePDF) |
| Thu email | Trước khi Download: *"Email me the .md + a PDF→Markdown cheat sheet"* (Buttondown free tier <500 subs) |
| Anti-friction | Copy KHÔNG cần email (giữ 0-friction như ChatPDF [35]); chỉ Download + cheat sheet mới bắt email |
| Đo | GA4/Umami event: `drop_file`, `convert_success`, `email_capture`, `upgrade_click` |

---

## 6. LỘ TRÌNH TUẦN-BY-TUẦN (checklist việc cụ thể)

> **Nhân sự giả định:** 1 dev solo, 40h/tuần → 20h code · 10h content · 10h outreach. Solo bán thời gian: chia đôi mọi thứ, kéo dài cổng.

### W1 — Nền tảng kỹ thuật
- [ ] Fix P2: `cargo build --target wasm32-unknown-unknown --all-features` xanh (cài target: `rustup target add wasm32-unknown-unknown`)
- [ ] Sửa wasm test crate; `cargo test` 828 pass giữ nguyên
- [ ] CI GitHub Actions: fmt + clippy + test + wasm build (3 job)
- [ ] Mua domain (~$12) + nối Cloudflare Pages vào `docs/`
- [ ] Cài Umami/GA4 + tạo Search Console property
- **Xong =** site docs live tại domain, CI badge xanh trên README

### W2 — Publish & positioning
- [ ] `cargo publish` `pdf-core` 0.2.0 (theo `phase/sdk-phase0-npm-publish.md`)
- [ ] `npm publish` `@pdf-core/sdk` 0.1.0 (npm token + `npm pack --dry-run` trước)
- [ ] Viết landing `/` theo §3 (hero + 3 bullet + 2 code snippet + badge crates.io/npm)
- [ ] README thêm: quickstart 10 dòng, badge crates.io/npm/CI, link docs
- [ ] Submit sitemap `domain/sitemap.xml` vào Search Console
- **Xong =** `cargo add pdf-core` và `npm i @pdf-core/sdk` chạy được từ registry thật

### W3 — Programmatic SEO (1/2)
- [ ] Tối ưu 8 trang recipes: title/meta/H1/FAQ theo §4 (mỗi trang ~1h)
- [ ] Tối ưu 4 trang frameworks (React/Vue/Next/Vanilla) — mỗi trang có 1 code sandbox
- [ ] Viết trang `/why-rust`
- **Xong =** 13 trang có on-page checklist đủ

### W4 — Programmatic SEO (2/2) → **GATE A**
- [ ] 2 comparison đầu: `/compare/pdfjs` (kèm benchmark số), `/compare/itext`
- [ ] Verification: `site:<domain>` ≥10 trang indexed
- [ ] Rà lại toàn bộ internal link
- **GATE A review (cuối W4):** site live ✓ · crates.io + npm publish ✓ · CI xanh ✓ · Search Console có impressions ✓ → pass; nếu thiếu → **không sang W5 marketing, sửa nốt**

### W5 — Lead magnet (1/2)
- [ ] Build `wasm-pack build --target web` → bundle demo PDF→Markdown
- [ ] UI demo: drop zone + preview + 3 nút (spec §5)
- [ ] Nối Buttondown form + event tracking
- **Xong =** demo chạy local, convert file thật

### W6 — Lead magnet (2/2) + content #1
- [ ] Deploy demo lên `/demo/markdown` (public)
- [ ] Blog #1: *"Render PDFs in the Browser: Rust + WASM vs pdf.js (with benchmarks)"* — số liệu từ `render_bench.rs`
- [ ] Cài email capture ở docs + demo
- **Xong =** 1 demo public + 1 blog live + waitlist bật

### W7 — Launch (1/2)
- [ ] Sản xuất assets Product Hunt: logo 240×240, 5 screenshot, video demo 60s (quay demo + text overlay)
- [ ] Viết copy PH (§8) + trả lời sẵn 10 comment hỏi
- [ ] Submit trước lên **BetaList** + **GitHub Trending** checklist (repo description ≤350 ký tự có keyword)
- [ ] Blog #2: *"PDF to Markdown in the Browser — No Upload Required"* (kèm link demo)

### W8 — Launch (2/2) → **GATE B**
- [ ] **Đăng Product Hunt** thứ Ba W8, 00:01 PST
- [ ] Show HN: *"Show HN: pdf-core – a Rust PDF engine that compiles to WASM (828 tests)"*
- [ ] r/rust, r/webassembly, Dev.to, Lobsters, Rust forum, Hacker News "Who is hiring" comment
- [ ] Nhắn 20 dev quen/star repo trước để upvote giờ đầu
- **GATE B review (cuối W8):** ≥1.000 visitor/tuần · ≥100 email · ≥50 star mới → pass. FAIL → đổi hook (test "pdf editor" vs "pdf engine" vs "pdf.js alternative" bằng 2 landing A/B trong 2 tuần), **không** viết thêm content dàn trải

### W9 — Content engine (1/2)
- [ ] Blog #3–4: *"How to Extract Text from a PDF in Rust"*, *"Embed a PDF Editor in Your React App"*
- [ ] PR `awesome-rust`, `awesome-wasm`, `rust-pdf` lists (3 PR)
- [ ] Bắt đầu outbound nhẹ: 10 contact/tuần (từ W9, tăng dần)

### W10 — Content engine (2/2) + B2B mở màn
- [ ] Blog #5–6: *"iText vs pdf-core: Licensing, Speed, Web Support"*, *"Self-Hosted PDF API in 10 Minutes"* (dùng REST server sẵn)
- [ ] 2 comparison còn lại: `/compare/pspdfkit`, `/compare/pdftron`
- [ ] **Outbound chính thức: 50 contact/tuần** (template §10)
- [ ] Soạn webinar #1 (slide 15 trang, demo 15 phút)

### W11 — Monetization
- [ ] **Pricing page** live (3 tầng — số tiền ở §9)
- [ ] Trang *"License explained"*: ELv2 vs commercial, FAQ 10 câu
- [ ] **Trial key generator** (form email → key thử 14 ngày, mô phỏng dev.apryse.com) — nối license module
- [ ] Blog #7–8

### W12 — Webinar
- [ ] **Webinar #1** gated: *"Embed a full PDF Editor in Your App in 30 min"* — đăng Eventbrite/LinkedIn Events, thu email đăng ký
- [ ] Replay + clip 3 phút đăng LinkedIn/YouTube
- [ ] Blog #9–10 + outbound 50 contact

### W13 — Đóng vòng → **GATE C**
- [ ] Tổng hợp KPI (bảng §11), review toàn bộ funnel
- [ ] Outbound cuối: 50 contact + follow-up toàn bộ list cũ
- [ ] Quyết định: **GATE C** ≥3 demo call hoặc ≥1 LOI?
- [ ] Nếu pass → lên kế hoạch W14+: bản địa hóa EN→JA/DE/VI (Smallpdf +60% SEO [33]) + reseller/affiliate (PDF.co [16])
- [ ] Nếu fail → chọn: (a) chuyển mạnh B2B outbound, hoặc (b) thu hẹp segment fintech/legal VN — quyết định trong 3 ngày, không chần

---

## 7. DANH SÁCH 10 BÀI BLOG (tiêu đề + angle cụ thể)

| # | Tiêu đề | Angle / CTA |
|---|---|---|
| 1 | Render PDFs in the Browser: Rust + WASM vs pdf.js | Số liệu `render_bench` → CTA demo |
| 2 | PDF to Markdown in the Browser — No Upload Required | CTA: dùng demo, để email |
| 3 | How to Extract Text from a PDF in Rust (2026) | CTA: `cargo add pdf-core` |
| 4 | Embed a PDF Editor in Your React App | CTA: `npm i @pdf-core/sdk` |
| 5 | pdf.js Alternative: When to Choose a Rust Engine | CTA: `/compare/pdfjs` |
| 6 | Fill PDF Forms Programmatically with Rust | CTA: recipe `/recipes/fill-a-form/` |
| 7 | Redact PDFs Safely: A Forensic-Safe Approach | CTA: recipe redact (SEO ngành luật) |
| 8 | AES-256 PDF Encryption in Rust | CTA: docs crypto |
| 9 | iText vs pdf-core: Licensing, Speed, Web Support | CTA: `/pricing` |
| 10 | Self-Hosted PDF API with Docker in 10 Minutes | CTA: Enterprise tier |

*Batch viết: 1 tháng/lần (5 bài/ngày × 2 ngày), tránh burnout — bài #1 viết trong W6 vì cần số benchmark thật.*

---

## 8. LAUNCH KIT (copy dán được ngay)

- **Product Hunt:**
  - Tagline (60 ký tự): `pdf-core — The Rust PDF engine that runs in your browser`
  - Mô tả: `Parse, render, edit, sign & fill PDFs — 100% in the browser via WASM. No server. No upload. 828 tests. ELv2 free self-host, commercial from $999/yr.`
  - Maker comment: câu chuyện 1 dòng *"Rust rewrite of a PDF engine, 53k LOC, we benchmark vs pdf.js — numbers in the first comment."*
- **Show HN title:** `Show HN: pdf-core – Rust PDF engine compiled to WASM (render/edit/sign in-browser)`
- **Repo description (GitHub, ≤350 ký tự):** `A fast, WASM-compatible PDF engine in Rust. Parse, render, edit, sign & fill forms — in the browser or on the server. 828 tests. ELv2.`
- **Địa chỉ submit:** producthunt.com/ship/new · news.ycombinator.com/submit · lobste.rs/submit · dev.to/new · r/rust · r/webassembly · users.rust-lang.org · github.com/rust-lang/rust/discussions (W4/W8 thread)
- **Thời điểm:** PH thứ Ba 00:01 PST · HN thứ Ba 10:00–12:00 EST (giờ vàng US)

---

## 9. PRICING (đề xuất — chỉnh sau khi có data)

| Tầng | Giá | Được gì | Mục tiêu |
|---|---|---|---|
| **Community** | **$0** (ELv2) | Full engine self-host, docs, community support | Adoption — học theo iText AGPL funnel [13] |
| **Pro** | **$999/năm/dev** | Commercial license (đóng proprietary được), email support, watermark module, không giới hạn | 10 khách = $10K ARR (mục tiêu tháng 6) |
| **Enterprise** | **$4.999+/năm** | REST API server + SLA + onboarding + ưu tiên feature | Vài khách = phần lớn doanh thu (mô hình Apryse) |

*So sánh dùng trong sales: Apryse entry $1,500 [12] · iText custom [13] · Nutrient custom [15] — pdf-core niêm yết công khai = lợi thế minh bạch.*

---

## 10. OUTBOUND — KẾ HOẠCH CỤ THỂ

- **ICP:** CTO/Head of Eng tại SaaS fintech, legal-tech, edtech (10–200 người) đang dùng pdf.js/pdfbox và cần edit/sign/thuật toán chạy client-side.
- **Tìm đâu:** GitHub topic `pdf` + `pdfjs` (xem ai contribute/integrate) · LinkedIn search `"CTO" OR "Head of Engineering" + fintech` · HN Who is Hiring · conferenreces (JSConf, RustConf attendee lists).
- **Template email (gửi từ email cá nhân, không mail merge):**

```
Subject: <Company> + PDF rendering — browser-side, no server round-trip

Hi <Name>,

Saw <Company> handles <PDF feature: e-sign / forms / viewer>. Most teams
route every page through a server for that.

pdf-core (github.com/D144679076-cmd/RustPDF-SDK) runs the full pipeline
in-browser via WASM — render, edit, sign, AES-256 — no upload, no round-trip.
828 tests, ELv2 free self-host.

2-min demo: <domain>/demo/markdown

Worth a 15-min call next week? Either way, star the repo if the tech
interests you: <github link>

– <tên>
```

- **Tần suất:** W9: 10/tuần · W10–W13: **50/tuần** · follow-up sau 5 ngày (1 lần, không spam).
- **Tracking:** Google Sheet: Tên · Company · Email date · Reply? · Call date · Next step. Mục tiêu W13: **200 đã gửi → 10 reply (5%) → 3 call (1,5%) → 1 LOI**.

---

## 11. KPI DASHBOARD (cập nhật hàng tuần — giữ ngay trên file này)

| Tuần | Mốc phải đạt | Số thật | ✅/❌ |
|---|---|---|---|
| W2 | Docs live + crates.io + npm publish | | |
| W4 | ≥10 trang indexed + 2 package + CI xanh (**Gate A**) | | |
| W6 | Demo public + blog #1 + ≥50 email | | |
| W8 | Launch 6 kênh + ≥1.000 visitor/tuần + ≥50 star (**Gate B**) | | |
| W10 | ≥5 keyword top-10 + ≥150 email | | |
| W13 | 3.000 visitor/tháng + 300 email + ≥3 demo call/1 LOI (**Gate C**) | | |

**Công thức theo dõi:** `Visitor → Email` (mục tiêu 3–5%) · `Email → Call` (B2B: 2–5%) · `Call → Paid` (10–20%). Nếu email/visitor < 2% → đổi CTA/lead magnet trước khi đổ thêm traffic.

**Ngân sách:** $0 (docs, analytics, email, PH/HN) + $12 domain + tùy chọn $100–300 ads test **chỉ sau Gate B**. Tổng 90 ngày: **$0–350**.

---

## 12. RỦI RO & XỬ LÝ (rút gọn)

| Rủi ro | Xử lý |
|---|---|
| P2 (wasm build fail) chưa fix | **W1 làm trước** — không có ngoại lệ |
| SEO chậm 3–6 tháng | Không kỳ vọng traffic ở W13; bù bằng launch spike (W8) + outbound (W9–13) |
| PH flop <100 upvote | Mục tiêu PH = backlink + feedback, không phải traffic — không bỏ kênh |
| ELv2 khó hiểu | Trang *License explained* + giá niêm yết ngay từ W11 |
| Trùng pdf.js | Benchmark blog dùng `render_bench` chứng minh bằng số |
| Burnout content | Batch 1 tháng/lần; recipes sẵn có để spin-off |
| Luật license (iText từng kiện [14b]) | Không fork code AGPL; ELv2 độc lập, điều khoản rõ trên README |

---

**Nguồn tham chiếu:** kế hoạch rút từ `.doc/market-analysis-pdf-niche-2026-11-10.md` mục 8.7 (cơ chế đối thủ [31][33][35][36], benchmark doanh thu mục 9) + `docs/status-report-2026-11-07.md`. Chart: `charts/10-ke-hoach-90-ngay.png` (bản sao trong PLAN/).
