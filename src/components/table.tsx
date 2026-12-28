import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "../lib/cn.js";
import { Tooltip } from "./tooltip.js";

type Density = "default" | "compact";
const DensityContext = React.createContext<Density>("default");

export interface TableProps extends React.ComponentProps<"table"> {
  /** Rows are 52px high, or 40px in `compact`. */
  density?: Density;
  /** Keeps the first column in place when the table scrolls sideways. */
  stickyFirstColumn?: boolean;
  /** Goes on the box around the table that scrolls. */
  containerClassName?: string;
  /** Goes on the box around the table that scrolls, such as a `maxHeight`. */
  containerStyle?: React.CSSProperties;
}

/** Rows and columns for reading and comparing. */
export function Table({
  density = "default",
  stickyFirstColumn,
  containerClassName,
  containerStyle,
  className,
  ...props
}: TableProps) {
  return (
    <DensityContext.Provider value={density}>
      <div
        style={containerStyle}
        className={cn(
          "w-full overflow-x-auto rounded-lg border border-border-default bg-bg-surface",
          containerClassName,
        )}
      >
        <table
          className={cn(
            "w-full border-separate border-spacing-0 text-start type-body-default text-text-primary",
            stickyFirstColumn &&
              "[&_tr>:first-child]:sticky [&_tr>:first-child]:inset-s-0 [&_tr>:first-child]:z-1 [&_td:first-child]:bg-inherit",
            className,
          )}
          {...props}
        />
      </div>
    </DensityContext.Provider>
  );
}

export function TableHeader(props: React.ComponentProps<"thead">) {
  return <thead {...props} />;
}

export function TableBody(props: React.ComponentProps<"tbody">) {
  return <tbody {...props} />;
}

export type SortDirection = "asc" | "desc" | null;

export interface TableHeadProps extends React.ComponentProps<"th"> {
  /** Set it, also to `null`, to make the column sortable. */
  sort?: SortDirection;
  /** Called with the next order: up, then down, then up again. */
  onSortChange?: (sort: "asc" | "desc") => void;
}

/** The name of a column. */
export function TableHead({ sort, onSortChange, className, children, ...props }: TableHeadProps) {
  const sortable = sort !== undefined;
  const Icon = sort === "desc" ? ChevronDown : ChevronUp;
  return (
    <th
      scope="col"
      aria-sort={sort === "asc" ? "ascending" : sort === "desc" ? "descending" : sortable ? "none" : undefined}
      className={cn(
        "h-10 border-b border-border-default bg-bg-subtle text-start type-caption-strong whitespace-nowrap text-text-secondary",
        sortable ? "p-0" : "px-4",
        className,
      )}
      {...props}
    >
      {sortable ? (
        <button
          type="button"
          onClick={() => onSortChange?.(sort === "asc" ? "desc" : "asc")}
          className={cn(
            "flex h-9.75 w-full cursor-pointer items-center gap-1 px-4 text-start hover:bg-bg-pressed",
            "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus",
            sort && "text-text-primary",
          )}
        >
          {children}
          {/* Always takes its space, so sorting does not move the columns. */}
          <Icon aria-hidden className={cn("size-3 shrink-0 text-accent-text", !sort && "invisible")} />
        </button>
      ) : (
        children
      )}
    </th>
  );
}

const interactive = "a, button, input, select, textarea, label, [role=checkbox], [role=switch], [role=menuitem]";

export interface TableRowProps extends React.ComponentProps<"tr"> {
  /** Marks the row as selected. */
  selected?: boolean;
  /**
   * Opens the details of this row. The whole row then takes the focus, and a
   * click or Enter opens it. Buttons and checkboxes in the row keep working.
   */
  onOpen?: () => void;
}

/** One row. With `onOpen`, the whole row opens its details. */
export function TableRow({ selected, onOpen, className, onClick, onKeyDown, ...props }: TableRowProps) {
  const fromControl = (event: React.SyntheticEvent) => {
    const target = event.target as Element;
    // Popups are React children of the row but sit elsewhere in the page.
    if (!event.currentTarget.contains(target)) return true;
    return target.closest(interactive) !== null;
  };
  return (
    <tr
      data-selected={selected || undefined}
      aria-selected={selected}
      tabIndex={onOpen ? 0 : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (onOpen && !event.defaultPrevented && !fromControl(event)) onOpen();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (onOpen && event.key === "Enter" && event.target === event.currentTarget) onOpen();
      }}
      className={cn(
        "bg-bg-surface",
        onOpen &&
          "cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus",
        selected
          ? "bg-accent-subtle [&>td:first-child]:shadow-[inset_3px_0_0_var(--border-focus)] rtl:[&>td:first-child]:shadow-[inset_-3px_0_0_var(--border-focus)]"
          : "[tbody>&]:hover:bg-bg-hover",
        className,
      )}
      {...props}
    />
  );
}

export interface TableCellProps extends React.ComponentProps<"td"> {
  /** Cuts long text with an ellipsis. Hovering it shows all of it. Set a width or `max-w-*` too. */
  truncate?: boolean;
}

/** One value in a row. */
export function TableCell({ truncate, className, children, ...props }: TableCellProps) {
  const density = React.useContext(DensityContext);
  return (
    <td
      className={cn(
        "border-b border-border-subtle px-4 py-0 whitespace-nowrap [&>:is(button,label,img,svg)]:align-middle",
        "[&>[data-slot=icon-button]:not([data-disabled],[aria-pressed=true])]:text-icon-primary",
        density === "compact" ? "h-10" : "h-13",
        className,
      )}
      {...props}
    >
      {truncate ? <TruncatedText>{children}</TruncatedText> : children}
    </td>
  );
}

function TruncatedText({ children }: { children: React.ReactNode }) {
  const [cut, setCut] = React.useState(false);
  return (
    <Tooltip content={children} align="start" disabled={!cut}>
      <div
        className="truncate"
        onPointerEnter={(event) => setCut(event.currentTarget.scrollWidth > event.currentTarget.clientWidth)}
      >
        {children}
      </div>
    </Tooltip>
  );
}
