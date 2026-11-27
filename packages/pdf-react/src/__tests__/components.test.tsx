import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { makeBitmap, makeDoc } from './helpers';
import { IntersectionObserverStub } from './setup';

// `@rectopdf/sdk/wasm` is aliased to ./wasm-stub.ts (see vitest.config.ts).
import { WasmRenderer } from '@rectopdf/sdk/wasm';
const wasm = { render: vi.mocked(WasmRenderer.render_page) };

import { AnnotationLayer } from '../AnnotationLayer';
import { FormLayer } from '../FormLayer';
import { PdfPage } from '../PdfPage';
import { PdfSearchPanel } from '../PdfSearchPanel';
import { PdfThumbnails } from '../PdfThumbnails';
import { PdfViewer } from '../PdfViewer';
import { Toolbar } from '../Toolbar';

beforeEach(() => {
  vi.clearAllMocks();
  IntersectionObserverStub.instances = [];
  wasm.render.mockImplementation(() => makeBitmap());
});
afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  IntersectionObserverStub.instances = [];
  wasm.render.mockImplementation(() => makeBitmap());
});
// The renderer hook has no cancellation: each state change starts an async render
// (dynamic import, then draw) that is not tied to unmounting. Wait until the render
// count stops growing so nothing is still in flight when the file's module mocks are
// torn down (a late render would otherwise hit the real WASM module).
afterEach(async () => {
  let last = -1;
  while (last !== wasm.render.mock.calls.length) {
    last = wasm.render.mock.calls.length;
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
  }
  cleanup();
});

beforeEach(() => {
  vi.clearAllMocks();
  IntersectionObserverStub.instances = [];
  wasm.render.mockImplementation(() => makeBitmap());
});
// Pages render after a dynamic import; let those settle before unmounting so no
// render runs after the test file's module mocks are torn down.
afterEach(async () => {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
  cleanup();
});

describe('<Toolbar>', () => {
  const base = { scale: 1.25, onZoomIn: vi.fn(), onZoomOut: vi.fn(), onFitPage: vi.fn(), onFitWidth: vi.fn() };

  it('shows the zoom percentage and wires the required buttons', () => {
    render(<Toolbar {...base} />);
    expect(screen.getByText('125%')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Zoom in'));
    fireEvent.click(screen.getByTitle('Zoom out'));
    fireEvent.click(screen.getByTitle('Fit page'));
    fireEvent.click(screen.getByTitle('Fit width'));
    expect(base.onZoomIn).toHaveBeenCalledTimes(1);
    expect(base.onZoomOut).toHaveBeenCalledTimes(1);
    expect(base.onFitPage).toHaveBeenCalledTimes(1);
    expect(base.onFitWidth).toHaveBeenCalledTimes(1);
  });

  it('only renders optional buttons when their handler is given', () => {
    const { rerender } = render(<Toolbar {...base} />);
    expect(screen.queryByTitle('Rotate')).toBeNull();
    expect(screen.queryByTitle('Download')).toBeNull();
    expect(screen.queryByTitle('Print')).toBeNull();
    const onRotate = vi.fn();
    const onDownload = vi.fn();
    const onPrint = vi.fn();
    rerender(<Toolbar {...base} onRotate={onRotate} onDownload={onDownload} onPrint={onPrint} />);
    fireEvent.click(screen.getByTitle('Rotate'));
    fireEvent.click(screen.getByTitle('Download'));
    fireEvent.click(screen.getByTitle('Print'));
    expect(onRotate).toHaveBeenCalled();
    expect(onDownload).toHaveBeenCalled();
    expect(onPrint).toHaveBeenCalled();
  });
});

describe('<PdfPage>', () => {
  it('renders the page through the renderer and reports the CSS size', async () => {
    const doc = makeDoc();
    const onRendered = vi.fn();
    const { container } = render(
      <PdfPage doc={doc as never} pageIndex={1} scale={2} className="pg" onRendered={onRendered} />,
    );
    await act(async () => undefined);
    expect(container.querySelector('canvas')?.className).toBe('pg');
    expect(wasm.render).toHaveBeenCalledWith(doc, 1, 2);
    expect(onRendered).toHaveBeenCalledWith(100, 200);
  });
});

describe('<PdfThumbnails>', () => {
  it('renders one numbered button per page and reports selection', async () => {
    const doc = makeDoc({ page_count: vi.fn(() => 3) });
    const onPageSelect = vi.fn();
    render(<PdfThumbnails doc={doc as never} currentPage={1} onPageSelect={onPageSelect} />);
    await act(async () => undefined);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
    expect(buttons[1].style.border).toContain('2px solid');
    expect(buttons[1].style.border).not.toContain('transparent');
    expect(buttons[0].style.border).toContain('transparent');
    fireEvent.click(buttons[2]);
    expect(onPageSelect).toHaveBeenCalledWith(2);
    // thumbnails render at the small default scale
    expect(wasm.render.mock.calls[0][2]).toBe(0.15);
  });
});

describe('<PdfSearchPanel>', () => {
  const hits = [
    { page_index: 0, text: 'alpha', bounds: [0, 0, 1, 1] },
    { page_index: 4, text: 'beta', bounds: [0, 0, 1, 1] },
  ];

  it('lists hits and reports the clicked page', () => {
    const doc = makeDoc({ search_text: vi.fn(() => JSON.stringify(hits)) });
    const onResultClick = vi.fn();
    render(<PdfSearchPanel doc={doc as never} onResultClick={onResultClick} />);
    fireEvent.change(screen.getByPlaceholderText(/Search in document/), { target: { value: 'a' } });
    fireEvent.click(screen.getByText('Page 5 — beta'));
    expect(onResultClick).toHaveBeenCalledWith(4);
    expect(screen.getByText('Page 1 — alpha')).toBeTruthy();
  });

  it('shows "No results" only after a query with no hits', () => {
    const doc = makeDoc();
    render(<PdfSearchPanel doc={doc as never} onResultClick={vi.fn()} />);
    expect(screen.queryByText('No results')).toBeNull();
    fireEvent.change(screen.getByPlaceholderText(/Search in document/), { target: { value: 'zzz' } });
    expect(screen.getByText('No results')).toBeTruthy();
  });
});

describe('<AnnotationLayer>', () => {
  const props = { pageIndex: 0, pageWidthPt: 600, pageHeightPt: 800, scale: 2 };

  it('draws highlights at the converted CSS position and ignores other subtypes', () => {
    const anns = [
      { subtype: 'Highlight', rect: [10, 700, 110, 780], color: [1, 0.5, 0] },
      { subtype: 'Highlight', rect: [0, 0, 10, 10] },
      { subtype: 'Text', rect: [0, 0, 10, 10] },
    ];
    const doc = makeDoc({ list_annotations: vi.fn(() => JSON.stringify(anns)) });
    const { container } = render(<AnnotationLayer doc={doc as never} {...props} />);
    const rects = container.querySelectorAll('rect');
    expect(rects).toHaveLength(2);
    // x = 10*2, y = (800-780)*2, w = 100*2, h = 80*2
    expect(rects[0].getAttribute('x')).toBe('20');
    expect(rects[0].getAttribute('y')).toBe('40');
    expect(rects[0].getAttribute('width')).toBe('200');
    expect(rects[0].getAttribute('height')).toBe('160');
    expect(rects[0].getAttribute('fill')).toBe('rgb(255,128,0)');
    expect(rects[1].getAttribute('fill')).toBe('yellow');
    expect(doc.list_annotations).toHaveBeenCalledWith(0);
  });

  it('renders an empty overlay when the engine returns invalid JSON', () => {
    const doc = makeDoc({ list_annotations: vi.fn(() => 'not json') });
    const { container } = render(<AnnotationLayer doc={doc as never} {...props} />);
    expect(container.querySelector('svg')).toBeTruthy();
    expect(container.querySelectorAll('rect')).toHaveLength(0);
  });

  it('renders an empty overlay when the engine throws', () => {
    const doc = makeDoc({
      list_annotations: vi.fn(() => {
        throw new Error('no page');
      }),
    });
    const { container } = render(<AnnotationLayer doc={doc as never} {...props} />);
    expect(container.querySelectorAll('rect')).toHaveLength(0);
  });
});

describe('<FormLayer>', () => {
  // The component currently has no per-page field source (see FormLayer.tsx), so it
  // renders nothing. This pins that behaviour; update when real fields are wired in.
  it('renders nothing while no fields are provided', () => {
    const { container } = render(
      <FormLayer doc={makeDoc() as never} pageIndex={0} pageWidthPt={600} pageHeightPt={800} scale={1} />,
    );
    expect(container.firstChild).toBeNull();
  });
});

describe('<PdfViewer>', () => {
  const doc = () => makeDoc({ page_count: vi.fn(() => 3) });

  it('renders one page container per page and the toolbar', async () => {
    const { container } = render(<PdfViewer doc={doc() as never} />);
    await act(async () => undefined);
    expect(container.querySelectorAll('[data-page]')).toHaveLength(3);
    expect(screen.getByText('100%')).toBeTruthy();
    expect(container.querySelector('aside')).toBeNull();
  });

  it('shows thumbnails and search panel only when asked', async () => {
    const { container } = render(<PdfViewer doc={doc() as never} showThumbnails showSearch />);
    await act(async () => undefined);
    expect(container.querySelectorAll('aside')).toHaveLength(2);
    expect(screen.getByPlaceholderText(/Search in document/)).toBeTruthy();
  });

  it('zooms in 25% steps and clamps at 500%', () => {
    const onScaleChange = vi.fn();
    render(<PdfViewer doc={doc() as never} initialScale={4.9} onScaleChange={onScaleChange} />);
    fireEvent.click(screen.getByTitle('Zoom in'));
    expect(onScaleChange).toHaveBeenLastCalledWith(5);
    expect(screen.getByText('500%')).toBeTruthy();
  });

  it('zooms out and clamps at 25%, and "Fit page" resets to 100%', () => {
    const onScaleChange = vi.fn();
    render(<PdfViewer doc={doc() as never} initialScale={0.4} onScaleChange={onScaleChange} />);
    fireEvent.click(screen.getByTitle('Zoom out'));
    expect(onScaleChange).toHaveBeenLastCalledWith(0.25);
    expect(screen.getByText('25%')).toBeTruthy();
    fireEvent.click(screen.getByTitle('Fit page'));
    expect(onScaleChange).toHaveBeenLastCalledWith(1);
  });

  it('fit width uses the container width minus padding and the first page width', () => {
    const d = doc();
    const { container } = render(<PdfViewer doc={d as never} />);
    const scroll = container.querySelector('[data-page]')!.parentElement as HTMLElement;
    Object.defineProperty(scroll, 'clientWidth', { value: 632, configurable: true });
    fireEvent.click(screen.getByTitle('Fit width'));
    // (632 - 32) / 600 pt = 1.0
    expect(screen.getByText('100%')).toBeTruthy();
    Object.defineProperty(scroll, 'clientWidth', { value: 932, configurable: true });
    fireEvent.click(screen.getByTitle('Fit width'));
    expect(screen.getByText('150%')).toBeTruthy();
    expect(d.page_size).toHaveBeenCalledWith(0);
  });

  it('clicking a thumbnail scrolls to and highlights that page', async () => {
    const { container } = render(<PdfViewer doc={doc() as never} showThumbnails />);
    await act(async () => undefined);
    const thumbs = container.querySelectorAll('aside button');
    fireEvent.click(thumbs[2]);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    expect((container.querySelectorAll('aside button')[2] as HTMLElement).style.border).not.toContain('transparent');
  });

  it('search results scroll to their page', () => {
    const d = makeDoc({
      page_count: vi.fn(() => 3),
      search_text: vi.fn(() => JSON.stringify([{ page_index: 2, text: 'hit', bounds: [0, 0, 1, 1] }])),
    });
    render(<PdfViewer doc={d as never} showSearch />);
    fireEvent.change(screen.getByPlaceholderText(/Search in document/), { target: { value: 'hit' } });
    fireEvent.click(screen.getByText('Page 3 — hit'));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('tracks the most visible page with an IntersectionObserver and disconnects on unmount', async () => {
    const { container, unmount } = render(<PdfViewer doc={doc() as never} showThumbnails />);
    await act(async () => undefined);
    const io = IntersectionObserverStub.instances.at(-1)!;
    expect(io.observed).toHaveLength(3);
    const page = (i: number) => container.querySelector(`[data-page="${i}"]`) as HTMLElement;
    act(() =>
      io.callback([
        { isIntersecting: true, intersectionRatio: 0.6, target: page(0) },
        { isIntersecting: true, intersectionRatio: 0.9, target: page(1) },
        { isIntersecting: false, intersectionRatio: 1, target: page(2) },
      ]),
    );
    const thumbs = container.querySelectorAll('aside button');
    expect((thumbs[1] as HTMLElement).style.border).not.toContain('transparent');
    expect((thumbs[0] as HTMLElement).style.border).toContain('transparent');
    // an empty / all-invisible batch changes nothing
    act(() => io.callback([{ isIntersecting: false, intersectionRatio: 0, target: page(0) }]));
    expect((container.querySelectorAll('aside button')[1] as HTMLElement).style.border).not.toContain('transparent');
    unmount();
    expect(io.disconnected).toBe(true);
  });
});
