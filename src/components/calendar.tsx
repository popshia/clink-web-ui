import * as React from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { DayPicker, useDayPicker, type DayPickerProps, type Matcher } from "react-day-picker";
import { enUS } from "react-day-picker/locale/en-US";
import { zhTW } from "react-day-picker/locale/zh-TW";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useLocale } from "../lib/messages.js";
import { IconButton } from "./button.js";

const classNames: DayPickerProps["classNames"] = {
  root: "w-fit",
  months: "relative flex flex-wrap gap-6 max-sm:w-63",
  month: "flex w-63 flex-col gap-2",
  month_caption: "flex h-7 items-center justify-center",
  caption_label: "type-body-default-strong text-text-primary",
  nav: "absolute inset-x-0 top-0 z-1 flex justify-between pointer-events-none *:pointer-events-auto",
  month_grid: "flex flex-col gap-2",
  weekdays: "flex",
  weekday: "flex h-6 w-9 items-center justify-center type-caption text-text-secondary",
  weeks: "flex flex-col gap-0.5",
  week: "flex",
  day: "group/day size-9 p-0",
  day_button: cn(
    "flex size-9 cursor-pointer items-center justify-center rounded-md type-numeric-data text-text-primary outline-hidden transition-colors duration-fast",
    "hover:bg-bg-hover focus-visible:inset-shadow-focus-ring disabled:cursor-not-allowed disabled:bg-transparent disabled:text-text-disabled",
    "group-data-today/day:not-disabled:border group-data-today/day:not-disabled:border-accent-default group-data-today/day:group-not-data-selected/day:not-disabled:text-accent-text",
    "group-data-selected/day:not-disabled:bg-accent-default group-data-selected/day:not-disabled:text-text-on-accent group-data-selected/day:hover:not-disabled:bg-accent-hover",
  ),
  // The band behind a range. The ends cover half of their cell.
  range_start: "bg-linear-to-r rtl:bg-linear-to-l from-transparent from-50% to-accent-subtle-hover to-50% [&.is-end]:bg-none",
  range_end: "is-end bg-linear-to-l rtl:bg-linear-to-r from-transparent from-50% to-accent-subtle-hover to-50%",
  range_middle:
    "bg-accent-subtle-hover [&>button]:rounded-none [&>button]:not-disabled:bg-transparent! [&>button]:not-disabled:text-accent-text!",
  hidden: "invisible",
};

// The date pickers have their own box, with slightly different spacing in Figma.
const inPanel = {
  ...classNames,
  root: "mx-auto w-fit",
  month: "flex w-63 flex-col gap-1",
  month_grid: "flex flex-col gap-1",
  weekday: "flex h-7 w-9 items-center justify-center type-caption text-text-secondary",
  weeks: "flex flex-col gap-1",
};

const components: DayPickerProps["components"] = {
  Nav: ({ onPreviousClick, onNextClick, previousMonth, nextMonth, className }) => {
    const { labels } = useDayPicker();
    return (
      <div className={className}>
        {/* At the first or last month the button keeps the focus, so keyboards do not lose their place. */}
        <IconButton
          size="sm"
          tooltip={false}
          label={labels.labelPrevious(previousMonth)}
          disabled={!previousMonth}
          focusableWhenDisabled
          onClick={(event) => onPreviousClick?.(event as React.MouseEvent<HTMLButtonElement>)}
        >
          <ChevronLeft className="rtl:rotate-180" />
        </IconButton>
        <IconButton
          size="sm"
          tooltip={false}
          label={labels.labelNext(nextMonth)}
          disabled={!nextMonth}
          focusableWhenDisabled
          onClick={(event) => onNextClick?.(event as React.MouseEvent<HTMLButtonElement>)}
        >
          <ChevronRight className="rtl:rotate-180" />
        </IconButton>
      </div>
    );
  },
};

interface SharedProps {
  /** The first day that can be picked. */
  min?: Date;
  /** The last day that can be picked. */
  max?: Date;
  /** Other days that cannot be picked. They stay visible. */
  isDisabled?: (date: Date) => boolean;
  /** The month to show first. */
  defaultMonth?: Date;
  /** Months side by side. */
  months?: 1 | 2;
  /** The box around the calendar. Leave it out inside something that already has one. */
  frame?: boolean;
  className?: string;
}

interface SingleProps extends SharedProps {
  /** How many days people pick: one, several, or a first and last day. */
  type?: "single";
  /** What is picked, `null` for nothing. Keep it in your state. */
  value: Date | null;
  /** Called when people pick a day. */
  onValueChange: (value: Date) => void;
}

interface MultipleProps extends SharedProps {
  type: "multiple";
  value: readonly Date[];
  onValueChange: (value: Date[]) => void;
}

interface RangeProps extends SharedProps {
  type: "range";
  /** What is picked, `null` for nothing. Keep it in your state. With `range`, `to` is empty after the first click. */
  value: { from: Date; to?: Date } | null;
  onValueChange: (value: { from: Date; to?: Date }) => void;
}

export type CalendarProps = SingleProps | MultipleProps | RangeProps;

/** A month of days that stays open on the page. In a form, use DatePicker. */
export function Calendar(props: CalendarProps) {
  const { min, max, isDisabled, defaultMonth, months = 1, frame = true, className } = props;
  const locale = useLocale();
  const direction = useDirection();
  const disabled: Matcher[] = [];
  if (min) disabled.push({ before: min });
  if (max) disabled.push({ after: max });
  if (isDisabled) disabled.push(isDisabled);

  const shared = {
    dir: direction,
    locale: locale === "en" ? enUS : zhTW,
    formatters: {
      formatCaption: (month: Date) =>
        locale === "en"
          ? month.toLocaleDateString("en-US", { month: "long", year: "numeric" })
          : `${month.getFullYear()} 年 ${month.getMonth() + 1} 月`,
      formatWeekdayName: (day: Date) =>
        (locale === "en" ? ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] : ["日", "一", "二", "三", "四", "五", "六"])[
          day.getDay()
        ]!,
    },
    weekStartsOn: 0 as const,
    disabled,
    startMonth: min,
    endMonth: max,
    defaultMonth,
    numberOfMonths: months,
    classNames: frame ? classNames : inPanel,
    components,
    className: cn(frame && "rounded-lg border border-border-default bg-bg-surface p-3", className),
  };

  if (props.type === "multiple") {
    return (
      <DayPicker
        {...shared}
        mode="multiple"
        defaultMonth={defaultMonth ?? props.value[0]}
        selected={[...props.value]}
        onSelect={(value) => props.onValueChange(value ?? [])}
      />
    );
  }
  if (props.type === "range") {
    const range = props.value;
    return (
      <DayPicker
        {...shared}
        mode="range"
        defaultMonth={defaultMonth ?? range?.from}
        selected={range ? { from: range.from, to: range.to } : undefined}
        // The first click starts a range, the second ends it, the third starts a new one.
        onSelect={(_, day) => {
          if (!range || range.to) props.onValueChange({ from: day });
          else if (day < range.from) props.onValueChange({ from: day, to: range.from });
          else props.onValueChange({ from: range.from, to: day });
        }}
      />
    );
  }
  return (
    <DayPicker
      {...shared}
      mode="single"
      required
      defaultMonth={defaultMonth ?? props.value ?? undefined}
      selected={props.value ?? undefined}
      onSelect={(day) => props.onValueChange(day)}
    />
  );
}
