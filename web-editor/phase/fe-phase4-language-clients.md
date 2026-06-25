# FE Phase 4 — Python / Java / .NET REST Client Libraries

**Status:** Complete — 2026-06-24
**Effort:** ~6–8 weeks
**Priority:** P2 — enables server-side workflows in any language
**Depends on:** `phase3-rest-api.md` (the Rust HTTP server must be running and have a stable API)

## Context

Once the REST API server (`pdf-server`) is running, language-specific client libraries make it accessible to developers who cannot use the WASM SDK (Python backends, Java services, .NET applications). This phase generates and publishes thin HTTP wrapper libraries for the four most common backend languages.

The source of truth is an OpenAPI 3.1 spec (`openapi.yaml`) auto-generated from the axum server using `utoipa`. Client libraries are generated from this spec, then hand-polished for idiomatic usage in each language.

## Step 1 — OpenAPI Spec Generation

In `pdf-editor-rust-core/src/server/routes.rs`, annotate handlers with `utoipa`:

```rust
use utoipa::{OpenApi, ToSchema};

#[derive(OpenApi)]
#[openapi(
    info(
        title = "pdf-core REST API",
        version = "0.1.0",
        description = "Server-side PDF processing: render, extract, edit, sign"
    ),
    paths(
        handlers::render,
        handlers::extract_text,
        handlers::search,
        handlers::merge,
        handlers::split,
        handlers::optimize,
        handlers::redact,
        handlers::export_fdf,
        handlers::import_fdf,
        handlers::flatten_annotations,
        handlers::watermark,
        handlers::validate_pdfa,
        handlers::convert_pdfa,
        handlers::health,
    ),
    tags(
        (name = "document", description = "Document-level operations"),
        (name = "render", description = "Page rendering"),
        (name = "forms", description = "AcroForm operations"),
        (name = "metadata", description = "Document metadata"),
    )
)]
pub struct ApiDoc;
```

Add a `/api/v1/openapi.json` endpoint:

```rust
.route("/api/v1/openapi.json", axum::routing::get(|| async {
    axum::Json(ApiDoc::openapi())
}))
```

Generate the spec at build time:

```bash
cargo run --features server --bin pdf-server -- --dump-openapi > openapi.yaml
```

## Step 2 — Python Client (`clients/python/`)

### Package: `pdf-core-client` on PyPI

```
clients/python/
  pdf_core_client/
    __init__.py
    client.py        — PdfCoreClient class
    models.py        — Pydantic response models
    exceptions.py    — PdfCoreError hierarchy
  tests/
    test_client.py
  pyproject.toml
  README.md
```

### `clients/python/pdf_core_client/client.py`

```python
"""pdf-core REST client."""
from __future__ import annotations

import httpx
from pathlib import Path
from typing import IO, Iterator


class PdfCoreClient:
    """
    Synchronous client for the pdf-core REST API.

    Example::

        client = PdfCoreClient("http://localhost:3000", api_key="your-key")
        text = client.extract_text(open("doc.pdf", "rb").read())
        png  = client.render_page(pdf_bytes, page=0, scale=2.0)
    """

    def __init__(self, base_url: str, api_key: str, timeout: float = 30.0) -> None:
        self._http = httpx.Client(
            base_url=base_url,
            headers={"X-API-Key": api_key},
            timeout=timeout,
        )

    # ── Document ──────────────────────────────────────────────────────────────

    def extract_text(self, pdf: bytes, page: int | None = None) -> dict:
        """Extract text from all pages or a specific page."""
        params = {"page": page} if page is not None else {}
        return self._post_json("/api/v1/extract-text", content=pdf, params=params)

    def search(self, pdf: bytes, query: str) -> dict:
        return self._post_json("/api/v1/search", content=pdf, params={"q": query})

    # ── Render ────────────────────────────────────────────────────────────────

    def render_page(self, pdf: bytes, page: int = 0, scale: float = 1.0) -> bytes:
        """Render a page to PNG bytes."""
        resp = self._http.post(
            "/api/v1/render",
            content=pdf,
            params={"page": page, "scale": scale},
        )
        _raise_for_status(resp)
        return resp.content

    # ── Operations ────────────────────────────────────────────────────────────

    def merge(self, *pdfs: bytes) -> bytes:
        """Merge multiple PDFs into one."""
        files = [("files", (f"doc{i}.pdf", pdf, "application/pdf")) for i, pdf in enumerate(pdfs)]
        resp = self._http.post("/api/v1/merge", files=files)
        _raise_for_status(resp)
        return resp.content

    def split(self, pdf: bytes, start: int, end: int) -> bytes:
        resp = self._http.post("/api/v1/split", content=pdf, params={"start": start, "end": end})
        _raise_for_status(resp)
        return resp.content

    def redact(self, pdf: bytes, zones: list[dict]) -> bytes:
        """Apply redactions. zones = [{"page": 0, "x": 10, "y": 10, "width": 100, "height": 20}]"""
        import json
        resp = self._http.post("/api/v1/redact", content=pdf, params={"zones": json.dumps(zones)})
        _raise_for_status(resp)
        return resp.content

    def flatten_annotations(self, pdf: bytes) -> bytes:
        resp = self._http.post("/api/v1/annotate/flatten", content=pdf)
        _raise_for_status(resp)
        return resp.content

    def watermark(self, pdf: bytes, text: str, opacity: float = 0.3, angle: float = 45) -> bytes:
        import json
        opts = json.dumps({"text": text, "opacity": opacity, "angle": angle})
        resp = self._http.post("/api/v1/watermark", content=pdf, params={"options": opts})
        _raise_for_status(resp)
        return resp.content

    def optimize(self, pdf: bytes, compress_images: bool = True) -> bytes:
        import json
        resp = self._http.post("/api/v1/optimize", content=pdf,
                               params={"options": json.dumps({"compress_images": compress_images})})
        _raise_for_status(resp)
        return resp.content

    # ── Forms ─────────────────────────────────────────────────────────────────

    def export_fdf(self, pdf: bytes) -> bytes:
        resp = self._http.post("/api/v1/form/export-fdf", content=pdf)
        _raise_for_status(resp)
        return resp.content

    def import_fdf(self, pdf: bytes, fdf: bytes) -> bytes:
        resp = self._http.post("/api/v1/form/import-fdf",
                               files={"pdf": ("doc.pdf", pdf), "fdf": ("data.fdf", fdf)})
        _raise_for_status(resp)
        return resp.content

    # ── PDF/A ─────────────────────────────────────────────────────────────────

    def validate_pdfa(self, pdf: bytes, level: str = "1b") -> dict:
        return self._post_json("/api/v1/validate-pdfa", content=pdf, params={"level": level})

    def convert_pdfa(self, pdf: bytes, level: str = "1b") -> bytes:
        resp = self._http.post("/api/v1/convert-pdfa", content=pdf, params={"level": level})
        _raise_for_status(resp)
        return resp.content

    # ── Health ────────────────────────────────────────────────────────────────

    def health(self) -> dict:
        return self._http.get("/api/v1/health").json()

    def close(self) -> None:
        self._http.close()

    def __enter__(self) -> "PdfCoreClient":
        return self

    def __exit__(self, *_) -> None:
        self.close()

    def _post_json(self, path: str, **kwargs) -> dict:
        resp = self._http.post(path, **kwargs)
        _raise_for_status(resp)
        return resp.json()


def _raise_for_status(resp: httpx.Response) -> None:
    if resp.is_error:
        from .exceptions import PdfCoreError
        raise PdfCoreError(resp.status_code, resp.text)
```

### `clients/python/pdf_core_client/exceptions.py`

```python
class PdfCoreError(Exception):
    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(f"HTTP {status_code}: {message}")
        self.status_code = status_code
```

### `clients/python/pyproject.toml`

```toml
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "pdf-core-client"
version = "0.1.0"
description = "Python client for the pdf-core REST API"
requires-python = ">=3.10"
dependencies = ["httpx>=0.27"]

[project.optional-dependencies]
dev = ["pytest", "pytest-httpx", "respx"]
```

---

## Step 3 — Java Client (`clients/java/`)

### Package: `com.pdfcore:pdf-core-client` on Maven Central

```java
// PdfCoreClient.java
package com.pdfcore.client;

import okhttp3.*;
import org.json.JSONObject;
import java.io.IOException;

public class PdfCoreClient implements AutoCloseable {
    private final OkHttpClient http;
    private final String baseUrl;
    private static final MediaType PDF = MediaType.parse("application/pdf");

    public PdfCoreClient(String baseUrl, String apiKey) {
        this.baseUrl = baseUrl;
        this.http = new OkHttpClient.Builder()
            .addInterceptor(chain -> chain.proceed(
                chain.request().newBuilder()
                    .header("X-API-Key", apiKey)
                    .build()
            ))
            .build();
    }

    public byte[] renderPage(byte[] pdf, int page, double scale) throws IOException {
        Request req = new Request.Builder()
            .url(baseUrl + "/api/v1/render?page=" + page + "&scale=" + scale)
            .post(RequestBody.create(pdf, PDF))
            .build();
        try (Response resp = http.newCall(req).execute()) {
            assertOk(resp);
            return resp.body().bytes();
        }
    }

    public JSONObject extractText(byte[] pdf) throws IOException {
        return postJson("/api/v1/extract-text", pdf);
    }

    public byte[] merge(byte[]... pdfs) throws IOException {
        MultipartBody.Builder builder = new MultipartBody.Builder().setType(MultipartBody.FORM);
        for (int i = 0; i < pdfs.length; i++) {
            builder.addFormDataPart("files", "doc" + i + ".pdf",
                RequestBody.create(pdfs[i], PDF));
        }
        Request req = new Request.Builder()
            .url(baseUrl + "/api/v1/merge")
            .post(builder.build())
            .build();
        try (Response resp = http.newCall(req).execute()) {
            assertOk(resp);
            return resp.body().bytes();
        }
    }

    private JSONObject postJson(String path, byte[] body) throws IOException {
        Request req = new Request.Builder()
            .url(baseUrl + path)
            .post(RequestBody.create(body, PDF))
            .build();
        try (Response resp = http.newCall(req).execute()) {
            assertOk(resp);
            return new JSONObject(resp.body().string());
        }
    }

    private void assertOk(Response resp) throws IOException {
        if (!resp.isSuccessful()) {
            throw new PdfCoreException(resp.code(), resp.body().string());
        }
    }

    @Override
    public void close() { http.dispatcher().executorService().shutdown(); }
}
```

### `pom.xml` (Maven)

```xml
<groupId>com.pdfcore</groupId>
<artifactId>pdf-core-client</artifactId>
<version>0.1.0</version>
<dependencies>
  <dependency>
    <groupId>com.squareup.okhttp3</groupId>
    <artifactId>okhttp</artifactId>
    <version>4.12.0</version>
  </dependency>
  <dependency>
    <groupId>org.json</groupId>
    <artifactId>json</artifactId>
    <version>20240303</version>
  </dependency>
</dependencies>
```

---

## Step 4 — .NET Client (`clients/dotnet/`)

### NuGet package: `PdfCore.Client`

```csharp
// PdfCoreClient.cs
using System.Net.Http.Headers;

namespace PdfCore.Client;

public class PdfCoreClient : IDisposable
{
    private readonly HttpClient _http;

    public PdfCoreClient(string baseUrl, string apiKey)
    {
        _http = new HttpClient { BaseAddress = new Uri(baseUrl) };
        _http.DefaultRequestHeaders.Add("X-API-Key", apiKey);
    }

    public async Task<byte[]> RenderPageAsync(byte[] pdf, int page = 0, double scale = 1.0,
        CancellationToken ct = default)
    {
        using var content = new ByteArrayContent(pdf);
        content.Headers.ContentType = new MediaTypeHeaderValue("application/pdf");
        var resp = await _http.PostAsync($"/api/v1/render?page={page}&scale={scale}", content, ct);
        resp.EnsureSuccessStatusCode();
        return await resp.Content.ReadAsByteArrayAsync(ct);
    }

    public async Task<JsonDocument> ExtractTextAsync(byte[] pdf, int? page = null,
        CancellationToken ct = default)
    {
        var url = page.HasValue ? $"/api/v1/extract-text?page={page}" : "/api/v1/extract-text";
        using var content = new ByteArrayContent(pdf);
        content.Headers.ContentType = new MediaTypeHeaderValue("application/pdf");
        var resp = await _http.PostAsync(url, content, ct);
        resp.EnsureSuccessStatusCode();
        var stream = await resp.Content.ReadAsStreamAsync(ct);
        return await JsonDocument.ParseAsync(stream, cancellationToken: ct);
    }

    public async Task<byte[]> MergeAsync(IEnumerable<byte[]> pdfs, CancellationToken ct = default)
    {
        using var form = new MultipartFormDataContent();
        int i = 0;
        foreach (var pdf in pdfs)
            form.Add(new ByteArrayContent(pdf), "files", $"doc{i++}.pdf");
        var resp = await _http.PostAsync("/api/v1/merge", form, ct);
        resp.EnsureSuccessStatusCode();
        return await resp.Content.ReadAsByteArrayAsync(ct);
    }

    public void Dispose() => _http.Dispose();
}
```

### `PdfCore.Client.csproj`

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
    <PackageId>PdfCore.Client</PackageId>
    <Version>0.1.0</Version>
    <PackageTags>pdf;wasm;rust;rest</PackageTags>
  </PropertyGroup>
</Project>
```

---

## Step 5 — GitHub Actions: Auto-Regenerate Clients

File: `.github/workflows/clients.yml`

```yaml
name: Regenerate language clients

on:
  push:
    paths: ['openapi.yaml']

jobs:
  regen:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: openapi-generators/openapitools-generator-action@v1
        with:
          generator: python
          openapi-file: openapi.yaml
          generator-tag: v7.5.0
          config-file: clients/python/.openapi-generator-config.json
          output-dir: clients/python/pdf_core_client/_generated
      - uses: openapi-generators/openapitools-generator-action@v1
        with:
          generator: java
          openapi-file: openapi.yaml
          output-dir: clients/java/generated
      - name: Commit regenerated clients
        run: |
          git config user.email "ci@github.com"
          git config user.name "CI"
          git add clients/
          git commit -m "chore(clients): regenerate from openapi.yaml" || true
          git push
```

---

## Tests

### Python

```python
# clients/python/tests/test_client.py
import pytest
import respx
import httpx
from pdf_core_client import PdfCoreClient

@respx.mock
def test_health():
    respx.get("http://localhost:3000/api/v1/health").mock(
        return_value=httpx.Response(200, json={"status": "ok", "version": "0.1.0"})
    )
    with PdfCoreClient("http://localhost:3000", "test-key") as c:
        assert c.health()["status"] == "ok"

@respx.mock
def test_extract_text(minimal_pdf: bytes):
    respx.post("http://localhost:3000/api/v1/extract-text").mock(
        return_value=httpx.Response(200, json={"pages": [{"page": 0, "text": "Hello"}]})
    )
    with PdfCoreClient("http://localhost:3000", "test-key") as c:
        result = c.extract_text(minimal_pdf)
        assert result["pages"][0]["text"] == "Hello"
```

### Integration (against live server)

```bash
# Start server
PDF_CORE_LICENSE=test_pro_key cargo run --features server --bin pdf-server &

# Python
cd clients/python
pip install -e ".[dev]"
pytest tests/ -k "integration" --server=http://localhost:3000 --api-key=test_pro_key

# Java
cd clients/java && mvn test -Dserver=http://localhost:3000

# .NET
cd clients/dotnet && dotnet test
```

## Verification

```bash
# Generate OpenAPI spec
cargo run --features server --bin pdf-server -- --dump-openapi > openapi.yaml

# Validate spec
npx @stoplight/spectral-cli lint openapi.yaml

# Install and test Python client
cd clients/python
pip install -e . && python -c "from pdf_core_client import PdfCoreClient; print('OK')"

# Build .NET client
cd clients/dotnet && dotnet build

# Build Java client
cd clients/java && mvn package -DskipTests
```
