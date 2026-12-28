import { RadioGroup } from "@c-link/webui";

export default function Example() {
  return (
    <RadioGroup
      label="通知方式"
      defaultValue="email"
      options={[
        { value: "email", label: "電子郵件" },
        { value: "sms", label: "簡訊" },
        { value: "none", label: "不通知" },
      ]}
    />
  );
}
