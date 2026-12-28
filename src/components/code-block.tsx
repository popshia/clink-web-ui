import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "../lib/cn.js";
import { copyText } from "../lib/clipboard.js";
import { focusInset } from "../lib/focus.js";
import { useMessages } from "../lib/messages.js";
import { IconButton } from "./button.js";

export interface CodeBlockProps {
  code: string;
  /** Shown above the code, such as JSON. */
  language?: string;
  className?: string;
}

/** Shows code or a command, with a button to copy it. */
export function CodeBlock({ code, language, className }: CodeBlockProps) {
  const messages = useMessages();
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className={cn("w-full overflow-hidden rounded-md border border-border-default bg-bg-subtle", className)}>
      <div className="flex items-center justify-between border-b border-border-default bg-bg-surface py-1 pr-1 pl-4">
        <span className="type-caption text-text-secondary">{language}</span>
        <div className="flex items-center">
          <span role="status" className={cn("type-body-small-strong text-status-success-text", copied && "pr-1")}>
            {copied && messages.copied}
          </span>
          <IconButton size="sm" label={messages.copy} tooltip={!copied} onClick={async () => setCopied(await copyText(code))}>
            {copied ? <Check className="text-status-success-default" /> : <Copy />}
          </IconButton>
        </div>
      </div>
      {/* Long lines scroll sideways. The tab stop lets keyboards scroll too. */}
      <pre
        tabIndex={0}
        role="group"
        aria-label={language ?? messages.code}
        className={cn("overflow-x-auto p-4 type-mono-code text-text-primary", focusInset)}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
