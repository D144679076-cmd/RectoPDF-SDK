package com.pdfcore.client;

import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import org.json.JSONObject;
import org.junit.jupiter.api.*;

import static org.junit.jupiter.api.Assertions.*;

class PdfCoreClientTest {

    private static final byte[] STUB_PDF = "%PDF-1.4\n%%EOF".getBytes();

    private MockWebServer server;
    private PdfCoreClient client;

    @BeforeEach
    void setUp() throws Exception {
        server = new MockWebServer();
        server.start();
        client = new PdfCoreClient(server.url("/").toString(), "test-key");
    }

    @AfterEach
    void tearDown() throws Exception {
        client.close();
        server.shutdown();
    }

    @Test
    void health_returns_status_ok() throws Exception {
        server.enqueue(new MockResponse()
            .setBody("{\"status\":\"ok\",\"version\":\"0.1.0\"}")
            .addHeader("Content-Type", "application/json"));
        JSONObject result = client.health();
        assertEquals("ok", result.getString("status"));
    }

    @Test
    void extract_text_parses_response() throws Exception {
        server.enqueue(new MockResponse()
            .setBody("{\"pages\":[{\"page\":0,\"text\":\"Hello\"}]}")
            .addHeader("Content-Type", "application/json"));
        JSONObject result = client.extractText(STUB_PDF);
        assertEquals("Hello", result.getJSONArray("pages").getJSONObject(0).getString("text"));
    }

    @Test
    void render_page_returns_bytes() throws Exception {
        byte[] png = new byte[]{(byte) 0x89, 'P', 'N', 'G'};
        server.enqueue(new MockResponse()
            .setBody(new okio.Buffer().write(png))
            .addHeader("Content-Type", "image/png"));
        byte[] result = client.renderPage(STUB_PDF, 0, 1.0);
        assertArrayEquals(png, result);
    }

    @Test
    void error_response_throws_pdf_core_exception() throws Exception {
        server.enqueue(new MockResponse()
            .setResponseCode(422)
            .setBody("invalid PDF"));
        PdfCoreException ex = assertThrows(PdfCoreException.class,
            () -> client.extractText(STUB_PDF));
        assertEquals(422, ex.getStatusCode());
    }

    @Test
    void merge_sends_multipart() throws Exception {
        server.enqueue(new MockResponse()
            .setBody(new okio.Buffer().write(STUB_PDF))
            .addHeader("Content-Type", "application/pdf"));
        byte[] result = client.merge(STUB_PDF, STUB_PDF);
        assertNotNull(result);
        var req = server.takeRequest();
        assertTrue(req.getHeader("Content-Type").startsWith("multipart/form-data"));
    }
}
