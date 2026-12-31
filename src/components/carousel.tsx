import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/cn.js";
import { focusOuter } from "../lib/focus.js";
import { useMessages } from "../lib/messages.js";
import { IconButton } from "./button.js";

const gap = 12;

export interface CarouselProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Says what the slides show, such as 店面照片. */
  "aria-label": string;
  /** The slides. They all get the height of the tallest one. */
  children: React.ReactNode;
  /** How many slides show side by side. Fewer fit on a narrow page. */
  perView?: number;
  /** Called with the first visible slide, from 0. */
  onIndexChange?: (index: number) => void;
}

/** A row of slides moved with arrows, dots or a swipe. It never moves by itself. */
export function Carousel({
  "aria-label": label,
  children,
  perView = 1,
  onIndexChange,
  className,
  ...props
}: CarouselProps) {
  const messages = useMessages();
  const track = React.useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(0);
  const [visible, setVisible] = React.useState(perView);
  const slides = React.Children.toArray(children);
  const positions = Math.max(1, slides.length - visible + 1);

  /** The distance from one slide to the next. */
  const step = () => (track.current?.firstElementChild?.getBoundingClientRect().width ?? 0) + gap;

  React.useLayoutEffect(() => {
    const box = track.current;
    if (!box) return;
    const observer = new ResizeObserver(() => setVisible(Math.max(1, Math.round((box.clientWidth + gap) / step()))));
    observer.observe(box);
    return () => observer.disconnect();
  }, [slides.length, perView]);

  const goTo = (next: number) => {
    const box = track.current!;
    const forward = getComputedStyle(box).direction === "rtl" ? -1 : 1;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ left: next * step() * forward, behavior: calm ? "instant" : "smooth" });
  };
  const onScroll = () => {
    // The position is negative in right-to-left languages.
    const now = Math.min(positions - 1, Math.round(Math.abs(track.current!.scrollLeft) / step()));
    if (now === index) return;
    setIndex(now);
    onIndexChange?.(now);
  };

  return (
    <div
      role="region"
      aria-roledescription={messages.carousel}
      aria-label={label}
      className={cn("flex w-full flex-col items-center gap-3", className)}
      {...props}
    >
      <div className="flex w-full items-center gap-3">
        <IconButton variant="secondary" label={messages.previousSlide} disabled={index === 0} onClick={() => goTo(index - 1)}>
          <ChevronLeft className="rtl:-scale-x-100" />
        </IconButton>
        <div
          ref={track}
          onScroll={onScroll}
          // Lets the arrow keys scroll it.
          tabIndex={0}
          role="group"
          aria-label={label}
          className="flex min-w-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto rounded-lg [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
        >
          {slides.map((slide, at) => (
            <div
              key={(slide as React.ReactElement).key ?? at}
              role="group"
              aria-roledescription={messages.slide}
              aria-label={`${at + 1} / ${slides.length}`}
              style={{ width: `calc((100% - ${(perView - 1) * gap}px) / ${perView})` }}
              className="flex max-w-full min-w-30 shrink-0 snap-start overflow-hidden rounded-lg *:min-w-0 *:flex-1"
            >
              {slide}
            </div>
          ))}
        </div>
        <IconButton
          variant="secondary"
          label={messages.nextSlide}
          disabled={index >= positions - 1}
          onClick={() => goTo(index + 1)}
        >
          <ChevronRight className="rtl:-scale-x-100" />
        </IconButton>
      </div>
      <span role="status" className="sr-only">
        {messages.slidePosition(index + 1, positions)}
      </span>
      {positions > 1 && (
        <div className="flex gap-1.5">
          {Array.from({ length: positions }, (_, at) => (
            <button
              key={at}
              type="button"
              aria-label={messages.slidePosition(at + 1, positions)}
              aria-current={at === index || undefined}
              onClick={() => goTo(at)}
              className={cn(
                // The area that reacts is larger than the dot.
                "relative h-2 cursor-pointer rounded-full transition-[width,background-color] duration-base before:absolute before:-inset-x-0.75 before:-inset-y-2",
                at === index ? "w-5 bg-accent-default" : "w-2 bg-border-strong hover:bg-icon-secondary",
                focusOuter,
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
