/** HTTP plumbing: JSON responses, error type, bounded body reading, bearer parsing. */

/** Largest request body accepted by any endpoint, in bytes. */
export const MAX_BODY_BYTES = 4096;

/** An error that maps directly to a JSON error response. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message?: string,
    readonly headers: Record<string, string> = {},
  ) {
    super(message ?? code);
    this.name = 'HttpError';
  }
}

/** JSON response; never cacheable (bodies can contain tokens and keys). */
export function json(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra },
  });
}

/** The JSON error response for an {@link HttpError}: `{ error: <code>, message }`. */
export function errorResponse(e: HttpError): Response {
  return json({ error: e.code, message: e.message }, e.status, e.headers);
}

/**
 * Read the body as a JSON object, refusing anything larger than `maxBytes`
 * (413 `body_too_large`; the stream is cancelled, never fully buffered). Invalid UTF-8 or JSON, or a
 * body that is not an object, is 400.
 */
export async function readJsonObject(request: Request, maxBytes = MAX_BODY_BYTES): Promise<Record<string, unknown>> {
  const bytes = await readBodyBytes(request, maxBytes);
  if (!bytes) throw new HttpError(400, 'invalid_json', 'a JSON object body is required');
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true, ignoreBOM: false }).decode(bytes));
  } catch {
    throw new HttpError(400, 'invalid_json', 'body is not valid UTF-8 JSON');
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new HttpError(400, 'invalid_json', 'body must be a JSON object');
  }
  return parsed as Record<string, unknown>;
}

/**
 * Read the raw request body, refusing anything larger than `maxBytes` (413 `body_too_large`; the stream
 * is cancelled, never fully buffered). Returns `null` when the request has no body at all.
 */
export async function readBodyBytes(request: Request, maxBytes: number): Promise<Uint8Array | null> {
  const declared = request.headers.get('Content-Length');
  if (declared !== null && Number(declared) > maxBytes) throw new HttpError(413, 'body_too_large', `body exceeds ${maxBytes} bytes`);
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > maxBytes) {
      await reader.cancel();
      throw new HttpError(413, 'body_too_large', `body exceeds ${maxBytes} bytes`);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) {
    bytes.set(c, at);
    at += c.length;
  }
  return bytes;
}

/**
 * The token of an `Authorization: Bearer <token>` header.
 * @throws HttpError 401 `missing_token` when absent or not a bearer credential.
 */
export function bearerToken(request: Request): string {
  const m = /^Bearer\s+(\S{1,512})$/i.exec(request.headers.get('Authorization') ?? '');
  if (!m) throw new HttpError(401, 'missing_token', 'Authorization: Bearer <token> is required', { 'WWW-Authenticate': 'Bearer' });
  return m[1]!;
}
