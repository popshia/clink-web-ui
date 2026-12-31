import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { Calendar as CalendarIcon, Clock } from "lucide-react";
import { cn } from "../lib/cn.js";
import {
  countDays,
  formatDate,
  formatDateRange,
  formatDateTime,
  formatTime,
  parseDate,
  parseDateRange,
  parseTime,
  startOfDay,
  withTime,
  type DateRange,
} from "../lib/date.js";
import { useMessages } from "../lib/messages.js";
import { Button } from "./button.js";
import { Calendar } from "./calendar.js";
import { Field } from "./field.js";
import { Input } from "./input.js";
import { popoverSurface } from "./popover.js";

export type { DateRange } from "../lib/date.js";

interface SharedProps {
  /** Adds the time, in 24 hours. */
  showTime?: boolean;
  /** The first day that can be picked. */
  min?: Date;
  /** The last day that can be picked. */
  max?: Date;
  /** Shown while the field is empty. It says the format, because people can also type. */
  placeholder?: string;
  /** Turns the field off. */
  disabled?: boolean;
  /** Shows the value, but people cannot change it. */
  readOnly?: boolean;
  /** A date must be picked before the form can be sent. */
  required?: boolean;
  /** Shows the error border. Inside a Field, set `error` on the Field instead. */
  invalid?: boolean;
  /** The id of the field. A Field sets it for you. */
  id?: string;
  /** Needed when the picker is not inside a Field. */
  "aria-label"?: string;
  className?: string;
}

interface PickerFieldProps extends Omit<SharedProps, "showTime" | "min" | "max"> {
  text: string;
  /** Takes what was typed. Returns false when it is not a date that can be picked. */
  onType: (text: string) => boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

/** The field and the panel that opens below it. */
function PickerField({ text, onType, open, onOpenChange, className, children, ...props }: PickerFieldProps) {
  const messages = useMessages();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const [draft, setDraft] = React.useState<string | null>(null);

  // What cannot be read goes back to the last date.
  const commit = () => {
    if (draft !== null) onType(draft);
    setDraft(null);
  };

  return (
    <BasePopover.Root open={open} onOpenChange={onOpenChange}>
      <div ref={boxRef} className={cn("relative w-full", className)}>
        <Input
          autoComplete="off"
          value={draft ?? text}
          onChange={(event) => setDraft(event.currentTarget.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter" && draft !== null) {
              event.preventDefault();
              commit();
            }
            if (event.key === "ArrowDown" && !props.disabled && !props.readOnly) {
              event.preventDefault();
              onOpenChange(true);
            }
          }}
          inputClassName="ps-9 type-numeric-data"
          {...props}
        />
        <BasePopover.Trigger
          aria-label={messages.openCalendar}
          disabled={props.disabled || props.readOnly}
          className="absolute inset-y-0 inset-s-1.5 my-auto flex size-7 cursor-pointer items-center justify-center rounded-sm text-icon-secondary outline-hidden hover:bg-accent-subtle focus-visible:inset-shadow-focus-ring disabled:cursor-not-allowed disabled:bg-transparent"
        >
          <CalendarIcon className="size-icon-sm" />
        </BasePopover.Trigger>
      </div>
      <BasePopover.Portal>
        <BasePopover.Positioner anchor={boxRef} align="start" sideOffset={4} className="z-50">
          <BasePopover.Popup
            ref={panelRef}
            aria-label={messages.openCalendar}
            // The day that is picked, or today.
            initialFocus={() => panelRef.current?.querySelector<HTMLElement>("td button[tabindex='0']") ?? true}
            className={cn(popoverSurface, "flex max-h-(--available-height) max-w-(--available-width) flex-col gap-3 overflow-y-auto p-4")}
          >
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

interface TimeInputProps {
  label: string;
  /** 09:00 */
  value: string;
  onValueChange: (value: string) => void;
}

function TimeInput({ label, value, onValueChange }: TimeInputProps) {
  return (
    <Field label={label}>
      <Input
        icon={<Clock />}
        inputMode="numeric"
        autoComplete="off"
        placeholder="HH:mm"
        value={value}
        invalid={parseTime(value) === null}
        onChange={(event) => onValueChange(event.currentTarget.value)}
        onBlur={() => {
          const time = parseTime(value);
          if (time) onValueChange(formatTime(withTime(new Date(), time)));
        }}
      />
    </Field>
  );
}

const inside = (date: Date, min: Date | undefined, max: Date | undefined) =>
  (!min || startOfDay(date) >= startOfDay(min)) && (!max || startOfDay(date) <= startOfDay(max));

export interface DatePickerProps extends SharedProps {
  /** The date picked. Set it to control the field yourself. */
  value?: Date | null;
  /** The date picked at the start. */
  defaultValue?: Date | null;
  /** Called when people press Apply or Clear, or finish typing. Without `showTime` the time is 00:00. */
  onValueChange?: (value: Date | null) => void;
  /** The name used when a form is submitted. The value looks like 2026-12-11 or 2026-12-11T09:00. */
  name?: string;
}

/** Picks one date, with a time if needed. People can also type it. */
export function DatePicker({
  value: controlled,
  defaultValue = null,
  onValueChange,
  showTime = false,
  min,
  max,
  name,
  placeholder,
  ...props
}: DatePickerProps) {
  const messages = useMessages();
  const [inner, setInner] = React.useState(defaultValue);
  const value = controlled === undefined ? inner : controlled;
  const [open, setOpen] = React.useState(false);
  const [day, setDay] = React.useState<Date | null>(null);
  const [time, setTime] = React.useState("00:00");
  const parsedTime = parseTime(time);

  const change = (next: Date | null) => {
    setInner(next);
    onValueChange?.(next);
  };

  return (
    <>
      <PickerField
        placeholder={placeholder ?? (showTime ? "YYYY-MM-DD HH:mm" : "YYYY-MM-DD")}
        text={value ? formatDateTime(value, showTime) : ""}
        onType={(text) => {
          if (text.trim() === "") {
            change(null);
            return true;
          }
          const next = parseDate(text, showTime);
          if (!next || !inside(next, min, max)) return false;
          change(next);
          return true;
        }}
        open={open}
        onOpenChange={(next) => {
          if (next) {
            setDay(value);
            setTime(value ? formatTime(value) : "00:00");
          }
          setOpen(next);
        }}
        {...props}
      >
        <Calendar frame={false} value={day} onValueChange={setDay} min={min} max={max} />
        {showTime && <TimeInput label={messages.time} value={time} onValueChange={setTime} />}
        <div className={cn("flex justify-between gap-2", showTime && "mt-1")}>
          <Button
            variant="ghost"
            onClick={() => {
              change(null);
              setOpen(false);
            }}
          >
            {messages.clear}
          </Button>
          <Button
            disabled={!day || (showTime && !parsedTime)}
            onClick={() => {
              if (!day) return;
              change(showTime && parsedTime ? withTime(day, parsedTime) : startOfDay(day));
              setOpen(false);
            }}
          >
            {messages.apply}
          </Button>
        </div>
      </PickerField>
      {name && <input type="hidden" name={name} value={value ? formatDateTime(value, showTime).replace(" ", "T") : ""} />}
    </>
  );
}

export interface DateRangePickerProps extends SharedProps {
  /** The first and last day picked. Set it to control the field yourself. */
  value?: DateRange | null;
  /** The range picked at the start. */
  defaultValue?: DateRange | null;
  /**
   * Called when people press Apply or finish typing. With `showTime`, `to` is
   * the start of the last minute. Without it, both are at 00:00.
   */
  onValueChange?: (value: DateRange | null) => void;
  /** A short note beside the number of days, such as 可查詢 2026-11-11 以後. */
  hint?: string;
}

/** Picks a start and an end date over two months. The range changes only after Apply. */
export function DateRangePicker({
  value: controlled,
  defaultValue = null,
  onValueChange,
  showTime = false,
  min,
  max,
  hint,
  placeholder,
  ...props
}: DateRangePickerProps) {
  const messages = useMessages();
  const [inner, setInner] = React.useState(defaultValue);
  const value = controlled === undefined ? inner : controlled;
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<{ from: Date; to?: Date } | null>(null);
  const [start, setStart] = React.useState("00:00");
  const [end, setEnd] = React.useState("23:59");

  const change = (next: DateRange | null) => {
    setInner(next);
    onValueChange?.(next);
  };

  // One day clicked counts as a range of one day.
  const last = draft ? (draft.to ?? draft.from) : null;
  const startTime = parseTime(start);
  const endTime = parseTime(end);
  const result =
    !draft || !last
      ? null
      : !showTime
        ? { from: startOfDay(draft.from), to: startOfDay(last) }
        : startTime && endTime
          ? { from: withTime(draft.from, startTime), to: withTime(last, endTime) }
          : null;
  const backwards = result !== null && result.from > result.to;

  // Show the end of the range on the right, as people look back more often than ahead.
  const anchor = value?.to ?? (max && max < new Date() ? max : new Date());
  const defaultMonth =
    value && !isSameMonth(value.from, value.to)
      ? value.from
      : min && isSameMonth(min, anchor)
        ? anchor
        : new Date(anchor.getFullYear(), anchor.getMonth() - 1, 1);

  return (
    <PickerField
      placeholder={placeholder ?? "YYYY-MM-DD – YYYY-MM-DD"}
      text={value ? formatDateRange(value, showTime) : ""}
      onType={(text) => {
        if (text.trim() === "") {
          change(null);
          return true;
        }
        const next = parseDateRange(text, showTime);
        if (!next || !inside(next.from, min, max) || !inside(next.to, min, max)) return false;
        change(next);
        return true;
      }}
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setDraft(value);
          setStart(value && showTime ? formatTime(value.from) : "00:00");
          setEnd(value && showTime ? formatTime(value.to) : "23:59");
        }
        setOpen(next);
      }}
      {...props}
    >
      <Calendar
        type="range"
        frame={false}
        months={2}
        value={draft}
        onValueChange={setDraft}
        min={min}
        max={max}
        defaultMonth={defaultMonth}
      />
      {showTime && (
        <div className="grid grid-cols-2 gap-6 border-t border-border-subtle pt-3">
          <TimeInput
            label={draft ? `${messages.start}${messages.separator}${formatDate(draft.from)}` : messages.start}
            value={start}
            onValueChange={setStart}
          />
          <TimeInput
            label={last ? `${messages.end}${messages.separator}${formatDate(last)}` : messages.end}
            value={end}
            onValueChange={setEnd}
          />
        </div>
      )}
      <div className="flex items-center gap-2 border-t border-border-subtle pt-3">
        <span
          role="status"
          className={cn("min-w-0 flex-1 type-caption", backwards ? "text-status-danger-text" : "text-text-secondary")}
        >
          {backwards
            ? messages.endBeforeStart
            : [draft && last && messages.days(countDays(draft.from, last)), hint].filter(Boolean).join(messages.separator)}
        </span>
        <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
          {messages.cancel}
        </Button>
        <Button
          size="sm"
          disabled={!result || backwards}
          onClick={() => {
            change(result);
            setOpen(false);
          }}
        >
          {messages.apply}
        </Button>
      </div>
    </PickerField>
  );
}

const isSameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
