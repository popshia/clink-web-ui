import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, screen, userEvent, waitFor, within } from "storybook/test";
import {
  Breadcrumb,
  Button,
  Command,
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuSeparator,
  Field,
  FilterMenu,
  HoverCard,
  Input,
  Item,
  Menubar,
  MenubarMenu,
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  SearchMenu,
  TextLink,
} from "../src/index.js";
import {
  ChartColumn,
  Copy,
  Download,
  FileText,
  House,
  LayoutDashboard,
  Pencil,
  Plus,
  Settings,
  Trash2,
  Users,
} from "../src/icons.js";

const meta = { title: "Components/Menus and panels" } satisfies Meta;
export default meta;
type Story = StoryObj;

export const BreadcrumbStory: Story = {
  name: "Breadcrumb",
  render: () => (
    <div className="flex flex-col gap-5">
      <Breadcrumb
        items={[{ label: "首頁", href: "#home", icon: <House /> }, { label: "成員", href: "#members" }, { label: "陳怡君" }]}
      />
      <Breadcrumb
        aria-label="檔案位置"
        items={[
          { label: "檔案", href: "#files" },
          { label: "2026", href: "#2026" },
          { label: "報表", href: "#reports" },
          { label: "十二月", href: "#december" },
          { label: "每週報表" },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("陳怡君").closest("[aria-current]")).toHaveAttribute("aria-current", "page");
    const files = within(canvas.getByRole("navigation", { name: "檔案位置" }));
    await expect(files.queryByRole("link", { name: "2026" })).toBeNull();
    await userEvent.click(files.getByRole("button", { name: "顯示中間的頁面" }));
    await expect(await screen.findByRole("menuitem", { name: "2026" })).toHaveAttribute("href", "#2026");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
};

const cities = ["台北", "新北", "桃園", "台中", "台南", "高雄", "基隆", "新竹", "嘉義", "花蓮"].map((city, index) => ({
  value: city,
  label: city,
  meta: String(48 - index * 4),
}));
const onCities = fn();
const onCity = fn();

export const FilterMenus: Story = {
  name: "Filter Menu and Search Menu",
  render: () => (
    <div className="flex gap-3">
      <FilterMenu
        trigger={<Button variant="secondary">多個城市</Button>}
        options={cities.map(({ value, label }) => ({ value, label }))}
        defaultValue={["台北", "桃園"]}
        onValueChange={onCities}
      />
      <SearchMenu
        trigger={<Button variant="secondary">一個城市</Button>}
        options={cities}
        defaultValue="台北"
        placeholder="搜尋城市"
        onValueChange={onCity}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "多個城市" }));
    const all = await screen.findByRole("menuitemcheckbox", { name: "全部" });
    await expect(all).toHaveAttribute("aria-checked", "mixed");
    await expect(screen.getByText("已選 2 項")).toBeInTheDocument();
    // The menu stays open, and the values keep the order of the options.
    await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "新北" }));
    await expect(onCities).toHaveBeenLastCalledWith(["台北", "新北", "桃園"]);
    await userEvent.click(all);
    await expect(all).toHaveAttribute("aria-checked", "true");
    await expect(screen.getByText("已選 10 項")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitem", { name: "清除" }));
    await expect(onCities).toHaveBeenLastCalledWith([]);
    await expect(all).toHaveAttribute("aria-checked", "false");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());

    await userEvent.click(canvas.getByRole("button", { name: "一個城市" }));
    const field = await screen.findByRole("combobox", { name: "搜尋城市" });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.keyboard("火星");
    await waitFor(() => expect(screen.getByText("找不到「火星」")).toBeVisible());
    await userEvent.clear(field);
    await userEvent.keyboard("花{ArrowDown}{Enter}");
    await expect(onCity).toHaveBeenLastCalledWith("花蓮");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};

const onCopy = fn();
export const ContextMenuStory: Story = {
  name: "Context Menu",
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 max-w-120 items-center justify-center rounded-lg border border-dashed border-border-strong type-body-default text-text-secondary">
        在這裡按右鍵，或長按
      </ContextMenuTrigger>
      <ContextMenuContent>
        <DropdownMenuItem icon={<Pencil />} meta="F2">
          重新命名
        </DropdownMenuItem>
        <DropdownMenuItem icon={<Copy />} meta="Ctrl+C" onClick={onCopy}>
          複製
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<Trash2 />} danger>
          刪除
        </DropdownMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  play: async ({ canvas }) => {
    const area = canvas.getByText("在這裡按右鍵，或長按");
    const box = area.getBoundingClientRect();
    await fireEvent.contextMenu(area, { clientX: box.x + 40, clientY: box.y + 20 });
    await userEvent.click(await screen.findByRole("menuitem", { name: /複製/ }));
    await expect(onCopy).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
};

export const MenubarStory: Story = {
  name: "Menubar",
  render: () => (
    <Menubar aria-label="編輯器選單">
      <MenubarMenu label="檔案">
        <DropdownMenuItem meta="Ctrl+N">新增</DropdownMenuItem>
        <DropdownMenuItem meta="Ctrl+S">儲存</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>版本紀錄</DropdownMenuItem>
      </MenubarMenu>
      <MenubarMenu label="編輯">
        <DropdownMenuItem meta="Ctrl+Z">復原</DropdownMenuItem>
        <DropdownMenuItem meta="Ctrl+Y">重做</DropdownMenuItem>
      </MenubarMenu>
      <MenubarMenu label="檢視">
        <DropdownMenuCheckboxItem defaultChecked>側邊欄</DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem>尺規</DropdownMenuCheckboxItem>
      </MenubarMenu>
    </Menubar>
  ),
  play: async ({ canvas }) => {
    const file = canvas.getByRole("menuitem", { name: "檔案" });
    file.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("menuitem", { name: "編輯" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /復原/ })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menuitem", { name: /復原/ })).toBeNull());
  },
};

export const NavigationMenuStory: Story = {
  name: "Navigation Menu",
  render: () => (
    <NavigationMenu aria-label="網站導覽">
      <NavigationMenuItem label="產品">
        <NavigationMenuLink href="#reports" icon={<ChartColumn />} title="報表" description="每週寄出數量和狀態" />
        <NavigationMenuLink href="#members" icon={<Users />} title="成員" description="管理帳號和角色" />
        <NavigationMenuLink href="#files" icon={<FileText />} title="檔案" description="一起編輯和留言" />
        <NavigationMenuLink href="#settings" icon={<Settings />} title="設定" description="語言、通知和整合" />
      </NavigationMenuItem>
      <NavigationMenuItem label="價格" href="#pricing" />
      <NavigationMenuItem label="說明" href="#help" current />
    </NavigationMenu>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "說明" })).toHaveAttribute("aria-current", "page");
    const trigger = canvas.getByRole("button", { name: "產品" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("link", { name: /報表/ })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("link", { name: /報表/ })).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

const run = fn();
const groups = [
  {
    label: "建議",
    items: [
      { value: "home", label: "總覽", icon: <LayoutDashboard />, keywords: ["dashboard"], onSelect: () => run("home") },
      { value: "members", label: "成員", icon: <Users />, onSelect: () => run("members") },
      { value: "settings", label: "設定", icon: <Settings />, onSelect: () => run("settings") },
    ],
  },
  {
    label: "動作",
    items: [
      { value: "new", label: "新增項目", icon: <Plus />, shortcut: "Ctrl+N", onSelect: () => run("new") },
      { value: "export", label: "匯出報表", icon: <Download />, shortcut: "Ctrl+E", onSelect: () => run("export") },
    ],
  },
];

export const CommandStory: Story = {
  name: "Command",
  render: () => {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          搜尋
        </Button>
        <Command groups={groups} open={open} onOpenChange={setOpen} />
      </>
    );
  },
  play: async ({ canvas }) => {
    run.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "搜尋" }));
    const field = await screen.findByRole("combobox");
    await waitFor(() => expect(field).toHaveFocus());
    await expect(screen.getAllByRole("option")).toHaveLength(5);

    await userEvent.type(field, "火星");
    await expect(await screen.findByText("找不到「火星」")).toBeVisible();
    await userEvent.clear(field);

    // Found by its other name, and opened with Enter.
    await userEvent.type(field, "Dash");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    await userEvent.keyboard("{Enter}");
    await expect(run).toHaveBeenCalledTimes(1);
    await expect(run).toHaveBeenLastCalledWith("home");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    // The shortcut opens it, empty again.
    await userEvent.keyboard("{Control>}k{/Control}");
    const again = await screen.findByRole("combobox");
    await expect(again).toHaveValue("");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{Enter}");
    await expect(run).toHaveBeenLastCalledWith("new");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    await userEvent.keyboard("{Control>}k{/Control}");
    await userEvent.type(await screen.findByRole("combobox"), "成");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await expect(run).toHaveBeenCalledTimes(2);
  },
};

export const CommandOpen: Story = {
  name: "Command, open",
  render: () => <Command groups={groups} defaultOpen hotkey={false} />,
};

export const HoverCardStory: Story = {
  name: "Hover Card",
  render: () => (
    <p className="type-body-default text-text-primary">
      這份報表由{" "}
      <HoverCard
        trigger={<TextLink href="#members/2">陳怡君</TextLink>}
        title="陳怡君"
        description="負責每週報表和成員管理。"
        meta="2024 年 3 月加入"
      />{" "}
      建立。
    </p>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "陳怡君" });
    link.focus();
    await waitFor(() => expect(screen.getByText("2024 年 3 月加入")).toBeVisible());
    link.blur();
    await waitFor(() => expect(screen.queryByText("2024 年 3 月加入")).toBeNull());
  },
};

export const DrawerStory: Story = {
  name: "Drawer",
  render: () => (
    <div className="flex gap-3">
      <Drawer>
        <DrawerTrigger render={<Button variant="secondary">分享檔案</Button>} />
        <DrawerContent
          title="分享檔案"
          description="選擇要怎麼分享這個檔案。"
          footer={
            <>
              <Button size="lg">複製連結</Button>
              <DrawerClose render={<Button size="lg" variant="secondary" />}>取消</DrawerClose>
            </>
          }
        >
          <Item icon={<FileText />} title="每週報表" description="2.4 MB" variant="muted" />
        </DrawerContent>
      </Drawer>
      <Drawer>
        <DrawerTrigger render={<Button variant="secondary">新增成員</Button>} />
        <DrawerContent
          size="tall"
          title="新增成員"
          footer={<DrawerClose render={<Button size="lg" />}>完成</DrawerClose>}
        >
          <Field label="姓名">
            <Input />
          </Field>
        </DrawerContent>
      </Drawer>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "分享檔案" });
    await userEvent.click(trigger);
    const drawer = await screen.findByRole("dialog", { name: "分享檔案" });
    await expect(drawer).toHaveAccessibleDescription("選擇要怎麼分享這個檔案。");
    await userEvent.click(within(drawer).getByRole("button", { name: "取消" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(canvas.getByRole("button", { name: "新增成員" }));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "姓名" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};
