import { Field, Input } from "@c-link/webui";
import { Search } from "@c-link/webui/icons";

export default function Example() {
  return (
    <div className="grid max-w-80 gap-5">
      <Input aria-label="搜尋" placeholder="搜尋姓名或編號" icon={<Search />} />
      <Field label="名稱" description="顯示在清單與通知中">
        <Input placeholder="例如：總部一樓" />
      </Field>
    </div>
  );
}
