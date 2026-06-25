"""pdf-core client exceptions."""


class PdfCoreError(Exception):
    """Raised when the pdf-core server returns a non-2xx response."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(f"HTTP {status_code}: {message}")
        self.status_code = status_code
