// Generate e2e/fixtures/split-font.pdf: one line split across two font resources
// of the same Helvetica face, each run in its own BT/ET with an explicit Tm
// (Word-style). Both resources render the same face, so the editor must treat
// the whole line as one editable block even though the PDF resource keys differ.
//
//   /F1 14 Tf  (Hello-like first half)   at x=60
//   /F2 14 Tf  (second half)             at x=60 + width(first half)
//
// The second half starts exactly at the first half's right edge (259.126 pt for
// this string at 14 pt Helvetica; verified with `mutool draw -F stext`).
//
// Usage: node scripts/gen-split-font-fixture.mjs  (writes e2e/fixtures/split-font.pdf)
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FIRST = 'Nguyen Hoang Duy la mot hoc co nang lu';
const SECOND = 'c hoc thuat noi troi dac biet o cac';
const FIRST_WIDTH = 259.126; // 14 pt Helvetica, AFM advance sum

export function buildSplitFontPdf() {
  const x0 = 60;
  const y0 = 700;
  const content = [
    'BT',
    '/F1 14 Tf',
    `1 0 0 1 ${x0} ${y0} Tm`,
    `(${FIRST}) Tj`,
    'ET',
    'BT',
    '/F2 14 Tf',
    `1 0 0 1 ${x0 + FIRST_WIDTH} ${y0} Tm`,
    `(${SECOND}) Tj`,
    'ET',
  ].join('\n');

  const font = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  const objs = [];
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[2] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
  objs[3] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 6 0 R >> >> /Contents 5 0 R >>';
  objs[4] = font;
  objs[5] = `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`;
  objs[6] = font;

  let out = '%PDF-1.4\n';
  const offsets = [];
  for (let i = 1; i < objs.length; i++) {
    offsets[i] = Buffer.byteLength(out, 'latin1');
    out += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xref = Buffer.byteLength(out, 'latin1');
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objs.length; i++) out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  out += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../e2e/fixtures');
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'split-font.pdf'), buildSplitFontPdf());
}
