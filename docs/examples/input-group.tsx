import { Field, InputGroup } from "@c-link/webui";

export default function Example() {
  return (
    <Field label="網址" description="開頭不用輸入。" className="max-w-80">
      <InputGroup prefix="https://" placeholder="example.com" />
    </Field>
  );
}
