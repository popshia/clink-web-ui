/** Round numbers for a vertical axis, from 0 to at least the largest value: 0, 40, 80, 120. */
export function axisTicks(max: number, count = 3): number[] {
  if (!(max > 0)) return [0, 1];
  const rough = max / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 4, 5, 10].map((factor) => factor * power).find((size) => size * (count + 1) > max)!;
  const ticks = [0];
  while (ticks.at(-1)! < max && ticks.length <= count + 1) {
    ticks.push(Number((step * ticks.length).toPrecision(12)));
  }
  return ticks;
}

/** Whole percentages that add up to 100. */
export function percentages(values: readonly number[]): number[] {
  const total = values.reduce((sum, value) => sum + value, 0);
  if (total <= 0) return values.map(() => 0);
  const exact = values.map((value) => (value / total) * 100);
  const result = exact.map(Math.floor);
  const missing = 100 - result.reduce((sum, value) => sum + value, 0);
  exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest)
    .slice(0, missing)
    .forEach(({ index }) => result[index]!++);
  return result;
}

/** Which labels fit below a chart: at most `most`, always with the first one. */
export function labelIndexes(count: number, most: number): number[] {
  const step = Math.max(1, Math.ceil(count / most));
  return Array.from({ length: Math.ceil(count / step) }, (_, index) => index * step);
}

/** The path of one slice of a ring, clockwise from the top. `from` and `to` go from 0 to 1. */
export function slicePath(from: number, to: number, outer: number, inner: number): string {
  // A full circle needs an end that differs from its start.
  const end = to - from >= 1 ? from + 0.99999 : to;
  const point = (at: number, radius: number) => {
    const angle = at * 2 * Math.PI;
    return `${(Math.sin(angle) * radius).toFixed(3)} ${(-Math.cos(angle) * radius).toFixed(3)}`;
  };
  const large = end - from > 0.5 ? 1 : 0;
  return [
    `M ${point(from, outer)}`,
    `A ${outer} ${outer} 0 ${large} 1 ${point(end, outer)}`,
    `L ${point(end, inner)}`,
    `A ${inner} ${inner} 0 ${large} 0 ${point(from, inner)}`,
    "Z",
  ].join(" ");
}
