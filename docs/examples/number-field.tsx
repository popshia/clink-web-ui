import { Field, NumberField } from "@c-link/webui";

export default function Example() {
  return (
    <Field label="保留天數" description="1 到 365，超過天數的資料會自動刪除" className="max-w-80">
      <NumberField defaultValue={90} min={1} max={365} unit="天" />
    </Field>
  );
}
