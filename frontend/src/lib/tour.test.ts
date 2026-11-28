import { describe, expect, it } from "vitest";
import { longestVessel, minSide, padRect, placeCard, previousPositions, rectOfPoints, tourVessel, type Rect } from "./tour";
import type { Entry } from "./types";

const screen: Rect = { left: 0, top: 0, right: 1200, bottom: 800 };
const card = { width: 320, height: 200 };
const hits = (a: Rect, b: Rect) => Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top);

const vessel = (id: string, detections: number, hotSpot = "off_sohar", tab: Entry["tab"] = "sanctioned") => ({ id, detections, hotSpot, tab, t: 0 }) as Entry;

describe("tour", () => {
  it("picks the vessel with the most previous positions, wherever it is in the list", () => {
    const entries = [vessel("single", 1, "fujairah_outer"), vessel("repeat", 3, "fujairah_outer"), vessel("most", 5)];
    expect(tourVessel(entries, "fujairah_outer")?.id).toBe("most");
    expect(previousPositions(entries[2])).toBe(4);
  });

  it("prefers the tour's hot spot between vessels with as many positions", () => {
    expect(tourVessel([vessel("away", 3), vessel("local", 3, "fujairah_outer")], "fujairah_outer")?.id).toBe("local");
  });

  it("picks no vessel when only pairs are listed", () => {
    expect(tourVessel([vessel("pair", 4, "off_sohar", "pairs")], "off_sohar")).toBeNull();
  });

  it("finds the vessel with the most positions inside the filter, wherever it is", () => {
    const t = Date.UTC(2026, 10, 20) / 1000;
    const row = (id: string, imo: string, at: number) => ({ id, imo, t: at, source: "s1" });
    const rows = [row("a1", "1111111", t), row("b1", "2222222", t), row("b2", "2222222", t + 60), row("b3", "2222222", t + 120), row("c1", "3333333", t - 30 * 86400), row("c2", "3333333", t - 31 * 86400)];
    const range = { from: "2026-11-19", to: "2026-11-28", sources: ["s1"] };
    expect(longestVessel(rows, range)).toEqual({ imo: "2222222", previous: 2 });
    expect(longestVessel(rows, { ...range, sources: ["s2"] })).toBeNull();
  });

  it("wraps projected points in a rectangle", () => {
    expect(rectOfPoints([{ x: 5, y: 9 }, { x: 1, y: 3 }, { x: 4, y: 7 }])).toEqual({ left: 1, top: 3, right: 5, bottom: 9 });
    expect(rectOfPoints([])).toBeNull();
  });

  it("pads a rectangle but keeps it on screen", () => {
    expect(padRect({ left: 0, top: 10, right: 1195, bottom: 100 }, 8, { width: 1200, height: 800 })).toEqual({ left: 2, top: 2, right: 1198, bottom: 108 });
  });

  it("grows a tiny rectangle to a minimum side around its centre", () => {
    expect(minSide({ left: 100, top: 100, right: 104, bottom: 104 }, 20)).toEqual({ left: 92, top: 92, right: 112, bottom: 112 });
    expect(minSide({ left: 0, top: 0, right: 50, bottom: 50 }, 20)).toEqual({ left: 0, top: 0, right: 50, bottom: 50 });
  });

  it("places the card clear of every target", () => {
    const targets: Rect[] = [
      { left: 100, top: 100, right: 220, bottom: 180 },
      { left: 600, top: 300, right: 700, bottom: 380 },
      { left: 900, top: 500, right: 1000, bottom: 560 },
    ];
    const at = placeCard(targets, card, screen);
    const box = { left: at.x, top: at.y, right: at.x + card.width, bottom: at.y + card.height };
    expect(targets.some((t) => hits(box, t))).toBe(false);
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(screen.right);
    expect(box.bottom).toBeLessThanOrEqual(screen.bottom);
  });

  it("stays beside a single target", () => {
    const target: Rect = { left: 40, top: 200, right: 300, bottom: 600 };
    const at = placeCard([target], card, screen);
    expect(hits({ left: at.x, top: at.y, right: at.x + card.width, bottom: at.y + card.height }, target)).toBe(false);
    expect(at.x).toBeLessThan(700);
  });

  it("centres the card when there is no target", () => {
    expect(placeCard([], card, screen)).toEqual({ x: 440, y: 300 });
  });
});
