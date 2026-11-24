import { describe, expect, it, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import React from 'react';

// Mock the pdf-core WASM module (jsdom cannot run WASM).
vi.mock('@pdf-core/sdk/wasm', () => ({
  WasmDocument: {
    parse: vi.fn().mockReturnValue({
      page_count: () => 1,
      page_size: () => new Float64Array([595, 842]),
      free: vi.fn(),
    }),
  },
  WasmRenderer: {
    render_page: vi.fn().mockReturnValue({
      width: 595,
      height: 842,
      rgba_bytes: () => new Uint8Array(595 * 842 * 4),
      free: vi.fn(),
    }),
  },
}));

vi.mock('@pdf-core/pdf-ui-core', async () => {
  const actual = await vi.importActual<typeof import('@pdf-core/pdf-ui-core')>('@pdf-core/pdf-ui-core');
  return { ...actual, initWasm: vi.fn() };
});

import { PdfPage } from '../PdfPage';
import { WasmDocument } from '@pdf-core/sdk/wasm';

it('renders a canvas element without throwing', async () => {
  const doc = WasmDocument.parse(new Uint8Array());
  const { container } = render(<PdfPage doc={doc as any} pageIndex={0} scale={1.0} />);
  await waitFor(() => expect(container.querySelector('canvas')).toBeTruthy());
  doc.free();
});
