/** All product-page strings, English and Vietnamese. Technical terms stay in English in the Vietnamese copy. */
export type Lang = 'en' | 'vi';

export interface Strings {
  nav: { docs: string; demo: string; pricing: string; limits: string; faq: string; open: string; other: string; product: string };
  hero: { eyebrow: string; h1: string; lead: string; copy: string; copied: string; docs: string; small: string; cap: string; docTitle: string; caption: string; chipSigned: string; chipRedact: string; body: string[] };
  facts: { rust: string; browsers: string; viewer: string; sdk: string; license: string; note: string; brotli: string };
  what: { h: string; cap: string; how: string; tier: string; rows: [string, string, string][] };
  tabs: { h: string; text: string; links: [string, string][]; label: string };
  demo: {
    h: string; lead: string; label: string; drop: string; or: string; pick: string; sample: string; credit: string; privacy: string;
    tabViewer: string; tabEditor: string; loadingEngine: string; loadingEditor: string; ready: string; prev: string; next: string; page: string; of: string;
    search: string; go: string; hits: string; onPage: string; noHits: string; text: string; textEmpty: string; canvas: string;
    errNotPdf: string; errEncrypted: string; errEngine: string; errGeneric: string; editorHint: string; editorFail: string; rendering: string;
    compiling: string; opening: string; searching: string; extracting: string; retry: string; fetching: string; saving: string; cancel: string;
  };
  pricing: { h: string; lead: string; free: string; pro: string; ent: string; perYear: string; entPrice: string; freeList: string[]; proList: string[]; entList: string[]; freeCta: string; proCta: string; entCta: string; note: string; mailSubjectPro: string; mailSubjectEnt: string; formNote: string };
  limits: { h: string; items: string[]; foot: string };
  faq: { h: string; items: [string, string][] };
  footer: { by: string; docs: string; pricing: string; license: string; contact: string; updated: string; credit: string };
  app: { h: string; intro: string; limitNote: string; notConfiguredTitle: string; notConfiguredText: string; limitTitle: string; limitText: string; proText: string; getPro: string; unavailable: string; unavailableText: string; left: string; leftOne: string; loading: string; loadError: string; privacy: string; label: string; offline: string };
  compare: { h: string; lead: string; cols: [string, string, string]; rows: [string, string, string][]; foot: string };
}

export const en: Strings = {
  nav: { docs: 'Docs', demo: 'Demo', pricing: 'Pricing', limits: 'Limits', faq: 'FAQ', open: 'Open the free editor', other: 'Tiếng Việt', product: 'Product' },
  hero: {
    eyebrow: 'PDF SDK · Rust → WebAssembly · by LynxLabVN',
    h1: 'Edit PDFs in the browser. The file never leaves the device.',
    lead: "Recto is a PDF engine written in Rust and compiled to WebAssembly. Your web app can view, search, edit text in place, sign and redact PDFs on the user's machine — no upload, no server per document.",
    copy: 'Copy', copied: 'Copied', docs: 'Read the docs',
    small: 'Free tier for viewing and search. Editing from $150 per developer per year.',
    cap: 'hop-dong-thue-nha.pdf · page 1 of 4', docTitle: 'Hợp đồng thuê nhà',
    body: ['Bên A cho Bên B thuê căn hộ tại Quận 3 với thời hạn', 'tháng, giá thuê', 'triệu đồng mỗi tháng. Số CCCD của Bên B:'],
    chipSigned: 'Signed · PAdES B-LT · integrity OK', chipRedact: '1 redaction applied',
    caption: 'An edited word, a search hit, a true redaction (the text is removed, not covered) and a verified signature — all done client-side.',
  },
  facts: { rust: 'Rust tests', browsers: 'Browsers tested', viewer: 'Viewer download', sdk: 'Full SDK', license: 'License', note: 'Sizes measured 2026-11-28 on the published builds.', brotli: 'brotli' },
  what: {
    h: 'What it does', cap: 'Capability', how: 'How it works', tier: 'Tier',
    rows: [
      ['View and search', 'Render pages, extract text, search plain text and regular expressions, with accent-insensitive matching for Vietnamese.', 'Free'],
      ['Edit text in place', 'Click a word on the page and type. The content stream is rewritten, no overlay. Saved files carry no watermark.', 'Pro'],
      ['Redaction', 'Removes the text and image data under the mark from the file; it does not paint a box over it.', 'Pro'],
      ['Forms, annotations, merge', 'Fill AcroForm fields, add highlights and notes, merge and split documents.', 'Pro'],
      ['Digital signatures', 'PAdES B-B to B-LTA: sign, timestamp, add revocation data, and verify.', 'Enterprise'],
      ['PDF/A, PDF/UA, encryption', 'Convert to PDF/A, generate tagged PDF/UA, encrypt on save.', 'Enterprise'],
    ],
  },
  tabs: {
    h: 'Ten lines to an editor',
    text: 'Install the package, drop in the element, point it at a PDF. The same engine is available as a Rust crate for servers.',
    links: [['/docs/guide/getting-started', 'Getting started in 5 minutes'], ['/docs/guide/pdf-editor', '<pdf-editor> guide'], ['/docs/frameworks/react', 'React and Vue wrappers'], ['/docs/guide/rust', 'Rust crate'], ['/docs/guide/licensing', 'Licensing']],
    label: 'Code examples',
  },
  demo: {
    h: 'Try it on your own file',
    lead: 'Open a PDF here. It is read by WebAssembly in this tab and is not uploaded anywhere.',
    label: 'Demo', drop: 'Drop a PDF here', or: 'or', pick: 'Choose a PDF', sample: 'Use a sample (Vietnamese Wikipedia)',
    credit: 'Sample: Vietnamese Wikipedia, article "Tiếng Việt" (vi.wikipedia.org), © Wikipedia contributors, CC BY-SA 4.0.',
    privacy: 'Your file stays on this device.',
    tabViewer: 'Viewer (3 MB)', tabEditor: 'Editor',
    loadingEngine: 'Loading the viewer engine (3.2 MB, once)…', loadingEditor: 'Loading the editor (about 7 MB, once)…', ready: 'Engine ready', rendering: 'Rendering…',
    prev: 'Previous page', next: 'Next page', page: 'Page', of: 'of', search: 'Search in document', go: 'Search', hits: 'hits', onPage: 'on this page', noHits: 'No matches', text: 'Extracted text of this page', textEmpty: '(no text on this page)', canvas: 'Rendered PDF page',
    errNotPdf: "That file doesn't look like a PDF. Choose a .pdf file.",
    errEncrypted: 'This PDF is password-protected. The read-only viewer cannot open it; the full SDK and the editor can.',
    errEngine: "Couldn't load the viewer engine. Check your connection and try again.",
    errGeneric: "Couldn't open that file. It may be damaged or not a supported PDF.",
    editorHint: 'The real <pdf-editor> in Free mode: view, search, thumbnails, open and save.',
    editorFail: "Couldn't load the editor. Check your connection and try again.",
    compiling: 'Compiling the engine…', opening: 'Opening the file…', searching: 'Searching… {n} pages', extracting: 'Extracting text…', retry: 'Try again', fetching: 'Fetching the sample…', saving: 'Saving…', cancel: 'Cancel',
  },
  pricing: {
    h: 'Pricing', lead: 'Three tiers. A key unlocks features offline; nothing phones home.',
    free: 'Free', pro: 'Pro', ent: 'Enterprise', perYear: '/ developer / year', entPrice: 'Talk to us',
    freeList: ['View, render, extract text, search', 'Open password-protected files you know the password for', 'Saved files carry a trial watermark', 'Elastic License 2.0'],
    proList: ['Everything in Free', 'In-place text editing, redaction, forms, annotations, merge, watermark', 'No watermark on saved files', 'Domain-locked key, verified offline'],
    entList: ['Everything in Pro', 'PAdES signatures B-B to B-LTA', 'PDF/A, PDF/UA, encryption', 'REST server (pdf-server) and Rust crate support'],
    freeCta: 'Open the free editor', proCta: 'Buy Pro', entCta: 'Contact sales',
    note: 'Prices in US dollars. See Licensing for exactly what each tier unlocks in the engine.',
    mailSubjectPro: 'Recto Pro licence', mailSubjectEnt: 'Recto Enterprise enquiry', formNote: '(LynxLabVN contact form)',
  },
  limits: {
    h: "What it doesn't do yet",
    items: [
      "Acrobat's AF (associated files) helpers are not implemented.",
      'Non-embedded CJK fonts fall back to the bundled Liberation and DejaVu fonts, which have no CJK glyphs; embedded CJK fonts render.',
      "Page tools in the editor cover rotate, delete, reorder and extract (Pro); adding blank pages or pages from another PDF is code-only. The Sign tool (Enterprise) takes a PKCS#8 DER key and a DER certificate (no .p12 yet), signs offline (PAdES B-B), and the signature box is not drawn in the editor view.",
      'Annotate, Forms and Redact (Pro) are new: only rectangles and ellipses resize, form JavaScript (number/date formatting, calculations) does not run in the editor yet, and redaction removes every text run that touches a mark.',
      'Inside an open line there is no undo (undo works per committed edit), and bold or italic on an original font is drawn synthetically.',
    ],
    foot: 'The full list is kept with the engine and published with each release.',
  },
  faq: {
    h: 'FAQ',
    items: [
      ['Is my PDF uploaded?', "No. The engine runs in the user's browser and the file bytes stay there. Recto does not contact a Recto server: license keys are verified offline and the editor makes no analytics calls. Your own code may still fetch the PDF from your server, and signature timestamping contacts the authorities you configure."],
      ['How big is it?', 'Measured 2026-11-28 with brotli: the read-only viewer is 3.2 MB and the full SDK is 4.2 MB, plus about 36 KB of JavaScript for the editor element. Most of the weight is bundled fonts and character maps. The file is downloaded once and cached.'],
      ['What does Elastic License 2.0 allow, in plain words?', "You can use Recto in your own products, including commercial ones. You cannot sell it to others as a hosted PDF service, circumvent the license key, or strip its notices. A Pro or Enterprise key is still required to unlock those features."],
      ['Can I use it on a server or in Rust?', 'Yes. The Rust crate `rectopdf` runs natively and compiles to WebAssembly. An Enterprise REST server exposes render, extract, search, merge, redact and more over HTTP.'],
      ['Does it support Vietnamese and CJK?', 'Vietnamese: yes. The editor UI is available in Vietnamese and accented text is searched and edited correctly when the PDF embeds the font. CJK renders when the PDF embeds its fonts; non-embedded CJK fonts fall back and may not display.'],
      ['What about JavaScript inside PDFs?', 'The full SDK build includes a sandboxed QuickJS engine for common form actions. The viewer build does not run scripts. Nothing from a PDF can reach the network.'],
    ],
  },
  footer: { by: 'Recto is built by', docs: 'Docs', pricing: 'Pricing', license: 'License', contact: 'Contact', updated: 'Last updated', credit: 'LynxLabVN' },
  app: {
    h: 'Recto Free editor',
    intro: 'Open a PDF, read it, search it and make a few edits. Everything runs in your browser; the file is not uploaded.',
    limitNote: 'Free edits: {limit} files per day. Viewing and search are unlimited.',
    notConfiguredTitle: 'Editing is not configured yet.',
    notConfiguredText: 'You can still open, view and search PDFs.',
    limitTitle: "You've used today's free edits.", limitText: 'The limit is {limit} files per day. It resets around {time}.', proText: 'Pro has no daily limit and no watermark.', getPro: 'See Pro',
    unavailable: "Couldn't count your free edit.", unavailableText: 'Editing needs a connection to the quota service, so the edit was not allowed. Viewing and search still work.',
    left: '{n} of {limit} free edits left today.', leftOne: '{n} of {limit} free edit left today.',
    loading: 'Loading the editor…', loadError: "Couldn't load the editor. Check your connection and reload.",
    privacy: 'Your file never leaves this device. Only a hash of the file is sent to count free edits.',
    label: 'PDF editor',
    offline: "You're offline — viewing and search work; editing needs a connection to count your free edits.",
  },
  compare: {
    h: 'Recto and PDF.js', lead: 'PDF.js is a mature, free PDF viewer from Mozilla. Recto is an editor SDK. They solve different problems; this page lists only facts we can point to.',
    cols: ['', 'Recto', 'PDF.js'],
    rows: [
      ['Main purpose', 'Edit, redact, sign and convert PDFs (SDK and web component)', 'Render PDFs in the browser (viewer library)'],
      ['Engine language', 'Rust, compiled to WebAssembly', 'JavaScript'],
      ['Edit existing text in place', 'Yes (Pro tier)', 'No. PDF.js has an annotation editor for adding text, ink and images'],
      ['Licence', 'Elastic License 2.0, with paid keys for editing features', 'Apache 2.0'],
      ['Price', 'Free for viewing and search; Pro $150 per developer per year', 'Free'],
      ['Download size', 'Viewer 3.2 MB brotli, full SDK 4.2 MB (measured by us)', 'Not measured by us'],
    ],
    foot: 'Recto rows come from our own docs and measurements. PDF.js rows come from its public documentation. We have not benchmarked either.',
  },
};

export const vi: Strings = {
  nav: { docs: 'Tài liệu', demo: 'Demo', pricing: 'Bảng giá', limits: 'Giới hạn', faq: 'Hỏi đáp', open: 'Mở trình chỉnh sửa miễn phí', other: 'English', product: 'Sản phẩm' },
  hero: {
    eyebrow: 'PDF SDK · Rust → WebAssembly · bởi LynxLabVN',
    h1: 'Sửa PDF ngay trong trình duyệt. Tệp không bao giờ rời khỏi thiết bị.',
    lead: 'Recto là engine PDF viết bằng Rust và biên dịch sang WebAssembly. Ứng dụng web của bạn có thể xem, tìm kiếm, sửa văn bản tại chỗ, ký và redact PDF ngay trên máy người dùng — không upload, không cần server cho từng tài liệu.',
    copy: 'Sao chép', copied: 'Đã chép', docs: 'Đọc tài liệu',
    small: 'Gói Free để xem và tìm kiếm. Chỉnh sửa từ $150 mỗi lập trình viên mỗi năm.',
    cap: 'hop-dong-thue-nha.pdf · trang 1 trên 4', docTitle: 'Hợp đồng thuê nhà',
    body: ['Bên A cho Bên B thuê căn hộ tại Quận 3 với thời hạn', 'tháng, giá thuê', 'triệu đồng mỗi tháng. Số CCCD của Bên B:'],
    chipSigned: 'Đã ký · PAdES B-LT · toàn vẹn OK', chipRedact: 'Đã redact 1 vùng',
    caption: 'Một từ được sửa, một kết quả tìm kiếm, redaction thật (văn bản bị xóa chứ không chỉ che) và chữ ký đã xác minh — tất cả chạy phía client.',
  },
  facts: { rust: 'Test Rust', browsers: 'Trình duyệt đã test', viewer: 'Dung lượng viewer', sdk: 'SDK đầy đủ', license: 'Giấy phép', note: 'Dung lượng đo ngày 2026-11-28 trên bản build đã phát hành.', brotli: 'brotli' },
  what: {
    h: 'Recto làm được gì', cap: 'Tính năng', how: 'Cách hoạt động', tier: 'Gói',
    rows: [
      ['Xem và tìm kiếm', 'Render trang, trích xuất văn bản, tìm chuỗi thường và regex, có chế độ bỏ qua dấu cho tiếng Việt.', 'Free'],
      ['Sửa văn bản tại chỗ', 'Bấm vào một từ trên trang rồi gõ. Content stream được ghi lại, không phủ lớp lên trên. Tệp lưu ra không có watermark.', 'Pro'],
      ['Redaction', 'Xóa hẳn dữ liệu chữ và ảnh dưới vùng đánh dấu khỏi tệp, không chỉ vẽ ô đen đè lên.', 'Pro'],
      ['Form, annotation, merge', 'Điền trường AcroForm, thêm highlight và ghi chú, gộp và tách tài liệu.', 'Pro'],
      ['Chữ ký số', 'PAdES B-B đến B-LTA: ký, gắn timestamp, thêm dữ liệu thu hồi và xác minh.', 'Enterprise'],
      ['PDF/A, PDF/UA, mã hóa', 'Chuyển sang PDF/A, tạo PDF/UA có thẻ, mã hóa khi lưu.', 'Enterprise'],
    ],
  },
  tabs: {
    h: 'Mười dòng để có một trình chỉnh sửa',
    text: 'Cài package, thêm element, trỏ tới một tệp PDF. Cùng engine đó có sẵn dưới dạng Rust crate cho server.',
    links: [['/vi/docs/guide/getting-started', 'Bắt đầu trong 5 phút'], ['/vi/docs/guide/pdf-editor', 'Hướng dẫn <pdf-editor>'], ['/docs/frameworks/react', 'React và Vue wrapper (English)'], ['/docs/guide/rust', 'Rust crate (English)'], ['/vi/docs/guide/licensing', 'Giấy phép']],
    label: 'Ví dụ mã',
  },
  demo: {
    h: 'Thử ngay với tệp của bạn',
    lead: 'Mở một tệp PDF tại đây. Tệp được WebAssembly đọc ngay trong tab này và không được upload đi đâu.',
    label: 'Demo', drop: 'Thả tệp PDF vào đây', or: 'hoặc', pick: 'Chọn tệp PDF', sample: 'Dùng mẫu (Wikipedia tiếng Việt)',
    credit: 'Tệp mẫu: Wikipedia tiếng Việt, bài "Tiếng Việt" (vi.wikipedia.org), © những người đóng góp Wikipedia, CC BY-SA 4.0.',
    privacy: 'Tệp của bạn ở lại trên thiết bị này.',
    tabViewer: 'Viewer (3 MB)', tabEditor: 'Editor',
    loadingEngine: 'Đang tải engine viewer (3,2 MB, chỉ một lần)…', loadingEditor: 'Đang tải trình chỉnh sửa (khoảng 7 MB, chỉ một lần)…', ready: 'Engine đã sẵn sàng', rendering: 'Đang render…',
    prev: 'Trang trước', next: 'Trang sau', page: 'Trang', of: 'trên', search: 'Tìm trong tài liệu', go: 'Tìm', hits: 'kết quả', onPage: 'trên trang này', noHits: 'Không có kết quả', text: 'Văn bản trích xuất của trang này', textEmpty: '(trang này không có văn bản)', canvas: 'Trang PDF đã render',
    errNotPdf: 'Tệp này không giống PDF. Hãy chọn tệp .pdf.',
    errEncrypted: 'PDF này có mật khẩu. Viewer chỉ-đọc không mở được; SDK đầy đủ và editor thì mở được.',
    errEngine: 'Không tải được engine viewer. Kiểm tra kết nối và thử lại.',
    errGeneric: 'Không mở được tệp này. Tệp có thể bị hỏng hoặc không phải PDF được hỗ trợ.',
    editorHint: '<pdf-editor> thật ở chế độ Free: xem, tìm kiếm, ảnh thu nhỏ, mở và lưu.',
    editorFail: 'Không tải được trình chỉnh sửa. Kiểm tra kết nối và thử lại.',
    compiling: 'Đang biên dịch engine…', opening: 'Đang mở tệp…', searching: 'Đang tìm… {n} trang', extracting: 'Đang trích xuất văn bản…', retry: 'Thử lại', fetching: 'Đang tải tệp mẫu…', saving: 'Đang lưu…', cancel: 'Hủy',
  },
  pricing: {
    h: 'Bảng giá', lead: 'Ba gói. Khóa bản quyền mở tính năng ngoại tuyến; không có gì gửi về server.',
    free: 'Free', pro: 'Pro', ent: 'Enterprise', perYear: '/ lập trình viên / năm', entPrice: 'Liên hệ',
    freeList: ['Xem, render, trích xuất văn bản, tìm kiếm', 'Mở tệp có mật khẩu khi bạn biết mật khẩu', 'Tệp lưu ra có watermark dùng thử', 'Elastic License 2.0'],
    proList: ['Mọi thứ trong Free', 'Sửa văn bản tại chỗ, redaction, form, annotation, merge, watermark', 'Tệp lưu ra không có watermark', 'Khóa gắn với tên miền, xác minh ngoại tuyến'],
    entList: ['Mọi thứ trong Pro', 'Chữ ký PAdES B-B đến B-LTA', 'PDF/A, PDF/UA, mã hóa', 'REST server (pdf-server) và hỗ trợ Rust crate'],
    freeCta: 'Mở trình chỉnh sửa miễn phí', proCta: 'Mua Pro', entCta: 'Liên hệ bán hàng',
    note: 'Giá tính bằng đô la Mỹ. Xem trang Giấy phép để biết chính xác mỗi gói mở khóa gì trong engine.',
    mailSubjectPro: 'Giấy phép Recto Pro', mailSubjectEnt: 'Hỏi về Recto Enterprise', formNote: '(biểu mẫu liên hệ của LynxLabVN)',
  },
  limits: {
    h: 'Recto chưa làm được gì',
    items: [
      'Các helper AF (associated files) của Acrobat chưa được cài đặt.',
      'Font CJK không nhúng sẽ dùng font dự phòng Liberation và DejaVu, vốn không có glyph CJK; font CJK được nhúng thì hiển thị bình thường.',
      'Công cụ trang của editor gồm xoay, xóa, sắp xếp lại và tách trang (Pro); thêm trang trắng hoặc chèn trang từ PDF khác chỉ làm được bằng code. Công cụ Ký (Enterprise) nhận khóa PKCS#8 DER và chứng thư DER (chưa nhận .p12), ký offline (PAdES B-B), và khung chữ ký chưa hiện trong khung xem của editor.',
      'Chú thích, Form và Che giấu (Pro) mới có: chỉ hình chữ nhật và elip đổi được kích thước, JavaScript của form (định dạng số/ngày, tính toán) chưa chạy trong editor, và che giấu xóa mọi đoạn chữ chạm vào vùng đánh dấu.',
      'Trong một dòng đang sửa chưa có undo (undo hoạt động theo từng lần sửa đã xác nhận), và chữ đậm hoặc nghiêng trên font gốc được vẽ giả lập.',
    ],
    foot: 'Danh sách đầy đủ được lưu cùng engine và công bố theo từng bản phát hành.',
  },
  faq: {
    h: 'Hỏi đáp',
    items: [
      ['Tệp PDF của tôi có bị upload không?', 'Không. Engine chạy trong trình duyệt của người dùng và nội dung tệp ở lại đó. Recto không liên lạc với server Recto nào: khóa bản quyền được xác minh ngoại tuyến và editor không gọi analytics. Code của bạn vẫn có thể tải PDF từ server của bạn, và timestamp chữ ký sẽ liên hệ các đơn vị bạn cấu hình.'],
      ['Dung lượng bao nhiêu?', 'Đo ngày 2026-11-28 với brotli: viewer chỉ-đọc 3,2 MB và SDK đầy đủ 4,2 MB, cộng khoảng 36 KB JavaScript cho element editor. Phần lớn là font và character map đi kèm. Tệp chỉ tải một lần rồi được cache.'],
      ['Elastic License 2.0 cho phép gì, nói đơn giản?', 'Bạn được dùng Recto trong sản phẩm của mình, kể cả sản phẩm thương mại. Bạn không được bán lại như một dịch vụ PDF lưu trữ cho người khác, không được vượt qua cơ chế khóa bản quyền hay xóa thông báo bản quyền. Muốn mở các tính năng Pro hoặc Enterprise vẫn cần khóa tương ứng.'],
      ['Dùng được trên server hoặc bằng Rust không?', 'Được. Rust crate `rectopdf` chạy native và biên dịch được sang WebAssembly. REST server của gói Enterprise cung cấp render, extract, search, merge, redact và nhiều thứ khác qua HTTP.'],
      ['Có hỗ trợ tiếng Việt và CJK không?', 'Tiếng Việt: có. Giao diện editor có bản tiếng Việt và văn bản có dấu được tìm và sửa đúng khi PDF nhúng font. CJK hiển thị khi PDF nhúng font; font CJK không nhúng sẽ dùng font dự phòng và có thể không hiển thị được.'],
      ['JavaScript trong PDF thì sao?', 'Bản build SDK đầy đủ có engine QuickJS chạy trong sandbox cho các action form thông dụng. Bản viewer không chạy script. Script trong PDF không thể truy cập mạng.'],
    ],
  },
  footer: { by: 'Recto được xây dựng bởi', docs: 'Tài liệu', pricing: 'Bảng giá', license: 'Giấy phép', contact: 'Liên hệ', updated: 'Cập nhật lần cuối', credit: 'LynxLabVN' },
  app: {
    h: 'Trình chỉnh sửa Recto Free',
    intro: 'Mở PDF, đọc, tìm kiếm và sửa vài chỗ. Mọi thứ chạy trong trình duyệt; tệp không được upload.',
    limitNote: 'Sửa miễn phí: {limit} tệp mỗi ngày. Xem và tìm kiếm không giới hạn.',
    notConfiguredTitle: 'Chức năng sửa chưa được cấu hình.',
    notConfiguredText: 'Bạn vẫn có thể mở, xem và tìm kiếm PDF.',
    limitTitle: 'Bạn đã dùng hết lượt sửa miễn phí hôm nay.', limitText: 'Giới hạn là {limit} tệp mỗi ngày. Đặt lại vào khoảng {time}.', proText: 'Gói Pro không giới hạn theo ngày và không có watermark.', getPro: 'Xem gói Pro',
    unavailable: 'Không đếm được lượt sửa miễn phí.', unavailableText: 'Việc sửa cần kết nối tới dịch vụ đếm lượt nên lần sửa này không được cho phép. Xem và tìm kiếm vẫn dùng được.',
    left: 'Còn {n}/{limit} lượt sửa miễn phí hôm nay.', leftOne: 'Còn {n}/{limit} lượt sửa miễn phí hôm nay.',
    loading: 'Đang tải trình chỉnh sửa…', loadError: 'Không tải được trình chỉnh sửa. Kiểm tra kết nối rồi tải lại trang.',
    privacy: 'Tệp của bạn không rời khỏi thiết bị. Chỉ có mã băm của tệp được gửi đi để đếm lượt sửa miễn phí.',
    label: 'Trình chỉnh sửa PDF',
    offline: 'Bạn đang ngoại tuyến — xem và tìm kiếm vẫn dùng được; việc sửa cần kết nối để đếm lượt sửa miễn phí.',
  },
  compare: {
    h: 'Recto và PDF.js', lead: 'PDF.js là trình xem PDF miễn phí, trưởng thành của Mozilla. Recto là SDK chỉnh sửa. Hai bên giải quyết hai bài toán khác nhau; trang này chỉ nêu những điều có thể kiểm chứng.',
    cols: ['', 'Recto', 'PDF.js'],
    rows: [
      ['Mục đích chính', 'Sửa, redact, ký và chuyển đổi PDF (SDK và web component)', 'Render PDF trong trình duyệt (thư viện viewer)'],
      ['Ngôn ngữ engine', 'Rust, biên dịch sang WebAssembly', 'JavaScript'],
      ['Sửa văn bản có sẵn tại chỗ', 'Có (gói Pro)', 'Không. PDF.js có annotation editor để thêm chữ, nét vẽ và ảnh'],
      ['Giấy phép', 'Elastic License 2.0, tính năng sửa cần khóa trả phí', 'Apache 2.0'],
      ['Giá', 'Free cho xem và tìm kiếm; Pro $150 mỗi lập trình viên mỗi năm', 'Miễn phí'],
      ['Dung lượng tải', 'Viewer 3,2 MB brotli, SDK đầy đủ 4,2 MB (do chúng tôi đo)', 'Chúng tôi chưa đo'],
    ],
    foot: 'Các dòng của Recto lấy từ tài liệu và số đo của chúng tôi. Các dòng của PDF.js lấy từ tài liệu công khai của họ. Chúng tôi chưa benchmark bên nào.',
  },
};

export const strings = (lang: Lang): Strings => (lang === 'vi' ? vi : en);
