import { Field, PasswordInput } from "@c-link/webui";

export default function Example() {
  return (
    <Field label="密碼" className="max-w-80">
      <PasswordInput autoComplete="current-password" />
    </Field>
  );
}
