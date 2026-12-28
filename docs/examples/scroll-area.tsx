import { ScrollArea } from "@c-link/webui";

const updates = Array.from({ length: 20 }, (_, index) => `更新紀錄 ${index + 1}`);

export default function Example() {
  return (
    <ScrollArea aria-label="更新紀錄" className="h-45 max-w-70" contentClassName="p-4">
      <ul className="flex flex-col gap-2 type-body-default text-text-primary">
        {updates.map((update) => (
          <li key={update}>{update}</li>
        ))}
      </ul>
    </ScrollArea>
  );
}
