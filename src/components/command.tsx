import * as React from "react";
import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Search } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";
import { popupItem } from "../lib/popup.js";
import { dialogBackdrop } from "./dialog.js";
import { Kbd } from "./kbd.js";

/** One page or action in a CommandGroup. */
export interface CommandItem {
  /** Unique in all groups. */
  value: string;
  /** The text people see and search. */
  label: string;
  /** Goes to the page or runs the action. The window closes by itself. */
  onSelect: () => void;
  /** An icon before the label. */
  icon?: React.ReactNode;
  /** The item's own shortcut, such as `Ctrl+N`. Only a note: your app has to listen for it. */
  shortcut?: string;
  /** Other words that find this item, such as an English name. */
  keywords?: readonly string[];
  /** Turns this item off. */
  disabled?: boolean;
}

/** Items under one heading in `groups` of the Command. */
export interface CommandGroup {
  /** Such as 建議 or 動作. */
  label: string;
  /** The pages or actions in this group. */
  items: readonly CommandItem[];
}

export interface CommandProps {
  /** What people can find, in groups. */
  groups: readonly CommandGroup[];
  /** Set it to control the window yourself, together with `onOpenChange`. */
  open?: boolean;
  /** Opens the window at the start. */
  defaultOpen?: boolean;
  /** Called when the window opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Opens and closes with Ctrl+K, or Cmd+K on a Mac. Turn it off when your app uses that key. */
  hotkey?: boolean;
  /** Shown while the search field is empty. */
  placeholder?: string;
}

const matches = (item: CommandItem, query: string) => {
  const text = [item.label, ...(item.keywords ?? [])].join("\n").toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).every((word) => text.includes(word));
};

/** Finds a page or an action from anywhere. Show the shortcut on a search button too. */
export function Command({
  groups,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  hotkey = true,
  placeholder,
}: CommandProps) {
  const messages = useMessages();
  const [inner, setInner] = React.useState(defaultOpen);
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const open = openProp ?? inner;

  const change = (next: boolean) => {
    // Starts empty the next time, without a flash of all items while closing.
    if (next) setQuery("");
    setInner(next);
    onOpenChange?.(next);
  };

  const toggle = React.useEffectEvent(() => change(!open));
  React.useEffect(() => {
    if (!hotkey) return;
    const listen = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (!event.repeat) toggle();
    };
    document.addEventListener("keydown", listen);
    return () => document.removeEventListener("keydown", listen);
  }, [hotkey]);

  // Also covers `open` being set from outside.
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setQuery("");
  }

  return (
    <BaseDialog.Root open={open} onOpenChange={change}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={dialogBackdrop} />
        <BaseDialog.Popup
          initialFocus={inputRef}
          aria-label={placeholder ?? messages.commandPlaceholder}
          className={cn(
            "fixed top-[min(20vh,10rem)] left-1/2 z-50 flex max-h-[min(30rem,calc(100dvh-2rem-min(20vh,10rem)))] w-120 max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col overflow-hidden",
            "rounded-lg border border-border-default bg-bg-surface-raised shadow-modal outline-hidden",
            "transition-[opacity,scale] duration-base data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0",
          )}
        >
          <Autocomplete.Root
            inline
            open
            items={groups}
            value={query}
            onValueChange={(next, details) => {
              // Choosing an item would put its label in the field.
              if (details.reason !== "item-press") setQuery(next);
            }}
            filter={matches}
            itemToStringValue={(item: CommandItem) => item.label}
            autoHighlight="always"
            keepHighlight
          >
            <div className="flex h-12 shrink-0 items-center gap-3 border-b border-border-default px-4">
              <Search aria-hidden className="size-icon-sm shrink-0 text-icon-secondary" />
              <Autocomplete.Input
                ref={inputRef}
                aria-label={placeholder ?? messages.commandPlaceholder}
                placeholder={placeholder ?? messages.commandPlaceholder}
                className="h-full min-w-0 flex-1 bg-transparent type-body-default text-text-primary outline-hidden placeholder:text-text-tertiary placeholder:opacity-100"
              />
              <BaseDialog.Close
                className="flex cursor-pointer rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
              >
                <span className="sr-only">{messages.close}</span>
                <Kbd keys="Esc" size="sm" />
              </BaseDialog.Close>
            </div>
            <Matches />
            <Autocomplete.Empty>
              <div className="flex flex-col items-center gap-1 px-6 py-10 text-center">
                <span className="type-body-small-strong text-text-primary">{messages.noMatch(query.trim())}</span>
                <span className="type-caption text-text-secondary">{messages.noMatchHint}</span>
              </div>
            </Autocomplete.Empty>
            <Autocomplete.List className="flex min-h-0 scroll-py-2 flex-col overflow-y-auto px-1.5 not-empty:py-1.5 [scrollbar-color:var(--border-strong)_transparent] [scrollbar-width:thin]">
              {(group: CommandGroup) => (
                <Autocomplete.Group
                  key={group.label}
                  items={group.items}
                  className="not-first:mt-1.5 not-first:border-t not-first:border-border-default not-first:pt-1.5"
                >
                  <Autocomplete.GroupLabel className="px-3 pt-2 pb-1 type-caption-strong text-text-secondary">
                    {group.label}
                  </Autocomplete.GroupLabel>
                  <Autocomplete.Collection>
                    {(item: CommandItem) => (
                      <Autocomplete.Item
                        key={item.value}
                        value={item}
                        disabled={item.disabled}
                        onClick={() => {
                          change(false);
                          item.onSelect();
                        }}
                        className={popupItem}
                      >
                        {item.icon && (
                          <span aria-hidden className="shrink-0 text-icon-secondary [&>svg]:size-icon-sm">
                            {item.icon}
                          </span>
                        )}
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.shortcut && (
                          <span className="shrink-0 type-caption text-text-secondary">{item.shortcut}</span>
                        )}
                      </Autocomplete.Item>
                    )}
                  </Autocomplete.Collection>
                </Autocomplete.Group>
              )}
            </Autocomplete.List>
          </Autocomplete.Root>
          <div
            aria-hidden
            className="flex h-10 shrink-0 items-center gap-4 border-t border-border-default px-4 type-caption text-text-secondary"
          >
            <span>↑↓ {messages.hintMove}</span>
            <span>Enter {messages.hintOpen}</span>
            <span>Esc {messages.close}</span>
          </div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/** Tells screen readers how many items are left while typing. */
function Matches() {
  const messages = useMessages();
  const groups = Autocomplete.useFilteredItems<CommandGroup>();
  const count = groups.reduce((sum, group) => sum + group.items.length, 0);
  return <Autocomplete.Status className="sr-only">{count > 0 ? messages.matches(count) : ""}</Autocomplete.Status>;
}
