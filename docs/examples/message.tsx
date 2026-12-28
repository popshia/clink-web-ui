import * as React from "react";
import { Message, toast, type Reaction } from "@c-link/webui";

const answer = "這週的訂單比上週多 12%，主要來自台北。";

export default function Example() {
  const [reaction, setReaction] = React.useState<Reaction>(null);
  return (
    <div className="flex max-w-160 flex-col gap-6">
      <Message from="person" time="14:02">
        幫我整理這週的重點。
      </Message>
      <Message
        from="assistant"
        copyText={answer}
        reaction={reaction}
        onReactionChange={setReaction}
        onRetry={() => toast.info("重新回答")}
      >
        {answer}
      </Message>
    </div>
  );
}
