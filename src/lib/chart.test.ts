import { describe, expect, it } from "vitest";
import { axisHalves, axisTicks, labelIndexes, percentages, slicePath, spreadIndexes } from "./chart.js";

describe("chart numbers", () => {
  it("uses round numbers that cover the largest value", () => {
    expect(axisTicks(140)).toEqual([0, 40, 80, 120, 160]);
    expect(axisTicks(120)).toEqual([0, 40, 80, 120]);
    expect(axisTicks(0.7)).toEqual([0, 0.2, 0.4, 0.6, 0.8]);
    expect(axisTicks(0)).toEqual([0, 1]);
    for (let max = 1; max < 5000; max += 7) {
      const ticks = axisTicks(max);
      expect(ticks.at(-1)).toBeGreaterThanOrEqual(max);
      expect(ticks.length).toBeLessThanOrEqual(5);
      expect(ticks.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("has a small axis of zero, a half and the top", () => {
    expect(axisHalves(237)).toEqual([0, 120, 240]);
    expect(axisHalves(112)).toEqual([0, 60, 120]);
    expect(axisHalves(0.7)).toEqual([0, 0.4, 0.8]);
    expect(axisHalves(0)).toEqual([0, 1, 2]);
    expect(axisHalves(3)).toEqual([0, 1.5, 3]);
    // Things that are counted have no halves.
    for (let max = 1; max < 5000; max += 1) {
      const [, half, top] = axisHalves(max, true);
      expect(top).toBeGreaterThanOrEqual(max);
      expect(top).toBe(half * 2);
      expect(Number.isInteger(half)).toBe(true);
    }
  });

  it("makes percentages that add up to 100", () => {
    expect(percentages([1, 1, 1])).toEqual([34, 33, 33]);
    expect(percentages([590, 360, 205, 129])).toEqual([46, 28, 16, 10]);
    expect(percentages([0, 0])).toEqual([0, 0]);
  });

  it("leaves labels out when there are too many", () => {
    expect(labelIndexes(24, 5)).toEqual([0, 5, 10, 15, 20]);
    expect(labelIndexes(4, 5)).toEqual([0, 1, 2, 3]);
    expect(labelIndexes(0, 5)).toEqual([]);
  });

  it("spreads labels from the first to the last", () => {
    expect(spreadIndexes(12)).toEqual([0, 4, 7, 11]);
    expect(spreadIndexes(6)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(spreadIndexes(0)).toEqual([]);
  });

  it("draws a full ring", () => {
    expect(slicePath(0, 1, 80, 54)).not.toContain("NaN");
    expect(slicePath(0, 1, 80, 54)).toContain("0 1 1");
  });
});
