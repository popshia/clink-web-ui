/** Focus/Ring Inset, for controls without a border. */
export const focusInset = "outline-hidden focus-visible:inset-shadow-focus-ring";

/**
 * Focus/Ring Inset, for controls with a border. The outline covers the border,
 * so the ring is 2px wide in total, as in Figma.
 */
export const focusBordered =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus";

/** Focus/Ring, for small controls with free space around them. */
export const focusOuter = "outline-hidden focus-visible:shadow-focus-ring";
