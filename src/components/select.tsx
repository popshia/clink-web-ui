import * as React from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../lib/cn.js";
import { controlBox, controlHover } from "../lib/control.js";
import { useMessages } from "../lib/messages.js";
import { popupItem, popupSurface } from "../lib/popup.js";
import { tagDot, type TagColor } from "./badge.js";

/** One option in `options` of Select, Combobox, FilterMenu and SearchMenu. */
export interface SelectOption<Value extends string = string> {
  /** The value in `onValueChange`. */
  value: Value;
  /** The text people see. */
  label: string;
  /** A color dot before the label, for lists and tags. */
  dot?: TagColor;
  /** A short gray note at the end, such as a city or a count. */
  meta?: React.ReactNode;
  /** Turns this option off. */
  disabled?: boolean;
}

export interface SelectProps<Value extends string = string> {
  /** The list to pick from. */
  options: readonly SelectOption<Value>[];
  /** The value picked, `null` for none. Set it to control the field yourself. */
  value?: Value | null;
  /** The value picked at the start. */
  defaultValue?: Value | null;
  /** Called when people pick an option. */
  onValueChange?: (value: Value) => void;
  /** Shown while nothing is picked. */
  placeholder?: string;
  /** An icon at the start, such as `<Filter />`. */
  icon?: React.ReactNode;
  /** Turns the field off. */
  disabled?: boolean;
  /** Shows the value, but people cannot change it. */
  readOnly?: boolean;
  /** Something must be picked before the form can be sent. */
  required?: boolean;
  /** Shows the error border. Inside a Field, set `error` on the Field instead. */
  invalid?: boolean;
  /** The name used when a form is submitted. */
  name?: string;
  /** The id of the field. A Field sets it for you. */
  id?: string;
  /** Needed when the Select is not inside a Field, such as a table filter. */
  "aria-label"?: string;
  className?: string;
  ref?: React.Ref<HTMLButtonElement>;
}

/** Picks one option from a list that opens below the field. Best for five to eight options. */
export function Select<Value extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  icon,
  disabled,
  readOnly,
  required,
  invalid,
  name,
  id,
  "aria-label": ariaLabel,
  className,
  ref,
}: SelectProps<Value>) {
  const messages = useMessages();
  return (
    <BaseSelect.Root
      items={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        if (next !== null) onValueChange?.(next as Value);
      }}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      name={name}
      id={id}
    >
      <BaseSelect.Trigger
        ref={ref}
        aria-label={ariaLabel}
        {...(invalid && { "data-invalid": "", "aria-invalid": true })}
        className={cn(
          controlBox,
          controlHover,
          "flex cursor-pointer items-center gap-2 text-start select-none",
          // While the list is open, the focus is in the list.
          "data-popup-open:outline-2 data-popup-open:-outline-offset-2 data-popup-open:outline-border-focus",
          "data-readonly:cursor-default data-readonly:border-border-subtle data-readonly:bg-bg-subtle data-readonly:select-text",
          className,
        )}
      >
        {icon && (
          <span aria-hidden className="shrink-0 text-icon-secondary [&>svg]:size-icon-sm">
            {icon}
          </span>
        )}
        <BaseSelect.Value
          placeholder={placeholder ?? messages.selectPlaceholder}
          className={cn("min-w-0 flex-1 truncate", !disabled && "data-placeholder:text-text-secondary")}
        />
        {!readOnly && (
          <BaseSelect.Icon className="shrink-0 text-icon-secondary">
            <ChevronDown className="size-icon-sm" />
          </BaseSelect.Icon>
        )}
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner alignItemWithTrigger={false} align="start" sideOffset={6} className="z-50">
          <BaseSelect.Popup className={cn(popupSurface, "w-(--anchor-width) min-w-40")}>
            <BaseSelect.List className="max-h-58.5 overflow-y-auto [scrollbar-color:var(--border-strong)_transparent] [scrollbar-width:thin]">
              {options.map((option) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={cn(
                    popupItem,
                    "data-selected:bg-accent-subtle data-selected:text-accent-text data-selected:data-highlighted:bg-accent-subtle-hover data-selected:focus-visible:data-highlighted:bg-accent-subtle",
                  )}
                >
                  {option.dot && (
                    <span aria-hidden className={cn("size-2 shrink-0 rounded-full", tagDot[option.dot])} />
                  )}
                  <BaseSelect.ItemText className="min-w-0 flex-1 truncate">{option.label}</BaseSelect.ItemText>
                  {option.meta && (
                    <span className="shrink-0 type-caption text-text-secondary">{option.meta}</span>
                  )}
                  <BaseSelect.ItemIndicator className="shrink-0">
                    <Check className="size-icon-sm" />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
