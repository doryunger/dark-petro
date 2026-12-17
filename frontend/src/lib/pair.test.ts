import { describe, expect, it } from "vitest";
import { filterShowing, pairFromSearch } from "./pair";

const FILTER = { from: "2026-12-01", to: "2026-12-15", sources: ["s1"] };

describe("pairFromSearch", () => {
  it("reads a finding id from the address", () => {
    expect(pairFromSearch("?pair=s1_20261013T141552_w0-46882-271211")).toBe("s1_20261013T141552_w0-46882-271211");
  });

  it("ignores a missing or malformed id", () => {
    expect(pairFromSearch("")).toBeNull();
    expect(pairFromSearch("?pair=../secret")).toBeNull();
  });
});

describe("filterShowing", () => {
  it("widens the dates and sources to hold the entry", () => {
    expect(filterShowing(FILTER, { date: "2026-10-13", source: "s2" })).toEqual({ from: "2026-10-13", to: "2026-12-15", sources: ["s1", "s2"] });
  });

  it("leaves a filter that already holds it", () => {
    expect(filterShowing(FILTER, { date: "2026-12-10", source: "s1" })).toEqual(FILTER);
  });
});
