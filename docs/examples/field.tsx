import * as React from "react";
import { Field, Input } from "@c-link/webui";

export default function Example() {
  const [error, setError] = React.useState<string>();
  return (
    <Field
      className="max-w-80"
      label="電子郵件"
      description="用來寄送每日報表"
      error={error}
      required
    >
      <Input
        type="email"
        required
        placeholder="name@example.com"
        onBlur={(event) => {
          setError(event.currentTarget.value.includes("@") ? undefined : "請輸入完整的電子郵件，例如 name@example.com");
        }}
      />
    </Field>
  );
}
