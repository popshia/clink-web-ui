import { Field, Textarea } from "@c-link/webui";

export default function Example() {
  return (
    <Field label="備註" optional className="max-w-100">
      <Textarea placeholder="請輸入備註" limit={200} />
    </Field>
  );
}
