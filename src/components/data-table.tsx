import * as React from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useLocale, useMessages } from "../lib/messages.js";
import { sortRows, type SortValue } from "../lib/sort.js";
import { Button } from "./button.js";
import { Checkbox } from "./checkbox.js";
import { Empty } from "./empty.js";
import { Pagination } from "./pagination.js";
import { Skeleton } from "./skeleton.js";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, type TableProps } from "./table.js";

export interface BulkActionBarProps extends React.ComponentProps<"div"> {
  /** How many rows are selected. */
  count: number;
  /** Clears the selection. The bar has the button for it. */
  onClear: () => void;
  /** Small secondary Buttons. The delete button is `danger-soft`. */
  children?: React.ReactNode;
}

/** What people can do with all selected rows. Show it only while something is selected. */
export function BulkActionBar({ count, onClear, className, children, ...props }: BulkActionBarProps) {
  const messages = useMessages();
  return (
    <div
      role="group"
      aria-label={messages.selectedRows(count)}
      className={cn(
        "flex min-h-9.5 w-full flex-wrap items-center gap-2 rounded-md border border-accent-border bg-accent-subtle px-2 py-1",
        className,
      )}
      {...props}
    >
      <span className="type-body-small-strong text-accent-text">{messages.selectedRows(count)}</span>
      {children}
      <Button variant="ghost" size="sm" onClick={onClear} className="ms-auto">
        {messages.clearSelection}
      </Button>
    </div>
  );
}

/** One column in `columns` of the DataTable. */
export interface DataTableColumn<Row> {
  /** A unique name for the column. `sort` uses it. */
  key: string;
  /** The heading of the column. */
  header: string;
  /** What a cell shows for a row. */
  cell: (row: Row) => React.ReactNode;
  /** Makes the column sortable. Returns the value to sort by, not the formatted text. */
  sortValue?: (row: Row) => SortValue;
  /** Any CSS width, such as 200 or "30%". */
  width?: number | string;
  /** `end` for amounts, so digits line up. */
  align?: "start" | "end";
  /** Cuts long text with an ellipsis. Set `width` too. */
  truncate?: boolean;
}

/** Which column a DataTable is sorted by, and in which direction. */
export interface DataTableSort {
  /** The `key` of the column to sort by. */
  key: string;
  /** `asc` starts with the smallest value, `desc` with the largest. */
  direction: "asc" | "desc";
}

export interface DataTableProps<Row> {
  /** Says what the table holds, such as 成員. Read by screen readers. */
  label: string;
  /** The columns, in order. */
  columns: readonly DataTableColumn<Row>[];
  /** All rows. With `total`, only the rows of the current page. */
  rows: readonly Row[];
  /** A value that stays the same for a row, such as its id. */
  rowKey: (row: Row) => string;
  /** The name of a row for screen readers, such as 王小明. */
  rowName: (row: Row) => string;

  /** A search field first, then filters. Actions go in `actions`. */
  toolbar?: React.ReactNode;
  /** Buttons at the end of the toolbar, with the primary one last. */
  actions?: React.ReactNode;

  /** The column to sort by. Set it to control the order yourself. */
  sort?: DataTableSort | null;
  /** The order at the start. */
  defaultSort?: DataTableSort | null;
  /** Called when people click the heading of a sortable column. */
  onSortChange?: (sort: DataTableSort) => void;

  /** Shows a checkbox for each row, and these actions once something is selected. */
  bulkActions?: (selected: string[], clear: () => void) => React.ReactNode;
  /** The keys of the selected rows. They stay selected on other pages. */
  selected?: readonly string[];
  /** Called with the keys of all selected rows. */
  onSelectedChange?: (selected: string[]) => void;

  /** What sits at the end of a row, usually an IconButton with a DropdownMenu. */
  rowActions?: (row: Row) => React.ReactNode;
  /** Opens the details of a row on click or Enter. */
  onOpenRow?: (row: Row) => void;

  /** How many rows a page shows. */
  pageSize?: number;
  /** The current page, starting at 1. Set it to control the page yourself. */
  page?: number;
  /** Called when people go to another page. */
  onPageChange?: (page: number) => void;
  /**
   * Set it when a server sorts and splits the pages: the number of rows on all
   * pages. Then load new rows in `onSortChange` and `onPageChange`.
   */
  total?: number;

  /** Shows gray shapes while the first rows load. Later, keep the old rows on screen. */
  loading?: boolean;
  /** Replaces the rows when they did not load. `true` shows a general text. Say the reason when you know it. */
  error?: boolean | { title?: React.ReactNode; description?: React.ReactNode };
  /** Loads the rows again, from the button below `error`. Set `loading` while it runs. */
  onRetry?: () => void;
  /** Replaces the text when there are no rows. For a search, repeat what was typed. */
  empty?: { title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode };

  /** Rows are 52px high, or 40px in `compact`. */
  density?: TableProps["density"];
  /** Makes the rows scroll below a fixed header. Any CSS height. */
  maxHeight?: number | string;
  className?: string;
}

/** A table with sorting, selection and pages. For a few plain rows, use Table. */
export function DataTable<Row>({
  label,
  columns,
  rows,
  rowKey,
  rowName,
  toolbar,
  actions,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  bulkActions,
  selected: selectedProp,
  onSelectedChange,
  rowActions,
  onOpenRow,
  pageSize = 20,
  page: pageProp,
  onPageChange,
  total,
  loading,
  error,
  onRetry,
  empty,
  density,
  maxHeight,
  className,
}: DataTableProps<Row>) {
  const messages = useMessages();
  const locale = useLocale();
  const [innerSort, setInnerSort] = React.useState(defaultSort);
  const [innerPage, setInnerPage] = React.useState(1);
  const [innerSelected, setInnerSelected] = React.useState<readonly string[]>([]);
  const fromServer = total !== undefined;
  const sort = sortProp === undefined ? innerSort : sortProp;

  const count = total ?? rows.length;
  const pageCount = Math.max(1, Math.ceil(count / pageSize));
  // A filter can leave fewer pages than before.
  const page = Math.min(pageProp ?? innerPage, pageCount);

  const sorted = React.useMemo(() => {
    const value = !fromServer && sort && columns.find(({ key }) => key === sort.key)?.sortValue;
    return value ? sortRows(rows, value, sort.direction, locale) : rows;
  }, [rows, columns, sort, fromServer, locale]);
  const failed = Boolean(error) && !loading;
  const shown = failed ? [] : fromServer ? sorted : sorted.slice((page - 1) * pageSize, page * pageSize);

  // Without a server the table knows all rows, so it can drop the ones that are gone.
  const kept = selectedProp ?? innerSelected;
  const known = React.useMemo(() => (fromServer ? null : new Set(rows.map(rowKey))), [rows, rowKey, fromServer]);
  const selected = known ? kept.filter((key) => known.has(key)) : [...kept];
  const chosen = new Set(selected);
  const pageKeys = shown.map(rowKey);
  const chosenHere = pageKeys.filter((key) => chosen.has(key)).length;

  const goTo = (next: number) => {
    setInnerPage(next);
    onPageChange?.(next);
  };
  const select = (keys: string[]) => {
    setInnerSelected(keys);
    onSelectedChange?.(keys);
  };
  const sortBy = (next: DataTableSort) => {
    setInnerSort(next);
    onSortChange?.(next);
    if (page !== 1) goTo(1);
  };

  const columnCount = columns.length + (bulkActions ? 1 : 0) + (rowActions ? 1 : 0);
  // After an error, a retry starts from the shapes again.
  const firstLoad = loading && (rows.length === 0 || Boolean(error));
  const reason = { title: messages.loadFailed, description: messages.loadFailedHint, ...(typeof error === "object" && error) };

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      {(toolbar || actions) && (
        <div className="flex flex-wrap items-center gap-2">
          {toolbar}
          {actions && <div className="ms-auto flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {bulkActions && selected.length > 0 && (
        <BulkActionBar count={selected.length} onClear={() => select([])}>
          {bulkActions(selected, () => select([]))}
        </BulkActionBar>
      )}
      <span role="status" className="sr-only">
        {loading ? messages.loading : failed ? reason.title : messages.results(count)}
      </span>
      <Table
        aria-label={label}
        aria-busy={loading || undefined}
        density={density}
        containerStyle={{ maxHeight }}
        containerClassName={maxHeight === undefined ? undefined : "overflow-y-auto"}
        className={cn(maxHeight !== undefined && "[&_th]:sticky [&_th]:top-0 [&_th]:z-2")}
      >
        <TableHeader>
          <TableRow>
            {bulkActions && (
              <TableHead className="w-12 pe-0">
                <Checkbox
                  aria-label={messages.selectPage}
                  disabled={pageKeys.length === 0}
                  checked={pageKeys.length > 0 && chosenHere === pageKeys.length}
                  indeterminate={chosenHere > 0 && chosenHere < pageKeys.length}
                  onCheckedChange={(checked) => {
                    const others = selected.filter((key) => !pageKeys.includes(key));
                    select(checked ? [...others, ...pageKeys] : others);
                  }}
                />
              </TableHead>
            )}
            {columns.map((column) => (
              <TableHead
                key={column.key}
                style={{ width: column.width }}
                className={cn(column.align === "end" && "text-end [&>button]:justify-end")}
                sort={column.sortValue && (sort?.key === column.key ? sort.direction : null)}
                onSortChange={(direction) => sortBy({ key: column.key, direction })}
              >
                {column.header}
              </TableHead>
            ))}
            {rowActions && (
              <TableHead className="w-17">
                <span className="sr-only">{messages.actions}</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {firstLoad
            ? Array.from({ length: Math.min(pageSize, 4) }, (_, index) => (
                <TableRow key={index} aria-hidden className="hover:bg-bg-surface!">
                  <TableCell colSpan={columnCount} className="h-auto border-0 p-0">
                    <Skeleton type="table-row" className={cn("overflow-hidden", density === "compact" && "h-10 py-0")} />
                  </TableCell>
                </TableRow>
              ))
            : shown.map((row, index) => {
                const key = pageKeys[index]!;
                const name = rowName(row);
                return (
                  <TableRow
                    key={key}
                    // Without checkboxes, "not selected" would be noise.
                    selected={bulkActions ? chosen.has(key) : undefined}
                    onOpen={onOpenRow && (() => onOpenRow(row))}
                  >
                    {bulkActions && (
                      <TableCell className="w-12 pe-0">
                        <Checkbox
                          aria-label={messages.selectRow(name)}
                          checked={chosen.has(key)}
                          onCheckedChange={(checked) =>
                            select(checked ? [...selected, key] : selected.filter((other) => other !== key))
                          }
                        />
                      </TableCell>
                    )}
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        truncate={column.truncate}
                        style={column.truncate ? { maxWidth: column.width } : undefined}
                        className={cn(column.align === "end" && "text-end")}
                      >
                        {column.cell(row)}
                      </TableCell>
                    ))}
                    {rowActions && (
                      <TableCell className="w-17 [&>[data-slot=icon-button]:not([data-disabled],[aria-pressed=true])]:text-icon-secondary">
                        {rowActions(row)}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
          {!firstLoad && shown.length === 0 && (
            <TableRow className="hover:bg-bg-surface!">
              <TableCell colSpan={columnCount} className="border-0 p-0 whitespace-normal">
                <Empty
                  {...(failed ? reason : { title: messages.noRows, ...empty })}
                  action={
                    failed
                      ? onRetry && (
                          <Button variant="secondary" size="sm" icon={<RefreshCw />} onClick={onRetry} className="mt-2">
                            {messages.reload}
                          </Button>
                        )
                      : empty?.action && <div className="mt-2">{empty.action}</div>
                  }
                  className="gap-1 py-12"
                />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {!firstLoad && !failed && count > 0 && (count > pageSize || fromServer) && (
        <Pagination page={page} pageSize={pageSize} total={count} onPageChange={goTo} />
      )}
    </div>
  );
}
