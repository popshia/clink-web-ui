import * as React from "react";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { cn } from "../lib/cn.js";
import { focusOuter } from "../lib/focus.js";
import { tagDot, type TagColor } from "./badge.js";

const ring = cn(
  "size-4 shrink-0 rounded-full border border-border-input bg-bg-surface transition-colors duration-fast",
  "data-checked:border-[5px] data-checked:border-accent-default",
  "data-disabled:border-border-default data-disabled:bg-bg-disabled data-checked:data-disabled:border-text-disabled",
  "not-data-disabled:data-invalid:border-status-danger-default",
);

/** Inside a Field with an error, Base UI marks the radios by itself. */
const invalidRadio = (error: React.ReactNode) => Boolean(error) && { "data-invalid": "" };

interface GroupProps<Value extends string> {
  /** The question above the options. */
  label: React.ReactNode;
  /** The value picked. Set it to control the group yourself. */
  value?: Value;
  /** The value picked at the start. */
  defaultValue?: Value;
  /** Called when people pick another option. */
  onValueChange?: (value: Value) => void;
  /** Turns the whole group off. */
  disabled?: boolean;
  /** One must be picked before the form can be sent. */
  required?: boolean;
  /** The name used when a form is submitted. */
  name?: string;
  className?: string;
}

interface CheckedGroupProps<Value extends string> extends GroupProps<Value> {
  /** Say how to fix it, such as 請選一個選項. It shows below the options, and the rings turn red. */
  error?: React.ReactNode;
}

interface GroupFrameProps<Value extends string> extends CheckedGroupProps<Value> {
  listClassName: string;
  children: React.ReactNode;
}

function Group<Value extends string>({
  label,
  error,
  onValueChange,
  className,
  listClassName,
  children,
  ...props
}: GroupFrameProps<Value>) {
  const labelId = React.useId();
  const errorId = React.useId();
  return (
    <BaseRadioGroup
      aria-labelledby={labelId}
      {...(Boolean(error) && { "aria-invalid": true, "aria-describedby": errorId })}
      onValueChange={(value) => onValueChange?.(value as Value)}
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      <span id={labelId} className="type-body-small-strong text-text-primary">
        {label}
      </span>
      <div className={listClassName}>{children}</div>
      {error && (
        <span id={errorId} className="type-caption text-status-danger-text">
          {error}
        </span>
      )}
    </BaseRadioGroup>
  );
}

/** One option in `options` of the RadioGroup. */
export interface RadioOption<Value extends string = string> {
  /** The value in `onValueChange`. */
  value: Value;
  /** The text of the option. */
  label: string;
  /** Turns this option off. */
  disabled?: boolean;
}

export interface RadioGroupProps<Value extends string = string> extends CheckedGroupProps<Value> {
  /** The options, in order. */
  options: readonly RadioOption<Value>[];
  /** Below each other, or side by side for a few short options. */
  direction?: "vertical" | "horizontal";
}

/** Picks exactly one option from a short list that stays visible. */
export function RadioGroup<Value extends string = string>({
  options,
  direction = "vertical",
  ...props
}: RadioGroupProps<Value>) {
  return (
    <Group
      listClassName={cn("flex", direction === "vertical" ? "flex-col items-start gap-2" : "flex-wrap gap-x-6 gap-y-2")}
      {...props}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "group/radio inline-flex min-h-6 items-center gap-2 type-body-default text-text-primary",
            option.disabled || props.disabled ? "cursor-not-allowed text-text-disabled" : "cursor-pointer",
          )}
        >
          <BaseRadio.Root
            value={option.value}
            disabled={option.disabled}
            {...invalidRadio(props.error)}
            className={cn(
              ring,
              focusOuter,
              "group-hover/radio:not-data-disabled:not-data-invalid:data-unchecked:border-accent-default group-hover/radio:not-data-disabled:not-data-invalid:data-unchecked:bg-accent-subtle",
              "group-hover/radio:not-data-disabled:not-data-invalid:data-checked:border-accent-hover",
            )}
          />
          {option.label}
        </label>
      ))}
    </Group>
  );
}

/** One card in `options` of the ChoiceCardGroup. */
export interface ChoiceCardOption<Value extends string = string> extends RadioOption<Value> {
  /** One sentence that says what happens when it is picked. */
  description?: string;
}

export interface ChoiceCardGroupProps<Value extends string = string> extends CheckedGroupProps<Value> {
  /** The options, in order. */
  options: readonly ChoiceCardOption<Value>[];
  /** Cards side by side. On a narrow page they go below each other. */
  columns?: 1 | 2 | 3;
}

/** Large radio options with one line of explanation. All cards have the same size. */
export function ChoiceCardGroup<Value extends string = string>({
  options,
  columns = 2,
  ...props
}: ChoiceCardGroupProps<Value>) {
  return (
    <Group
      listClassName={cn("grid auto-rows-fr gap-3", columns === 2 && "sm:grid-cols-2", columns === 3 && "sm:grid-cols-3")}
      {...props}
    >
      {options.map((option) => {
        const disabled = option.disabled || props.disabled;
        return (
          <label
            key={option.value}
            className={cn(
              "flex items-start gap-3 rounded-md border bg-bg-surface p-4 transition-colors duration-fast",
              "has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-border-focus",
              disabled
                ? "cursor-not-allowed border-border-default bg-bg-disabled"
                : [
                    "cursor-pointer border-border-strong not-has-data-checked:hover:bg-bg-hover",
                    // The second pixel of the border is drawn inside, so the text does not move.
                    "has-data-checked:border-accent-default has-data-checked:bg-accent-subtle has-data-checked:inset-ring has-data-checked:inset-ring-accent-default",
                    "has-data-invalid:border-status-danger-default has-data-invalid:inset-ring-status-danger-default",
                  ],
            )}
          >
            <span className="flex size-6 shrink-0 items-center justify-center">
              <BaseRadio.Root
                value={option.value}
                disabled={option.disabled}
                {...invalidRadio(props.error)}
                className={cn(ring, "outline-hidden")}
              />
            </span>
            <span className="flex min-w-0 flex-col gap-1">
              <span className={cn("type-body-default-strong", disabled ? "text-text-disabled" : "text-text-primary")}>
                {option.label}
              </span>
              {option.description && (
                <span className={cn("type-caption", disabled ? "text-text-disabled" : "text-text-secondary")}>
                  {option.description}
                </span>
              )}
            </span>
          </label>
        );
      })}
    </Group>
  );
}

const swatch: Record<TagColor, string> = {
  red: "bg-tag-red-bg group-has-data-checked/color:border-tag-red-solid",
  green: "bg-tag-green-bg group-has-data-checked/color:border-tag-green-solid",
  amber: "bg-tag-amber-bg group-has-data-checked/color:border-tag-amber-solid",
  violet: "bg-tag-violet-bg group-has-data-checked/color:border-tag-violet-solid",
  blue: "bg-tag-blue-bg group-has-data-checked/color:border-tag-blue-solid",
  teal: "bg-tag-teal-bg group-has-data-checked/color:border-tag-teal-solid",
  gray: "bg-tag-gray-bg group-has-data-checked/color:border-tag-gray-solid",
};

export interface ColorChoiceGroupProps<Value extends TagColor = TagColor> extends GroupProps<Value> {
  /** The colors to pick from, each with its name. */
  options: readonly { value: Value; label: string }[];
}

/** Picks one color for a tag or category. The color name is always written. */
export function ColorChoiceGroup<Value extends TagColor = TagColor>({
  options,
  ...props
}: ColorChoiceGroupProps<Value>) {
  return (
    <Group listClassName="flex flex-wrap gap-4" {...props}>
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "group/color relative flex min-w-9 flex-col items-center gap-1",
            props.disabled ? "cursor-not-allowed" : "cursor-pointer",
          )}
        >
          <span
            className={cn(
              "flex size-9 items-center justify-center rounded-full border border-transparent transition-colors duration-fast",
              props.disabled ? "opacity-40" : "group-hover/color:border-border-strong group-hover/color:bg-bg-hover",
              "group-has-data-checked/color:border-2 group-has-focus-visible/color:border-0! group-has-focus-visible/color:inset-shadow-focus-ring",
              swatch[option.value],
            )}
          >
            <span className={cn("size-4 rounded-full", tagDot[option.value])} />
          </span>
          <BaseRadio.Root value={option.value} className="absolute inset-x-0 top-0 mx-auto size-9 rounded-full outline-hidden" />
          <span
            className={cn(
              "type-caption group-has-data-checked/color:type-caption-strong",
              props.disabled ? "text-text-disabled" : "text-text-secondary group-has-data-checked/color:text-text-primary",
            )}
          >
            {option.label}
          </span>
        </label>
      ))}
    </Group>
  );
}
