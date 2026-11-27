import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { makeBitmap, makeDoc } from './helpers';
import { IntersectionObserverStub } from './setup';
import { WasmRenderer } from '@rectopdf/sdk/wasm';

import AnnotationLayer from '../AnnotationLayer.vue';
import FormLayer from '../FormLayer.vue';
import PdfPage from '../PdfPage.vue';
import PdfSearchPanel from '../PdfSearchPanel.vue';
import PdfThumbnails from '../PdfThumbnails.vue';
import PdfViewer from '../PdfViewer.vue';
import Toolbar from '../Toolbar.vue';

// `@rectopdf/sdk/wasm` is aliased to ./wasm-stub.ts (see vitest.config.ts).
const render = vi.mocked(WasmRenderer.render_page);

const mounted: VueWrapper[] = [];
function m<T extends VueWrapper>(w: T): T {
  mounted.push(w);
  return w;
}

beforeEach(() => {
  vi.clearAllMocks();
  IntersectionObserverStub.instances = [];
  render.mockImplementation((() => makeBitmap()) as never);
});
afterEach(async () => {
  await flushPromises();
  mounted.splice(0).forEach((w) => w.unmount());
});

describe('package index', () => {
  it('exports components, composables and the editor wrapper', async () => {
    vi.doMock('@rectopdf/editor', () => ({}));
    const api = await import('../index');
    for (const name of [
      'PdfViewer', 'PdfPage', 'PdfThumbnails', 'PdfSearchPanel', 'AnnotationLayer', 'FormLayer', 'Toolbar',
      'usePdfDocument', 'usePdfRenderer', 'useSearch', 'PdfEditor',
    ]) {
      expect(api).toHaveProperty(name);
    }
    expect(api.PdfViewer).toBe(PdfViewer);
  });
});

describe('<Toolbar>', () => {
  it('shows the zoom percentage and emits for the required buttons', async () => {
    const w = m(mount(Toolbar, { props: { scale: 1.25 } }));
    expect(w.text()).toContain('125%');
    await w.find('[title="Zoom in"]').trigger('click');
    await w.find('[title="Zoom out"]').trigger('click');
    await w.find('[title="Fit page"]').trigger('click');
    await w.find('[title="Fit width"]').trigger('click');
    for (const ev of ['zoomIn', 'zoomOut', 'fitPage', 'fitWidth']) expect(w.emitted(ev)).toHaveLength(1);
  });

  it('only renders optional buttons when enabled', async () => {
    const w = m(mount(Toolbar, { props: { scale: 1 } }));
    for (const t of ['Rotate', 'Download', 'Print']) expect(w.find(`[title="${t}"]`).exists()).toBe(false);
    await w.setProps({ showRotate: true, showDownload: true, showPrint: true });
    await w.find('[title="Rotate"]').trigger('click');
    await w.find('[title="Download"]').trigger('click');
    await w.find('[title="Print"]').trigger('click');
    for (const ev of ['rotate', 'download', 'print']) expect(w.emitted(ev)).toHaveLength(1);
  });
});

describe('<PdfPage>', () => {
  it('renders the page through the renderer and emits the CSS size', async () => {
    const doc = makeDoc();
    const w = m(mount(PdfPage, { props: { doc: doc as never, pageIndex: 1, scale: 2, className: 'pg' } }));
    await flushPromises();
    expect(w.find('canvas').classes()).toContain('pg');
    expect(render).toHaveBeenCalledWith(doc, 1, 2);
    expect(w.emitted('rendered')![0]).toEqual([100, 200]);
  });

  it('re-renders on scale change', async () => {
    const w = m(mount(PdfPage, { props: { doc: makeDoc() as never, pageIndex: 0 } }));
    await flushPromises();
    expect(render.mock.calls[0][2]).toBe(1);
    await w.setProps({ scale: 3 });
    await flushPromises();
    expect(render.mock.calls.at(-1)![2]).toBe(3);
  });
});

describe('<PdfThumbnails>', () => {
  it('renders one numbered button per page and emits the selected page', async () => {
    const doc = makeDoc({ page_count: vi.fn(() => 3) });
    const w = m(mount(PdfThumbnails, { props: { doc: doc as never, currentPage: 1 } }));
    await flushPromises();
    const buttons = w.findAll('button');
    expect(buttons).toHaveLength(3);
    expect(buttons[1].attributes('style')).not.toContain('transparent');
    expect(buttons[0].attributes('style')).toContain('transparent');
    expect(buttons[2].text()).toBe('3');
    await buttons[2].trigger('click');
    expect(w.emitted('pageSelect')![0]).toEqual([2]);
    expect(render.mock.calls[0][2]).toBe(0.15);
  });
});

describe('<PdfSearchPanel>', () => {
  const hits = [
    { page_index: 0, text: 'alpha', bounds: [0, 0, 1, 1] },
    { page_index: 4, text: 'beta', bounds: [0, 0, 1, 1] },
  ];

  it('lists hits and emits the clicked page', async () => {
    const doc = makeDoc({ search_text: vi.fn(() => JSON.stringify(hits)) });
    const w = m(mount(PdfSearchPanel, { props: { doc: doc as never } }));
    await w.find('input').setValue('a');
    const buttons = w.findAll('button');
    expect(buttons.map((b) => b.text())).toEqual(['Page 1 — alpha', 'Page 5 — beta']);
    await buttons[1].trigger('click');
    expect(w.emitted('resultClick')![0]).toEqual([4]);
  });

  it('shows "No results" only after a query with no hits', async () => {
    const w = m(mount(PdfSearchPanel, { props: { doc: makeDoc() as never } }));
    expect(w.text()).not.toContain('No results');
    await w.find('input').setValue('zzz');
    expect(w.text()).toContain('No results');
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
    const w = m(mount(AnnotationLayer, { props: { doc: doc as never, ...props } }));
    const rects = w.findAll('rect');
    expect(rects).toHaveLength(2);
    // x = 10*2, y = (800-780)*2, w = 100*2, h = 80*2
    expect(rects[0].attributes()).toMatchObject({ x: '20', y: '40', width: '200', height: '160', fill: 'rgb(255,128,0)' });
    expect(rects[1].attributes('fill')).toBe('yellow');
    expect(doc.list_annotations).toHaveBeenCalledWith(0);
  });

  it('renders an empty overlay when the engine returns invalid JSON or throws', () => {
    const bad = makeDoc({ list_annotations: vi.fn(() => 'not json') });
    const thrower = makeDoc({
      list_annotations: vi.fn(() => {
        throw new Error('no page');
      }),
    });
    for (const doc of [bad, thrower]) {
      const w = m(mount(AnnotationLayer, { props: { doc: doc as never, ...props } }));
      expect(w.find('svg').exists()).toBe(true);
      expect(w.findAll('rect')).toHaveLength(0);
    }
  });
});

describe('<FormLayer>', () => {
  // The component has no per-page field source yet (see FormLayer.vue), so it renders
  // nothing. This pins that behaviour; update when real fields are wired in.
  it('renders nothing while no fields are provided', () => {
    const w = m(mount(FormLayer, { props: { doc: makeDoc() as never, pageIndex: 0, pageWidthPt: 600, pageHeightPt: 800, scale: 1 } }));
    expect(w.find('input').exists()).toBe(false);
    expect(w.html()).toBe('<!--v-if-->');
  });
});

describe('<PdfViewer>', () => {
  const doc = (n = 3, extra: Record<string, unknown> = {}) => makeDoc({ page_count: vi.fn(() => n), ...extra });
  const mountViewer = (props: Record<string, unknown> = {}, d = doc()) =>
    m(mount(PdfViewer, { props: { doc: d as never, ...props }, attachTo: document.body }));

  it('renders one page container per page and the toolbar, without side panels', async () => {
    const w = mountViewer();
    await flushPromises();
    expect(w.findAll('[data-page]')).toHaveLength(3);
    expect(w.text()).toContain('100%');
    expect(w.find('aside').exists()).toBe(false);
  });

  it('shows thumbnails and search panel only when asked', async () => {
    const w = mountViewer({ showThumbnails: true, showSearch: true });
    await flushPromises();
    expect(w.findAll('aside')).toHaveLength(2);
    expect(w.find('input[type="search"]').exists()).toBe(true);
  });

  it('zooms in 25% steps and clamps at 500%, emitting scaleChange', async () => {
    const w = mountViewer({ initialScale: 4.9 });
    await w.find('[title="Zoom in"]').trigger('click');
    expect(w.emitted('scaleChange')!.at(-1)).toEqual([5]);
    expect(w.text()).toContain('500%');
  });

  it('zooms out and clamps at 25%, and "Fit page" resets to 100%', async () => {
    const w = mountViewer({ initialScale: 0.4 });
    await w.find('[title="Zoom out"]').trigger('click');
    expect(w.emitted('scaleChange')!.at(-1)).toEqual([0.25]);
    expect(w.text()).toContain('25%');
    await w.find('[title="Fit page"]').trigger('click');
    expect(w.emitted('scaleChange')!.at(-1)).toEqual([1]);
  });

  it('fit width uses the container width minus padding and the first page width', async () => {
    const d = doc();
    const w = mountViewer({}, d);
    const scroll = w.find('[data-page]').element.parentElement as HTMLElement;
    Object.defineProperty(scroll, 'clientWidth', { value: 632, configurable: true });
    await w.find('[title="Fit width"]').trigger('click');
    expect(w.text()).toContain('100%'); // (632 - 32) / 600 pt
    Object.defineProperty(scroll, 'clientWidth', { value: 932, configurable: true });
    await w.find('[title="Fit width"]').trigger('click');
    expect(w.text()).toContain('150%');
    expect(d.page_size).toHaveBeenCalledWith(0);
  });

  it('clicking a thumbnail scrolls to and highlights that page', async () => {
    const w = mountViewer({ showThumbnails: true });
    await flushPromises();
    await w.findAll('aside button')[2].trigger('click');
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    expect(w.findAll('aside button')[2].attributes('style')).not.toContain('transparent');
  });

  it('search results scroll to their page', async () => {
    const d = doc(3, { search_text: vi.fn(() => JSON.stringify([{ page_index: 2, text: 'hit', bounds: [0, 0, 1, 1] }])) });
    const w = mountViewer({ showSearch: true }, d);
    await w.find('input[type="search"]').setValue('hit');
    await w.findAll('aside button')[0].trigger('click');
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('tracks the most visible page with an IntersectionObserver', async () => {
    const w = mountViewer({ showThumbnails: true });
    await flushPromises();
    const io = IntersectionObserverStub.instances.at(-1)!;
    expect(io.observed).toHaveLength(3);
    const page = (i: number) => w.find(`[data-page="${i}"]`).element;
    io.callback([
      { isIntersecting: true, intersectionRatio: 0.6, target: page(0) },
      { isIntersecting: true, intersectionRatio: 0.9, target: page(1) },
      { isIntersecting: false, intersectionRatio: 1, target: page(2) },
    ]);
    await flushPromises();
    expect(w.findAll('aside button')[1].attributes('style')).not.toContain('transparent');
    expect(w.findAll('aside button')[0].attributes('style')).toContain('transparent');
    // a batch with nothing visible changes nothing
    io.callback([{ isIntersecting: false, intersectionRatio: 0, target: page(0) }]);
    await flushPromises();
    expect(w.findAll('aside button')[1].attributes('style')).not.toContain('transparent');
  });
});
