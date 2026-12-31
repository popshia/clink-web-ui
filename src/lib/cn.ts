import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/*
 * tailwind-merge only knows Tailwind's own class names. The names that
 * theme.css adds are registered here, so a class passed in by an app replaces
 * the one inside the component.
 */
const twMerge = extendTailwindMerge<"type">({
  extend: {
    theme: {
      spacing: [
        "icon-sm",
        "icon-md",
        "icon-lg",
        "control-sm",
        "control-md",
        "control-lg",
        "topbar",
        "sidebar",
        "sidebar-collapsed",
      ],
      shadow: ["raised", "card", "popover", "modal", "focus-ring"],
      "inset-shadow": ["focus-ring"],
    },
    classGroups: {
      duration: [{ duration: ["fast", "base", "slow"] }],
      type: [
        {
          type: [
            "display",
            "heading-h1",
            "heading-h2",
            "heading-h3",
            "body-large",
            "body-default",
            "body-default-strong",
            "body-small",
            "body-small-strong",
            "caption",
            "caption-strong",
            "label-overline",
            "numeric-kpi",
            "numeric-data",
            "mono-code",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
