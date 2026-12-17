import type { Entry, Filter } from "./types";

const PAIR_ID = /^[A-Za-z0-9_-]{1,200}$/;

export function pairFromSearch(search: string): string | null {
  const id = new URLSearchParams(search).get("pair");
  return id && PAIR_ID.test(id) ? id : null;
}

export function filterShowing(filter: Filter, entry: Pick<Entry, "date" | "source">): Filter {
  return {
    from: entry.date < filter.from ? entry.date : filter.from,
    to: entry.date > filter.to ? entry.date : filter.to,
    sources: filter.sources.includes(entry.source) ? filter.sources : [...filter.sources, entry.source],
  };
}
