import { Button, Separator } from "@c-link/webui";

export default function Example() {
  return (
    <div className="flex max-w-80 flex-col gap-4">
      <Button>用電子郵件登入</Button>
      <Separator label="或" />
      <Button variant="secondary">用公司帳號登入</Button>
    </div>
  );
}
