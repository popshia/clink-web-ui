import { NavigationMenu, NavigationMenuItem, NavigationMenuLink } from "@c-link/webui";
import { ChartColumn, Users } from "@c-link/webui/icons";

export default function Example() {
  return (
    <NavigationMenu aria-label="網站">
      <NavigationMenuItem label="產品">
        <NavigationMenuLink href="#reports" icon={<ChartColumn />} title="報表" description="每週寄出數量和狀態" />
        <NavigationMenuLink href="#members" icon={<Users />} title="成員" description="管理帳號和角色" />
      </NavigationMenuItem>
      <NavigationMenuItem label="價格" href="#pricing" />
      <NavigationMenuItem label="說明" href="#help" current />
    </NavigationMenu>
  );
}
