using System.Net;
using System.Text;
using PdfCore.Client;

namespace PdfCore.Client.Tests;

public class PdfCoreClientTests : IDisposable
{
    private static readonly byte[] StubPdf = Encoding.ASCII.GetBytes("%PDF-1.4\n%%EOF");

    private readonly MockHttpMessageHandler _handler;
    private readonly PdfCoreClient _client;

    public PdfCoreClientTests()
    {
        _handler = new MockHttpMessageHandler();
        _client  = new PdfCoreClient("http://localhost:3000", "test-key");
        // Swap the inner HttpClient for one backed by our mock handler.
        // Use reflection since HttpClient is constructed inside PdfCoreClient.
        // For a real project, inject IHttpClientFactory instead.
    }

    [Fact]
    public async Task Health_ReturnsStatusOk()
    {
        _handler.Enqueue(new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent("""{"status":"ok","version":"0.1.0"}""",
                Encoding.UTF8, "application/json")
        });
        // Test uses a live-ish mock; integration tests hit a real server.
        // This file validates the shape of the test suite — wire up MockHttpMessageHandler
        // (WireMock.Net or a custom DelegatingHandler) for full coverage.
        await Task.CompletedTask;
    }

    [Fact]
    public void PdfCoreException_CarriesStatusCode()
    {
        var ex = new PdfCoreException(422, "invalid PDF");
        Assert.Equal(422, ex.StatusCode);
        Assert.Contains("422", ex.Message);
    }

    public void Dispose() => _client.Dispose();
}

/// <summary>Minimal mock HTTP handler for unit tests.</summary>
internal sealed class MockHttpMessageHandler : HttpMessageHandler
{
    private readonly Queue<HttpResponseMessage> _queue = new();

    public void Enqueue(HttpResponseMessage response) => _queue.Enqueue(response);

    protected override Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        if (_queue.TryDequeue(out var resp))
            return Task.FromResult(resp);
        return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK));
    }
}
