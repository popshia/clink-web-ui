import { describe, expect, it } from "vitest";
import { countDays, formatDateRange, parseDate, parseDateRange, parseTime } from "./date.js";
import { accepts, fileSize } from "./file.js";

describe("dates", () => {
  it("reads what it writes", () => {
    const text = ["2026-12-11 00:00 – 23:59", "2026-12-05 08:30 – 2026-12-11 23:59"];
    for (const range of text) expect(formatDateRange(parseDateRange(range, true)!, true)).toBe(range);
    expect(formatDateRange(parseDateRange("2026/12/5 - 2026/12/11")!)).toBe("2026-12-05 – 2026-12-11");
    expect(formatDateRange(parseDateRange("2026-12-05")!)).toBe("2026-12-05");
    expect(parseDate("2026年12月11日")).toEqual(new Date(2026, 11, 11));
    expect(parseDate("2026-12-11 9:05", true)).toEqual(new Date(2026, 11, 11, 9, 5));
  });

  it("refuses what is not a date", () => {
    expect(parseDate("2026-02-30")).toBeNull();
    expect(parseDate("12-11")).toBeNull();
    expect(parseDate("")).toBeNull();
    expect(parseDate("2026-12-11 25:00", true)).toBeNull();
    expect(parseDateRange("2026-12-11 – 2026-12-05")).toBeNull();
    expect(parseDateRange("2026-12-11 10:00 – 09:00", true)).toBeNull();
    expect(parseTime("24:00")).toBeNull();
    expect(parseTime("0905")).toEqual({ hours: 9, minutes: 5 });
  });

  it("counts both ends of a range", () => {
    expect(countDays(new Date(2026, 11, 5, 23), new Date(2026, 11, 11, 1))).toBe(7);
    expect(countDays(new Date(2026, 2, 1), new Date(2026, 3, 1))).toBe(32);
  });
});

describe("files", () => {
  it("writes sizes", () => {
    expect(fileSize(900)).toBe("900 B");
    expect(fileSize(2.4 * 1024 * 1024)).toBe("2.4 MB");
    expect(fileSize(20 * 1024 * 1024)).toBe("20 MB");
  });

  it("checks dropped files like the file browser", () => {
    const csv = { name: "Report.CSV", type: "text/csv" };
    expect(accepts(csv, ".pdf, .csv")).toBe(true);
    expect(accepts(csv, "image/*")).toBe(false);
    expect(accepts({ name: "a.png", type: "image/png" }, "image/*")).toBe(true);
    expect(accepts(csv, undefined)).toBe(true);
  });
});
