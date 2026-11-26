import type { SearchMatch } from '@rectopdf/sdk';

/** Search result cursor (no DOM): runs a query and steps through matches. */
export class SearchController {
  matches: SearchMatch[] = [];
  index = -1;
  query = '';

  /** Run `query` with `run`; selects the first match. Returns the match count. */
  start(query: string, run: (q: string) => SearchMatch[]): number {
    this.query = query;
    this.matches = query ? run(query) : [];
    this.index = this.matches.length ? 0 : -1;
    return this.matches.length;
  }

  /** Move to the next (or previous) match, wrapping around. */
  step(backward: boolean): SearchMatch | null {
    const n = this.matches.length;
    if (!n) return null;
    this.index = (this.index + (backward ? n - 1 : 1)) % n;
    return this.matches[this.index] ?? null;
  }

  current(): SearchMatch | null {
    return this.matches[this.index] ?? null;
  }

  clear(): void {
    this.matches = [];
    this.index = -1;
    this.query = '';
  }
}
