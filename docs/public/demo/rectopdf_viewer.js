/* @ts-self-types="./rectopdf_viewer.d.ts" */

/**
 * Result of rendering a page: pixel dimensions and raw RGBA bytes.
 */
export class RenderResult {
    static __wrap(ptr) {
        const obj = Object.create(RenderResult.prototype);
        obj.__wbg_ptr = ptr;
        RenderResultFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        RenderResultFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_renderresult_free(ptr, 0);
    }
    /**
     * Height in pixels.
     * @returns {number}
     */
    get height() {
        const ret = wasm.__wbg_get_renderresult_height(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Width in pixels.
     * @returns {number}
     */
    get width() {
        const ret = wasm.__wbg_get_renderresult_width(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Returns the raw RGBA byte buffer as a `Uint8Array`.
     *
     * Each pixel is four bytes `[R, G, B, A]` in row-major order.
     * @returns {Uint8Array}
     */
    rgba_bytes() {
        const ret = wasm.renderresult_rgba_bytes(this.__wbg_ptr);
        return ret;
    }
    /**
     * Height in pixels.
     * @param {number} arg0
     */
    set height(arg0) {
        wasm.__wbg_set_renderresult_height(this.__wbg_ptr, arg0);
    }
    /**
     * Width in pixels.
     * @param {number} arg0
     */
    set width(arg0) {
        wasm.__wbg_set_renderresult_width(this.__wbg_ptr, arg0);
    }
}
if (Symbol.dispose) RenderResult.prototype[Symbol.dispose] = RenderResult.prototype.free;

/**
 * A loaded PDF document.
 *
 * Create with [`WasmDocument::parse`] or [`WasmDocument::parse_with_password`].
 */
export class WasmDocument {
    static __wrap(ptr) {
        const obj = Object.create(WasmDocument.prototype);
        obj.__wbg_ptr = ptr;
        WasmDocumentFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmDocumentFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmdocument_free(ptr, 0);
    }
    /**
     * Extracts plain text from a page (0-based index).
     * @param {number} page_index
     * @returns {string}
     */
    extract_text(page_index) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmdocument_extract_text(this.__wbg_ptr, page_index);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    /**
     * Extracts plain text in column-aware reading order (plan Phase 3).
     *
     * `min_gap` is the minimum gutter width in user-space units that counts
     * as a column separator; a good default is twice the body font size
     * (e.g. `24.0` for 12 pt text). Single-column pages return the normal
     * top-to-bottom order.
     * @param {number} page_index
     * @param {number} min_gap
     * @returns {string}
     */
    extract_text_columns(page_index, min_gap) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmdocument_extract_text_columns(this.__wbg_ptr, page_index, min_gap);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    /**
     * Extracts plain text with end-of-line hyphenation repaired (plan
     * Phase 3): words broken across lines by `-` / U+2010 are joined when
     * the continuation starts with a lowercase letter; soft hyphens are
     * always removed.
     * @param {number} page_index
     * @returns {string}
     */
    extract_text_dehyphenated(page_index) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmdocument_extract_text_dehyphenated(this.__wbg_ptr, page_index);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    /**
     * Returns a JSON array of text words with position data for the given page.
     *
     * Each element: `{ "text", "x", "y", "width", "height", "font_size",
     * "font_name", "font_key", "base_font", "display_font" }`. `font_name` and
     * `font_key` are the page resource key (e.g. `F1`); `base_font` is the raw
     * `/BaseFont` PostScript name and `display_font` the human-facing family
     * (`ArialMT` → `Arial`). Coordinates are in PDF user-space (origin
     * bottom-left, y increases upward). `height` is approximated as `font_size`.
     * @param {number} page_index
     * @returns {string}
     */
    extract_text_spans(page_index) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmdocument_extract_text_spans(this.__wbg_ptr, page_index);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    /**
     * Keys: `title`, `author`, `subject`, `keywords`, `creator`, `producer`.
     * @returns {string}
     */
    get_metadata() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmdocument_get_metadata(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Returns the document outline (bookmarks) as a JSON string.
     *
     * Each item: `{ title, dest_page, open, children }`.
     * @returns {string}
     */
    get_outline() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmdocument_get_outline(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Returns a JSON array of annotations on the given page (0-based index).
     *
     * Each element: `{ subtype, rect: [x1,y1,x2,y2], color: [r,g,b], quad_points?: [...] }`.
     * Fields use PDF user-space coordinates (origin bottom-left).
     * Returns `"[]"` when the page has no annotations or the array is missing.
     * @param {number} page_index
     * @returns {string}
     */
    list_annotations(page_index) {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmdocument_list_annotations(this.__wbg_ptr, page_index);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Returns the optional-content layers (OCG) as a JSON string.
     *
     * Each item: `{ id, name, visible, locked, intents }` — visibility is
     * the default-configuration state. `id` is the object number passed to
     * `WasmEditor::set_layer_visibility`.
     * @returns {string}
     */
    list_layers() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmdocument_list_layers(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Returns the number of pages in the document.
     * @returns {number}
     */
    page_count() {
        const ret = wasm.wasmdocument_page_count(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] >>> 0;
    }
    /**
     * Returns the page geometry as `[x1, y1, x2, y2, rotate]`: the MediaBox in
     * PDF user space and the page `/Rotate` in degrees (0, 90, 180 or 270).
     *
     * Search bounds, text-edit blocks and annotation rects are expressed in user
     * space, so hosts need the origin and rotation to map them onto the rendered
     * (display-oriented) page image. [`page_size`] keeps returning the unrotated
     * MediaBox width/height.
     * @param {number} page_index
     * @returns {Float64Array}
     */
    page_geometry(page_index) {
        const ret = wasm.wasmdocument_page_geometry(this.__wbg_ptr, page_index);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
    /**
     * Returns the page size as `[width_pt, height_pt]` from the page's MediaBox.
     *
     * Values are in PDF user-space points (1 pt = 1/72 inch).
     * Common sizes: A4 = `[595, 842]`, Letter = `[612, 792]`.
     * @param {number} page_index
     * @returns {Float64Array}
     */
    page_size(page_index) {
        const ret = wasm.wasmdocument_page_size(this.__wbg_ptr, page_index);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
    /**
     * Parse PDF bytes into a document.
     * @param {Uint8Array} bytes
     * @returns {WasmDocument}
     */
    static parse(bytes) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmdocument_parse(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return WasmDocument.__wrap(ret[0]);
    }
    /**
     * Search all pages for occurrences of `query`.
     *
     * Returns a JSON array of match objects:
     * `[{"page_index": N, "text": "...", "bounds": [x1,y1,x2,y2]}, ...]`.
     * Coordinates are in PDF user-space (origin bottom-left).
     * Set `case_sensitive` to `false` for case-insensitive matching.
     * @param {string} query
     * @param {boolean} case_sensitive
     * @returns {string}
     */
    search_text(query, case_sensitive) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(query, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.wasmdocument_search_text(this.__wbg_ptr, ptr0, len0, case_sensitive);
            var ptr2 = ret[0];
            var len2 = ret[1];
            if (ret[3]) {
                ptr2 = 0; len2 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred3_0 = ptr2;
            deferred3_1 = len2;
            return getStringFromWasm0(ptr2, len2);
        } finally {
            wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
        }
    }
    /**
     * Search all pages for `query` with explicit options.
     *
     * Same JSON shape as [`search_text`]. `case_sensitive` selects exact-case
     * matching; `ignore_diacritics` folds accents (`Viet` matches `Việt`,
     * `duong` matches `đường`). Both forms are NFC/NFD insensitive.
     * @param {string} query
     * @param {boolean} case_sensitive
     * @param {boolean} ignore_diacritics
     * @returns {string}
     */
    search_text_opts(query, case_sensitive, ignore_diacritics) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(query, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.wasmdocument_search_text_opts(this.__wbg_ptr, ptr0, len0, case_sensitive, ignore_diacritics);
            var ptr2 = ret[0];
            var len2 = ret[1];
            if (ret[3]) {
                ptr2 = 0; len2 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred3_0 = ptr2;
            deferred3_1 = len2;
            return getStringFromWasm0(ptr2, len2);
        } finally {
            wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
        }
    }
    /**
     * Return the distinct `/BaseFont` names used without embedded font programs.
     *
     * Hosts can use this list to load only the fallback fonts needed by the PDF.
     * @returns {string}
     */
    unembedded_font_names() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmdocument_unembedded_font_names(this.__wbg_ptr);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
}
if (Symbol.dispose) WasmDocument.prototype[Symbol.dispose] = WasmDocument.prototype.free;

/**
 * Stateless renderer — call [`WasmRenderer::render_page`] directly.
 */
export class WasmRenderer {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmRendererFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmrenderer_free(ptr, 0);
    }
    /**
     * Render a page to RGBA pixels.
     *
     * `page_index` is 0-based.  `scale` controls resolution: `1.0` = 72 DPI,
     * `2.0` = 144 DPI.
     * @param {WasmDocument} doc
     * @param {number} page_index
     * @param {number} scale
     * @returns {RenderResult}
     */
    static render_page(doc, page_index, scale) {
        _assertClass(doc, WasmDocument);
        const ret = wasm.wasmrenderer_render_page(doc.__wbg_ptr, page_index, scale);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return RenderResult.__wrap(ret[0]);
    }
}
if (Symbol.dispose) WasmRenderer.prototype[Symbol.dispose] = WasmRenderer.prototype.free;

/**
 * Incremental PDF document loaded via HTTP Range requests.
 *
 * ## Usage (JavaScript)
 * ```js
 * const tail = await fetch(url, { headers: { Range: 'bytes=-4096' } })
 *   .then(r => r.arrayBuffer()).then(b => new Uint8Array(b));
 * const streaming = new WasmStreamingDocument(tail, BigInt(totalLen));
 *
 * while (!streaming.page_ready(0)) {
 *   const ranges = JSON.parse(streaming.needed_ranges(0));
 *   await Promise.all(ranges.map(({ offset, length }) =>
 *     fetch(url, { headers: { Range: `bytes=${offset}-${offset+length-1}` } })
 *       .then(r => r.arrayBuffer())
 *       .then(b => streaming.feed(BigInt(offset), new Uint8Array(b)))
 *   ));
 * }
 * const doc = streaming.build_page_document(0);
 * ```
 */
export class WasmStreamingDocument {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmStreamingDocumentFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmstreamingdocument_free(ptr, 0);
    }
    /**
     * Build a [`WasmDocument`] for the given page.
     *
     * Returns a `JsError` if the page is not yet ready — check [`page_ready`]
     * before calling this method.
     * @param {number} page_index
     * @returns {WasmDocument}
     */
    build_page_document(page_index) {
        const ret = wasm.wasmstreamingdocument_build_page_document(this.__wbg_ptr, page_index);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return WasmDocument.__wrap(ret[0]);
    }
    /**
     * Feed a fetched byte range into the cache.
     *
     * `offset` is the start byte position within the remote file.
     * `data` contains the fetched bytes for that range.
     * @param {bigint} offset
     * @param {Uint8Array} data
     */
    feed(offset, data) {
        const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.wasmstreamingdocument_feed(this.__wbg_ptr, offset, ptr0, len0);
    }
    /**
     * Returns a JSON array of `{"offset": number, "length": number}` objects
     * describing the byte ranges that must be fetched before `page_index` can
     * be rendered.  An empty array means the page is ready.
     * @param {number} page_index
     * @returns {string}
     */
    needed_ranges(page_index) {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmstreamingdocument_needed_ranges(this.__wbg_ptr, page_index);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Initialise from the tail bytes of the remote file.
     *
     * `tail` should be the last 4096 bytes of the file.
     * `total_len` is the full file size in bytes (from `Content-Length`).
     * @param {Uint8Array} tail
     * @param {bigint} total_len
     */
    constructor(tail, total_len) {
        const ptr0 = passArray8ToWasm0(tail, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmstreamingdocument_new(ptr0, len0, total_len);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        WasmStreamingDocumentFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Returns `true` when page `page_index` can be rendered.
     * @param {number} page_index
     * @returns {boolean}
     */
    page_ready(page_index) {
        const ret = wasm.wasmstreamingdocument_page_ready(this.__wbg_ptr, page_index);
        return ret !== 0;
    }
}
if (Symbol.dispose) WasmStreamingDocument.prototype[Symbol.dispose] = WasmStreamingDocument.prototype.free;

/**
 * JSON array of font family names the editor can render, for the font picker.
 *
 * With the `render` feature these are the embedded faces
 * ([`EMBEDDED_FONT_FAMILIES`](crate::render::font_resolver::EMBEDDED_FONT_FAMILIES));
 * without it, the three Standard-14 base families. The host populates the
 * font-family dropdown from this list so it only offers fonts that actually render.
 * @returns {string}
 */
export function available_fonts() {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.available_fonts();
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * Initialise the Rust logger for WASM.
 *
 * Routes all `log::*` calls to `console.error/warn/log` in the browser and
 * installs a panic hook so Rust panics appear as readable `console.error`
 * messages instead of a generic "unreachable executed".
 *
 * Call this **once** from JavaScript before any other Recto APIs:
 * ```js
 * import init, { init_logging } from './pkg/rectopdf.js';
 * await init();
 * init_logging();
 * ```
 */
export function init_logging() {
    wasm.init_logging();
}

/**
 * Returns `true` if the PDF byte buffer has an `/Encrypt` entry in its trailer.
 * Fast: only parses the XRef trailer, not the full document.
 * @param {Uint8Array} bytes
 * @returns {boolean}
 */
export function is_pdf_encrypted(bytes) {
    const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.is_pdf_encrypted(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return ret[0] !== 0;
}

/**
 * Register fallback font bytes for this WASM session.
 *
 * Hosts may register a font under its PDF `/BaseFont` name before rendering a
 * document that does not embed that font program.
 * @param {string} name
 * @param {Uint8Array} data
 */
export function register_font(name, data) {
    const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
    const len1 = WASM_VECTOR_LEN;
    wasm.register_font(ptr0, len0, ptr1, len1);
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg_Error_ef53bc310eb298a0: function(arg0, arg1) {
            const ret = Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg___wbindgen_throw_1506f2235d1bdba0: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_debug_78b457f1effb3792: function(arg0) {
            console.debug(arg0);
        },
        __wbg_error_78ff5b3a29b770e0: function(arg0) {
            console.error(arg0);
        },
        __wbg_error_a6fa202b58aa1cd3: function(arg0, arg1) {
            let deferred0_0;
            let deferred0_1;
            try {
                deferred0_0 = arg0;
                deferred0_1 = arg1;
                console.error(getStringFromWasm0(arg0, arg1));
            } finally {
                wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
            }
        },
        __wbg_info_af7f45292ba9b0ea: function(arg0) {
            console.info(arg0);
        },
        __wbg_log_cf2e968649f3384e: function(arg0) {
            console.log(arg0);
        },
        __wbg_new_227d7c05414eb861: function() {
            const ret = new Error();
            return ret;
        },
        __wbg_new_from_slice_18fa1f71286d66b8: function(arg0, arg1) {
            const ret = new Uint8Array(getArrayU8FromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {
            const ret = arg1.stack;
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbg_warn_410c3261e3c6d686: function(arg0) {
            console.warn(arg0);
        },
        __wbindgen_cast_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            const offset = table.grow(4);
            table.set(0, undefined);
            table.set(offset + 0, undefined);
            table.set(offset + 1, null);
            table.set(offset + 2, true);
            table.set(offset + 3, false);
        },
    };
    return {
        __proto__: null,
        "./rectopdf_viewer_bg.js": import0,
    };
}

const RenderResultFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_renderresult_free(ptr, 1));
const WasmDocumentFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmdocument_free(ptr, 1));
const WasmRendererFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmrenderer_free(ptr, 1));
const WasmStreamingDocumentFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmstreamingdocument_free(ptr, 1));

function _assertClass(instance, klass) {
    if (!(instance instanceof klass)) {
        throw new Error(`expected instance of ${klass.name}`);
    }
}

function getArrayF64FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat64ArrayMemory0().subarray(ptr / 8, ptr / 8 + len);
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

let cachedFloat64ArrayMemory0 = null;
function getFloat64ArrayMemory0() {
    if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
        cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
    }
    return cachedFloat64ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    return decodeText(ptr >>> 0, len);
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(ptr, len) {
    numBytesDecoded += len;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
        cachedTextDecoder.decode();
        numBytesDecoded = len;
    }
    return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedFloat64ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = module.ok && expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;


    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('rectopdf_viewer_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
