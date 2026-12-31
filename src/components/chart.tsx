import * as React from "react";
import { cn } from "../lib/cn.js";
import { axisHalves, axisTicks, labelIndexes, percentages, slicePath, spreadIndexes } from "../lib/chart.js";
import { useMessages } from "../lib/messages.js";

/*
 * Drawn with plain HTML and SVG, in percentages, so a chart fits any width
 * without measuring the page.
 */

/**
 * 1 to 5 are the chart colors. `accent` is the main color, `muted` a gray for the
 * less important part. A BarChart draws `muted` as an outline.
 */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | "accent" | "muted";

const fills: Record<ChartColor, string> = {
  1: "bg-chart-1",
  2: "bg-chart-2",
  3: "bg-chart-3",
  4: "bg-chart-4",
  5: "bg-chart-5",
  accent: "bg-accent-default",
  muted: "bg-border-input",
};

const inks: Record<ChartColor, string> = {
  1: "text-chart-1",
  2: "text-chart-2",
  3: "text-chart-3",
  4: "text-chart-4",
  5: "text-chart-5",
  accent: "text-accent-default",
  muted: "text-border-input",
};

const order: ChartColor[] = [1, 2, 3, 4, 5];
const colorOf = (color: ChartColor | undefined, index: number, colors = order) => color ?? colors[index] ?? 5;

/** One line or one set of bars in `series` of a chart. */
export interface ChartSeries {
  /** The name in the legend and the tooltip. */
  name: string;
  /** One value for each label. `null` when there is none. */
  values: readonly (number | null)[];
  /** Left out, colors go in order. Give a series the same color in every chart. */
  color?: ChartColor;
}

interface FrameProps extends Omit<React.ComponentProps<"figure">, "title" | "children"> {
  /** Says what is measured, and the unit when it is not clear, such as 每小時數量. */
  title: string;
}

interface SeriesChartProps extends FrameProps {
  /** Hours, days, months or names, in order. */
  labels: readonly string[];
  /** At most five. Group the rest or split the chart. */
  series: readonly ChartSeries[];
  /** Writes a value in the tooltip and the table for screen readers. */
  formatValue?: (value: number) => string;
  /** Writes the title of the tooltip, such as 14:00 – 15:00 for the label 14. */
  formatLabel?: (label: string, index: number) => string;
}

const plain = (value: number) => value.toLocaleString("en-US");

/** An outline differs from a filled bar by more than its color. The line is drawn inside, so it adds no height. */
const outline = "bg-bg-surface inset-ring-[1.5px] inset-ring-border-input";

function Swatch({ color, outlined, className }: { color: ChartColor; outlined?: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("size-2.5 shrink-0 rounded-[2px]", outlined ? outline : fills[color], className)} />
  );
}

function Frame({
  title,
  legend,
  legendClassName = "gap-x-4",
  swatchClassName,
  className,
  children,
  ...props
}: FrameProps & {
  legendClassName?: string;
  swatchClassName?: string;
  legend?: { name: string; color: ChartColor; outlined?: boolean }[];
  children: React.ReactNode;
}) {
  return (
    <figure
      className={cn(
        "flex w-full min-w-0 flex-col gap-4 rounded-lg border border-border-default bg-bg-surface p-5",
        className,
      )}
      {...props}
    >
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="type-heading-h3 text-text-primary">{title}</span>
        {legend && legend.length > 1 && (
          <span aria-hidden className={cn("flex flex-wrap gap-y-1", legendClassName)}>
            {legend.map(({ name, color, outlined }) => (
              <span key={name} className="flex items-center gap-1.5 type-caption text-text-secondary">
                <Swatch color={color} outlined={outlined} className={swatchClassName} />
                {name}
              </span>
            ))}
          </span>
        )}
      </figcaption>
      {children}
    </figure>
  );
}

/** The same numbers for screen readers. */
function HiddenTable({
  title,
  labels,
  series,
  formatValue = plain,
  formatLabel,
  current,
}: SeriesChartProps & { current?: number }) {
  const messages = useMessages();
  return (
    <div className="sr-only">
      <table>
        <caption>{title}</caption>
        <thead>
          <tr>
            <td />
            {series.map(({ name }) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((label, index) => (
            <tr key={index} aria-current={index === current ? "time" : undefined}>
              <th scope="row">{formatLabel?.(label, index) ?? label}</th>
              {series.map(({ name, values }) => {
                const value = values[index];
                return <td key={name}>{value == null ? messages.empty : formatValue(value)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Tooltip({
  title,
  rows,
  position,
  className,
}: {
  title: string;
  rows: { name: string; color: ChartColor; outlined?: boolean; value: string }[];
  /** 0 to 100, from the left of the plot. */
  position: number;
  className?: string;
}) {
  return (
    <div
      // Beside the mark, on the side with more room.
      style={position > 50 ? { right: `${100 - position}%` } : { left: `${position}%` }}
      className={cn("pointer-events-none absolute top-0 z-10", position > 50 ? "pr-3" : "pl-3", className)}
    >
      <div
        role="status"
        className="flex min-w-36.5 flex-col gap-1 rounded-md border border-border-default bg-bg-surface-raised px-3 py-2 shadow-popover"
      >
        <span className="type-caption-strong whitespace-nowrap text-text-primary">{title}</span>
        {rows.map(({ name, color, outlined, value }) => (
          <span key={name} className="flex items-center gap-2">
            <Swatch color={color} outlined={outlined} className="size-2" />
            <span className="flex-1 type-caption whitespace-nowrap text-text-secondary">{name}</span>
            <span className="type-numeric-data text-text-primary">{value}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** The mark under the pointer, or the one chosen with the arrow keys. */
function useActive(count: number) {
  const [active, setActive] = React.useState<number | null>(null);
  const clear = () => setActive(null);
  return {
    active: active !== null && active < count ? active : null,
    setActive,
    keyboard: {
      tabIndex: count > 0 ? 0 : undefined,
      onBlur: clear,
      onPointerLeave: clear,
      onFocus: (event: React.FocusEvent) => {
        if (event.currentTarget.matches(":focus-visible")) setActive((now) => now ?? 0);
      },
      onKeyDown: (event: React.KeyboardEvent) => {
        const now = active ?? -1;
        const next = {
          ArrowRight: Math.min(count - 1, now + 1),
          ArrowLeft: Math.max(0, now - 1),
          Home: 0,
          End: count - 1,
        }[event.key];
        if (event.key === "Escape") clear();
        if (next === undefined) return;
        event.preventDefault();
        setActive(next);
      },
    },
  };
}

const plotFocus =
  "rounded-xs outline-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-focus";

const hasData = (labels: readonly string[], series: readonly ChartSeries[]) =>
  labels.length > 0 && series.some(({ values }) => values.some((value) => value != null));

export interface BarChartProps extends SeriesChartProps {
  /** The height of the bars in pixels. */
  height?: number;
  /**
   * The position in `labels` of the hour, day or month in progress, starting at 0.
   * Its bar is darker and its label says Now (現在). Use `null` for the values still to come.
   */
  current?: number;
  /** Replaces Now (現在) below the current bar, such as 今天 in a chart of days. */
  currentLabel?: string;
  /** Three values beside the bars, from zero, with grid lines. Leave it on unless the exact size does not matter. */
  axis?: boolean;
  /** Writes a number on the axis, such as 10K. */
  formatTick?: (value: number) => string;
}

/**
 * Amounts per hour, day or month, best for one or two series. Each bar shows the
 * total and its parts. Of two series, the second is drawn as an outline.
 */
export function BarChart({
  height = 80,
  current,
  currentLabel,
  axis = true,
  formatTick = plain,
  className,
  ...props
}: BarChartProps) {
  const { title, labels, series, formatValue = plain, formatLabel, ...rest } = props;
  const messages = useMessages();
  const { active, setActive, keyboard } = useActive(labels.length);
  const looks = series.map(({ color }, index) => {
    const look = colorOf(color, index, series.length < 3 ? ["accent", "muted"] : order);
    return { color: look, outlined: look === "muted" };
  });
  const filled = hasData(labels, series);
  const totals = labels.map((_, index) => series.reduce((sum, { values }) => sum + Math.max(0, values[index] ?? 0), 0));
  const counted = series.every(({ values }) => values.every((value) => Number.isInteger(value ?? 0)));
  const ticks = axisHalves(Math.max(...totals, 0), counted);
  const max = ticks[2];

  // Many narrow bars have a label now and then, few wide ones a label below each.
  const dense = labels.length > 12;
  const last = labels.length - 1;
  const shown = new Set(labelIndexes(labels.length, dense ? 4 : 7));
  if (dense) {
    // The end of the time is always there, unless the label before it is close.
    if (last - Math.max(...shown) >= Math.ceil(labels.length / 4) / 2) shown.add(last);
    // Leaves space for the current label.
    if (filled && current !== undefined) {
      for (const index of shown) if (Math.abs(index - current) <= labels.length / 24) shown.delete(index);
    }
  }

  return (
    <Frame
      title={title}
      legend={series.map(({ name }, i) => ({ name, ...looks[i]! }))}
      legendClassName="gap-x-3"
      swatchClassName="rounded-xs"
      className={className}
      {...rest}
    >
      {/* Time runs from left to right in every language. */}
      <div dir="ltr" className="flex gap-2">
        {filled && axis && (
          <div
            aria-hidden
            // Half a line more above and below, so each number is centered on its line.
            style={{ height: height + 16 }}
            className="flex shrink-0 flex-col justify-between text-end type-caption whitespace-nowrap text-text-secondary"
          >
            {[...ticks].reverse().map((tick) => (
              <span key={tick}>{formatTick(tick)}</span>
            ))}
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-2 pt-2">
          {filled ? (
            <div
              role="img"
              aria-label={`${title}${messages.separator}${messages.chartKeys}`}
              {...keyboard}
              style={{ height }}
              className={cn("relative border-b border-border-default", plotFocus, "rounded-b-none")}
            >
              {axis && (
                <>
                  <span className="absolute inset-x-0 top-0 h-px bg-chart-grid" />
                  <span className="absolute inset-x-0 top-1/2 h-px bg-chart-grid" />
                </>
              )}
              {/* The space between two bars belongs to them, so the tooltip does not flicker. */}
              <div className={cn("absolute inset-y-0", dense ? "-inset-x-0.5 flex" : "inset-x-0 flex gap-1")}>
                {labels.map((_, index) => (
                  <div
                    key={index}
                    onPointerEnter={() => setActive(index)}
                    // The space above a low bar also reacts.
                    className="flex h-full min-w-0 flex-1 justify-center px-0.5"
                  >
                    <div
                      className={cn(
                        "flex h-full w-full max-w-10 flex-col-reverse gap-0.5 transition-opacity duration-fast",
                        active !== null && active !== index && "opacity-45",
                      )}
                    >
                      {series.map(({ name, values }, part) => {
                        const value = Math.max(0, values[index] ?? 0);
                        if (value === 0) return null;
                        const { color, outlined } = looks[part]!;
                        const top = series.slice(part + 1).every((other) => !(Number(other.values[index]) > 0));
                        return (
                          <span
                            key={name}
                            style={{ height: `${(value / max) * 100}%` }}
                            className={cn(
                              "min-h-px w-full",
                              outlined ? outline : index === current && color === "accent" ? "bg-accent-hover" : fills[color],
                              top && "rounded-t-[2px]",
                            )}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              {active !== null && (
                <Tooltip
                  className="-top-2"
                  title={formatLabel?.(labels[active]!, active) ?? labels[active]!}
                  position={((active + (active + 0.5 > labels.length / 2 ? 0 : 1)) / labels.length) * 100}
                  rows={series.map(({ name, values }, i) => ({
                    name,
                    ...looks[i]!,
                    value: values[active] == null ? "—" : formatValue(values[active]!),
                  }))}
                />
              )}
            </div>
          ) : (
            <NoData height={height} line />
          )}
          <div aria-hidden className={cn("flex h-4.5", !dense && "gap-1")}>
            {labels.map((label, index) => {
              const isCurrent = filled && index === current;
              return (
                <span
                  key={index}
                  className={cn(
                    "flex min-w-0 flex-1 type-caption whitespace-nowrap text-text-secondary",
                    isCurrent && "text-text-primary",
                    !dense || isCurrent ? "justify-center" : index === last ? "justify-end" : "justify-start",
                  )}
                >
                  {isCurrent ? <span>{currentLabel ?? messages.now}</span> : shown.has(index) && <span>{label}</span>}
                </span>
              );
            })}
          </div>
        </div>
      </div>
      {filled && <HiddenTable {...props} current={current} />}
    </Frame>
  );
}

function NoData({ height, line }: { height: number; line?: boolean }) {
  const messages = useMessages();
  return (
    <p
      style={{ height }}
      className={cn(
        "flex items-center justify-center type-body-small text-text-secondary",
        line && "border-b border-border-default",
      )}
    >
      {messages.noRows}
    </p>
  );
}

export interface LineChartProps extends SeriesChartProps {
  /** Fills the space below the line. Best with one series. */
  area?: boolean;
  /** The height of the plot in pixels. */
  height?: number;
  /** Writes a number on the axis, such as 10K. */
  formatTick?: (value: number) => string;
}

/** Change over time. */
export function LineChart({ area, height = 180, formatTick = plain, className, ...props }: LineChartProps) {
  const { title, labels, series, formatValue = plain, formatLabel, ...rest } = props;
  const messages = useMessages();
  const { active, setActive, keyboard } = useActive(labels.length);
  const colors = series.map(({ color }, index) => colorOf(color, index));
  const filled = hasData(labels, series);
  const values = series.flatMap((one) => one.values.filter((value) => value !== null));
  const largest = Math.max(...values, 0);
  const scale = axisTicks(largest);
  const top = scale.at(-1)!;
  // No line above the largest value, where there is nothing to read.
  const ticks = scale.filter((tick, index) => index < 2 || tick <= largest);
  const x = (index: number) => (labels.length > 1 ? (index / (labels.length - 1)) * 100 : 50);
  const y = (value: number) => 100 - (Math.max(0, value) / top) * 100;

  /** The parts of a line between missing values. */
  const pieces = (one: ChartSeries) => {
    const result: { x: number; y: number }[][] = [[]];
    labels.forEach((_, index) => {
      const value = one.values[index];
      if (value == null) result.push([]);
      else result.at(-1)!.push({ x: x(index), y: y(value) });
    });
    return result.filter((piece) => piece.length > 0);
  };

  const axisLabels = (
    <div aria-hidden dir="ltr" className="relative h-4.5">
      {spreadIndexes(labels.length).map((index) => (
        <span
          key={index}
          style={{ left: `${x(index)}%` }}
          className={cn(
            "absolute type-caption whitespace-nowrap text-text-tertiary",
            index === 0 && labels.length > 1 ? "" : index === labels.length - 1 ? "-translate-x-full" : "-translate-x-1/2",
          )}
        >
          {labels[index]}
        </span>
      ))}
    </div>
  );

  return (
    <Frame
      title={title}
      legend={series.map(({ name }, i) => ({ name, color: colors[i]! }))}
      className={cn("p-6", className)}
      {...rest}
    >
      {filled ? (
        <div dir="ltr" className="flex gap-2">
          <div aria-hidden style={{ height }} className="relative min-w-8">
            {/* Takes the width of the longest number. */}
            <span className="invisible type-caption">{formatTick(top)}</span>
            {ticks.slice(1).map((tick) => (
              <span
                key={tick}
                style={{ top: `${y(tick)}%` }}
                className="absolute left-0 -translate-y-1/2 type-caption whitespace-nowrap text-text-tertiary"
              >
                {formatTick(tick)}
              </span>
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div
              role="img"
              aria-label={`${title}${messages.separator}${messages.chartKeys}`}
              {...keyboard}
              onPointerMove={(event) => {
                const box = event.currentTarget.getBoundingClientRect();
                const at = Math.round(((event.clientX - box.left) / box.width) * (labels.length - 1));
                setActive(Math.min(labels.length - 1, Math.max(0, at)));
              }}
              style={{ height }}
              className={cn("relative", plotFocus)}
            >
              {ticks.map((tick) => (
                <span
                  key={tick}
                  style={{ top: `${y(tick)}%` }}
                  className="absolute inset-x-0 h-px -translate-y-full bg-chart-grid"
                />
              ))}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
                {series.map((one, i) => (
                  <g key={one.name} className={inks[colors[i]!]}>
                    {pieces(one).map((piece, index) => {
                      const line = piece.map((point) => `${point.x},${point.y}`).join(" ");
                      return (
                        <React.Fragment key={index}>
                          {area && (
                            <polygon
                              points={`${piece[0]!.x},100 ${line} ${piece.at(-1)!.x},100`}
                              fill="currentColor"
                              opacity={0.12}
                            />
                          )}
                          <polyline
                            points={line}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                          />
                        </React.Fragment>
                      );
                    })}
                  </g>
                ))}
              </svg>
              {active !== null && (
                <span style={{ left: `${x(active)}%` }} className="absolute inset-y-0 w-px -translate-x-1/2 bg-border-strong" />
              )}
              {series.map((one, i) => {
                const at = active ?? lastValue(one.values, labels.length);
                const value = one.values[at];
                if (value == null) return null;
                return (
                  <span
                    key={one.name}
                    style={{ left: `${x(at)}%`, top: `${y(value)}%` }}
                    className={cn(
                      "absolute size-2 -translate-1/2 rounded-full ring-2 ring-bg-surface",
                      fills[colors[i]!],
                    )}
                  />
                );
              })}
              {active !== null && (
                <Tooltip
                  className={cn("top-4", x(active) > 50 ? "pr-5.5" : "pl-5.5")}
                  title={formatLabel?.(labels[active]!, active) ?? labels[active]!}
                  position={x(active)}
                  rows={series.map((one, i) => ({
                    name: one.name,
                    color: colors[i]!,
                    value: one.values[active] == null ? "—" : formatValue(one.values[active]!),
                  }))}
                />
              )}
            </div>
            {axisLabels}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <NoData height={height} />
          {axisLabels}
        </div>
      )}
      {filled && <HiddenTable {...props} />}
    </Frame>
  );
}

function lastValue(values: ChartSeries["values"], count: number) {
  let index = Math.min(values.length, count) - 1;
  while (index > 0 && values[index] == null) index--;
  return Math.max(0, index);
}

/** One part in `parts` of the DonutChart. */
export interface ChartPart {
  /** The name in the legend. */
  name: string;
  /** The amount. The chart works out the percentages. */
  value: number;
  /** Left out, colors go in order. Give a part the same color in every chart. */
  color?: ChartColor;
}

export interface DonutChartProps extends FrameProps {
  /** Two to five parts of one whole, the largest first. Group the rest as 其他. */
  parts: readonly ChartPart[];
  /** Below the total in the middle, such as 件. */
  unit?: string;
  /** Writes the total and the amounts. Left out, numbers get a comma for thousands. */
  formatValue?: (value: number) => string;
}

/** The parts of a whole. */
export function DonutChart({ title, parts, unit, formatValue = plain, className, ...props }: DonutChartProps) {
  const messages = useMessages();
  const { active, setActive, keyboard } = useActive(parts.length);
  const values = parts.map(({ value }) => Math.max(0, value));
  const total = values.reduce((sum, value) => sum + value, 0);
  const percent = percentages(values);
  const colors = parts.map(({ color }, index) => colorOf(color, index));
  const start = (index: number) => values.slice(0, index).reduce((sum, value) => sum + value, 0) / total;
  const part = active === null ? null : parts[active]!;

  return (
    <Frame title={title} className={cn("p-6", className)} {...props}>
      {total > 0 ? (
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <div
            role="img"
            aria-label={`${title}${messages.separator}${messages.chartKeys}`}
            {...keyboard}
            className={cn("relative size-40 shrink-0", plotFocus, "rounded-full")}
          >
            <svg viewBox="-80 -80 160 160" className="size-full">
              {values.map(
                (value, index) =>
                  value > 0 && (
                    <path
                      key={index}
                      d={slicePath(start(index), start(index) + value / total, 80, 54)}
                      onPointerEnter={() => setActive(index)}
                      fill="currentColor"
                      strokeWidth={value === total ? 0 : 2}
                      className={cn(
                        "stroke-bg-surface transition-opacity duration-fast",
                        inks[colors[index]!],
                        active !== null && active !== index && "opacity-45",
                      )}
                    />
                  ),
              )}
            </svg>
            <span
              role={part ? "status" : undefined}
              className="pointer-events-none absolute inset-6.5 flex flex-col items-center justify-center text-center"
            >
              <span className="type-numeric-kpi text-text-primary">{formatValue(part ? part.value : total)}</span>
              <span className="max-w-20 truncate type-caption text-text-secondary">{part ? part.name : unit}</span>
            </span>
          </div>
          <ul className="flex min-w-40 flex-1 flex-col gap-3">
            {parts.map(({ name }, index) => (
              <li
                key={name}
                onPointerEnter={() => setActive(index)}
                onPointerLeave={() => setActive(null)}
                className="flex items-center gap-1.5"
              >
                <Swatch color={colors[index]!} />
                <span className="min-w-0 flex-1 truncate type-caption text-text-secondary">{name}</span>
                <span className="type-numeric-data text-text-primary">{percent[index]}%</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <NoData height={160} />
      )}
    </Frame>
  );
}

export interface HorizontalBarChartProps extends FrameProps {
  /** One bar for each name and value. */
  parts: readonly { name: string; value: number }[];
  /** Writes the number beside each bar. Left out, numbers get a comma for thousands. */
  formatValue?: (value: number) => string;
  /** Keeps your order, for names with an order of their own. Otherwise the longest bar comes first. */
  keepOrder?: boolean;
}

/** Compares named items, such as regions. */
export function HorizontalBarChart({
  title,
  parts,
  formatValue = plain,
  keepOrder,
  className,
  ...props
}: HorizontalBarChartProps) {
  const rows = keepOrder ? parts : [...parts].sort((a, b) => b.value - a.value);
  const max = Math.max(...rows.map(({ value }) => value), 0) || 1;
  return (
    <Frame title={title} className={cn("p-6", className)} {...props}>
      {rows.length > 0 ? (
        <ul className="grid grid-cols-[fit-content(40%)_minmax(0,1fr)] gap-x-3 gap-y-3">
          {rows.map(({ name, value }) => (
            <li key={name} className="col-span-2 grid grid-cols-subgrid items-center">
              <span className="min-w-12 truncate type-body-small text-text-secondary">{name}</span>
              <span className="flex items-center gap-2 pe-14">
                <span
                  aria-hidden
                  style={{ width: `${(Math.max(0, value) / max) * 100}%` }}
                  className="h-4 min-w-px shrink-0 rounded-xs bg-accent-default"
                />
                <span className="-me-14 type-numeric-data whitespace-nowrap text-text-primary">{formatValue(value)}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <NoData height={148} />
      )}
    </Frame>
  );
}
