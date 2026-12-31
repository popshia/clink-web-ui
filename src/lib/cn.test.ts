import { expect, test } from "vitest";
import { cn } from "./cn.js";

test("a class from the app replaces the library's own class of the same kind", () => {
  expect(cn("type-body-default text-text-primary", "type-caption")).toBe("text-text-primary type-caption");
  expect(cn("h-control-md rounded-md", "h-control-lg")).toBe("rounded-md h-control-lg");
  expect(cn("shadow-raised", "shadow-card")).toBe("shadow-card");
  expect(cn("size-icon-sm", "size-5")).toBe("size-5");
  expect(cn("text-text-primary", "text-text-link")).toBe("text-text-link");
  expect(cn("duration-fast", "duration-slow")).toBe("duration-slow");
});

test("different kinds stay together", () => {
  const classes = "border border-border-strong inset-shadow-focus-ring shadow-raised type-caption text-text-primary";
  expect(cn(classes)).toBe(classes);
});
