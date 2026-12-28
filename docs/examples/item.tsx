import { Item, ItemGroup, Switch } from "@c-link/webui";
import { Bell, Mail } from "@c-link/webui/icons";

export default function Example() {
  return (
    <ItemGroup aria-label="通知方式" className="max-w-100">
      <Item
        icon={<Mail />}
        title="電子郵件"
        description="每天早上九點寄出"
        actions={<Switch aria-label="電子郵件" defaultChecked />}
      />
      <Item
        icon={<Bell />}
        title="站內通知"
        description="立即顯示"
        actions={<Switch aria-label="站內通知" />}
      />
    </ItemGroup>
  );
}
