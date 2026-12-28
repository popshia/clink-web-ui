import { Field, Select } from "@c-link/webui";

export default function Example() {
  return (
    <Field label="部門" className="max-w-80">
      <Select
        options={[
          { value: "sales", label: "業務部" },
          { value: "support", label: "客服部" },
          { value: "design", label: "設計部" },
          { value: "it", label: "資訊部" },
          { value: "hr", label: "人資部", disabled: true },
        ]}
      />
    </Field>
  );
}
