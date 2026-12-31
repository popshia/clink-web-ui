/** The surface shared by the Select list and menus. */
export const popupSurface =
  "rounded-lg border border-border-default bg-bg-surface-raised p-1.5 shadow-popover outline-hidden transition-opacity duration-base data-ending-style:opacity-0 data-starting-style:opacity-0";

/** One line in a menu or list. */
export const popupItem =
  "flex h-9 cursor-pointer items-center gap-2 rounded-md px-3 type-body-default text-text-primary outline-hidden select-none data-highlighted:bg-bg-hover focus-visible:data-highlighted:bg-bg-surface-raised focus-visible:inset-shadow-focus-ring data-disabled:cursor-not-allowed data-disabled:text-text-disabled";

/** Menus with several groups have more space around the lines than a Dropdown Menu. */
export const wideSeparators = "[&_[role=separator]]:my-1.5 [&_[role=separator]]:bg-border-default";
