import { Collapsible, Item } from "@c-link/webui";

export default function Example() {
  return (
    <Collapsible
      className="max-w-100"
      title="版本紀錄"
      preview={<Item variant="outline" size="sm" title="2.4.0" description="2026/12/18" />}
    >
      <Item variant="outline" size="sm" title="2.3.1" description="2026/11/30" />
    </Collapsible>
  );
}
