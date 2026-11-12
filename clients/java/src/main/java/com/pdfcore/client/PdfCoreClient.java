package com.pdfcore.client;

import okhttp3.*;
import org.json.JSONArray;
import org.json.JSONObject;

import java.io.IOException;
import java.util.List;

/**
 * Synchronous Java client for the pdf-core REST API.
 *
 * <pre>{@code
 * try (PdfCoreClient client = new PdfCoreClient("http://localhost:3000", "my-api-key")) {
 *     byte[] png = client.renderPage(pdfBytes, 0, 2.0);
 *     JSONObject text = client.extractText(pdfBytes);
 * }
 * }</pre>
 */
public class PdfCoreClient implements AutoCloseable {

    private static final MediaType PDF  = MediaType.parse("application/pdf");
    private static final MediaType JSON = MediaType.parse("application/json");
    private static final MediaType FDF  = MediaType.parse("application/vnd.fdf");

    private final OkHttpClient http;
    private final String baseUrl;

    public PdfCoreClient(String baseUrl, String apiKey) {
        this.baseUrl = baseUrl.replaceAll("/$", "");
        this.http = new OkHttpClient.Builder()
            .addInterceptor(chain -> chain.proceed(
                chain.request().newBuilder()
                    .header("X-API-Key", apiKey)
                    .build()
            ))
            .build();
    }

    // ── Render ────────────────────────────────────────────────────────────────

    /** Render page {@code page} of {@code pdf} to PNG bytes at the given scale. */
    public byte[] renderPage(byte[] pdf, int page, double scale) throws IOException, PdfCoreException {
        Request req = new Request.Builder()
            .url(url("/api/v1/render?page=" + page + "&scale=" + scale))
            .post(RequestBody.create(pdf, PDF))
            .build();
        return executeBytes(req);
    }

    // ── Document ──────────────────────────────────────────────────────────────

    /** Extract text from all pages. Returns {@code {"pages":[{"page":N,"text":"..."}]}}. */
    public JSONObject extractText(byte[] pdf) throws IOException, PdfCoreException {
        return postJson("/api/v1/extract-text", pdf);
    }

    /** Extract text from a single page. */
    public JSONObject extractText(byte[] pdf, int page) throws IOException, PdfCoreException {
        return postJson("/api/v1/extract-text?page=" + page, pdf);
    }

    /**
     * Extract text with a mode: {@code plain} (default), {@code columns}
     * (column-aware reading order), or {@code dehyphenated} (repairs
     * hyphen-broken words). {@code minGap} applies to columns mode.
     */
    public JSONObject extractText(byte[] pdf, String mode, double minGap)
            throws IOException, PdfCoreException {
        String url = "/api/v1/extract-text?mode=" + urlEncode(mode);
        if (!"columns".equals(mode) || minGap <= 0) {
            return postJson(url, pdf);
        }
        return postJson(url + "&min_gap=" + minGap, pdf);
    }

    /** Search {@code pdf} for {@code query}. Returns {@code {"results":[...]}}. */
    public JSONObject search(byte[] pdf, String query) throws IOException, PdfCoreException {
        return postJson("/api/v1/search?q=" + urlEncode(query), pdf);
    }

    /**
     * Merge multiple PDFs into one.
     *
     * @param pdfs two or more PDF byte arrays to merge in order
     */
    public byte[] merge(byte[]... pdfs) throws IOException, PdfCoreException {
        MultipartBody.Builder builder = new MultipartBody.Builder().setType(MultipartBody.FORM);
        for (int i = 0; i < pdfs.length; i++) {
            builder.addFormDataPart("files", "doc" + i + ".pdf",
                RequestBody.create(pdfs[i], PDF));
        }
        Request req = new Request.Builder()
            .url(url("/api/v1/merge"))
            .post(builder.build())
            .build();
        return executeBytes(req);
    }

    /** Extract pages {@code start}–{@code end} (0-based, inclusive). */
    public byte[] split(byte[] pdf, int start, int end) throws IOException, PdfCoreException {
        Request req = new Request.Builder()
            .url(url("/api/v1/split?start=" + start + "&end=" + end))
            .post(RequestBody.create(pdf, PDF))
            .build();
        return executeBytes(req);
    }

    /** Flatten all annotations into page content. */
    public byte[] flattenAnnotations(byte[] pdf) throws IOException, PdfCoreException {
        return postBytes("/api/v1/annotate/flatten", pdf);
    }

    // ── Encrypt ───────────────────────────────────────────────────────────────

    /** Encrypt a PDF with the default settings (AES-256, all permissions, empty user password). */
    public byte[] encrypt(byte[] pdf) throws IOException, PdfCoreException {
        return postBytes("/api/v1/encrypt", pdf);
    }

    /**
     * Encrypt a PDF (full rewrite, standard security handler).
     *
     * @param userPassword user (open) password; empty string opens without a prompt
     * @param ownerPassword owner password, or {@code null} to reuse the user password
     * @param algorithm {@code aes256} (default), {@code aes128}, or {@code rc4}
     * @param allow comma-separated permission list (default {@code all}), e.g.
     *              {@code "print,copy"} or {@code "none"}; {@code null} for all
     */
    public byte[] encrypt(byte[] pdf, String userPassword, String ownerPassword,
                          String algorithm, String allow) throws IOException, PdfCoreException {
        StringBuilder u = new StringBuilder("/api/v1/encrypt?user_password=" + urlEncode(userPassword));
        if (ownerPassword != null) {
            u.append("&owner_password=").append(urlEncode(ownerPassword));
        }
        if (algorithm != null) {
            u.append("&algorithm=").append(urlEncode(algorithm));
        }
        if (allow != null) {
            u.append("&allow=").append(urlEncode(allow));
        }
        return postBytes(u.toString(), pdf);
    }

    // ── Optimize / Redact / Watermark ─────────────────────────────────────────

    /**
     * Optimise a PDF with all default options (recompress streams,
     * deduplicate resources, remove unused objects).
     */
    public byte[] optimize(byte[] pdf) throws IOException, PdfCoreException {
        return optimize(pdf, new JSONObject());
    }

    /**
     * Optimise a PDF with explicit options.
     *
     * @param options JSON object; see server docs for supported keys
     */
    public byte[] optimize(byte[] pdf, JSONObject options) throws IOException, PdfCoreException {
        RequestBody form = new MultipartBody.Builder()
            .setType(MultipartBody.FORM)
            .addFormDataPart("pdf", "doc.pdf", RequestBody.create(pdf, PDF))
            .addFormDataPart("options", "opts.json", RequestBody.create(options.toString(), JSON))
            .build();
        return executeBytes(new Request.Builder().url(url("/api/v1/optimize")).post(form).build());
    }

    /**
     * Apply rectangular redactions to {@code pdf}.
     *
     * @param zones JSON array of {@code {page_index, rect:[x1,y1,x2,y2], overlay_color?:[r,g,b]}}
     */
    public byte[] redact(byte[] pdf, JSONArray zones) throws IOException, PdfCoreException {
        RequestBody form = new MultipartBody.Builder()
            .setType(MultipartBody.FORM)
            .addFormDataPart("pdf", "doc.pdf", RequestBody.create(pdf, PDF))
            .addFormDataPart("zones", "zones.json", RequestBody.create(zones.toString(), JSON))
            .build();
        return executeBytes(new Request.Builder().url(url("/api/v1/redact")).post(form).build());
    }

    /**
     * Add a text watermark to all pages.
     *
     * @param watermark JSON object {@code {text, x, y, font_size?, color?, font_name?, page?}}
     */
    public byte[] watermark(byte[] pdf, JSONObject watermark) throws IOException, PdfCoreException {
        RequestBody form = new MultipartBody.Builder()
            .setType(MultipartBody.FORM)
            .addFormDataPart("pdf", "doc.pdf", RequestBody.create(pdf, PDF))
            .addFormDataPart("watermark", "wm.json", RequestBody.create(watermark.toString(), JSON))
            .build();
        return executeBytes(new Request.Builder().url(url("/api/v1/watermark")).post(form).build());
    }

    // ── Forms ─────────────────────────────────────────────────────────────────

    /** Export AcroForm field values as FDF bytes. */
    public byte[] exportFdf(byte[] pdf) throws IOException, PdfCoreException {
        return postBytes("/api/v1/form/export-fdf", pdf);
    }

    /** Fill AcroForm fields from {@code fdf} bytes and return updated PDF. */
    public byte[] importFdf(byte[] pdf, byte[] fdf) throws IOException, PdfCoreException {
        RequestBody form = new MultipartBody.Builder()
            .setType(MultipartBody.FORM)
            .addFormDataPart("pdf", "doc.pdf", RequestBody.create(pdf, PDF))
            .addFormDataPart("fdf", "data.fdf", RequestBody.create(fdf, FDF))
            .build();
        return executeBytes(new Request.Builder().url(url("/api/v1/form/import-fdf")).post(form).build());
    }

    /** Return true if {@code pdf} contains an XFA form. */
    public boolean xfaDetect(byte[] pdf) throws IOException, PdfCoreException {
        JSONObject result = postJson("/api/v1/form/xfa/detect", pdf);
        return result.optBoolean("is_xfa", false);
    }

    /** Return the raw XFA XML string from {@code pdf}. */
    public String xfaExtract(byte[] pdf) throws IOException, PdfCoreException {
        Request req = new Request.Builder()
            .url(url("/api/v1/form/xfa/extract"))
            .post(RequestBody.create(pdf, PDF))
            .build();
        try (Response resp = http.newCall(req).execute()) {
            assertOk(resp);
            return resp.body().string();
        }
    }

    /** Flatten an XFA form to a static PDF via LibreOffice. */
    public byte[] xfaFlatten(byte[] pdf) throws IOException, PdfCoreException {
        return postBytes("/api/v1/form/xfa/flatten", pdf);
    }

    // ── PDF/A ─────────────────────────────────────────────────────────────────

    /**
     * Validate {@code pdf} against PDF/A conformance {@code level} (1b, 2b, 3b).
     *
     * @return {@code {"level":"1b","conformant":true,"violations":[...]}}
     */
    public JSONObject validatePdfa(byte[] pdf, String level) throws IOException, PdfCoreException {
        return postJson("/api/v1/validate-pdfa?level=" + urlEncode(level), pdf);
    }

    /** Convert {@code pdf} to PDF/A conformance {@code level} (1b, 2b, 3b). */
    public byte[] convertPdfa(byte[] pdf, String level) throws IOException, PdfCoreException {
        Request req = new Request.Builder()
            .url(url("/api/v1/convert-pdfa?level=" + urlEncode(level)))
            .post(RequestBody.create(pdf, PDF))
            .build();
        return executeBytes(req);
    }

    // ── Health ────────────────────────────────────────────────────────────────

    /** Return the server health payload. */
    public JSONObject health() throws IOException, PdfCoreException {
        Request req = new Request.Builder().url(url("/api/v1/health")).get().build();
        try (Response resp = http.newCall(req).execute()) {
            assertOk(resp);
            return new JSONObject(resp.body().string());
        }
    }

    // ── Internals ─────────────────────────────────────────────────────────────

    @Override
    public void close() {
        http.dispatcher().executorService().shutdown();
        http.connectionPool().evictAll();
    }

    private String url(String path) {
        return baseUrl + path;
    }

    private static String urlEncode(String s) {
        try {
            return java.net.URLEncoder.encode(s, "UTF-8");
        } catch (java.io.UnsupportedEncodingException e) {
            return s;
        }
    }

    private JSONObject postJson(String path, byte[] body) throws IOException, PdfCoreException {
        Request req = new Request.Builder()
            .url(url(path))
            .post(RequestBody.create(body, PDF))
            .build();
        try (Response resp = http.newCall(req).execute()) {
            assertOk(resp);
            return new JSONObject(resp.body().string());
        }
    }

    private byte[] postBytes(String path, byte[] body) throws IOException, PdfCoreException {
        Request req = new Request.Builder()
            .url(url(path))
            .post(RequestBody.create(body, PDF))
            .build();
        return executeBytes(req);
    }

    private byte[] executeBytes(Request req) throws IOException, PdfCoreException {
        try (Response resp = http.newCall(req).execute()) {
            assertOk(resp);
            return resp.body().bytes();
        }
    }

    private void assertOk(Response resp) throws IOException, PdfCoreException {
        if (!resp.isSuccessful()) {
            String body = resp.body() != null ? resp.body().string() : "";
            throw new PdfCoreException(resp.code(), body);
        }
    }
}
