import { Field, InputOTP, toast } from "@c-link/webui";

export default function Example() {
  return (
    <Field label="驗證碼" description="已寄到你的電子郵件。">
      <InputOTP onValueComplete={(code) => toast.info(`正在檢查 ${code}`)} />
    </Field>
  );
}
