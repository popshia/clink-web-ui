import { CodeBlock } from "@c-link/webui";

const code = `{
  "id": "ORD-20261211-0045",
  "total": 1284
}`;

export default function Example() {
  return <CodeBlock language="JSON" code={code} className="max-w-140" />;
}
