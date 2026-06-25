"""Shared test fixtures."""
import pytest


@pytest.fixture
def minimal_pdf() -> bytes:
    """A minimal syntactically-valid PDF (not truly parseable by pdf-core but
    good enough for mock-based tests that only check HTTP plumbing)."""
    return b"%PDF-1.4\n%%EOF"
