import { cn } from "./cn.js";
import { focusBordered } from "./focus.js";

/** The box shared by Input, Password Field and Select. */
export const controlBox = cn(
  "h-control-md w-full rounded-md border border-border-input bg-bg-surface px-3 type-body-default text-text-primary transition-colors duration-fast",
  focusBordered,
  "data-invalid:border-status-danger-default",
  "data-disabled:cursor-not-allowed data-disabled:border-border-default data-disabled:bg-bg-disabled data-disabled:text-text-disabled",
);

/** Dark border on hover, only while the control can be changed and has no error. */
export const controlHover =
  "not-data-invalid:not-data-disabled:not-data-readonly:hover:border-text-secondary";
