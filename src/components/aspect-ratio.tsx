import * as React from "react";
import { Image } from "lucide-react";
import { cn } from "../lib/cn.js";

const ratios = { "16:9": "aspect-video", "4:3": "aspect-4/3", "1:1": "aspect-square", "3:4": "aspect-3/4" };

export interface AspectRatioProps extends React.ComponentProps<"div"> {
  /** Width to height. */
  ratio?: keyof typeof ratios;
}

/** Keeps a picture or video in the same shape at any width. It crops from the center and never stretches. */
export function AspectRatio({ ratio = "16:9", className, children, ...props }: AspectRatioProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-lg bg-bg-subtle",
        "[&>:is(img,video,iframe)]:absolute [&>:is(img,video,iframe)]:inset-0 [&>:is(img,video,iframe)]:size-full [&>:is(img,video,iframe)]:object-cover",
        ratios[ratio],
        className,
      )}
      {...props}
    >
      {children ?? <Image aria-hidden className="absolute inset-0 m-auto size-icon-lg text-icon-secondary" />}
    </div>
  );
}
