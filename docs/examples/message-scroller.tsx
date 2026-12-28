import * as React from "react";
import {
  Message,
  MessageScroller,
  MessageScrollerEmpty,
  PromptInput,
  type MessageScrollerHandle,
} from "@c-link/webui";

interface Entry {
  id: number;
  from: "person" | "assistant";
  text: string;
}

export default function Example() {
  const [entries, setEntries] = React.useState<Entry[]>([]);
  const list = React.useRef<MessageScrollerHandle>(null);

  // Your app sends the question to its server and adds the answer.
  function ask(text: string) {
    setEntries((now) => [
      ...now,
      { id: now.length, from: "person", text },
      { id: now.length + 1, from: "assistant", text: `這是「${text}」的範例回答。` },
    ]);
    requestAnimationFrame(() => list.current?.scrollToNewest());
  }

  return (
    <div className="flex h-120 max-w-160 flex-col gap-3">
      <MessageScroller
        ref={list}
        className="flex-1"
        empty={
          <MessageScrollerEmpty
            title="想知道什麼？"
            suggestions={["整理本週重點", "找出異常訂單"]}
            onSuggestionClick={ask}
          />
        }
      >
        {entries.map(({ id, from, text }) => (
          <Message key={id} from={from}>
            {text}
          </Message>
        ))}
      </MessageScroller>
      <PromptInput onSend={ask} />
    </div>
  );
}
