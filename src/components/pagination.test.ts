import { expect, test } from "vitest";
import { pageItems } from "./pagination.js";

test.each([
  [1, 1, [1]],
  [2, 5, [1, 2, 3, 4, 5]],
  [1, 65, [1, 2, 3, null, 65]],
  [3, 65, [1, 2, 3, 4, null, 65]],
  [4, 65, [1, 2, 3, 4, 5, null, 65]],
  [30, 65, [1, null, 29, 30, 31, null, 65]],
  [62, 65, [1, null, 61, 62, 63, 64, 65]],
  [65, 65, [1, null, 63, 64, 65]],
])("page %i of %i", (page, count, expected) => {
  expect(pageItems(page, count)).toEqual(expected);
});
