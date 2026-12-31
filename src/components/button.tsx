import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { cva } from "class-variance-authority";
import { ExternalLink } from "lucide-react";
import { cn } from "../lib/cn.js";
import { focusBordered, focusInset } from "../lib/focus.js";
import { Spinner } from "./spinner.js";
import { Tooltip, type TooltipProps } from "./tooltip.js";

const disabledFilled = "bg-bg-disabled text-text-disabled";

const button = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md whitespace-nowrap select-none transition-colors duration-fast",
  {
    variants: {
      variant: {
        primary: [focusInset, "text-text-on-accent [--spinner-track:color-mix(in_srgb,currentColor_35%,transparent)]"],
        secondary: [focusBordered, "border bg-bg-surface text-text-primary"],
        ghost: [focusInset, "text-accent-text"],
        danger: [focusInset, "text-text-on-danger [--spinner-track:color-mix(in_srgb,currentColor_35%,transparent)]"],
        "danger-soft": [
          focusInset,
          "text-status-danger-text [--spinner-track:color-mix(in_srgb,currentColor_35%,transparent)]",
        ],
      },
      size: {
        sm: "h-control-sm gap-1.5 px-3 type-body-small-strong",
        md: "h-control-md gap-2 px-4 type-body-default-strong",
        lg: "h-control-lg gap-2 px-5 type-body-default-strong",
      },
      status: { ready: "", loading: "cursor-default", disabled: "cursor-not-allowed" },
    },
    compoundVariants: [
      { variant: "primary", status: "ready", class: "bg-accent-default hover:bg-accent-hover active:bg-accent-pressed" },
      { variant: "primary", status: "loading", class: "bg-accent-default" },
      { variant: "primary", status: "disabled", class: disabledFilled },
      { variant: "secondary", status: "ready", class: "border-border-strong hover:bg-bg-hover active:bg-bg-pressed" },
      { variant: "secondary", status: "loading", class: "border-border-strong" },
      { variant: "secondary", status: "disabled", class: "border-border-default text-text-disabled" },
      { variant: "ghost", status: "ready", class: "hover:bg-accent-subtle active:bg-accent-subtle-hover" },
      { variant: "ghost", status: "disabled", class: "text-text-disabled" },
      {
        variant: "danger",
        status: "ready",
        class: "bg-status-danger-default hover:bg-status-danger-hover active:bg-status-danger-pressed",
      },
      { variant: "danger", status: "loading", class: "bg-status-danger-default" },
      { variant: "danger", status: "disabled", class: disabledFilled },
      {
        variant: "danger-soft",
        status: "ready",
        class:
          "bg-status-danger-soft hover:bg-status-danger-soft-hover active:bg-status-danger-soft-pressed active:text-status-danger-pressed",
      },
      { variant: "danger-soft", status: "loading", class: "bg-status-danger-soft" },
      { variant: "danger-soft", status: "disabled", class: disabledFilled },
    ],
  },
);

const iconSize = { sm: "size-icon-sm", md: "size-icon-sm", lg: "size-icon-md" };

/** Buttons whose text sits on a color use that text color for the spinner. */
const spinnerColor = {
  primary: "text-current",
  secondary: undefined,
  ghost: undefined,
  danger: "text-current",
  "danger-soft": "text-current",
};

type BaseButtonProps = Omit<BaseButton.Props, "className"> & {
  className?: string;
  ref?: React.Ref<HTMLElement>;
};

export interface ButtonProps extends BaseButtonProps {
  /**
   * `primary`: the one main action of a view. `danger-soft`: opens a delete
   * confirmation. `danger`: the final delete button inside it.
   */
  variant?: "primary" | "secondary" | "ghost" | "danger" | "danger-soft";
  /** 28, 36 or 44px high. */
  size?: "sm" | "md" | "lg";
  /** An icon before the label, such as `<Plus />`. It is sized for you. */
  icon?: React.ReactNode;
  /** Shows a spinner and ignores clicks. The button keeps its width. */
  loading?: boolean;
}

/** Starts an action such as saving, sending or deleting. */
export function Button({
  variant = "primary",
  size = "md",
  icon,
  loading = false,
  disabled = false,
  className,
  children,
  ...props
}: ButtonProps) {
  const status = disabled ? "disabled" : loading ? "loading" : "ready";
  const spinner = <Spinner className={cn(iconSize[size], "shrink-0", spinnerColor[variant])} />;

  return (
    <BaseButton
      type={props.render ? undefined : "button"}
      disabled={disabled || loading}
      focusableWhenDisabled={loading && !disabled}
      aria-busy={loading || undefined}
      className={cn(button({ variant, size, status }), className)}
      {...props}
    >
      {loading && icon && spinner}
      {loading && !icon && <span className="absolute inset-0 grid place-items-center">{spinner}</span>}
      {!loading && icon && (
        <span aria-hidden className={cn("shrink-0 [&>svg]:size-full", iconSize[size])}>
          {icon}
        </span>
      )}
      {loading && !icon ? <span className="opacity-0">{children}</span> : children}
    </BaseButton>
  );
}

const iconButton = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors duration-fast data-disabled:cursor-not-allowed data-disabled:text-text-disabled",
  {
    variants: {
      variant: {
        ghost: focusInset,
        secondary: [focusBordered, "border border-border-strong bg-bg-surface data-disabled:border-border-default"],
      },
      size: {
        sm: "size-control-sm [&>svg]:size-icon-sm",
        md: "size-control-md [&>svg]:size-icon-md",
        lg: "size-control-lg [&>svg]:size-icon-md",
      },
      selected: { true: "not-data-disabled:text-accent-text", false: "" },
    },
    compoundVariants: [
      { variant: "ghost", selected: false, class: "not-data-disabled:text-icon-secondary" },
      { variant: "secondary", selected: false, class: "not-data-disabled:text-text-primary" },
      {
        variant: "ghost",
        selected: false,
        class: "not-data-disabled:hover:bg-accent-subtle not-data-disabled:active:bg-accent-subtle-hover",
      },
      { variant: "ghost", selected: true, class: "bg-accent-subtle-hover" },
      {
        variant: "secondary",
        selected: false,
        class: "not-data-disabled:hover:bg-bg-hover not-data-disabled:active:bg-bg-pressed",
      },
      { variant: "secondary", selected: true, class: "border-accent-border bg-accent-subtle" },
    ],
  },
);

export interface IconButtonProps extends Omit<BaseButtonProps, "aria-label" | "children"> {
  /** Says what the button does. Read by screen readers and shown in the tooltip. */
  label: string;
  /** `secondary` has a border. */
  variant?: "ghost" | "secondary";
  /** 28, 36 or 44px wide and high. */
  size?: "sm" | "md" | "lg";
  /** For a button that stays on, such as a view that is open. */
  selected?: boolean;
  /** Set to false only when the same words are already visible beside the button. */
  tooltip?: boolean;
  /** The side of the button where the tooltip opens. */
  tooltipSide?: TooltipProps["side"];
  /** The icon, such as `<Pencil />`. */
  children: React.ReactNode;
}

/** A button with only an icon. */
export function IconButton({
  label,
  variant = "ghost",
  size = "md",
  selected,
  tooltip = true,
  tooltipSide,
  className,
  ...props
}: IconButtonProps) {
  const element = (
    <BaseButton
      data-slot="icon-button"
      type={props.render ? undefined : "button"}
      aria-label={label}
      aria-pressed={selected}
      className={cn(iconButton({ variant, size, selected: selected ?? false }), className)}
      {...props}
    />
  );
  if (!tooltip) return element;
  return (
    <Tooltip content={label} side={tooltipSide}>
      {element}
    </Tooltip>
  );
}

export interface TextLinkProps extends useRender.ComponentProps<"a"> {
  /** `sm` has a smaller icon with `external`. The text stays the same. */
  size?: "sm" | "md";
  /** Shows the "opens in a new tab" icon and opens the link in a new tab. */
  external?: boolean;
}

/** Text that goes to another page or site. Use `render` for your router's link. */
export function TextLink({ size = "md", external, render, className, children, ...props }: TextLinkProps) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        // Alert uses this to set the size of a link inside it.
        ...({ "data-slot": "text-link" } as object),
        className: cn(
          "inline-flex cursor-pointer items-center gap-1 rounded-xs text-text-link type-body-default-strong hover:text-accent-text",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
          className,
        ),
        ...(external && { target: "_blank", rel: "noreferrer" }),
        children: (
          <>
            {children}
            {external && <ExternalLink aria-hidden className={size === "sm" ? "size-3" : "size-icon-sm"} />}
          </>
        ),
      },
      props,
    ),
  });
}
