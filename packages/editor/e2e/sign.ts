/**
 * Signing harness: a minimal integrator page that signs and verifies PDFs with
 * the public @pdf-core/sdk wrappers against the real WASM build. Inputs arrive
 * through file choosers and buttons, as for a user. The Enterprise test licence
 * key comes from the `license-key` query parameter (minted in Node by the test).
 */
import { PdfEditor, activateLicense, initPdfSdk } from '@pdf-core/sdk';
import type { FetchTransport, SignatureVerification } from '@pdf-core/sdk';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const status = (s: string): void => {
  $('status').textContent = s;
};
const bytesOf = async (id: string): Promise<Uint8Array | null> => {
  const f = $<HTMLInputElement>(id).files?.[0];
  return f ? new Uint8Array(await f.arrayBuffer()) : null;
};

function show(results: SignatureVerification[]): void {
  const ul = $('results');
  ul.textContent = '';
  if (results.length === 0) ul.append(Object.assign(document.createElement('li'), { textContent: 'No signatures' }));
  for (const r of results) {
    const li = document.createElement('li');
    li.dataset['testid'] = 'sig';
    li.textContent = [
      `field=${r.field_name}`,
      `signer=${r.signer_name ?? '-'}`,
      r.valid ? 'integrity OK' : `invalid: ${r.error ?? 'unknown'}`,
      `whole-file=${r.covers_whole_file}`,
      `level=${r.pades_level}`,
    ].join(' | ');
    ul.append(li);
  }
}

try {
  await initPdfSdk();
  const key = new URLSearchParams(location.search).get('license-key');
  if (key) activateLicense(key);
  $('engine').textContent = 'ready';
} catch (e) {
  $('engine').textContent = `error: ${e instanceof Error ? e.message : String(e)}`;
}

let signed: Uint8Array | null = null;

async function run(withTsa: boolean): Promise<void> {
  try {
    const [pdf, priv, cert] = await Promise.all([bytesOf('pdf'), bytesOf('key'), bytesOf('cert')]);
    if (!pdf || !priv || !cert) throw new Error('choose a PDF, a key and a certificate first');
    const ed = PdfEditor.open(pdf);
    const options = { rect: [50, 50, 250, 110] as [number, number, number, number], reason: 'e2e', fieldName: 'Sig1' };
    if (withTsa) {
      const calls: string[] = [];
      const transport: FetchTransport = (url, method, contentType) => {
        calls.push(`${method} ${url} ${contentType}`);
        $('transport').textContent = calls.join(' ; ');
        throw new Error('mock TSA offline');
      };
      ed.signPdfWithTransport(priv, cert, { ...options, tsaUrl: 'https://tsa.test/ts', padesLevel: 'B-T' }, transport);
      status('signed');
      return;
    }
    signed = ed.signPdf(priv, cert, options);
    ed.free();
    const a = $<HTMLAnchorElement>('download');
    a.href = URL.createObjectURL(new Blob([signed as BlobPart], { type: 'application/pdf' }));
    a.hidden = false;
    status('signed');
  } catch (e) {
    status(`error: ${e instanceof Error ? e.message : String(e)}`);
  }
}

$('sign').addEventListener('click', () => void run(false));
$('sign-tsa').addEventListener('click', () => void run(true));
$('verify').addEventListener('change', async () => {
  try {
    const bytes = await bytesOf('verify');
    if (!bytes) return;
    const ed = PdfEditor.open(bytes);
    show(ed.verifySignatures());
    ed.free();
    status('verified');
  } catch (e) {
    status(`error: ${e instanceof Error ? e.message : String(e)}`);
  }
});
