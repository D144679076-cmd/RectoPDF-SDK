package com.pdfcore.client;

/** Thrown when the pdf-core server returns a non-2xx HTTP response. */
public class PdfCoreException extends Exception {
    private final int statusCode;

    public PdfCoreException(int statusCode, String message) {
        super("HTTP " + statusCode + ": " + message);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
