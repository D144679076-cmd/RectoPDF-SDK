using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace PdfCore.Client;

/// <summary>
/// Async .NET client for the pdf-core REST API.
/// </summary>
/// <example>
/// <code>
/// using var client = new PdfCoreClient("http://localhost:3000", "my-api-key");
/// byte[] png  = await client.RenderPageAsync(pdfBytes, page: 0, scale: 2.0);
/// JsonNode text = await client.ExtractTextAsync(pdfBytes);
/// </code>
/// </example>
public sealed class PdfCoreClient : IDisposable
{
    private static readonly MediaTypeHeaderValue PdfMediaType = new("application/pdf");
    private static readonly MediaTypeHeaderValue JsonMediaType = new("application/json");
    private static readonly MediaTypeHeaderValue FdfMediaType  = new("application/vnd.fdf");

    private readonly HttpClient _http;

    public PdfCoreClient(string baseUrl, string apiKey)
    {
        _http = new HttpClient { BaseAddress = new Uri(baseUrl.TrimEnd('/') + '/') };
        _http.DefaultRequestHeaders.Add("X-API-Key", apiKey);
    }

    // ── Render ────────────────────────────────────────────────────────────────

    /// <summary>Render page <paramref name="page"/> of <paramref name="pdf"/> to PNG bytes.</summary>
    public async Task<byte[]> RenderPageAsync(
        byte[] pdf, int page = 0, double scale = 1.0, CancellationToken ct = default)
    {
        using var content = PdfContent(pdf);
        var resp = await _http.PostAsync(
            $"api/v1/render?page={page}&scale={scale:G}", content, ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        return await resp.Content.ReadAsByteArrayAsync(ct).ConfigureAwait(false);
    }

    // ── Document ──────────────────────────────────────────────────────────────

    /// <summary>Extract text from all pages. Returns <c>{"pages":[{"page":N,"text":"..."}]}</c>.</summary>
    public async Task<JsonNode> ExtractTextAsync(
        byte[] pdf, int? page = null, CancellationToken ct = default)
    {
        var url = page.HasValue
            ? $"api/v1/extract-text?page={page}"
            : "api/v1/extract-text";
        return await PostJsonAsync(url, pdf, ct).ConfigureAwait(false);
    }

    /// <summary>
    /// Extract text with a mode: <c>plain</c> (default), <c>columns</c>
    /// (column-aware reading order), or <c>dehyphenated</c> (repairs
    /// hyphen-broken words). <paramref name="minGap"/> applies to columns mode.
    /// </summary>
    public async Task<JsonNode> ExtractTextAsync(
        byte[] pdf, string mode, double minGap = 24.0, CancellationToken ct = default)
    {
        var url = $"api/v1/extract-text?mode={Uri.EscapeDataString(mode)}";
        if (mode == "columns" && minGap > 0) url += $"&min_gap={minGap}";
        return await PostJsonAsync(url, pdf, ct).ConfigureAwait(false);
    }

    /// <summary>Search <paramref name="pdf"/> for <paramref name="query"/>. Returns <c>{"results":[...]}</c>.</summary>
    public async Task<JsonNode> SearchAsync(
        byte[] pdf, string query, bool caseSensitive = false, int? page = null,
        CancellationToken ct = default)
    {
        var url = $"api/v1/search?q={Uri.EscapeDataString(query)}&case_sensitive={caseSensitive.ToString().ToLower()}";
        if (page.HasValue) url += $"&page={page}";
        return await PostJsonAsync(url, pdf, ct).ConfigureAwait(false);
    }

    /// <summary>Merge two or more PDFs into one.</summary>
    public async Task<byte[]> MergeAsync(
        IEnumerable<byte[]> pdfs, CancellationToken ct = default)
    {
        using var form = new MultipartFormDataContent();
        int i = 0;
        foreach (var pdf in pdfs)
        {
            var part = new ByteArrayContent(pdf);
            part.Headers.ContentType = PdfMediaType;
            form.Add(part, "files", $"doc{i++}.pdf");
        }
        var resp = await _http.PostAsync("api/v1/merge", form, ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        return await resp.Content.ReadAsByteArrayAsync(ct).ConfigureAwait(false);
    }

    /// <summary>Extract pages <paramref name="start"/>–<paramref name="end"/> (0-based, inclusive).</summary>
    public async Task<byte[]> SplitAsync(
        byte[] pdf, int start = 0, int end = 0, CancellationToken ct = default)
    {
        using var content = PdfContent(pdf);
        var resp = await _http.PostAsync(
            $"api/v1/split?start={start}&end={end}", content, ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        return await resp.Content.ReadAsByteArrayAsync(ct).ConfigureAwait(false);
    }

    /// <summary>Burn all annotations into page content.</summary>
    public async Task<byte[]> FlattenAnnotationsAsync(byte[] pdf, CancellationToken ct = default)
    {
        return await PostPdfAsync("api/v1/annotate/flatten", pdf, ct).ConfigureAwait(false);
    }

    // ── Encrypt ───────────────────────────────────────────────────────────────

    /// <summary>Encrypt a PDF with the default settings (AES-256, all permissions, empty user password).</summary>
    public async Task<byte[]> EncryptAsync(byte[] pdf, CancellationToken ct = default)
    {
        return await PostPdfAsync("api/v1/encrypt", pdf, ct).ConfigureAwait(false);
    }

    /// <summary>
    /// Encrypt a PDF (full rewrite, standard security handler).
    /// </summary>
    /// <param name="userPassword">User (open) password; empty string opens without a prompt.</param>
    /// <param name="ownerPassword">Owner password, or null to reuse the user password.</param>
    /// <param name="algorithm">"aes256" (default), "aes128", or "rc4".</param>
    /// <param name="allow">Comma-separated permission list (default "all"), e.g. "print,copy" or "none".</param>
    public async Task<byte[]> EncryptAsync(
        byte[] pdf,
        string userPassword = "",
        string? ownerPassword = null,
        string? algorithm = null,
        string? allow = null,
        CancellationToken ct = default)
    {
        var url = $"api/v1/encrypt?user_password={Uri.EscapeDataString(userPassword)}";
        if (ownerPassword != null)
        {
            url += $"&owner_password={Uri.EscapeDataString(ownerPassword)}";
        }
        if (algorithm != null)
        {
            url += $"&algorithm={Uri.EscapeDataString(algorithm)}";
        }
        if (allow != null)
        {
            url += $"&allow={Uri.EscapeDataString(allow)}";
        }
        return await PostPdfAsync(url, pdf, ct).ConfigureAwait(false);
    }

    // ── Optimize / Redact / Watermark ─────────────────────────────────────────

    /// <summary>Optimise a PDF with the given options (or defaults if omitted).</summary>
    /// <param name="options">
    /// Optional JSON options object. Supported keys: recompress_streams, deduplicate_resources,
    /// remove_unused_objects, downsample_images, image_max_dpi.
    /// </param>
    public async Task<byte[]> OptimizeAsync(
        byte[] pdf, object? options = null, CancellationToken ct = default)
    {
        using var form = new MultipartFormDataContent();
        AddPdfPart(form, pdf);
        var optsJson = options != null
            ? JsonSerializer.Serialize(options)
            : "{}";
        form.Add(new StringContent(optsJson, Encoding.UTF8, "application/json"), "options", "opts.json");
        var resp = await _http.PostAsync("api/v1/optimize", form, ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        return await resp.Content.ReadAsByteArrayAsync(ct).ConfigureAwait(false);
    }

    /// <summary>
    /// Apply rectangular redactions to <paramref name="pdf"/>.
    /// </summary>
    /// <param name="zones">
    /// Array of objects: <c>{page_index, rect:[x1,y1,x2,y2], overlay_color?:[r,g,b]}</c>.
    /// </param>
    public async Task<byte[]> RedactAsync(
        byte[] pdf, IEnumerable<object> zones, CancellationToken ct = default)
    {
        using var form = new MultipartFormDataContent();
        AddPdfPart(form, pdf);
        var zonesJson = JsonSerializer.Serialize(zones);
        form.Add(new StringContent(zonesJson, Encoding.UTF8, "application/json"), "zones", "zones.json");
        var resp = await _http.PostAsync("api/v1/redact", form, ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        return await resp.Content.ReadAsByteArrayAsync(ct).ConfigureAwait(false);
    }

    /// <summary>Add a text watermark to one or all pages.</summary>
    /// <param name="watermark">
    /// Object with keys: text, x, y, font_size (opt), color (opt, [r,g,b]), font_name (opt), page (opt).
    /// </param>
    public async Task<byte[]> WatermarkAsync(
        byte[] pdf, object watermark, CancellationToken ct = default)
    {
        using var form = new MultipartFormDataContent();
        AddPdfPart(form, pdf);
        var wmJson = JsonSerializer.Serialize(watermark);
        form.Add(new StringContent(wmJson, Encoding.UTF8, "application/json"), "watermark", "wm.json");
        var resp = await _http.PostAsync("api/v1/watermark", form, ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        return await resp.Content.ReadAsByteArrayAsync(ct).ConfigureAwait(false);
    }

    // ── Forms ─────────────────────────────────────────────────────────────────

    /// <summary>Export AcroForm field values as FDF bytes.</summary>
    public async Task<byte[]> ExportFdfAsync(byte[] pdf, CancellationToken ct = default)
    {
        return await PostPdfAsync("api/v1/form/export-fdf", pdf, ct).ConfigureAwait(false);
    }

    /// <summary>Fill AcroForm fields from <paramref name="fdf"/> bytes and return updated PDF.</summary>
    public async Task<byte[]> ImportFdfAsync(
        byte[] pdf, byte[] fdf, CancellationToken ct = default)
    {
        using var form = new MultipartFormDataContent();
        AddPdfPart(form, pdf);
        var fdfPart = new ByteArrayContent(fdf);
        fdfPart.Headers.ContentType = FdfMediaType;
        form.Add(fdfPart, "fdf", "data.fdf");
        var resp = await _http.PostAsync("api/v1/form/import-fdf", form, ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        return await resp.Content.ReadAsByteArrayAsync(ct).ConfigureAwait(false);
    }

    /// <summary>Return true if <paramref name="pdf"/> contains an XFA form.</summary>
    public async Task<bool> XfaDetectAsync(byte[] pdf, CancellationToken ct = default)
    {
        var result = await PostJsonAsync("api/v1/form/xfa/detect", pdf, ct).ConfigureAwait(false);
        return result["is_xfa"]?.GetValue<bool>() ?? false;
    }

    /// <summary>Return the raw XFA XML string from <paramref name="pdf"/>.</summary>
    public async Task<string> XfaExtractAsync(byte[] pdf, CancellationToken ct = default)
    {
        using var content = PdfContent(pdf);
        var resp = await _http.PostAsync("api/v1/form/xfa/extract", content, ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        return await resp.Content.ReadAsStringAsync(ct).ConfigureAwait(false);
    }

    /// <summary>Flatten an XFA form to a static PDF via LibreOffice.</summary>
    public async Task<byte[]> XfaFlattenAsync(byte[] pdf, CancellationToken ct = default)
    {
        return await PostPdfAsync("api/v1/form/xfa/flatten", pdf, ct).ConfigureAwait(false);
    }

    // ── PDF/A ─────────────────────────────────────────────────────────────────

    /// <summary>
    /// Validate <paramref name="pdf"/> against PDF/A conformance <paramref name="level"/> (1b, 2b, 3b).
    /// Returns <c>{"level":"1b","conformant":true,"violations":[]}</c>.
    /// </summary>
    public async Task<JsonNode> ValidatePdfaAsync(
        byte[] pdf, string level = "1b", CancellationToken ct = default)
    {
        return await PostJsonAsync($"api/v1/validate-pdfa?level={Uri.EscapeDataString(level)}", pdf, ct)
            .ConfigureAwait(false);
    }

    /// <summary>Convert <paramref name="pdf"/> to PDF/A conformance <paramref name="level"/> (1b, 2b, 3b).</summary>
    public async Task<byte[]> ConvertPdfaAsync(
        byte[] pdf, string level = "1b", CancellationToken ct = default)
    {
        using var content = PdfContent(pdf);
        var resp = await _http.PostAsync(
            $"api/v1/convert-pdfa?level={Uri.EscapeDataString(level)}", content, ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        return await resp.Content.ReadAsByteArrayAsync(ct).ConfigureAwait(false);
    }

    // ── Health ────────────────────────────────────────────────────────────────

    /// <summary>Return the server health payload.</summary>
    public async Task<JsonNode> HealthAsync(CancellationToken ct = default)
    {
        var resp = await _http.GetAsync("api/v1/health", ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        var json = await resp.Content.ReadAsStringAsync(ct).ConfigureAwait(false);
        return JsonNode.Parse(json)!;
    }

    public void Dispose() => _http.Dispose();

    // ── Helpers ───────────────────────────────────────────────────────────────

    private static ByteArrayContent PdfContent(byte[] pdf)
    {
        var c = new ByteArrayContent(pdf);
        c.Headers.ContentType = PdfMediaType;
        return c;
    }

    private static void AddPdfPart(MultipartFormDataContent form, byte[] pdf)
    {
        var part = new ByteArrayContent(pdf);
        part.Headers.ContentType = PdfMediaType;
        form.Add(part, "pdf", "doc.pdf");
    }

    private async Task<JsonNode> PostJsonAsync(string path, byte[] pdf, CancellationToken ct)
    {
        using var content = PdfContent(pdf);
        var resp = await _http.PostAsync(path, content, ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        var json = await resp.Content.ReadAsStringAsync(ct).ConfigureAwait(false);
        return JsonNode.Parse(json)!;
    }

    private async Task<byte[]> PostPdfAsync(string path, byte[] pdf, CancellationToken ct)
    {
        using var content = PdfContent(pdf);
        var resp = await _http.PostAsync(path, content, ct).ConfigureAwait(false);
        await EnsureSuccessAsync(resp, ct).ConfigureAwait(false);
        return await resp.Content.ReadAsByteArrayAsync(ct).ConfigureAwait(false);
    }

    private static async Task EnsureSuccessAsync(HttpResponseMessage resp, CancellationToken ct)
    {
        if (!resp.IsSuccessStatusCode)
        {
            var body = await resp.Content.ReadAsStringAsync(ct).ConfigureAwait(false);
            throw new PdfCoreException((int)resp.StatusCode, body);
        }
    }
}
