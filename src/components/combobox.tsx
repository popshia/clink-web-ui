import * as React from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "../lib/cn.js";
import { controlHover } from "../lib/control.js";
import { useMessages } from "../lib/messages.js";
import { popupItem, popupSurface } from "../lib/popup.js";
import { tagDot } from "./badge.js";
import { checkboxBox } from "./checkbox.js";
import type { SelectOption } from "./select.js";

interface SharedProps<Value extends string> {
  /** The list to pick from. Typing filters it by label. */
  options: readonly SelectOption<Value>[];
  /** Shown while the field is empty. */
  placeholder?: string;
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
  /** Needed when the Combobox is not inside a Field. */
  "aria-label"?: string;
  /** Goes on the box, for width. */
  className?: string;
}

interface SingleProps<Value extends string> extends SharedProps<Value> {
  multiple?: false;
  /** The value picked. Set it to control the field yourself. */
  value?: Value | null;
  /** The value picked at the start. */
  defaultValue?: Value | null;
  /** `null` when people empty the field. */
  onValueChange?: (value: Value | null) => void;
}

interface MultipleProps<Value extends string> extends SharedProps<Value> {
  /** Picks several options, which stay visible as chips. */
  multiple: true;
  value?: readonly Value[];
  defaultValue?: readonly Value[];
  onValueChange?: (value: Value[]) => void;
}

export type ComboboxProps<Value extends string = string> = SingleProps<Value> | MultipleProps<Value>;

const inputStyle =
  "h-5.5 min-w-12 flex-1 bg-transparent type-body-default text-text-primary outline-hidden placeholder:text-text-secondary placeholder:opacity-100 disabled:cursor-not-allowed disabled:text-text-disabled disabled:placeholder:text-text-disabled";

/** A field to type in that filters a long list. For eight options or fewer, use Select. */
export function Combobox<Value extends string = string>(props: ComboboxProps<Value>) {
  const { options, placeholder, disabled, readOnly, required, invalid, name, id, className } = props;
  const messages = useMessages();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [query, setQuery] = React.useState("");
  const [inner, setInner] = React.useState<readonly Value[]>(() =>
    props.multiple ? (props.defaultValue ?? []) : props.defaultValue ? [props.defaultValue] : [],
  );
  const picked = props.multiple
    ? (props.value ?? inner)
    : props.value === undefined
      ? inner
      : props.value === null
        ? []
        : [props.value];
  const pickedOptions = picked.flatMap((value) => options.find((option) => option.value === value) ?? []);

  const root = {
    items: options,
    isItemEqualToValue: (a: SelectOption<Value>, b: SelectOption<Value>) => a.value === b.value,
    onInputValueChange: setQuery,
    disabled,
    readOnly,
    required,
    name,
  };

  const input = (
    <BaseCombobox.Input
      id={id}
      aria-label={props["aria-label"]}
      {...(invalid && { "aria-invalid": true })}
      placeholder={pickedOptions.length > 0 ? (props.multiple ? placeholder : undefined) : (placeholder ?? messages.selectPlaceholder)}
      className={cn(
        inputStyle,
        // Beside chips, the placeholder shows only while people can type.
        pickedOptions.length > 0 && "placeholder:text-text-tertiary not-focus:placeholder:text-transparent",
      )}
    />
  );

  const content = (
    <>
      <BaseCombobox.InputGroup
        ref={boxRef}
        {...(invalid && { "data-invalid": "" })}
        className={cn(
          "flex h-fit min-h-control-md w-full cursor-text items-center gap-1.5 rounded-md border border-border-input bg-bg-surface py-1.25 pe-2 ps-3 transition-colors duration-fast",
          controlHover,
          "has-[input:focus]:outline-2 has-[input:focus]:-outline-offset-2 has-[input:focus]:outline-border-focus",
          "data-invalid:border-status-danger-default",
          "data-disabled:cursor-not-allowed data-disabled:border-border-default data-disabled:bg-bg-disabled",
          "data-readonly:border-border-subtle data-readonly:bg-bg-subtle",
          pickedOptions.length > 0 && props.multiple && "ps-1.5",
          className,
        )}
      >
        {props.multiple ? (
          <BaseCombobox.Chips
            aria-label={pickedOptions.length > 0 ? messages.selectedOptions : undefined}
            className="flex min-w-0 flex-1 flex-wrap items-center gap-1"
          >
            {pickedOptions.map((option) => (
              <BaseCombobox.Chip
                key={option.value}
                aria-label={option.label}
                className="flex h-5.5 max-w-full items-center gap-1 rounded-sm bg-accent-subtle pe-1 ps-2 type-caption-strong text-accent-text outline-hidden focus-visible:inset-shadow-focus-ring in-data-disabled:bg-bg-pressed in-data-disabled:text-text-disabled"
              >
                <span className="truncate">{option.label}</span>
                {!readOnly && (
                  <BaseCombobox.ChipRemove
                    aria-label={messages.removeOption(option.label)}
                    className="-mx-0.5 flex size-4 cursor-pointer items-center justify-center rounded-xs hover:bg-accent-subtle-hover in-data-disabled:cursor-not-allowed"
                  >
                    <X className="size-3" />
                  </BaseCombobox.ChipRemove>
                )}
              </BaseCombobox.Chip>
            ))}
            {input}
          </BaseCombobox.Chips>
        ) : (
          input
        )}
        {!readOnly && (
          <BaseCombobox.Trigger
            aria-label={messages.showOptions}
            className="flex size-6 shrink-0 cursor-pointer items-center justify-center text-icon-primary data-disabled:cursor-not-allowed data-disabled:text-text-disabled"
          >
            <ChevronsUpDown className="size-icon-sm" />
          </BaseCombobox.Trigger>
        )}
      </BaseCombobox.InputGroup>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner anchor={boxRef} align="start" sideOffset={6} className="z-50">
          <BaseCombobox.Popup className={cn(popupSurface, "w-(--anchor-width) min-w-40")}>
            <Matches />
            <BaseCombobox.Empty>
              <div className="flex flex-col items-center gap-1 px-4 py-4.5 text-center">
                <span className="type-body-small-strong text-text-primary">{messages.noMatch(query.trim())}</span>
                <span className="type-caption text-text-secondary">{messages.noMatchHint}</span>
              </div>
            </BaseCombobox.Empty>
            <BaseCombobox.List className="max-h-58.5 scroll-py-1 overflow-y-auto [scrollbar-color:var(--border-strong)_transparent] [scrollbar-width:thin]">
              {(option: SelectOption<Value>) => (
                <BaseCombobox.Item
                  key={option.value}
                  value={option}
                  disabled={option.disabled}
                  className={cn(
                    "group/item",
                    popupItem,
                    !props.multiple &&
                      "data-selected:bg-accent-subtle data-selected:text-accent-text data-selected:data-highlighted:bg-accent-subtle-hover",
                  )}
                >
                  {props.multiple && (
                    <span aria-hidden className="flex size-6 items-center justify-center">
                      <span
                        className={cn(
                          checkboxBox,
                          "group-data-selected/item:border-transparent group-data-selected/item:bg-accent-default",
                        )}
                      >
                        <BaseCombobox.ItemIndicator>
                          <Check className="size-3" strokeWidth={2.5} />
                        </BaseCombobox.ItemIndicator>
                      </span>
                    </span>
                  )}
                  {option.dot && (
                    <span aria-hidden className={cn("size-2 shrink-0 rounded-full", tagDot[option.dot])} />
                  )}
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {option.meta && (
                    <span className="shrink-0 type-caption text-text-secondary">{option.meta}</span>
                  )}
                  {!props.multiple && (
                    <BaseCombobox.ItemIndicator className="shrink-0">
                      <Check className="size-icon-sm" />
                    </BaseCombobox.ItemIndicator>
                  )}
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </>
  );

  if (props.multiple) {
    return (
      <BaseCombobox.Root
        {...root}
        multiple
        value={pickedOptions}
        onValueChange={(next: SelectOption<Value>[]) => {
          const values = next.map((option) => option.value);
          setInner(values);
          props.onValueChange?.(values);
        }}
      >
        {content}
      </BaseCombobox.Root>
    );
  }
  return (
    <BaseCombobox.Root
      {...root}
      value={pickedOptions[0] ?? null}
      onValueChange={(next: SelectOption<Value> | null) => {
        setInner(next ? [next.value] : []);
        props.onValueChange?.(next?.value ?? null);
      }}
    >
      {content}
    </BaseCombobox.Root>
  );
}

/** Tells screen readers how many options are left while typing. */
function Matches() {
  const messages = useMessages();
  const items = BaseCombobox.useFilteredItems();
  return (
    <BaseCombobox.Status className="sr-only">
      {items.length > 0 ? messages.matches(items.length) : ""}
    </BaseCombobox.Status>
  );
}
