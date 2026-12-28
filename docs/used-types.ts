import type { AllProps } from "./props.js";

/** Types that the props use and that have fields of their own, such as SelectOption. Messages has its own table on the page Languages. */
export function usedTypes(all: AllProps, api: string[]) {
  const text = api.flatMap((name) => all[name]!.props.map((prop) => prop.type)).join(" ");
  return Object.keys(all).filter(
    (name) => name !== "Messages" && !api.includes(name) && all[name]!.props.length > 0 && new RegExp(`\\b${name}\\b`).test(text),
  );
}
