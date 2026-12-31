import * as React from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Menu } from "@base-ui/react/menu";
import { Check, Search } from "lucide-react";
import { cn } from "../lib/cn.js";
import { controlBox, controlHover } from "../lib/control.js";
import { focusInset } from "../lib/focus.js";
import { useMessages } from "../lib/messages.js";
import { popupItem, popupSurface } from "../lib/popup.js";
import { tagDot } from "./badge.js";
import { checkboxBox } from "./checkbox.js";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";
import type { SelectOption } from "./select.js";

const scroll = "overflow-y-auto [scrollbar-color:var(--border-strong)_transparent] [scrollbar-width:thin]";

export interface FilterMenuProps<Value extends string = string> {
  /** The button that opens the menu, such as `<Button variant="secondary">分類</Button>`. */
  trigger: React.ReactElement<Record<string, unknown>>;
  /** What people can pick. */
  options: readonly SelectOption<Value>[];
  /** The values picked. Set it to control the menu yourself. */
  value?: readonly Value[];
  /** The values picked at the start. */
  defaultValue?: readonly Value[];
  /** Called with all picked values after every change. */
  onValueChange?: (value: Value[]) => void;
  className?: string;
}

/** A menu that picks several options, with a line for all of them, a count and a clear button. */
export function FilterMenu<Value extends string = string>({
  trigger,
  options,
  value,
  defaultValue = [],
  onValueChange,
  className,
}: FilterMenuProps<Value>) {
  const messages = useMessages();
  const [inner, setInner] = React.useState<readonly Value[]>(defaultValue);
  const picked = value ?? inner;
  const all = options.length > 0 && picked.length === options.length;
  const some = picked.length > 0 && !all;

  const change = (next: readonly Value[]) => {
    // Always in the order of the options, whatever was clicked first.
    const sorted = options.map((option) => option.value).filter((option) => next.includes(option));
    setInner(sorted);
    onValueChange?.(sorted);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className={cn("w-60 gap-0", className)}>
        <Menu.CheckboxItem
          checked={all}
          onCheckedChange={(checked) => change(checked ? options.map((option) => option.value) : [])}
          {...(some && { "aria-checked": "mixed" })}
          className={cn(popupItem, "mt-1 shrink-0")}
        >
          <span aria-hidden className="flex size-6 items-center justify-center">
            <span className={cn(checkboxBox, (all || some) && "border-transparent bg-accent-default")}>
              {all && <Check className="size-3" strokeWidth={2.5} />}
              {some && <span className="h-0.5 w-2 rounded-[1px] bg-current" />}
            </span>
          </span>
          {messages.all}
        </Menu.CheckboxItem>
        <DropdownMenuSeparator />
        <div className={cn("max-h-54 min-h-9", scroll)}>
          {options.map((option) => (
            <DropdownMenuCheckboxItem
              key={option.value}
              dot={option.dot}
              meta={option.meta}
              disabled={option.disabled}
              checked={picked.includes(option.value)}
              onCheckedChange={(checked) =>
                change(checked ? [...picked, option.value] : picked.filter((other) => other !== option.value))
              }
            >
              {option.label}
            </DropdownMenuCheckboxItem>
          ))}
        </div>
        <DropdownMenuSeparator />
        <div className="flex h-7 shrink-0 items-center gap-2 ps-3">
          <span className="min-w-0 flex-1 truncate type-caption text-text-secondary">
            {messages.selectedOptionCount(picked.length)}
          </span>
          <Menu.Item
            closeOnClick={false}
            disabled={picked.length === 0}
            onClick={() => change([])}
            className={cn(
              "flex h-control-sm cursor-pointer items-center rounded-md px-3 type-body-small-strong text-accent-text select-none data-highlighted:bg-accent-subtle data-disabled:cursor-not-allowed data-disabled:text-text-disabled",
              focusInset,
            )}
          >
            {messages.clear}
          </Menu.Item>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export interface SearchMenuProps<Value extends string = string> {
  /** The button that opens the menu, such as `<Button variant="secondary">城市</Button>`. */
  trigger: React.ReactElement<Record<string, unknown>>;
  /** The list to pick from. Typing filters it by label. */
  options: readonly SelectOption<Value>[];
  /** The value picked. Set it to control the menu yourself. */
  value?: Value | null;
  /** The value picked at the start. */
  defaultValue?: Value | null;
  /** Called when people pick an option. */
  onValueChange?: (value: Value) => void;
  /** Shown while the search field is empty. */
  placeholder?: string;
  className?: string;
}

/** A menu that picks one option from a long list, with a search field on top. In a form, use Combobox. */
export function SearchMenu<Value extends string = string>({
  trigger,
  options,
  value,
  defaultValue = null,
  onValueChange,
  placeholder,
  className,
}: SearchMenuProps<Value>) {
  const messages = useMessages();
  const [inner, setInner] = React.useState<Value | null>(defaultValue);
  const [query, setQuery] = React.useState("");
  const picked = value === undefined ? inner : value;

  return (
    <BaseCombobox.Root
      items={options}
      value={options.find((option) => option.value === picked) ?? null}
      onValueChange={(next: SelectOption<Value> | null) => {
        if (!next) return;
        setInner(next.value);
        onValueChange?.(next.value);
      }}
      isItemEqualToValue={(a: SelectOption<Value>, b: SelectOption<Value>) => a.value === b.value}
      onInputValueChange={setQuery}
    >
      {/* A button takes its name from its text. A combobox does not. */}
      <BaseCombobox.Trigger render={trigger} role="button" />
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner align="start" sideOffset={4} className="z-50">
          <BaseCombobox.Popup
            aria-label={placeholder ?? messages.searchOptions}
            className={cn(popupSurface, "flex max-h-(--available-height) w-60 flex-col", className)}
          >
            <div className="relative shrink-0">
              <Search
                aria-hidden
                className="pointer-events-none absolute inset-s-3 top-1/2 size-icon-sm -translate-y-1/2 text-icon-secondary"
              />
              <BaseCombobox.Input
                aria-label={placeholder ?? messages.searchOptions}
                placeholder={placeholder ?? messages.searchOptions}
                className={cn(controlBox, controlHover, "ps-9 placeholder:text-text-secondary placeholder:opacity-100")}
              />
            </div>
            <div aria-hidden className="my-1 h-px shrink-0 bg-border-subtle" />
            <BaseCombobox.Empty>
              <div className="flex flex-col items-center gap-1 px-3 py-5 text-center">
                <span className="type-body-default text-text-primary">{messages.noMatch(query.trim())}</span>
                <span className="type-caption text-text-secondary">{messages.noMatchHint}</span>
              </div>
            </BaseCombobox.Empty>
            <BaseCombobox.List className={cn("max-h-58.5 min-h-0", scroll)}>
              {(option: SelectOption<Value>) => (
                <BaseCombobox.Item
                  key={option.value}
                  value={option}
                  disabled={option.disabled}
                  className={cn(
                    popupItem,
                    "data-selected:bg-accent-subtle data-selected:text-accent-text data-selected:data-highlighted:bg-accent-subtle-hover data-selected:focus-visible:data-highlighted:bg-accent-subtle",
                  )}
                >
                  {option.dot && (
                    <span aria-hidden className={cn("size-2 shrink-0 rounded-full", tagDot[option.dot])} />
                  )}
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {option.meta && <span className="shrink-0 type-caption text-text-secondary">{option.meta}</span>}
                  <BaseCombobox.ItemIndicator className="shrink-0">
                    <Check className="size-icon-sm" />
                  </BaseCombobox.ItemIndicator>
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  );
}
