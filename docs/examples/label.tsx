import { Input, Label } from "@c-link/webui";

export default function Example() {
  return (
    <div className="flex max-w-80 flex-col gap-1">
      <Label htmlFor="account" required>
        帳號
      </Label>
      <Input id="account" />
    </div>
  );
}
