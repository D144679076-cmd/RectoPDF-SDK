"""Synchronous Python client for the pdf-core REST API."""
from __future__ import annotations

import json
from typing import Any

import httpx

from .exceptions import PdfCoreError

_PDF = "application/pdf"


class PdfCoreClient:
    """Synchronous client for the pdf-core REST API.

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

    # ── Render ────────────────────────────────────────────────────────────────

    def render_page(self, pdf: bytes, page: int = 0, scale: float = 1.0) -> bytes:
        """Render a page to PNG bytes."""
        resp = self._http.post(
            "/api/v1/render",
            content=pdf,
            headers={"content-type": _PDF},
            params={"page": page, "scale": scale},
        )
        _raise(resp)
        return resp.content

    # ── Document ──────────────────────────────────────────────────────────────

    def extract_text(
        self,
        pdf: bytes,
        page: int | None = None,
        *,
        mode: str | None = None,
        min_gap: float | None = None,
    ) -> dict[str, Any]:
        """Extract text from all pages or a specific page.

        `mode`: `"plain"` (default), `"columns"` (column-aware reading
        order), or `"dehyphenated"` (repairs hyphen-broken words).
        `min_gap` applies to columns mode (minimum gutter width).
        """
        params: dict[str, Any] = {}
        if page is not None:
            params["page"] = page
        if mode is not None:
            params["mode"] = mode
        if min_gap is not None:
            params["min_gap"] = min_gap
        return self._post_json("/api/v1/extract-text", content=pdf, params=params)

    def search(
        self,
        pdf: bytes,
        query: str,
        *,
        case_sensitive: bool = False,
        page: int | None = None,
    ) -> dict[str, Any]:
        """Search for occurrences of *query* in the PDF."""
        params: dict[str, Any] = {"q": query, "case_sensitive": str(case_sensitive).lower()}
        if page is not None:
            params["page"] = page
        return self._post_json("/api/v1/search", content=pdf, params=params)

    def merge(self, *pdfs: bytes) -> bytes:
        """Merge multiple PDFs into one."""
        files = [("files", (f"doc{i}.pdf", pdf, _PDF)) for i, pdf in enumerate(pdfs)]
        resp = self._http.post("/api/v1/merge", files=files)
        _raise(resp)
        return resp.content

    def split(self, pdf: bytes, *, start: int = 0, end: int) -> bytes:
        """Extract pages *start*–*end* (0-based, inclusive) from *pdf*."""
        resp = self._http.post(
            "/api/v1/split",
            content=pdf,
            headers={"content-type": _PDF},
            params={"start": start, "end": end},
        )
        _raise(resp)
        return resp.content

    def flatten_annotations(self, pdf: bytes) -> bytes:
        """Burn all annotations into page content."""
        resp = self._http.post(
            "/api/v1/annotate/flatten",
            content=pdf,
            headers={"content-type": _PDF},
        )
        _raise(resp)
        return resp.content

    # ── Encrypt ───────────────────────────────────────────────────────────────

    def encrypt(
        self,
        pdf: bytes,
        user_password: str = "",
        *,
        owner_password: str | None = None,
        algorithm: str | None = None,
        allow: str | None = None,
    ) -> bytes:
        """Encrypt a PDF (full rewrite, standard security handler).

        `algorithm`: `"aes256"` (default), `"aes128"`, or `"rc4"`.
        `allow`: comma-separated permission list (default `all`), e.g.
        `"print,copy"` or `"none"`.
        """
        params: dict[str, Any] = {"user_password": user_password}
        if owner_password is not None:
            params["owner_password"] = owner_password
        if algorithm is not None:
            params["algorithm"] = algorithm
        if allow is not None:
            params["allow"] = allow
        resp = self._http.post(
            "/api/v1/encrypt",
            content=pdf,
            headers={"content-type": _PDF},
            params=params,
        )
        _raise(resp)
        return resp.content

    # ── Optimize / Redact / Watermark (multipart) ─────────────────────────────

    def optimize(
        self,
        pdf: bytes,
        *,
        recompress_streams: bool = True,
        deduplicate_resources: bool = True,
        remove_unused_objects: bool = True,
        downsample_images: bool = False,
        image_max_dpi: int = 150,
    ) -> bytes:
        """Optimise a PDF (recompress streams, deduplicate resources, etc.)."""
        options = json.dumps(
            {
                "recompress_streams": recompress_streams,
                "deduplicate_resources": deduplicate_resources,
                "remove_unused_objects": remove_unused_objects,
                "downsample_images": downsample_images,
                "image_max_dpi": image_max_dpi,
            }
        )
        resp = self._http.post(
            "/api/v1/optimize",
            files={"pdf": ("doc.pdf", pdf, _PDF), "options": ("options.json", options.encode(), "application/json")},
        )
        _raise(resp)
        return resp.content

    def redact(self, pdf: bytes, zones: list[dict[str, Any]]) -> bytes:
        """Apply rectangular redactions.

        *zones* is a list of dicts with keys:
          - ``page_index`` (int): 0-based page index.
          - ``rect`` ([x1, y1, x2, y2]): redaction rectangle in PDF points.
          - ``overlay_color`` ([r, g, b], optional): fill colour (0.0–1.0).
        """
        resp = self._http.post(
            "/api/v1/redact",
            files={
                "pdf": ("doc.pdf", pdf, _PDF),
                "zones": ("zones.json", json.dumps(zones).encode(), "application/json"),
            },
        )
        _raise(resp)
        return resp.content

    def watermark(
        self,
        pdf: bytes,
        text: str,
        *,
        x: float,
        y: float,
        font_size: float = 24.0,
        color: tuple[float, float, float] = (0.5, 0.5, 0.5),
        font_name: str = "Helvetica",
        page: int | None = None,
    ) -> bytes:
        """Add a text watermark to one or all pages."""
        wm: dict[str, Any] = {
            "text": text,
            "x": x,
            "y": y,
            "font_size": font_size,
            "color": list(color),
            "font_name": font_name,
        }
        if page is not None:
            wm["page"] = page
        resp = self._http.post(
            "/api/v1/watermark",
            files={
                "pdf": ("doc.pdf", pdf, _PDF),
                "watermark": ("wm.json", json.dumps(wm).encode(), "application/json"),
            },
        )
        _raise(resp)
        return resp.content

    # ── Forms ─────────────────────────────────────────────────────────────────

    def export_fdf(self, pdf: bytes) -> bytes:
        """Export AcroForm field values as FDF bytes."""
        resp = self._http.post(
            "/api/v1/form/export-fdf",
            content=pdf,
            headers={"content-type": _PDF},
        )
        _raise(resp)
        return resp.content

    def import_fdf(self, pdf: bytes, fdf: bytes) -> bytes:
        """Fill AcroForm fields from *fdf* bytes and return updated PDF."""
        resp = self._http.post(
            "/api/v1/form/import-fdf",
            files={"pdf": ("doc.pdf", pdf, _PDF), "fdf": ("data.fdf", fdf, "application/vnd.fdf")},
        )
        _raise(resp)
        return resp.content

    def xfa_detect(self, pdf: bytes) -> bool:
        """Return True if *pdf* contains an XFA form."""
        result = self._post_json("/api/v1/form/xfa/detect", content=pdf)
        return bool(result.get("is_xfa"))

    def xfa_extract(self, pdf: bytes) -> str:
        """Return the raw XFA XML string from *pdf*."""
        resp = self._http.post(
            "/api/v1/form/xfa/extract",
            content=pdf,
            headers={"content-type": _PDF},
        )
        _raise(resp)
        return resp.text

    def xfa_flatten(self, pdf: bytes) -> bytes:
        """Flatten an XFA form to a static PDF via LibreOffice."""
        resp = self._http.post(
            "/api/v1/form/xfa/flatten",
            content=pdf,
            headers={"content-type": _PDF},
        )
        _raise(resp)
        return resp.content

    # ── PDF/A ─────────────────────────────────────────────────────────────────

    def validate_pdfa(self, pdf: bytes, level: str = "1b") -> dict[str, Any]:
        """Validate *pdf* against PDF/A conformance *level* (1b, 2b, 3b)."""
        return self._post_json("/api/v1/validate-pdfa", content=pdf, params={"level": level})

    def convert_pdfa(self, pdf: bytes, level: str = "1b") -> bytes:
        """Convert *pdf* to PDF/A conformance *level* (1b, 2b, 3b)."""
        resp = self._http.post(
            "/api/v1/convert-pdfa",
            content=pdf,
            headers={"content-type": _PDF},
            params={"level": level},
        )
        _raise(resp)
        return resp.content

    # ── Health ────────────────────────────────────────────────────────────────

    def health(self) -> dict[str, Any]:
        """Return the server health payload."""
        resp = self._http.get("/api/v1/health")
        _raise(resp)
        return resp.json()

    # ── Context manager ───────────────────────────────────────────────────────

    def close(self) -> None:
        self._http.close()

    def __enter__(self) -> "PdfCoreClient":
        return self

    def __exit__(self, *_: object) -> None:
        self.close()

    # ── Helpers ───────────────────────────────────────────────────────────────

    def _post_json(self, path: str, **kwargs: object) -> dict[str, Any]:
        if "content" in kwargs:
            kwargs.setdefault("headers", {})
            kwargs["headers"]["content-type"] = _PDF  # type: ignore[index]
        resp = self._http.post(path, **kwargs)  # type: ignore[arg-type]
        _raise(resp)
        return resp.json()


def _raise(resp: httpx.Response) -> None:
    if resp.is_error:
        raise PdfCoreError(resp.status_code, resp.text)
