import { Bubble, BubbleReactions } from "@c-link/webui";

export default function Example() {
  return (
    <div className="flex max-w-120 flex-col gap-3">
      <Bubble side="end" variant="tinted">
        幫我整理這週的重點。
      </Bubble>
      <Bubble reactions={<BubbleReactions />}>這週的訂單比上週多 12%。</Bubble>
    </div>
  );
}
