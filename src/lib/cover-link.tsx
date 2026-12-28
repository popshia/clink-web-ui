import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn } from "./cn.js";

export interface LinkTargetProps {
  /** Opens a page. The title is the link and the whole box can be clicked. */
  href?: string;
  /** Your router's link, or `<button type="button" onClick={…} />` for something that stays on the page. */
  render?: React.ReactElement;
}

/**
 * A link that covers the box around it, which must be `relative`. Screen
 * readers only read the title as the link, and buttons in the box keep working
 * when they are above it: see `aboveCover`.
 */
export function CoverLink({
  href,
  render,
  className,
  children,
}: LinkTargetProps & { className?: string; children: React.ReactNode }) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      { href, children },
      {
        ...({ "data-cover": "" } as object),
        className: cn(
          "cursor-pointer text-start outline-hidden after:absolute after:inset-0 after:content-['']",
          className,
        ),
      },
    ),
  });
}

/** Puts buttons, links and fields in a clickable box above its link. */
export const aboveCover =
  "[&_:is(a,button,input,select,textarea,label,[role=switch],[role=checkbox]):not([data-cover])]:relative [&_:is(a,button,input,select,textarea,label,[role=switch],[role=checkbox]):not([data-cover])]:z-1";
