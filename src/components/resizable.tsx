import * as React from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { GripHorizontal, GripVertical } from "lucide-react";
import { cn } from "../lib/cn.js";
import { useMessages } from "../lib/messages.js";

export interface ResizableProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Side by side, or below each other. */
  direction?: "horizontal" | "vertical";
  /** The size of the first panel, in percent. A double click on the handle goes back to it. */
  defaultSize?: number;
  /** The smallest size of the first panel, in percent. */
  min?: number;
  /** The largest size of the first panel, in percent. This keeps room for the second one. */
  max?: number;
  /** Remembers the size in this browser under this name. */
  storageKey?: string;
  /** Called with the new size of the first panel, in percent. */
  onSizeChange?: (size: number) => void;
  /** Says what the handle changes, such as 清單寬度. */
  label?: string;
  /** Exactly two panels. */
  children: [React.ReactNode, React.ReactNode];
}

/** Two panels with a handle between them that people can drag. On a phone, show one panel at a time. */
export function Resizable({
  direction = "horizontal",
  defaultSize = 50,
  min = 20,
  max = 80,
  storageKey,
  onSizeChange,
  label,
  className,
  children,
  ...props
}: ResizableProps) {
  const messages = useMessages();
  const id = React.useId();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState(defaultSize);
  const [dragging, setDragging] = React.useState(false);
  const horizontal = direction === "horizontal";
  const rtl = useDirection() === "rtl";
  const clamp = (value: number) => Math.min(max, Math.max(min, value));

  // Read after the first render, because a server does not know the size.
  React.useEffect(() => {
    if (!storageKey) return;
    try {
      const saved = Number(localStorage.getItem(storageKey) ?? NaN);
      if (Number.isFinite(saved)) setSize(Math.min(max, Math.max(min, saved)));
    } catch {
      // The browser blocks storage. Keep the default size.
    }
  }, [storageKey, min, max]);

  const change = (value: number, save: boolean) => {
    const next = clamp(value);
    setSize(next);
    onSizeChange?.(next);
    if (save && storageKey) {
      try {
        localStorage.setItem(storageKey, String(next));
      } catch {
        // Not saved, which only means that the next visit starts at the default size.
      }
    }
  };

  const at = (event: React.PointerEvent) => {
    const box = boxRef.current!.getBoundingClientRect();
    return horizontal
      ? ((rtl ? box.right - event.clientX : event.clientX - box.left) / box.width) * 100
      : ((event.clientY - box.top) / box.height) * 100;
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const next = {
      [horizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp"]: size - 5,
      [horizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown"]: size + 5,
      Home: min,
      End: max,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    change(next, true);
  };

  const Grip = horizontal ? GripVertical : GripHorizontal;
  return (
    <div
      ref={boxRef}
      className={cn(
        "flex w-full overflow-hidden rounded-lg border border-border-default bg-bg-surface",
        !horizontal && "flex-col",
        className,
      )}
      {...props}
    >
      <div id={id} style={{ flexBasis: `${size}%` }} className="min-h-0 min-w-0 shrink-0 grow-0 overflow-auto">
        {children[0]}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={label ?? messages.resizePanels}
        aria-controls={id}
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(size)}
        data-dragging={dragging || undefined}
        onKeyDown={onKeyDown}
        onDoubleClick={() => change(defaultSize, true)}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
        }}
        onPointerMove={(event) => dragging && change(at(event), false)}
        onPointerUp={() => {
          if (!dragging) return;
          setDragging(false);
          change(size, true);
        }}
        onPointerCancel={() => setDragging(false)}
        className={cn(
          "group relative z-1 flex shrink-0 touch-none items-center justify-center bg-border-default outline-hidden select-none hover:bg-border-strong focus-visible:bg-border-strong data-dragging:bg-accent-default",
          // The area to grab is wider than the line.
          "after:absolute after:content-['']",
          horizontal
            ? "w-px cursor-col-resize focus-visible:shadow-[0_0_0_1.5px_var(--border-strong)] after:inset-y-0 after:-inset-x-1.5"
            : "h-px cursor-row-resize after:inset-x-0 after:-inset-y-1.5",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "flex shrink-0 items-center justify-center rounded-xs border border-border-default bg-bg-surface text-icon-secondary group-hover:border-border-strong",
            "group-focus-visible:border-transparent group-focus-visible:outline-2 group-focus-visible:-outline-offset-1 group-focus-visible:outline-border-focus",
            "group-data-dragging:border-accent-default group-data-dragging:bg-accent-default group-data-dragging:text-text-on-accent",
            horizontal ? "h-5 w-3" : "h-3 w-5",
          )}
        >
          <Grip className="size-3 shrink-0" />
        </span>
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{children[1]}</div>
    </div>
  );
}
