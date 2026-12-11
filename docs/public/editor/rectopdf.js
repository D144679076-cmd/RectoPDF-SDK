/* @ts-self-types="./rectopdf.d.ts" */

/**
 * Result of [`WasmEditor::text_edit_render_block`]: an RGBA crop of one edited
 * block plus its device-pixel top-left position on the page.
 */
export class EditBlockRender {
    static __wrap(ptr) {
        const obj = Object.create(EditBlockRender.prototype);
        obj.__wbg_ptr = ptr;
        EditBlockRenderFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        EditBlockRenderFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_editblockrender_free(ptr, 0);
    }
    /**
     * Straight (un-premultiplied) RGBA bytes, row-major, 4 bytes/pixel.
     * @returns {Uint8Array}
     */
    rgba_bytes() {
        const ret = wasm.editblockrender_rgba_bytes(this.__wbg_ptr);
        return ret;
    }
    /**
     * Bitmap height in pixels.
     * @returns {number}
     */
    get height() {
        const ret = wasm.__wbg_get_editblockrender_height(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Bitmap width in pixels.
     * @returns {number}
     */
    get width() {
        const ret = wasm.__wbg_get_editblockrender_width(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Tile top-left x in device pixels (at the requested scale).
     * @returns {number}
     */
    get x() {
        const ret = wasm.__wbg_get_editblockrender_x(this.__wbg_ptr);
        return ret;
    }
    /**
     * Tile top-left y in device pixels.
     * @returns {number}
     */
    get y() {
        const ret = wasm.__wbg_get_editblockrender_y(this.__wbg_ptr);
        return ret;
    }
    /**
     * Bitmap height in pixels.
     * @param {number} arg0
     */
    set height(arg0) {
        wasm.__wbg_set_editblockrender_height(this.__wbg_ptr, arg0);
    }
    /**
     * Bitmap width in pixels.
     * @param {number} arg0
     */
    set width(arg0) {
        wasm.__wbg_set_editblockrender_width(this.__wbg_ptr, arg0);
    }
    /**
     * Tile top-left x in device pixels (at the requested scale).
     * @param {number} arg0
     */
    set x(arg0) {
        wasm.__wbg_set_editblockrender_x(this.__wbg_ptr, arg0);
    }
    /**
     * Tile top-left y in device pixels.
     * @param {number} arg0
     */
    set y(arg0) {
        wasm.__wbg_set_editblockrender_y(this.__wbg_ptr, arg0);
    }
}
if (Symbol.dispose) EditBlockRender.prototype[Symbol.dispose] = EditBlockRender.prototype.free;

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
     * Returns document metadata as a JSON string.
     *
     * Return the document's operation permissions as a JSON object.
     *
     * For unencrypted documents all permissions are `true` (no restrictions).
     * Keys: `can_print`, `can_modify`, `can_copy_text`, `can_annotate`,
     * `can_fill_forms`, `can_assemble`.
     * @returns {string}
     */
    get_permissions() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmdocument_get_permissions(this.__wbg_ptr);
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
     * Parse an encrypted PDF using a password.
     * @param {Uint8Array} bytes
     * @param {Uint8Array} password
     * @returns {WasmDocument}
     */
    static parse_with_password(bytes, password) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArray8ToWasm0(password, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.wasmdocument_parse_with_password(ptr0, len0, ptr1, len1);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return WasmDocument.__wrap(ret[0]);
    }
    /**
     * Resolve a PDF font resource key (e.g. `"F1"`) to the actual font name
     * (e.g. `"Helvetica-Bold"`) by walking the page's `/Resources/Font` dict.
     *
     * Returns `"Helvetica"` as a safe fallback if the key cannot be resolved.
     * @param {number} page_index
     * @param {string} resource_key
     * @returns {string}
     */
    resolve_font_name(page_index, resource_key) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ptr0 = passStringToWasm0(resource_key, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.wasmdocument_resolve_font_name(this.__wbg_ptr, page_index, ptr0, len0);
            deferred2_0 = ret[0];
            deferred2_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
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
     * Search all pages for matches of the regex `pattern`.
     *
     * Returns a JSON array identical in shape to [`search_text`]: each element
     * has `page_index`, `text`, and `bounds`. Available on every license tier.
     * Returns an error when `pattern` is an invalid regex.
     * @param {string} pattern
     * @param {boolean} case_sensitive
     * @returns {string}
     */
    search_text_regex(pattern, case_sensitive) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(pattern, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.wasmdocument_search_text_regex(this.__wbg_ptr, ptr0, len0, case_sensitive);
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
     * Regex search with explicit options; see [`search_text_regex`].
     *
     * `ignore_diacritics` strips accents from page text and pattern before
     * matching. Returns an error when `pattern` is an invalid regex.
     * @param {string} pattern
     * @param {boolean} case_sensitive
     * @param {boolean} ignore_diacritics
     * @returns {string}
     */
    search_text_regex_opts(pattern, case_sensitive, ignore_diacritics) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(pattern, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.wasmdocument_search_text_regex_opts(this.__wbg_ptr, ptr0, len0, case_sensitive, ignore_diacritics);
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
 * An open PDF editor using the copy-on-write incremental update model.
 *
 * Open with [`WasmEditor::open`], apply changes, then call [`WasmEditor::save`]
 * to get the updated PDF bytes.  Each call to `save` updates the stored bytes
 * so multiple rounds of editing and saving are supported.
 */
export class WasmEditor {
    static __wrap(ptr) {
        const obj = Object.create(WasmEditor.prototype);
        obj.__wbg_ptr = ptr;
        WasmEditorFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmEditorFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmeditor_free(ptr, 0);
    }
    /**
     * Insert a blank page at `index` (0-based).
     *
     * Pass `index == page_count()` to append at the end.
     * @param {number} index
     * @param {number} width_pt
     * @param {number} height_pt
     */
    add_blank_page(index, width_pt, height_pt) {
        const ret = wasm.wasmeditor_add_blank_page(this.__wbg_ptr, index, width_pt, height_pt);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Embed a file in the PDF as a FileAttachment annotation on the given page.
     *
     * `file_bytes` is the raw file content; `filename` is the embedded file name
     * shown in the attachment panel; `description` is the annotation tooltip.
     * @param {number} page_index
     * @param {Uint8Array} file_bytes
     * @param {string} filename
     * @param {string} description
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     */
    add_file_attachment(page_index, file_bytes, filename, description, x, y, width, height) {
        const ptr0 = passArray8ToWasm0(file_bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passStringToWasm0(filename, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len1 = WASM_VECTOR_LEN;
        const ptr2 = passStringToWasm0(description, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len2 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_file_attachment(this.__wbg_ptr, page_index, ptr0, len0, ptr1, len1, ptr2, len2, x, y, width, height);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add a highlight annotation to a page.
     *
     * `quad_points` is a flat array of 8·n values describing n quadrilaterals.
     * @param {number} page_index
     * @param {Float64Array} quad_points
     * @param {number} r
     * @param {number} g
     * @param {number} b
     */
    add_highlight(page_index, quad_points, r, g, b) {
        const ptr0 = passArrayF64ToWasm0(quad_points, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_highlight(this.__wbg_ptr, page_index, ptr0, len0, r, g, b);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add an image watermark to a single page (0-based `page_index`).
     *
     * `pixels` — row-major raw pixel bytes. `channels`: 1=gray, 3=RGB, 4=CMYK.
     * `rect_x1/y1/x2/y2` — placement in PDF user-space points.
     * `opacity` — 0.0 invisible, 1.0 opaque. Requires a Pro license.
     * @param {number} page_index
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     * @param {number} channels
     * @param {number} rect_x1
     * @param {number} rect_y1
     * @param {number} rect_x2
     * @param {number} rect_y2
     * @param {number} opacity
     */
    add_image_watermark(page_index, pixels, width, height, channels, rect_x1, rect_y1, rect_x2, rect_y2, opacity) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_image_watermark(this.__wbg_ptr, page_index, ptr0, len0, width, height, channels, rect_x1, rect_y1, rect_x2, rect_y2, opacity);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add a freehand ink annotation to a page.
     * @param {number} page_index
     * @param {Float64Array} points
     * @param {number} r
     * @param {number} g
     * @param {number} b
     * @param {number} line_width
     */
    add_ink(page_index, points, r, g, b, line_width) {
        const ptr0 = passArrayF64ToWasm0(points, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_ink(this.__wbg_ptr, page_index, ptr0, len0, r, g, b, line_width);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add a link annotation to a page.
     * @param {number} page_index
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     * @param {string} uri
     */
    add_link(page_index, x, y, width, height, uri) {
        const ptr0 = passStringToWasm0(uri, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_link(this.__wbg_ptr, page_index, x, y, width, height, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Mark a rectangular area on a page for redaction.
     * @param {number} page_index
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     * @param {number} r
     * @param {number} g
     * @param {number} b
     */
    add_redact(page_index, x, y, width, height, r, g, b) {
        const ret = wasm.wasmeditor_add_redact(this.__wbg_ptr, page_index, x, y, width, height, r, g, b);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add a stamp annotation to a page.
     *
     * `name` is the stamp label, e.g. "Approved", "Draft", "Confidential".
     * `r`, `g`, `b` are the stamp colour components [0.0–1.0].
     * @param {number} page_index
     * @param {string} name
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     * @param {number} r
     * @param {number} g
     * @param {number} b
     */
    add_stamp(page_index, name, x, y, width, height, r, g, b) {
        const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_stamp(this.__wbg_ptr, page_index, ptr0, len0, x, y, width, height, r, g, b);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add a strikeout annotation to a page.
     * @param {number} page_index
     * @param {Float64Array} quad_points
     * @param {number} r
     * @param {number} g
     * @param {number} b
     */
    add_strikeout(page_index, quad_points, r, g, b) {
        const ptr0 = passArrayF64ToWasm0(quad_points, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_strikeout(this.__wbg_ptr, page_index, ptr0, len0, r, g, b);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add a text (sticky note) annotation to a page.
     *
     * `x`, `y`, `width`, `height` are in PDF user-space points.
     * @param {number} page_index
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     * @param {string} contents
     */
    add_text_annotation(page_index, x, y, width, height, contents) {
        const ptr0 = passStringToWasm0(contents, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_text_annotation(this.__wbg_ptr, page_index, x, y, width, height, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add a styled free-text box annotation to a page.
     * @param {number} page_index
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     * @param {string} text
     * @param {string} font_name
     * @param {number} font_size
     * @param {number} r
     * @param {number} g
     * @param {number} b
     * @param {number} align
     */
    add_text_box(page_index, x, y, width, height, text, font_name, font_size, r, g, b, align) {
        const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passStringToWasm0(font_name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_text_box(this.__wbg_ptr, page_index, x, y, width, height, ptr0, len0, ptr1, len1, font_size, r, g, b, align);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add a text watermark to a single page (0-based `page_index`).
     *
     * `options_json` is a JSON object with optional keys:
     * `text`, `font_size`, `color` ([r,g,b] in 0–1), `opacity`,
     * `angle_degrees`, `repeat`, `tile_spacing`. Missing keys use defaults.
     * Requires a Pro license.
     * @param {number} page_index
     * @param {string} options_json
     */
    add_text_watermark(page_index, options_json) {
        const ptr0 = passStringToWasm0(options_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_text_watermark(this.__wbg_ptr, page_index, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add an underline annotation to a page.
     * @param {number} page_index
     * @param {Float64Array} quad_points
     * @param {number} r
     * @param {number} g
     * @param {number} b
     */
    add_underline(page_index, quad_points, r, g, b) {
        const ptr0 = passArrayF64ToWasm0(quad_points, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_underline(this.__wbg_ptr, page_index, ptr0, len0, r, g, b);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add a text watermark to every page in the document.
     *
     * Same `options_json` schema as [`add_text_watermark`]. Requires a Pro license.
     * @param {string} options_json
     */
    add_watermark_all_pages(options_json) {
        const ptr0 = passStringToWasm0(options_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_add_watermark_all_pages(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Add an annotation (`kind`: highlight, underline, strikeout, square, circle, ink, note) as
     * one undo step and return its object number. `coords` is quad points (text markup),
     * `[x1,y1,x2,y2]` (shapes), x,y pairs (ink) or `[x,y]` (note). Requires a Pro licence.
     * @param {number} page_index
     * @param {string} kind
     * @param {Float64Array} coords
     * @param {number} r
     * @param {number} g
     * @param {number} b
     * @param {number} opacity
     * @param {number} width
     * @param {string} contents
     * @returns {number}
     */
    annot_add(page_index, kind, coords, r, g, b, opacity, width, contents) {
        const ptr0 = passStringToWasm0(kind, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArrayF64ToWasm0(coords, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ptr2 = passStringToWasm0(contents, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len2 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_annot_add(this.__wbg_ptr, page_index, ptr0, len0, ptr1, len1, r, g, b, opacity, width, ptr2, len2);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] >>> 0;
    }
    /**
     * Delete an annotation from a page as one undo step.
     * @param {number} page_index
     * @param {number} annot_id
     */
    annot_delete(page_index, annot_id) {
        const ret = wasm.wasmeditor_annot_delete(this.__wbg_ptr, page_index, annot_id);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * JSON array of the page's annotations, reflecting pending edits:
     * `{id, subtype, rect, color, opacity, contents, width}`.
     * @param {number} page_index
     * @returns {string}
     */
    annot_list(page_index) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmeditor_annot_list(this.__wbg_ptr, page_index);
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
     * Edit an annotation as one undo step. Pass empty slices / `None` / a negative opacity for
     * properties to keep. `translate` is `[dx, dy]`; `rect` (shapes only) is the new bounds.
     * @param {number} annot_id
     * @param {Float64Array} color
     * @param {number} opacity
     * @param {string | null | undefined} contents
     * @param {Float64Array} translate
     * @param {Float64Array} rect
     */
    annot_update(annot_id, color, opacity, contents, translate, rect) {
        const ptr0 = passArrayF64ToWasm0(color, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        var ptr1 = isLikeNone(contents) ? 0 : passStringToWasm0(contents, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        var len1 = WASM_VECTOR_LEN;
        const ptr2 = passArrayF64ToWasm0(translate, wasm.__wbindgen_malloc);
        const len2 = WASM_VECTOR_LEN;
        const ptr3 = passArrayF64ToWasm0(rect, wasm.__wbindgen_malloc);
        const len3 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_annot_update(this.__wbg_ptr, annot_id, ptr0, len0, opacity, ptr1, len1, ptr2, len2, ptr3, len3);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Permanently apply all pending redactions and rewrite the PDF.
     */
    apply_redactions() {
        const ret = wasm.wasmeditor_apply_redactions(this.__wbg_ptr);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Clone the editor's already-parsed document into a fresh [`super::document::WasmDocument`].
     *
     * Avoids a second `WasmDocument::parse` round-trip after `WasmEditor::open`:
     * cloning skips XRef parsing (the expensive phase) and only copies the raw
     * bytes + index structures, making it significantly faster than re-parsing.
     *
     * The returned document is independent — it does not share state with the
     * editor and is safe to use for read-only rendering while the editor continues
     * to accumulate edits.
     * @returns {WasmDocument}
     */
    borrow_doc() {
        const ret = wasm.wasmeditor_borrow_doc(this.__wbg_ptr);
        return WasmDocument.__wrap(ret);
    }
    /**
     * Whether a subsequent `redo` would do anything.
     * @returns {boolean}
     */
    can_redo() {
        const ret = wasm.wasmeditor_can_redo(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Whether a subsequent `undo` would do anything.
     * @returns {boolean}
     */
    can_undo() {
        const ret = wasm.wasmeditor_can_undo(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Disable pending encrypt-on-write settings.
     */
    clear_encryption() {
        wasm.wasmeditor_clear_encryption(this.__wbg_ptr);
    }
    /**
     * Patch one text frame in the active edit session for `page_index`.
     *
     * `frame_id` is the `id` field from a frame returned by `enter_edit_mode`.
     * Returns `true` if the frame was found and patched; `false` if the session
     * does not exist or `frame_id` is out of range.
     * @param {number} page_index
     * @param {number} frame_id
     * @param {string} new_text
     * @returns {boolean}
     */
    commit_text_edit(page_index, frame_id, new_text) {
        const ptr0 = passStringToWasm0(new_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_commit_text_edit(this.__wbg_ptr, page_index, frame_id, ptr0, len0);
        return ret !== 0;
    }
    /**
     * Serialise the committed state (original bytes plus the writer pool as an
     * incremental update) so a second engine instance (a render worker) can
     * reproduce exactly what [`make_committed_doc`](Self::make_committed_doc) renders.
     *
     * Unlike [`save`](Self::save) this does **not** apply the trial watermark and does
     * not replace the editor's base bytes, so it is safe to call after every commit.
     * @returns {Uint8Array}
     */
    committed_snapshot() {
        const ret = wasm.wasmeditor_committed_snapshot(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Convert the open document to a PDF/A conformance level in place.
     *
     * `level` must be one of `"1b"`, `"2b"`, or `"3b"`.
     * Call [`save`](WasmEditor::save) afterwards to get the updated bytes.
     * Requires an Enterprise license.
     * @param {string} level
     */
    convert_to_pdfa(level) {
        const ptr0 = passStringToWasm0(level, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_convert_to_pdfa(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Delete the page at `index` (0-based).
     * @param {number} index
     */
    delete_page(index) {
        const ret = wasm.wasmeditor_delete_page(this.__wbg_ptr, index);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Draw an ellipse on a page.
     *
     * `cx`, `cy` is the center; `rx`, `ry` are the radii.
     * `fill_r/g/b` is the fill color; pass negative to skip fill.
     * `stroke_r/g/b` is the stroke color; pass negative to skip stroke.
     * @param {number} page_index
     * @param {number} cx
     * @param {number} cy
     * @param {number} rx
     * @param {number} ry
     * @param {number} fill_r
     * @param {number} fill_g
     * @param {number} fill_b
     * @param {number} stroke_r
     * @param {number} stroke_g
     * @param {number} stroke_b
     * @param {number} line_width
     */
    draw_ellipse(page_index, cx, cy, rx, ry, fill_r, fill_g, fill_b, stroke_r, stroke_g, stroke_b, line_width) {
        const ret = wasm.wasmeditor_draw_ellipse(this.__wbg_ptr, page_index, cx, cy, rx, ry, fill_r, fill_g, fill_b, stroke_r, stroke_g, stroke_b, line_width);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Draw a filled rectangle on a page.
     * @param {number} page_index
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     * @param {number} r
     * @param {number} g
     * @param {number} b
     */
    draw_filled_rect(page_index, x, y, width, height, r, g, b) {
        const ret = wasm.wasmeditor_draw_filled_rect(this.__wbg_ptr, page_index, x, y, width, height, r, g, b);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Draw a straight line on a page.
     * @param {number} page_index
     * @param {number} x1
     * @param {number} y1
     * @param {number} x2
     * @param {number} y2
     * @param {number} r
     * @param {number} g
     * @param {number} b
     * @param {number} line_width
     */
    draw_line(page_index, x1, y1, x2, y2, r, g, b, line_width) {
        const ret = wasm.wasmeditor_draw_line(this.__wbg_ptr, page_index, x1, y1, x2, y2, r, g, b, line_width);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Draw a stroked rectangle on a page.
     * @param {number} page_index
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} height
     * @param {number} r
     * @param {number} g
     * @param {number} b
     * @param {number} line_width
     */
    draw_stroked_rect(page_index, x, y, width, height, r, g, b, line_width) {
        const ret = wasm.wasmeditor_draw_stroked_rect(this.__wbg_ptr, page_index, x, y, width, height, r, g, b, line_width);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Draw a single line of text on a page.
     *
     * `font_name` must be one of the 14 standard PDF fonts.
     * `r`, `g`, `b` are fill color in 0.0–1.0.
     * @param {number} page_index
     * @param {number} x
     * @param {number} y
     * @param {string} text
     * @param {string} font_name
     * @param {number} font_size
     * @param {number} r
     * @param {number} g
     * @param {number} b
     */
    draw_text(page_index, x, y, text, font_name, font_size, r, g, b) {
        const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passStringToWasm0(font_name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_draw_text(this.__wbg_ptr, page_index, x, y, ptr0, len0, ptr1, len1, font_size, r, g, b);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Whether encrypt-on-write is pending for the next full rewrite.
     * @returns {boolean}
     */
    encryption_pending() {
        const ret = wasm.wasmeditor_encryption_pending(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Enter edit mode for a page: parse the content stream into indexed text
     * frames and store the session internally.
     *
     * Returns a JSON array of frame objects:
     * `[{id, text, x, y, font_size, font_name, resource_key}, ...]`
     *
     * `x`/`y` are CTM-corrected PDF user-space coordinates (origin
     * bottom-left).  Returns `"[]"` for scanned/image-only pages.
     * @param {number} page_index
     * @returns {string}
     */
    enter_edit_mode(page_index) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmeditor_enter_edit_mode(this.__wbg_ptr, page_index);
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
     * Exit edit mode: serialize all patched ops back to the page content
     * stream and clear the session.
     *
     * Call `save()` afterwards to get the updated PDF bytes.
     *
     * Returns `true` if a modified session was actually written back to the
     * page (so the host knows it must re-render), `false` if nothing changed.
     * @param {number} page_index
     * @returns {boolean}
     */
    exit_edit_mode(page_index) {
        const ret = wasm.wasmeditor_exit_edit_mode(this.__wbg_ptr, page_index);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] !== 0;
    }
    /**
     * Export all form field values as FDF bytes.
     *
     * Returns a valid FDF 1.2 file that can be saved to disk or passed back
     * to [`import_fdf`] for a round-trip. Requires a Pro license.
     * @returns {Uint8Array}
     */
    export_fdf() {
        const ret = wasm.wasmeditor_export_fdf(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Export all form field values as an XFDF string.
     *
     * Returns a valid XFDF 1.0 XML document. Requires a Pro license.
     * @returns {string}
     */
    export_xfdf() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmeditor_export_xfdf(this.__wbg_ptr);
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
     * Extract pages `start..end` (0-based, exclusive end) into a new PDF document.
     *
     * Returns the bytes of the new PDF. Requires a Pro license.
     * @param {number} start
     * @param {number} end
     * @returns {Uint8Array}
     */
    extract_pages(start, end) {
        const ret = wasm.wasmeditor_extract_pages(this.__wbg_ptr, start, end);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * Extract the raw XFA XML data from `/AcroForm /XFA`. Requires an
     * Enterprise license. Errors if the document has no XFA form.
     * @returns {string}
     */
    extract_xfa_data() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmeditor_extract_xfa_data(this.__wbg_ptr);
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
     * Flatten annotations on every page.
     */
    flatten_all_annotations() {
        const ret = wasm.wasmeditor_flatten_all_annotations(this.__wbg_ptr);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Flatten all interactive form fields across every page.
     *
     * After this call the document contains no Widget annotations.
     * Requires a Pro license.
     */
    flatten_all_form_fields() {
        const ret = wasm.wasmeditor_flatten_all_form_fields(this.__wbg_ptr);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Flatten all annotations on a single page into the content stream.
     *
     * After this call the page has no `/Annots` and annotation visuals are
     * part of the page content, visible in all viewers.
     * @param {number} page_index
     */
    flatten_annotations(page_index) {
        const ret = wasm.wasmeditor_flatten_annotations(this.__wbg_ptr, page_index);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Flatten all interactive form fields on a single page into static content.
     *
     * Widget annotations are removed and their visual appearance is burned into
     * the page content stream.  Requires a Pro license.
     * @param {number} page_index
     */
    flatten_form_fields(page_index) {
        const ret = wasm.wasmeditor_flatten_form_fields(this.__wbg_ptr, page_index);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Flatten form fields, refusing XFA forms with a guidance error.
     *
     * WASM cannot run the LibreOffice-based XFA renderer (server-only); call
     * this instead of [`Self::flatten_all_form_fields`] when the document
     * might be an XFA form so JS callers get an actionable message rather
     * than a silently-ignored AcroForm flatten.
     */
    flatten_xfa_or_error() {
        const ret = wasm.wasmeditor_flatten_xfa_or_error(this.__wbg_ptr);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * JSON array of the AcroForm fields as they would be saved (pending edits included):
     * `{id, name, full_name, field_type, value, checked, readonly, required, multiline,
     * max_len, page, rect, options, kids}`. `kids` lists the widgets of a radio group as
     * `{id, rect, state}`.
     * @returns {string}
     */
    form_list() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmeditor_form_list(this.__wbg_ptr);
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
     * Set the value of the field with object number `field_id` as one undo step. Text: the
     * string; checkbox: `"true"`/`"Yes"` or anything else for off; combo/list: the export
     * value; radio: the on-state name of the chosen button (`"Off"` clears the group).
     * @param {number} field_id
     * @param {string} value
     */
    form_set(field_id, value) {
        const ptr0 = passStringToWasm0(value, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_form_set(this.__wbg_ptr, field_id, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Get the current value of a form field by name (full or partial).
     * @param {string} field_name
     * @returns {string}
     */
    get_field_value(field_name) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(field_name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.wasmeditor_get_field_value(this.__wbg_ptr, ptr0, len0);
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
     * Return all interactive form fields as a JSON array.
     *
     * Each element contains: `id`, `name`, `full_name`, `field_type`, `value`,
     * `checked`, `readonly`, `required`, `rect` (array), and `options` (array).
     * Returns `"[]"` when the document has no `/AcroForm`.
     * @returns {string}
     */
    get_form_fields() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmeditor_get_form_fields(this.__wbg_ptr);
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
     * Return the document's operation permissions as a JSON object.
     *
     * For unencrypted documents all permissions are `true`.
     * Keys: `can_print`, `can_modify`, `can_copy_text`, `can_annotate`,
     * `can_fill_forms`, `can_assemble`.
     * @returns {string}
     */
    get_permissions() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmeditor_get_permissions(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Import FDF bytes and fill the matching form fields.
     *
     * Fields not present in the FDF are left unchanged. Requires a Pro license
     * (enforced per-field by the underlying `set_*` helpers).
     * @param {Uint8Array} fdf_bytes
     */
    import_fdf(fdf_bytes) {
        const ptr0 = passArray8ToWasm0(fdf_bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_import_fdf(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Import an XFDF string and fill the matching form fields.
     *
     * Fields not present in the XFDF are left unchanged. Requires a Pro
     * license (enforced per-field by the underlying `set_*` helpers).
     * @param {string} xfdf_str
     */
    import_xfdf(xfdf_str) {
        const ptr0 = passStringToWasm0(xfdf_str, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_import_xfdf(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Whether this PDF carries a digital signature (AcroForm `/SigFlags`).
     *
     * Editing and saving will invalidate the signature, so the host should
     * warn the user (or block editing) when this returns `true`.
     * @returns {boolean}
     */
    is_signed() {
        const ret = wasm.wasmeditor_is_signed(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Whether this document carries an XFA form (`/AcroForm /XFA`).
     *
     * XFA is deprecated in PDF 2.0 and has no WASM rendering support — use
     * this to detect XFA forms before attempting [`Self::flatten_all_form_fields`]
     * and surface a clearer error to the user.
     * @returns {boolean}
     */
    is_xfa_form() {
        const ret = wasm.wasmeditor_is_xfa_form(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Produce a [`super::document::WasmDocument`] that reflects every committed
     * edit without serialising or re-parsing the PDF.
     *
     * Clones the editor's base document, then installs the writer pool's CoW
     * objects as permanent overrides so `get_object` returns the committed
     * versions. [`PdfDocument::set_overrides`] also clears stale
     * `decoded_stream_cache` entries for those IDs, guaranteeing that
     * `decode_contents` reads the committed content stream on the next call.
     *
     * Cheaper than `save()` + `WasmDocument::parse()`: the clone copies raw
     * bytes and the XRef index but skips all XRef-chain traversal and object
     * parsing work.
     * @returns {WasmDocument}
     */
    make_committed_doc() {
        const ret = wasm.wasmeditor_make_committed_doc(this.__wbg_ptr);
        return WasmDocument.__wrap(ret);
    }
    /**
     * Move the page at `from_index` to `to_index` (both 0-based).
     * @param {number} from_index
     * @param {number} to_index
     */
    move_page(from_index, to_index) {
        const ret = wasm.wasmeditor_move_page(this.__wbg_ptr, from_index, to_index);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Open an existing PDF for editing.
     * @param {Uint8Array} bytes
     * @returns {WasmEditor}
     */
    static open(bytes) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_open(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return WasmEditor.__wrap(ret[0]);
    }
    /**
     * Open a password-protected PDF for editing.
     *
     * `password` is the UTF-8 user or owner password string.
     * Returns a JS error wrapping `PdfError::Encrypted` if the password is wrong.
     * @param {Uint8Array} bytes
     * @param {string} password
     * @returns {WasmEditor}
     */
    static open_with_password(bytes, password) {
        const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passStringToWasm0(password, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_open_with_password(ptr0, len0, ptr1, len1);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return WasmEditor.__wrap(ret[0]);
    }
    /**
     * Optimize the current document and return the optimized PDF bytes.
     *
     * `options_json` is a JSON object with optional boolean/number fields:
     * `recompress_streams`, `deduplicate_resources`, `remove_unused_objects`,
     * `downsample_images`, `image_max_dpi`. Missing fields use the defaults.
     * Requires a Pro license.
     * @param {string} options_json
     * @returns {Uint8Array}
     */
    optimize(options_json) {
        const ptr0 = passStringToWasm0(options_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_optimize(this.__wbg_ptr, ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Returns the current page count.
     * @returns {number}
     */
    page_count() {
        const ret = wasm.wasmeditor_page_count(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] >>> 0;
    }
    /**
     * Place a JPEG image on a page.
     *
     * `x`, `y` is the bottom-left position; `display_w`, `display_h` is the
     * rendered size in points. `pixel_width`, `pixel_height` are the JPEG
     * dimensions in pixels.
     * @param {number} page_index
     * @param {number} x
     * @param {number} y
     * @param {number} display_w
     * @param {number} display_h
     * @param {Uint8Array} jpeg_data
     * @param {number} pixel_width
     * @param {number} pixel_height
     */
    place_jpeg(page_index, x, y, display_w, display_h, jpeg_data, pixel_width, pixel_height) {
        const ptr0 = passArray8ToWasm0(jpeg_data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_place_jpeg(this.__wbg_ptr, page_index, x, y, display_w, display_h, ptr0, len0, pixel_width, pixel_height);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Place a raw RGB image on a page.
     *
     * `pixels` is row-major RGB bytes (3 bytes per pixel).
     * @param {number} page_index
     * @param {number} x
     * @param {number} y
     * @param {number} display_w
     * @param {number} display_h
     * @param {Uint8Array} pixels
     * @param {number} width
     * @param {number} height
     */
    place_rgb_image(page_index, x, y, display_w, display_h, pixels, width, height) {
        const ptr0 = passArray8ToWasm0(pixels, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_place_rgb_image(this.__wbg_ptr, page_index, x, y, display_w, display_h, ptr0, len0, width, height);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Redo the most recently undone edit. Returns `true` if a change was
     * re-applied, `false` if there was nothing to redo.
     * @returns {boolean}
     */
    redo() {
        const ret = wasm.wasmeditor_redo(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Render the committed block `block_id` as a cropped tile at `scale` device
     * px per PDF point.
     *
     * Applies writer-pool overrides so the tile reflects the just-committed content
     * stream. The tile covers the block's **full original width**, so it correctly
     * erases deleted or shortened text when composited over the page bitmap.
     *
     * Returns the same [`EditBlockRender`] struct used by `text_edit_render_block`
     * — origin (`x`, `y`) is the tile's top-left in full-page device pixels.
     * @param {number} block_id
     * @param {number} scale
     * @returns {EditBlockRender}
     */
    render_committed_block_tile(block_id, scale) {
        const ret = wasm.wasmeditor_render_committed_block_tile(this.__wbg_ptr, block_id, scale);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return EditBlockRender.__wrap(ret[0]);
    }
    /**
     * Render `page_index` from the editor's CURRENT (edited) state **without** a
     * byte reparse: overlay the writer-pool objects (the surgical commit's new
     * page dict + content stream) on the pristine parsed doc, render, then remove
     * the overlay. Lets the host paint a just-committed page immediately, skipping
     * the whole-document `WasmDocument::parse` round-trip. `scale` is device px per
     * PDF point.
     * @param {number} page_index
     * @param {number} scale
     * @returns {RenderResult}
     */
    render_page(page_index, scale) {
        const ret = wasm.wasmeditor_render_page(this.__wbg_ptr, page_index, scale);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return RenderResult.__wrap(ret[0]);
    }
    /**
     * Replace a text span in a page's content stream in-place.
     *
     * `x`, `y`, `font_size` identify the span (from `extract_text_spans`).
     * `old_text` is the original text to find; `new_text` is the replacement.
     * Returns `true` if a replacement was made, `false` if no match found
     * (e.g. scanned/image PDF with no extractable text).
     * @param {number} page_index
     * @param {number} x
     * @param {number} y
     * @param {number} width
     * @param {number} font_size
     * @param {string} old_text
     * @param {string} new_text
     * @returns {boolean}
     */
    replace_text_in_stream(page_index, x, y, width, font_size, old_text, new_text) {
        const ptr0 = passStringToWasm0(old_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passStringToWasm0(new_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_replace_text_in_stream(this.__wbg_ptr, page_index, x, y, width, font_size, ptr0, len0, ptr1, len1);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] !== 0;
    }
    /**
     * Set the rotation of page `index` to `degrees` clockwise (must be multiple of 90).
     * @param {number} index
     * @param {number} degrees
     */
    rotate_page(index, degrees) {
        const ret = wasm.wasmeditor_rotate_page(this.__wbg_ptr, index, degrees);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Serialise the edited document as PDF bytes (incremental update).
     *
     * If no Pro/Enterprise license is active a trial watermark is burned onto
     * every page before serialisation. Subsequent calls to `save` or edit
     * methods work on the new bytes.
     * @returns {Uint8Array}
     */
    save() {
        const ret = wasm.wasmeditor_save(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Serialise the document as a **full rewrite**, applying any pending
     * encrypt-on-write settings (or, for an already-encrypted document with
     * none pending, preserving its encryption).
     *
     * Unlike [`save`](Self::save) this is not an incremental update: the
     * complete document is re-serialised (and re-encrypted, when encryption
     * is active). Returned bytes become the new baseline for subsequent
     * incremental saves.
     * @returns {Uint8Array}
     */
    save_encrypted() {
        const ret = wasm.wasmeditor_save_encrypted(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Set or replace the crop box on page `index`.
     *
     * `x1, y1, x2, y2` define the visible region in PDF user-space points.
     * @param {number} index
     * @param {number} x1
     * @param {number} y1
     * @param {number} x2
     * @param {number} y2
     */
    set_crop_box(index, x1, y1, x2, y2) {
        const ret = wasm.wasmeditor_set_crop_box(this.__wbg_ptr, index, x1, y1, x2, y2);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Enable encrypt-on-write for the next full-rewrite save.
     *
     * `options_json` is a JSON object:
     * - `user_password` (string, default `""` — opens without a prompt)
     * - `owner_password` (string, optional — defaults to the user password)
     * - `algorithm` (string: `"aes256"` (default), `"aes128"`, or `"rc4"`;
     *   note RC4 is forbidden in PDF 2.0 output)
     * - `permissions` (object of booleans, all default `true`): `print`,
     *   `modify`, `copy`, `annotate`, `fill_forms`, `extract_accessibility`,
     *   `assemble`, `print_high_quality`
     *
     * Requires an Enterprise license. The encryption applies on a FULL
     * rewrite — call [`save_encrypted`](Self::save_encrypted) (incremental
     * `save` cannot retroactively encrypt plaintext bytes).
     * @param {string} options_json
     */
    set_encryption(options_json) {
        const ptr0 = passStringToWasm0(options_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_set_encryption(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Set the value of a form field by name (full or partial).
     *
     * For text fields, `value` is the new string.
     * For checkboxes, `value` should be `"true"`, `"Yes"` (checked) or anything else (unchecked).
     * For combo/list fields, `value` is the export value to select.
     * @param {string} field_name
     * @param {string} value
     */
    set_field_value(field_name, value) {
        const ptr0 = passStringToWasm0(field_name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passStringToWasm0(value, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_set_field_value(this.__wbg_ptr, ptr0, len0, ptr1, len1);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Toggle an optional content group (layer) in the default configuration.
     *
     * `layer_id` is the object number from `WasmDocument::list_layers`.
     * Locked layers are rejected.
     * @param {number} layer_id
     * @param {boolean} visible
     */
    set_layer_visibility(layer_id, visible) {
        const ret = wasm.wasmeditor_set_layer_visibility(this.__wbg_ptr, layer_id, visible);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Update document metadata.
     *
     * Pass an empty string to leave a field unchanged.
     * @param {string} title
     * @param {string} author
     * @param {string} subject
     * @param {string} keywords
     */
    set_metadata(title, author, subject, keywords) {
        const ptr0 = passStringToWasm0(title, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passStringToWasm0(author, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len1 = WASM_VECTOR_LEN;
        const ptr2 = passStringToWasm0(subject, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len2 = WASM_VECTOR_LEN;
        const ptr3 = passStringToWasm0(keywords, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len3 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_set_metadata(this.__wbg_ptr, ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Replace the document outline (bookmarks) from a JSON array.
     *
     * Each element: `{ "title": string, "page_index": number, "y_position": number,
     * "open": bool, "bold": bool, "italic": bool, "color": [r,g,b] | null,
     * "children": [...] }`.
     *
     * Pass `"[]"` to remove all bookmarks.
     * @param {string} outline_json
     */
    set_outline(outline_json) {
        const ptr0 = passStringToWasm0(outline_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_set_outline(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Sign the PDF and return the signed bytes as a `Uint8Array`.
     *
     * - `private_key_der` — PKCS#8 RSA private key in DER.
     * - `cert_der` — Signer X.509 certificate in DER.
     * - `field_name` — PDF field name for the signature widget (`/T`).
     * - `page_index` — 0-based page on which to place the widget.
     * - `x1`, `y1`, `x2`, `y2` — Widget rectangle in PDF user space.
     *
     * Requires an Enterprise license.
     * @param {Uint8Array} private_key_der
     * @param {Uint8Array} cert_der
     * @param {string} field_name
     * @param {number} page_index
     * @param {number} x1
     * @param {number} y1
     * @param {number} x2
     * @param {number} y2
     * @returns {Uint8Array}
     */
    sign_pdf(private_key_der, cert_der, field_name, page_index, x1, y1, x2, y2) {
        const ptr0 = passArray8ToWasm0(private_key_der, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArray8ToWasm0(cert_der, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ptr2 = passStringToWasm0(field_name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len2 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_sign_pdf(this.__wbg_ptr, ptr0, len0, ptr1, len1, ptr2, len2, page_index, x1, y1, x2, y2);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Sign the PDF **offline** and return the signed bytes.
     *
     * - `private_key_der` — PKCS#8 RSA private key in DER.
     * - `cert_der` — signer X.509 certificate in DER.
     * - `options_json` — sign options object (rect/field metadata, `ltv`,
     *   `ltv_crls`/`ltv_ocsps`/`chain_certs` as base64 arrays, `tsa_url`,
     *   `pades_level`); see
     *   [`crate::signatures::options_json::parse_sign_options_json`].
     *
     * No network I/O: a `tsa_url` (or a level requiring one — B-T and
     * above) fails with a typed error; use
     * [`Self::sign_pdf_with_options_and_transport`] for PAdES B-T/B-LT/B-LTA.
     * Requires an Enterprise license.
     * @param {Uint8Array} private_key_der
     * @param {Uint8Array} cert_der
     * @param {string} options_json
     * @returns {Uint8Array}
     */
    sign_pdf_with_options(private_key_der, cert_der, options_json) {
        const ptr0 = passArray8ToWasm0(private_key_der, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArray8ToWasm0(cert_der, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ptr2 = passStringToWasm0(options_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len2 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_sign_pdf_with_options(this.__wbg_ptr, ptr0, len0, ptr1, len1, ptr2, len2);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Sign the PDF with a JavaScript fetch callback for network I/O.
     *
     * `transport` is a `(url, method, contentType, body?) => Uint8Array`
     * function (the SDK glue ships `createSyncXhrTransport()`), used to
     * reach the TSA (`tsa_url`) and to chase AIA/CRLDP endpoints when
     * `ltv` is set — populating the DSS for PAdES B-LT/B-LTA.
     * Requires an Enterprise license.
     * @param {Uint8Array} private_key_der
     * @param {Uint8Array} cert_der
     * @param {string} options_json
     * @param {Function} transport
     * @returns {Uint8Array}
     */
    sign_pdf_with_options_and_transport(private_key_der, cert_der, options_json, transport) {
        const ptr0 = passArray8ToWasm0(private_key_der, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passArray8ToWasm0(cert_der, wasm.__wbindgen_malloc);
        const len1 = WASM_VECTOR_LEN;
        const ptr2 = passStringToWasm0(options_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len2 = WASM_VECTOR_LEN;
        const ret = wasm.wasmeditor_sign_pdf_with_options_and_transport(this.__wbg_ptr, ptr0, len0, ptr1, len1, ptr2, len2, transport);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Apply a fill colour (`r`/`g`/`b` in 0.0–1.0) to the selection.
     * @param {number} r
     * @param {number} g
     * @param {number} b
     */
    text_edit_apply_color(r, g, b) {
        wasm.wasmeditor_text_edit_apply_color(this.__wbg_ptr, r, g, b);
    }
    /**
     * Delete the selection, or the character before the caret.
     */
    text_edit_backspace() {
        wasm.wasmeditor_text_edit_backspace(this.__wbg_ptr);
    }
    /**
     * Close the active block without committing.
     */
    text_edit_cancel() {
        wasm.wasmeditor_text_edit_cancel(this.__wbg_ptr);
    }
    /**
     * Place the caret nearest to local x (page-space points from the block
     * origin). Converted back to text space (÷ scale_x) for metric hit-testing.
     * @param {number} x_pts
     * @param {boolean} extend
     */
    text_edit_click(x_pts, extend) {
        wasm.wasmeditor_text_edit_click(this.__wbg_ptr, x_pts, extend);
    }
    /**
     * Commit the open block's edited text into the page content stream.
     *
     * Re-encodes the engine's current text into the block's font codes and, if
     * every character is encodable, surgically replaces the block's show
     * operator (only that op changes). Returns JSON:
     * `{"committed":bool,"missing":"…"}` — `committed:false` with the missing
     * characters when a typed glyph isn't in the font (caller falls back / waits
     * for the font-embed tiers). On success the host should call `save()`.
     * @param {number} block_id
     * @returns {string}
     */
    text_edit_commit(block_id) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmeditor_text_edit_commit(this.__wbg_ptr, block_id);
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
     * Delete all text in the open block atomically (no intermediate select state).
     */
    text_edit_delete_all() {
        wasm.wasmeditor_text_edit_delete_all(this.__wbg_ptr);
    }
    /**
     * Delete the selection, or the character after the caret.
     */
    text_edit_delete_forward() {
        wasm.wasmeditor_text_edit_delete_forward(this.__wbg_ptr);
    }
    /**
     * Move the caret to the end of the line.
     * @param {boolean} extend
     */
    text_edit_end(extend) {
        wasm.wasmeditor_text_edit_end(this.__wbg_ptr, extend);
    }
    /**
     * Enter Word-style text editing for `page_index`.
     *
     * Builds the editable block model and returns a JSON array of blocks:
     * `[{id,text,x,y,width,font_size,font_name,font_key,frame_ids:[..]}, ...]`.
     * Coordinates are PDF user-space (origin bottom-left). Returns `"[]"` for
     * scanned/image-only pages.
     * @param {number} page_index
     * @returns {string}
     */
    text_edit_enter(page_index) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmeditor_text_edit_enter(this.__wbg_ptr, page_index);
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
     * Flush all in-memory text edits to the writer pool and exit edit mode.
     *
     * Call when the user leaves text-editing mode (tool switch, page change,
     * save). Serialises every dirty content stream into the writer pool
     * (one flate-compressed object per changed stream) so `save()` /
     * `save_append()` include the edits. After this call the in-memory model
     * is cleared; the next `text_edit_enter` on the same page rebuilds from
     * the updated document (one `PdfDocument::clone()` per session, not one
     * per block commit).
     *
     * Any open block is silently cancelled — call `text_edit_commit` first if
     * that block should be saved.
     *
     * Returns `"{}"` on success or `{"error":"..."}` on failure.
     * @returns {string}
     */
    text_edit_exit() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmeditor_text_edit_exit(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Frame ids of the open block as a JSON array string (e.g. `"[3,4]"`).
     *
     * Returned as a JSON string for consistency with `text_edit_enter` /
     * `text_edit_state` (the host already parses those); the caller uses these
     * ids for commit / render calls.
     * @returns {string}
     */
    text_edit_frame_ids() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmeditor_text_edit_frame_ids(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Move the caret to the start of the line.
     * @param {boolean} extend
     */
    text_edit_home(extend) {
        wasm.wasmeditor_text_edit_home(this.__wbg_ptr, extend);
    }
    /**
     * Insert text at the caret (also used for IME composition results).
     * @param {string} s
     */
    text_edit_insert(s) {
        const ptr0 = passStringToWasm0(s, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.wasmeditor_text_edit_insert(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * Move the caret left (`left=true`) or right, extending the selection when
     * `extend` is set (Shift+Arrow).
     * @param {boolean} left
     * @param {boolean} extend
     */
    text_edit_move(left, extend) {
        wasm.wasmeditor_text_edit_move(this.__wbg_ptr, left, extend);
    }
    /**
     * Open block `block_id` for caret editing. Returns `false` if not found.
     * @param {number} block_id
     * @returns {boolean}
     */
    text_edit_open(block_id) {
        const ret = wasm.wasmeditor_text_edit_open(this.__wbg_ptr, block_id);
        return ret !== 0;
    }
    /**
     * Render the editable block `block_id` through the real page renderer,
     * cropped to the block's bounding box, at `scale` device px per PDF point.
     *
     * Output is pixel-identical to normal page rendering (same embedded fonts,
     * sizes, colours). When a caret session is open on this block AND its font
     * is a resolvable simple font, the edited text is rendered in place;
     * composite/CID blocks render their original text (Phase 3 covers CID
     * re-encoding).
     * @param {number} block_id
     * @param {number} scale
     * @returns {EditBlockRender}
     */
    text_edit_render_block(block_id, scale) {
        const ret = wasm.wasmeditor_text_edit_render_block(this.__wbg_ptr, block_id, scale);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return EditBlockRender.__wrap(ret[0]);
    }
    /**
     * Select the entire block.
     */
    text_edit_select_all() {
        wasm.wasmeditor_text_edit_select_all(this.__wbg_ptr);
    }
    /**
     * Select the word under page-space x `x_pts` (from the block origin) — the
     * double-click gesture. Converts to text space (÷ scale_x), hit-tests to a
     * character index, then selects the word run there.
     * @param {number} x_pts
     */
    text_edit_select_word(x_pts) {
        wasm.wasmeditor_text_edit_select_word(this.__wbg_ptr, x_pts);
    }
    /**
     * Set block alignment (`"left"`/`"center"`/`"right"`).
     * @param {string} align
     */
    text_edit_set_align(align) {
        const ptr0 = passStringToWasm0(align, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.wasmeditor_text_edit_set_align(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * Set the font family (e.g. `"Helvetica"`) for the selection.
     * @param {string} family
     */
    text_edit_set_font(family) {
        const ptr0 = passStringToWasm0(family, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.wasmeditor_text_edit_set_font(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * Set the font size for the selection. `size` is a **visual** point size from
     * the panel; convert it back to text space (÷ the vertical text→page scale,
     * proxied by `scale_x`) so it round-trips with the visual size in the state.
     * @param {number} size
     */
    text_edit_set_size(size) {
        wasm.wasmeditor_text_edit_set_size(this.__wbg_ptr, size);
    }
    /**
     * Current edit state as JSON:
     * `{block_id,block_font_name,text,caret,caret_x,sel_start,sel_end,sel_start_x,sel_end_x,x,y,font_size,width,style}`.
     * `caret_x`/`width` are in user-space points from the block origin;
     * `sel_start`/`sel_end` are `null` when there is no selection.
     * @returns {string}
     */
    text_edit_state() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmeditor_text_edit_state(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Final text of the open block (for the host's commit call).
     * @returns {string}
     */
    text_edit_text() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmeditor_text_edit_text(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Toggle bold for the selection (Word semantics).
     */
    text_edit_toggle_bold() {
        wasm.wasmeditor_text_edit_toggle_bold(this.__wbg_ptr);
    }
    /**
     * Toggle italic for the selection.
     */
    text_edit_toggle_italic() {
        wasm.wasmeditor_text_edit_toggle_italic(this.__wbg_ptr);
    }
    /**
     * Toggle strikethrough for the selection.
     */
    text_edit_toggle_strike() {
        wasm.wasmeditor_text_edit_toggle_strike(this.__wbg_ptr);
    }
    /**
     * Toggle underline for the selection.
     */
    text_edit_toggle_underline() {
        wasm.wasmeditor_text_edit_toggle_underline(this.__wbg_ptr);
    }
    /**
     * Undo the most recent committed edit. Returns `true` if a change was
     * reverted, `false` if there was nothing to undo.
     *
     * Any open caret session and the cached text-edit model are discarded so
     * a following `text_edit_enter` rebuilds against the restored state (the
     * writer generation advanced, so the rebuild is forced regardless).
     * @returns {boolean}
     */
    undo() {
        const ret = wasm.wasmeditor_undo(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Validate the open document against a PDF/A conformance level.
     *
     * `level` must be one of `"1b"`, `"2b"`, or `"3b"`.
     * Returns a JSON array of violation objects:
     * `[{"rule":"6.2.3","description":"…","obj_id":null}, …]`
     * An empty array `[]` means the document is conformant.
     * @param {string} level
     * @returns {string}
     */
    validate_pdfa(level) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(level, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.wasmeditor_validate_pdfa(this.__wbg_ptr, ptr0, len0);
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
     * Verify all digital signatures in the currently loaded PDF.
     *
     * Returns a JSON array of objects:
     * `[{"field_name":"Sig1","valid":true,"covers_whole_file":true,"signer_name":"Alice","revocation":"good","pades_level":"B-B","doc_timestamp":false}]`
     * — `pades_level` is the *derived* PAdES baseline profile (B-B…B-LTA),
     * `doc_timestamp` marks ETSI.RFC3161 archive-timestamp entries.
     * @returns {string}
     */
    verify_signatures() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmeditor_verify_signatures(this.__wbg_ptr);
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
     * Verify all signatures, *fetching* missing revocation material over
     * `transport` when an offline verdict comes back `unknown` (offline-
     * first: embedded DSS/CMS material is always consulted before fetching).
     *
     * Returns the same JSON array as `verify_signatures` — each entry
     * carries `field_name`, `valid`, `covers_whole_file`, `signer_name`,
     * `timestamp`, `timestamp_trusted`, `chain_*`, `revocation`,
     * `pades_level` and `doc_timestamp`.
     * @param {Function} transport
     * @returns {string}
     */
    verify_signatures_with_transport(transport) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmeditor_verify_signatures_with_transport(this.__wbg_ptr, transport);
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
if (Symbol.dispose) WasmEditor.prototype[Symbol.dispose] = WasmEditor.prototype.free;

/**
 * Builder for creating a new PDF document.
 *
 * Internally starts from a minimal blank template and adds pages on top.
 * Call [`WasmPdfWriter::build`] to serialise the result.
 */
export class WasmPdfWriter {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmPdfWriterFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmpdfwriter_free(ptr, 0);
    }
    /**
     * Append a blank page of the given size (in PDF points, 1 pt = 1/72 inch).
     * @param {number} width_pt
     * @param {number} height_pt
     */
    add_page(width_pt, height_pt) {
        const ret = wasm.wasmpdfwriter_add_page(this.__wbg_ptr, width_pt, height_pt);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Serialise the document to PDF bytes.
     * @returns {Uint8Array}
     */
    build() {
        const ret = wasm.wasmpdfwriter_build(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Create a new empty PDF document.
     */
    constructor() {
        const ret = wasm.wasmpdfwriter_new();
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        WasmPdfWriterFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
}
if (Symbol.dispose) WasmPdfWriter.prototype[Symbol.dispose] = WasmPdfWriter.prototype.free;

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
 * Validate and activate a license key for this WASM session.
 *
 * `key` must be a base64url-encoded license key produced by the `keygen`
 * binary. `now_unix_secs` should be `Math.floor(Date.now() / 1000)` from
 * JavaScript — used to validate expiry. Pass `0` to skip expiry checking.
 * Returns a `JsError` if the key is malformed, the signature is invalid, or
 * a license has already been activated.
 * @param {string} key
 * @param {number} now_unix_secs
 */
export function activate_license(key, now_unix_secs) {
    const ptr0 = passStringToWasm0(key, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.activate_license(ptr0, len0, now_unix_secs);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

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
 * Return a JSON object with the active license details.
 *
 * Example: `{"tier":"Pro","licensee":"Acme Corp","expiry":1893456000}`
 *
 * `expiry` is a Unix timestamp or `null` for perpetual licenses.
 * Returns `{"tier":"Free","licensee":"","expiry":null}` if no license is active.
 * @returns {string}
 */
export function current_license_info() {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.current_license_info();
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * Return the name of the currently active license tier.
 *
 * Returns `"Free"` if no license has been activated, `"Pro"`, or
 * `"Enterprise"`.
 * @returns {string}
 */
export function current_license_tier() {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.current_license_tier();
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
        __wbg___wbindgen_debug_string_0accd80f45e5faa2: function(arg0, arg1) {
            const ret = debugString(arg1);
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_is_function_754e9f305ff6029e: function(arg0) {
            const ret = typeof(arg0) === 'function';
            return ret;
        },
        __wbg___wbindgen_is_null_87c3bfe968c6a5ad: function(arg0) {
            const ret = arg0 === null;
            return ret;
        },
        __wbg___wbindgen_is_object_56732c2bc353f41d: function(arg0) {
            const val = arg0;
            const ret = typeof(val) === 'object' && val !== null;
            return ret;
        },
        __wbg___wbindgen_is_string_c236cabd84a4d769: function(arg0) {
            const ret = typeof(arg0) === 'string';
            return ret;
        },
        __wbg___wbindgen_is_undefined_67b456be8673d3d7: function(arg0) {
            const ret = arg0 === undefined;
            return ret;
        },
        __wbg___wbindgen_string_get_72bdf95d3ae505b1: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'string' ? obj : undefined;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_1506f2235d1bdba0: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_apply_292b6d94e4f92b15: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.apply(arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_call_9c758de292015997: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.call(arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_crypto_38df2bab126b63dc: function(arg0) {
            const ret = arg0.crypto;
            return ret;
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
        __wbg_getRandomValues_c44a50d8cfdaebeb: function() { return handleError(function (arg0, arg1) {
            arg0.getRandomValues(arg1);
        }, arguments); },
        __wbg_get_de6a0f7d4d18a304: function() { return handleError(function (arg0, arg1) {
            const ret = Reflect.get(arg0, arg1);
            return ret;
        }, arguments); },
        __wbg_info_af7f45292ba9b0ea: function(arg0) {
            console.info(arg0);
        },
        __wbg_instanceof_Uint8Array_86f30649f63ef9c2: function(arg0) {
            let result;
            try {
                result = arg0 instanceof Uint8Array;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_length_4a591ecaa01354d9: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_log_cf2e968649f3384e: function(arg0) {
            console.log(arg0);
        },
        __wbg_msCrypto_bd5a034af96bcba6: function(arg0) {
            const ret = arg0.msCrypto;
            return ret;
        },
        __wbg_new_227d7c05414eb861: function() {
            const ret = new Error();
            return ret;
        },
        __wbg_new_d90091b82fdf5b91: function() {
            const ret = new Array();
            return ret;
        },
        __wbg_new_from_slice_18fa1f71286d66b8: function(arg0, arg1) {
            const ret = new Uint8Array(getArrayU8FromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_new_with_length_36a4998e27b014c5: function(arg0) {
            const ret = new Uint8Array(arg0 >>> 0);
            return ret;
        },
        __wbg_node_84ea875411254db1: function(arg0) {
            const ret = arg0.node;
            return ret;
        },
        __wbg_process_44c7a14e11e9f69e: function(arg0) {
            const ret = arg0.process;
            return ret;
        },
        __wbg_prototypesetcall_3249fc62a0fafa30: function(arg0, arg1, arg2) {
            Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);
        },
        __wbg_push_a6822215aa43e71c: function(arg0, arg1) {
            const ret = arg0.push(arg1);
            return ret;
        },
        __wbg_randomFillSync_6c25eac9869eb53c: function() { return handleError(function (arg0, arg1) {
            arg0.randomFillSync(arg1);
        }, arguments); },
        __wbg_require_b4edbdcf3e2a1ef0: function() { return handleError(function () {
            const ret = module.require;
            return ret;
        }, arguments); },
        __wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {
            const ret = arg1.stack;
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbg_static_accessor_GLOBAL_9d53f2689e622ca1: function() {
            const ret = typeof global === 'undefined' ? null : global;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_GLOBAL_THIS_a1a35cec07001a8a: function() {
            const ret = typeof globalThis === 'undefined' ? null : globalThis;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_SELF_4c59f6c7ea29a144: function() {
            const ret = typeof self === 'undefined' ? null : self;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_WINDOW_e70ae9f2eb052253: function() {
            const ret = typeof window === 'undefined' ? null : window;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_subarray_4aa221f6a4f5ab22: function(arg0, arg1, arg2) {
            const ret = arg0.subarray(arg1 >>> 0, arg2 >>> 0);
            return ret;
        },
        __wbg_versions_276b2795b1c6a219: function(arg0) {
            const ret = arg0.versions;
            return ret;
        },
        __wbg_warn_410c3261e3c6d686: function(arg0) {
            console.warn(arg0);
        },
        __wbindgen_cast_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(U8)) -> NamedExternref("Uint8Array")`.
            const ret = getArrayU8FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_cast_0000000000000002: function(arg0, arg1) {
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
        "./rectopdf_bg.js": import0,
    };
}

const EditBlockRenderFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_editblockrender_free(ptr, 1));
const RenderResultFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_renderresult_free(ptr, 1));
const WasmDocumentFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmdocument_free(ptr, 1));
const WasmEditorFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmeditor_free(ptr, 1));
const WasmPdfWriterFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmpdfwriter_free(ptr, 1));
const WasmRendererFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmrenderer_free(ptr, 1));
const WasmStreamingDocumentFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmstreamingdocument_free(ptr, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

function _assertClass(instance, klass) {
    if (!(instance instanceof klass)) {
        throw new Error(`expected instance of ${klass.name}`);
    }
}

function debugString(val) {
    // primitive types
    const type = typeof val;
    if (type == 'number' || type == 'boolean' || val == null) {
        return  `${val}`;
    }
    if (type == 'string') {
        return `"${val}"`;
    }
    if (type == 'symbol') {
        const description = val.description;
        if (description == null) {
            return 'Symbol';
        } else {
            return `Symbol(${description})`;
        }
    }
    if (type == 'function') {
        const name = val.name;
        if (typeof name == 'string' && name.length > 0) {
            return `Function(${name})`;
        } else {
            return 'Function';
        }
    }
    // objects
    if (Array.isArray(val)) {
        const length = val.length;
        let debug = '[';
        if (length > 0) {
            debug += debugString(val[0]);
        }
        for(let i = 1; i < length; i++) {
            debug += ', ' + debugString(val[i]);
        }
        debug += ']';
        return debug;
    }
    // Test for built-in
    const builtInMatches = /\[object ([^\]]+)\]/.exec(toString.call(val));
    let className;
    if (builtInMatches && builtInMatches.length > 1) {
        className = builtInMatches[1];
    } else {
        // Failed to match the standard '[object ClassName]'
        return toString.call(val);
    }
    if (className == 'Object') {
        // we're a user defined class or Object
        // JSON.stringify avoids problems with cycles, and is generally much
        // easier than looping through ownProperties of `val`.
        try {
            return 'Object(' + JSON.stringify(val) + ')';
        } catch (_) {
            return 'Object';
        }
    }
    // errors
    if (val instanceof Error) {
        return `${val.name}: ${val.message}\n${val.stack}`;
    }
    // TODO we could test for more things here, like `Set`s and `Map`s.
    return className;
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

function handleError(f, args) {
    try {
        return f.apply(this, args);
    } catch (e) {
        const idx = addToExternrefTable0(e);
        wasm.__wbindgen_exn_store(idx);
    }
}

function isLikeNone(x) {
    return x === undefined || x === null;
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayF64ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 8, 8) >>> 0;
    getFloat64ArrayMemory0().set(arg, ptr / 8);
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
        module_or_path = new URL('rectopdf_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
