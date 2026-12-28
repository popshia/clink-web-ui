import { Kbd } from "@c-link/webui";

export default function Example() {
  return (
    <p className="flex items-center gap-2 type-body-default text-text-secondary">
      按 <Kbd keys="Ctrl+K" /> 開啟搜尋
    </p>
  );
}
