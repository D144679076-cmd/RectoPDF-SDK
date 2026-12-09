// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@rectopdf/sdk', () => ({ registerFont: vi.fn() }));
import { registerFont } from '@rectopdf/sdk';
import { registerMissingFonts } from '../font-fallback';

const registerFontMock = vi.mocked(registerFont);

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/manifest.json')) {
        return new Response(
          JSON.stringify({
            families: [
              {
                aliases: ['Calibri', 'Carlito'],
                variants: { regular: 'carlito/regular.ttf', bold: 'carlito/bold.ttf' },
              },
            ],
          }),
          { status: 200 },
        );
      }
      return new Response(new Uint8Array([1, 2, 3]), { status: 200 });
    }),
  );
});

describe('registerMissingFonts', () => {
  it('fetches and registers only matching fallback fonts with their style', async () => {
    const failed = await registerMissingFonts(['ABCDEF+Calibri-Bold', 'UnknownFont'], '/fonts/pdf');

    expect(failed).toEqual([]);
    expect(registerFontMock).toHaveBeenCalledTimes(2);
    expect(registerFontMock).toHaveBeenNthCalledWith(1, 'ABCDEF+Calibri-Bold', expect.any(Uint8Array));
    expect(registerFontMock).toHaveBeenNthCalledWith(2, 'Calibri-Bold', expect.any(Uint8Array));
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch).toHaveBeenLastCalledWith('http://localhost:3000/fonts/pdf/carlito/bold.ttf');
  });

  it('reports a matching font whose asset cannot be fetched', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        if (String(input).endsWith('/manifest.json')) {
          return new Response(JSON.stringify({
            families: [{ aliases: ['Calibri'], variants: { regular: 'carlito/regular.ttf' } }],
          }), { status: 200 });
        }
        return new Response(null, { status: 404 });
      }),
    );

    await expect(registerMissingFonts(['Calibri'], '/fonts/pdf')).resolves.toEqual(['Calibri']);
    expect(registerFontMock).not.toHaveBeenCalled();
  });

  it('does not request a manifest when no fonts need fallbacks', async () => {
    await expect(registerMissingFonts([], '/fonts/pdf')).resolves.toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });
});
