import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import {
  Button,
  DropdownMenuItem,
  DropdownMenuSeparator,
  LanguageSwitch,
  PageHeader,
  Sidebar,
  SidebarAccount,
  SidebarItem,
  SidebarSection,
  SystemHealth,
  Topbar,
} from "../src/index.js";
import {
  Blocks,
  ChartColumn,
  Download,
  Folder,
  History,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Users,
} from "../src/icons.js";

const meta = { title: "Components/Navigation" } satisfies Meta;
export default meta;
type Story = StoryObj;

function DemoSidebar({ defaultCollapsed }: { defaultCollapsed?: boolean }) {
  return (
    <Sidebar
      logo={<Blocks />}
      product="產品名稱"
      defaultCollapsed={defaultCollapsed}
      account={
        <SidebarAccount name="王小明" role="管理員" meta="上次登入 12/11 08:02">
          <DropdownMenuSeparator />
          <DropdownMenuItem icon={<KeyRound />}>變更密碼</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem icon={<LogOut />} danger>
            登出
          </DropdownMenuItem>
        </SidebarAccount>
      }
    >
      <SidebarSection label="工作區">
        <SidebarItem href="#overview" icon={<LayoutDashboard />} label="總覽" active />
        <SidebarItem href="#reports" icon={<ChartColumn />} label="報表" />
        <SidebarItem href="#projects" icon={<Folder />} label="專案" count={3} />
      </SidebarSection>
      <SidebarSection label="管理">
        <SidebarItem href="#members" icon={<Users />} label="成員" />
        <SidebarItem href="#audit" icon={<History />} label="操作紀錄" />
        <SidebarItem href="#settings" icon={<Settings />} label="設定" />
      </SidebarSection>
    </Sidebar>
  );
}

export const SidebarStory: Story = {
  name: "Sidebar",
  render: () => (
    <div className="h-180">
      <DemoSidebar />
    </div>
  ),
  play: async ({ canvas }) => {
    const sidebar = canvas.getByRole("complementary");
    await expect(sidebar.offsetWidth).toBe(240);
    await expect(canvas.getByRole("link", { name: "總覽" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(canvas.getByRole("button", { name: "收合選單" }));
    await expect(sidebar.offsetWidth).toBe(64);
    // Collapsed items keep their name, and show it in a tooltip.
    await userEvent.hover(canvas.getByRole("link", { name: "成員" }));
    const tip = await screen.findByText("成員");
    await waitFor(() => expect(tip).toBeVisible());
    await userEvent.click(canvas.getByRole("button", { name: "展開選單" }));
    await expect(sidebar.offsetWidth).toBe(240);
  },
};

export const SidebarCollapsed: Story = {
  name: "Sidebar, collapsed",
  render: () => (
    <div className="h-180">
      <DemoSidebar defaultCollapsed />
    </div>
  ),
};

export const AccountMenu: Story = {
  name: "Sidebar, account menu",
  render: () => (
    <div className="h-180">
      <DemoSidebar />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /帳號選單/ }));
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(menu).toBeVisible());
    await expect(screen.getByRole("menuitem", { name: "登出" })).toBeVisible();
  },
};

export const TopbarStory: Story = {
  name: "Topbar",
  render: () => {
    const [language, setLanguage] = React.useState<"zh-TW" | "en">("zh-TW");
    return (
      <div className="grid h-60 content-start gap-4">
        <Topbar section="區塊" page="頁面標題">
          <SystemHealth status="normal">系統正常</SystemHealth>
          <LanguageSwitch value={language} onValueChange={setLanguage} />
        </Topbar>
        <div className="flex gap-3">
          <SystemHealth status="attention">3 項需注意</SystemHealth>
          <SystemHealth status="error">服務中斷</SystemHealth>
        </div>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "語言: 繁體中文" }));
    await userEvent.click(await screen.findByRole("menuitemradio", { name: "English" }));
    await expect(canvas.getByRole("button", { name: "語言: English" })).toBeVisible();
  },
};

export const PageHeaderStory: Story = {
  name: "Page Header",
  render: () => (
    <PageHeader
      className="w-250"
      title="頁面標題"
      subtitle="一句話說明這個頁面的用途"
      actions={
        <>
          <Button variant="secondary" icon={<Download />}>
            匯出
          </Button>
          <Button icon={<Plus />}>新增</Button>
        </>
      }
    />
  ),
};
