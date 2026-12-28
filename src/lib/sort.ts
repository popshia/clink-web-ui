export type SortValue = string | number | boolean | Date | null | undefined;

/**
 * Compares two values for an ascending order. Text follows the language, with
 * numbers in it by size (Camera 2 before Camera 10).
 */
export function compareValues(a: NonNullable<SortValue>, b: NonNullable<SortValue>, locale?: string): number {
  if (typeof a === "string" && typeof b === "string") return a.localeCompare(b, locale, { numeric: true });
  return Number(a) - Number(b);
}

/** A sorted copy. Rows without a value stay last in both directions. */
export function sortRows<Row>(
  rows: readonly Row[],
  value: (row: Row) => SortValue,
  direction: "asc" | "desc",
  locale?: string,
): Row[] {
  const sign = direction === "asc" ? 1 : -1;
  const missing = (one: SortValue) => one === null || one === undefined || one === "" || Number.isNaN(one);
  return rows
    .map((row) => ({ row, value: value(row) }))
    .sort((a, b) => {
      if (missing(a.value) || missing(b.value)) return Number(missing(a.value)) - Number(missing(b.value));
      return sign * compareValues(a.value!, b.value!, locale);
    })
    .map(({ row }) => row);
}
