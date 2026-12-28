import { DropdownMenuItem, Sidebar, SidebarAccount, SidebarItem, SidebarSection } from "@c-link/webui";
import { Blocks, ChartColumn, KeyRound, LayoutDashboard, LogOut, Settings, Users } from "@c-link/webui/icons";

export default function Example() {
  return (
    <div className="h-140">
      <Sidebar
        logo={<Blocks />}
        product="產品名稱"
        account={
          <SidebarAccount name="王小明" role="管理員">
            <DropdownMenuItem icon={<KeyRound />}>變更密碼</DropdownMenuItem>
            <DropdownMenuItem icon={<LogOut />} danger>
              登出
            </DropdownMenuItem>
          </SidebarAccount>
        }
      >
        <SidebarSection label="工作區">
          <SidebarItem href="#overview" icon={<LayoutDashboard />} label="總覽" active />
          <SidebarItem href="#reports" icon={<ChartColumn />} label="報表" count={3} />
        </SidebarSection>
        <SidebarSection label="管理">
          <SidebarItem href="#members" icon={<Users />} label="成員" />
          <SidebarItem href="#settings" icon={<Settings />} label="設定" />
        </SidebarSection>
      </Sidebar>
    </div>
  );
}
