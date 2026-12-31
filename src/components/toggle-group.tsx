import * as React from "react";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { cn } from "../lib/cn.js";
import { focusBordered, focusInset } from "../lib/focus.js";

type GroupStyle = { type: "segmented" | "outline"; size: "sm" | "md" };

const GroupContext = React.createContext<GroupStyle>({ type: "segmented", size: "md" });

interface SharedProps {
  /** 28 or 36px high. */
  size?: "sm" | "md";
  /** Turns the whole group off. */
  disabled?: boolean;
  /** Says what the group chooses, such as "檢視方式". */
  "aria-label": string;
  className?: string;
  /** ToggleGroupItems. */
  children: React.ReactNode;
}

interface SegmentedProps<Value extends string> extends SharedProps {
  /** `segmented`: switches between views. One option is always on. */
  type?: "segmented";
  /** What is on: one value, or a list with `outline`. Set it to control the group yourself. */
  value?: Value;
  /** What is on at the start. */
  defaultValue?: Value;
  /** Called when people change what is on. */
  onValueChange?: (value: Value) => void;
}

interface OutlineProps<Value extends string> extends SharedProps {
  /** `outline`: tools that can be on together, such as bold and italic. */
  type: "outline";
  value?: readonly Value[];
  defaultValue?: readonly Value[];
  onValueChange?: (value: Value[]) => void;
}

export type ToggleGroupProps<Value extends string = string> = SegmentedProps<Value> | OutlineProps<Value>;

/** A set of two to five options where one (segmented) or several (outline) stay on. */
export function ToggleGroup<Value extends string = string>(props: ToggleGroupProps<Value>) {
  const { size = "md", className, children, disabled } = props;
  const type = props.type ?? "segmented";
  const [inner, setInner] = React.useState<readonly Value[]>(() =>
    props.type === "outline" ? (props.defaultValue ?? []) : props.defaultValue !== undefined ? [props.defaultValue] : [],
  );
  const value =
    props.type === "outline" ? (props.value ?? inner) : props.value !== undefined ? [props.value] : inner;

  const change = (next: Value[]) => {
    if (props.type === "outline") {
      setInner(next);
      props.onValueChange?.(next);
      return;
    }
    // Clicking the option that is on would turn it off. In Segmented one is always on.
    const picked = next[0];
    if (picked === undefined) return;
    setInner([picked]);
    props.onValueChange?.(picked);
  };

  const style = React.useMemo(() => ({ type, size }), [type, size]);

  return (
    <GroupContext.Provider value={style}>
      <BaseToggleGroup
        aria-label={props["aria-label"]}
        multiple={type === "outline"}
        disabled={disabled}
        value={value}
        onValueChange={(next) => change(next as Value[])}
        className={cn(
          "inline-flex",
          type === "segmented" ? "gap-0.5 rounded-md bg-bg-subtle p-0.5" : "gap-1",
          type === "segmented" ? (size === "sm" ? "h-8" : "h-9") : size === "sm" ? "h-7" : "h-9",
          className,
        )}
      >
        {children}
      </BaseToggleGroup>
    </GroupContext.Provider>
  );
}

export interface ToggleGroupItemProps extends Omit<BaseToggle.Props, "className" | "value"> {
  /** The value in `onValueChange`. */
  value: string;
  className?: string;
}

/** One option in a Toggle Group. With only an icon inside, set `aria-label`. */
export function ToggleGroupItem({ className, ...props }: ToggleGroupItemProps) {
  const { type, size } = React.useContext(GroupContext);
  return (
    <BaseToggle
      className={cn(
        "inline-flex h-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap transition-colors duration-fast select-none [&>svg]:size-icon-sm",
        "data-disabled:cursor-not-allowed data-disabled:text-text-disabled",
        type === "segmented"
          ? [
              focusInset,
              "rounded-sm px-3 type-body-small text-text-secondary not-data-disabled:not-data-pressed:hover:bg-bg-pressed",
              "data-pressed:bg-bg-surface data-pressed:type-body-small-strong data-pressed:text-text-primary data-pressed:shadow-raised",
            ]
          : [
              focusBordered,
              "rounded-md border border-border-strong bg-bg-surface type-body-small-strong text-text-primary not-data-disabled:hover:bg-bg-hover data-disabled:border-border-default",
              size === "sm" ? "min-w-7 px-1.5" : "min-w-9 px-2",
              "data-pressed:border-accent-border data-pressed:bg-accent-subtle data-pressed:text-accent-text not-data-disabled:data-pressed:hover:bg-accent-subtle-hover data-pressed:data-disabled:text-text-disabled",
            ],
        className,
      )}
      {...props}
    />
  );
}
