import { Field, NativeSelect } from "@c-link/webui";

const options = [
  { value: "day", label: "每天" },
  { value: "week", label: "每週" },
  { value: "month", label: "每月" },
];

export default function Example() {
  return (
    <Field label="備份頻率" className="max-w-80">
      <NativeSelect options={options} placeholder="請選擇" />
    </Field>
  );
}
