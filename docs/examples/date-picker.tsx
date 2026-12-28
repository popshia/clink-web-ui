import { DatePicker, DateRangePicker, Field } from "@c-link/webui";

export default function Example() {
  return (
    <div className="grid max-w-90 gap-5">
      <Field label="到期日" description="到期後自動失效">
        <DatePicker defaultValue={new Date(2026, 11, 31)} />
      </Field>
      <Field label="報表期間">
        <DateRangePicker />
      </Field>
    </div>
  );
}
