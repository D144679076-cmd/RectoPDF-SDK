namespace PdfCore.Client;

/// <summary>Thrown when the pdf-core server returns a non-2xx HTTP response.</summary>
public sealed class PdfCoreException : Exception
{
    public int StatusCode { get; }

    public PdfCoreException(int statusCode, string message)
        : base($"HTTP {statusCode}: {message}")
    {
        StatusCode = statusCode;
    }
}
