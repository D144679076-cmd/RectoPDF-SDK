// Generate e2e/fixtures/rotated-pages.pdf: one page per rotation/origin case.
//
// Every page has the same unrotated content (Helvetica 24 pt text "Hello <tag>" at
// user-space (40, 140) relative to the MediaBox origin, a red square at the
// lower-left corner and a blue square at the upper-right corner), so a viewer that
// maps coordinates correctly shows red/blue in rotated positions and the text
// reading in the page's own orientation.
//
//   page 1  rot 0    MediaBox [0 0 300 200]
//   page 2  rot 90   MediaBox [0 0 300 200]
//   page 3  rot 180  MediaBox [0 0 300 200]
//   page 4  rot 270  MediaBox [0 0 300 200]
//   page 5  rot 0    MediaBox [100 50 400 250]   (non-zero origin)
//   page 6  rot 90   MediaBox [100 50 400 250]
//
// Usage: node scripts/gen-rotation-fixtures.mjs  (writes e2e/fixtures/rotated-pages.pdf)
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const CASES = [
  { tag: 'R0', rotate: 0, box: [0, 0, 300, 200] },
  { tag: 'R90', rotate: 90, box: [0, 0, 300, 200] },
  { tag: 'R180', rotate: 180, box: [0, 0, 300, 200] },
  { tag: 'R270', rotate: 270, box: [0, 0, 300, 200] },
  { tag: 'O0', rotate: 0, box: [100, 50, 400, 250] },
  { tag: 'O90', rotate: 90, box: [100, 50, 400, 250] },
];

function content({ tag, box }) {
  const [x0, y0, x1, y1] = box;
  return [
    '1 0 0 rg', `${x0} ${y0} 30 30 re f`,
    '0 0 1 rg', `${x1 - 30} ${y1 - 30} 30 30 re f`,
    '0 g', 'BT', '/F1 24 Tf', `${x0 + 40} ${y0 + 140} Td`, `(Hello ${tag}) Tj`, 'ET',
  ].join('\n');
}

export function buildRotatedPdf() {
  const objs = [];
  const n = CASES.length;
  const pageId = (i) => 4 + i * 2;
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[2] = `<< /Type /Pages /Count ${n} /Kids [${CASES.map((_, i) => `${pageId(i)} 0 R`).join(' ')}] >>`;
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  CASES.forEach((c, i) => {
    const p = pageId(i);
    const body = content(c);
    objs[p] = `<< /Type /Page /Parent 2 0 R /MediaBox [${c.box.join(' ')}] /Rotate ${c.rotate} /Resources << /Font << /F1 3 0 R >> >> /Contents ${p + 1} 0 R >>`;
    objs[p + 1] = `<< /Length ${body.length} >>\nstream\n${body}\nendstream`;
  });
  let out = '%PDF-1.4\n';
  const offsets = [];
  for (let i = 1; i < objs.length; i++) {
    offsets[i] = out.length;
    out += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xref = out.length;
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objs.length; i++) out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  out += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../e2e/fixtures');
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'rotated-pages.pdf'), buildRotatedPdf());
}
