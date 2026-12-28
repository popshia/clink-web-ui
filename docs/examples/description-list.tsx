import { Badge, DescriptionList } from "@c-link/webui";

export default function Example() {
  return (
    <DescriptionList
      className="max-w-120"
      items={[
        { label: "訂單編號", value: "ORD-20261211-0045" },
        { label: "狀態", value: <Badge color="green">已出貨</Badge> },
        { label: "備註" },
      ]}
    />
  );
}
