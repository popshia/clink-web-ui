import { describe, expect, it } from "vitest";
import { sortRows, type SortValue } from "./sort.js";

const sorted = (values: SortValue[], direction: "asc" | "desc") => sortRows(values, (value) => value, direction, "zh-TW");

describe("sorting rows", () => {
  it("sorts numbers, dates and text with numbers in it", () => {
    expect(sorted([10, 9, 2], "asc")).toEqual([2, 9, 10]);
    expect(sorted(["Camera 10", "Camera 2"], "asc")).toEqual(["Camera 2", "Camera 10"]);
    const [early, late] = [new Date(2026, 0, 1), new Date(2026, 5, 1)];
    expect(sorted([early, late], "desc")).toEqual([late, early]);
  });

  it("keeps rows without a value last", () => {
    expect(sorted([null, 1, 3, ""], "asc")).toEqual([1, 3, null, ""]);
    expect(sorted([null, 1, 3], "desc")).toEqual([3, 1, null]);
  });

  it("does not change the original list", () => {
    const rows = [2, 1];
    sorted(rows, "asc");
    expect(rows).toEqual([2, 1]);
  });
});
