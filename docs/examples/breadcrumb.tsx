import { Breadcrumb } from "@c-link/webui";

export default function Example() {
  return (
    <Breadcrumb
      items={[{ label: "首頁", href: "#home" }, { label: "訂單", href: "#orders" }, { label: "ORD-20261211-0045" }]}
    />
  );
}
