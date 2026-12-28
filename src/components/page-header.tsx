import * as React from "react";
import { ChevronDown, ChevronRight, Languages } from "lucide-react";
import { cn } from "../lib/cn.js";
import { focusInset } from "../lib/focus.js";
import { useMessages } from "../lib/messages.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";

export interface PageHeaderProps extends Omit<React.ComponentProps<"header">, "title"> {
  /** The only level 1 heading on the page. It matches the name in the navigation. */
  title: React.ReactNode;
  /** One line about the page. */
  subtitle?: React.ReactNode;
  /** The main actions, usually one or two Buttons. */
  actions?: React.ReactNode;
}

/** The title of a page, one line about it and its main actions. */
export function PageHeader({ title, subtitle, actions, className, ...props }: PageHeaderProps) {
  return (
    <header className={cn("flex items-end gap-4", className)} {...props}>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h1 className="type-heading-h1 text-text-primary">{title}</h1>
        {subtitle && <p className="type-body-small text-text-secondary">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </header>
  );
}

export interface TopbarProps extends React.ComponentProps<"header"> {
  /** The group the page belongs to in the Sidebar. */
  section?: string;
  /** The name of the current page. */
  page: string;
  /** What sits on the right: SystemHealth, LanguageSwitch and Icon Buttons. */
  children?: React.ReactNode;
}

/** The bar above the page: where you are, system status and language. */
export function Topbar({ section, page, className, children, ...props }: TopbarProps) {
  const messages = useMessages();
  return (
    <header
      className={cn(
        "flex h-topbar shrink-0 items-center gap-4 border-b border-border-default bg-bg-surface px-6",
        "[&_[data-slot=icon-button]:not([data-disabled],[aria-pressed=true])]:text-icon-primary",
        className,
      )}
      {...props}
    >
      <nav aria-label={messages.breadcrumb} className="min-w-0 flex-1">
        <ol className="flex items-center gap-2">
          {section && (
            <li className="flex shrink-0 items-center gap-2 type-body-small text-text-secondary">
              {section}
              <ChevronRight aria-hidden className="size-icon-sm text-icon-secondary rtl:rotate-180" />
            </li>
          )}
          <li aria-current="page" className="truncate type-body-small-strong text-text-primary">
            {page}
          </li>
        </ol>
      </nav>
      {children}
    </header>
  );
}

const health = {
  normal: ["bg-status-success-subtle text-status-success-text", "bg-status-success-default"],
  attention: ["bg-status-warning-subtle text-status-warning-text", "bg-status-warning-default"],
  error: ["bg-status-danger-subtle text-status-danger-text", "bg-status-danger-default"],
} as const;

export interface SystemHealthProps extends React.ComponentProps<"span"> {
  /** The color of the dot and the background. */
  status: keyof typeof health;
}

/** The state of the whole system, for the Topbar. The text says it, not only the color. */
export function SystemHealth({ status, className, children, ...props }: SystemHealthProps) {
  const [pill, dot] = health[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 type-caption-strong whitespace-nowrap",
        pill,
        className,
      )}
      {...props}
    >
      <span aria-hidden className={cn("size-2 rounded-full", dot)} />
      {children}
    </span>
  );
}

const defaultLanguages = [
  { value: "zh-TW", label: "繁體中文" },
  { value: "en", label: "English" },
] as const;

export interface LanguageSwitchProps<Value extends string = "zh-TW" | "en"> {
  /** The current language. */
  value: Value;
  /** Called when people pick a language. Change `locale` of the WebUIProvider here. */
  onValueChange: (value: Value) => void;
  /** Write each language in its own language. */
  languages?: readonly { value: Value; label: string }[];
  className?: string;
}

/** Shows the current language and opens a menu to change it. */
export function LanguageSwitch<Value extends string = "zh-TW" | "en">({
  value,
  onValueChange,
  languages = defaultLanguages as unknown as readonly { value: Value; label: string }[],
  className,
}: LanguageSwitchProps<Value>) {
  const messages = useMessages();
  const current = languages.find((language) => language.value === value);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${messages.language}: ${current?.label ?? value}`}
        className={cn(
          "group flex h-control-md shrink-0 cursor-pointer items-center gap-1.5 rounded-md pe-2 ps-3 type-body-small-strong text-text-primary hover:bg-bg-hover data-popup-open:bg-bg-pressed",
          focusInset,
          className,
        )}
      >
        <Languages aria-hidden className="size-4.5 text-icon-primary" />
        {current?.label ?? value}
        <ChevronDown
          aria-hidden
          className="size-icon-sm text-icon-primary group-data-popup-open:rotate-180"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-42 gap-0">
        <DropdownMenuRadioGroup value={value} onValueChange={(next) => onValueChange(next as Value)}>
          {languages.map((language) => (
            <DropdownMenuRadioItem key={language.value} value={language.value}>
              <span lang={language.value}>{language.label}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
