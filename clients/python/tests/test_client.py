"""Unit tests for PdfCoreClient — mock transport, no live server required."""
import httpx
import pytest
import respx

from pdf_core_client import PdfCoreClient, PdfCoreError

BASE = "http://localhost:3000"


@respx.mock
def test_health():
    respx.get(f"{BASE}/api/v1/health").mock(
        return_value=httpx.Response(200, json={"status": "ok", "version": "0.1.0"})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        result = c.health()
    assert result["status"] == "ok"


@respx.mock
def test_extract_text(minimal_pdf):
    respx.post(f"{BASE}/api/v1/extract-text").mock(
        return_value=httpx.Response(200, json={"pages": [{"page": 0, "text": "Hello"}]})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        result = c.extract_text(minimal_pdf)
    assert result["pages"][0]["text"] == "Hello"


@respx.mock
def test_render_page(minimal_pdf):
    png_stub = b"\x89PNG\r\nfake"
    respx.post(f"{BASE}/api/v1/render").mock(
        return_value=httpx.Response(200, content=png_stub, headers={"content-type": "image/png"})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        data = c.render_page(minimal_pdf, page=0, scale=2.0)
    assert data == png_stub


@respx.mock
def test_search(minimal_pdf):
    respx.post(f"{BASE}/api/v1/search").mock(
        return_value=httpx.Response(
            200, json={"results": [{"page": 0, "text": "Hello", "bounds": [0, 0, 10, 10]}]}
        )
    )
    with PdfCoreClient(BASE, "test-key") as c:
        result = c.search(minimal_pdf, "Hello")
    assert result["results"][0]["text"] == "Hello"


@respx.mock
def test_merge(minimal_pdf):
    respx.post(f"{BASE}/api/v1/merge").mock(
        return_value=httpx.Response(200, content=minimal_pdf, headers={"content-type": "application/pdf"})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        data = c.merge(minimal_pdf, minimal_pdf)
    assert data == minimal_pdf


@respx.mock
def test_split(minimal_pdf):
    respx.post(f"{BASE}/api/v1/split").mock(
        return_value=httpx.Response(200, content=minimal_pdf, headers={"content-type": "application/pdf"})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        data = c.split(minimal_pdf, start=0, end=2)
    assert data == minimal_pdf


@respx.mock
def test_optimize(minimal_pdf):
    respx.post(f"{BASE}/api/v1/optimize").mock(
        return_value=httpx.Response(200, content=minimal_pdf, headers={"content-type": "application/pdf"})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        data = c.optimize(minimal_pdf)
    assert data == minimal_pdf


@respx.mock
def test_redact(minimal_pdf):
    zone = {"page_index": 0, "rect": [10.0, 10.0, 100.0, 30.0]}
    respx.post(f"{BASE}/api/v1/redact").mock(
        return_value=httpx.Response(200, content=minimal_pdf, headers={"content-type": "application/pdf"})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        data = c.redact(minimal_pdf, [zone])
    assert data == minimal_pdf


@respx.mock
def test_watermark(minimal_pdf):
    respx.post(f"{BASE}/api/v1/watermark").mock(
        return_value=httpx.Response(200, content=minimal_pdf, headers={"content-type": "application/pdf"})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        data = c.watermark(minimal_pdf, "DRAFT", x=100.0, y=400.0)
    assert data == minimal_pdf


@respx.mock
def test_flatten_annotations(minimal_pdf):
    respx.post(f"{BASE}/api/v1/annotate/flatten").mock(
        return_value=httpx.Response(200, content=minimal_pdf, headers={"content-type": "application/pdf"})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        data = c.flatten_annotations(minimal_pdf)
    assert data == minimal_pdf


@respx.mock
def test_export_fdf(minimal_pdf):
    fdf_stub = b"%FDF-1.2\n%%EOF"
    respx.post(f"{BASE}/api/v1/form/export-fdf").mock(
        return_value=httpx.Response(200, content=fdf_stub, headers={"content-type": "application/vnd.fdf"})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        data = c.export_fdf(minimal_pdf)
    assert data == fdf_stub


@respx.mock
def test_import_fdf(minimal_pdf):
    fdf_stub = b"%FDF-1.2\n%%EOF"
    respx.post(f"{BASE}/api/v1/form/import-fdf").mock(
        return_value=httpx.Response(200, content=minimal_pdf, headers={"content-type": "application/pdf"})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        data = c.import_fdf(minimal_pdf, fdf_stub)
    assert data == minimal_pdf


@respx.mock
def test_xfa_detect(minimal_pdf):
    respx.post(f"{BASE}/api/v1/form/xfa/detect").mock(
        return_value=httpx.Response(200, json={"is_xfa": False})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        assert c.xfa_detect(minimal_pdf) is False


@respx.mock
def test_validate_pdfa(minimal_pdf):
    respx.post(f"{BASE}/api/v1/validate-pdfa").mock(
        return_value=httpx.Response(200, json={"level": "1b", "conformant": True, "violations": []})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        result = c.validate_pdfa(minimal_pdf)
    assert result["conformant"] is True


@respx.mock
def test_convert_pdfa(minimal_pdf):
    respx.post(f"{BASE}/api/v1/convert-pdfa").mock(
        return_value=httpx.Response(200, content=minimal_pdf, headers={"content-type": "application/pdf"})
    )
    with PdfCoreClient(BASE, "test-key") as c:
        data = c.convert_pdfa(minimal_pdf, level="2b")
    assert data == minimal_pdf


@respx.mock
def test_error_raises_pdf_core_error(minimal_pdf):
    respx.post(f"{BASE}/api/v1/extract-text").mock(
        return_value=httpx.Response(422, text="invalid PDF structure at offset 0")
    )
    with PdfCoreClient(BASE, "test-key") as c:
        with pytest.raises(PdfCoreError) as exc_info:
            c.extract_text(minimal_pdf)
    assert exc_info.value.status_code == 422
