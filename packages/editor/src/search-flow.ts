import type { DocSession } from './session';
import type { SearchController } from './search';
import type { Store } from './state';
import type { Viewport } from './view/viewport';

/** What the search flow needs from the editor element. */
export interface SearchHost {
  session(): DocSession | null;
  search: SearchController;
  viewport(): Viewport;
  store: Store;
  onError(e: unknown): void;
}

/** Search box behaviour: run/step a search, drop cached matches, show highlights. */
export class SearchFlow {
  constructor(private readonly host: SearchHost) {}

  /** Enter in the search box: start a new search or step through the matches. */
  find(query: string, backward: boolean): void {
    const { search, store } = this.host;
    const session = this.host.session();
    if (!session || !query) return;
    try {
      if (query !== search.query) search.start(query, (q) => session.search(q, !store.state.matchAccents));
      else search.step(backward);
    } catch (e) {
      search.clear();
      this.host.viewport().setHits([], -1);
      store.set({ query, matchIndex: -1, matchCount: 0, searchFailed: true });
      this.host.onError(e);
      return;
    }
    this.showMatches();
  }

  /** The text in the search box changed. */
  onQueryChange(query: string): void {
    if (query === this.host.search.query) return;
    this.reset();
  }

  /** "Match accents" toggled. */
  setMatchAccents(on: boolean): void {
    this.host.store.set({ matchAccents: on });
    this.reset();
  }

  /** Drop cached matches/highlights (the next Enter searches the current document state afresh). */
  reset(): void {
    this.host.search.clear();
    this.host.viewport().setHits([], -1);
    this.host.store.set({ query: '', matchIndex: -1, matchCount: 0, searchFailed: false });
  }

  private showMatches(): void {
    const { search, store } = this.host;
    const { matches, index, query } = search;
    const viewport = this.host.viewport();
    viewport.setHits(matches, index);
    store.set({ query, matchIndex: index, matchCount: matches.length, searchFailed: false });
    const cur = search.current();
    if (cur) viewport.scrollToRect(cur.pageIndex, cur.bounds);
  }
}
