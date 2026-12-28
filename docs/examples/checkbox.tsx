import { CheckboxGroup } from "@c-link/webui";

export default function Example() {
  return (
    <CheckboxGroup
      label="要匯出的欄位"
      selectAll="全選"
      defaultValue={["name", "email"]}
      options={[
        { value: "name", label: "姓名" },
        { value: "email", label: "電子郵件" },
        { value: "phone", label: "電話" },
      ]}
    />
  );
}
