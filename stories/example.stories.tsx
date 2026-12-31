import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import {
  Alert,
  AlertDialog,
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  IconButton,
  Input,
  LanguageSwitch,
  PageHeader,
  Pagination,
  Select,
  Sidebar,
  SidebarAccount,
  SidebarItem,
  SidebarSection,
  SkipLink,
  Status,
  Switch,
  SystemHealth,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TextLink,
  ToggleGroup,
  ToggleGroupItem,
  Topbar,
  toast,
} from "../src/index.js";
import {
  Cctv,
  EllipsisVertical,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MonitorPlay,
  Pencil,
  Plus,
  ScanFace,
  Search,
  Settings,
  Trash2,
  Users,
} from "../src/icons.js";

const meta = {
  title: "Examples/Camera management",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;

const areas = [
  { value: "gate", label: "出入口" },
  { value: "indoor", label: "室內" },
  { value: "parking", label: "停車場" },
];

const initial = [
  { id: "CAM-01", name: "大門", area: "gate", online: true, enabled: true },
  { id: "CAM-02", name: "側門", area: "gate", online: true, enabled: true },
  { id: "CAM-03", name: "一樓大廳", area: "indoor", online: false, enabled: true },
  { id: "CAM-04", name: "電梯口", area: "indoor", online: true, enabled: true },
  { id: "CAM-05", name: "停車場入口", area: "parking", online: true, enabled: false },
];
type Camera = (typeof initial)[number];

function CameraPage() {
  const [cameras, setCameras] = React.useState(initial);
  const [query, setQuery] = React.useState("");
  const [area, setArea] = React.useState("all");
  const [view, setView] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [language, setLanguage] = React.useState<"zh-TW" | "en">("zh-TW");
  // The open state is separate, so the text stays the same while a dialog closes.
  const [editing, setEditing] = React.useState<Camera | "new">("new");
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState<Camera>();
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [nameError, setNameError] = React.useState<string>();

  const offline = cameras.filter((camera) => !camera.online).length;
  const shown = cameras.filter(
    (camera) =>
      camera.name.includes(query) &&
      (area === "all" || camera.area === area) &&
      (view === "all" || !camera.online),
  );

  const enable = (camera: Camera, enabled: boolean) => {
    const set = (value: boolean) =>
      setCameras((all) => all.map((item) => (item.id === camera.id ? { ...item, enabled: value } : item)));
    set(enabled);
    toast.success(`${camera.name}已${enabled ? "啟用" : "停用"}`, {
      action: { label: "復原", onClick: () => set(!enabled) },
    });
  };

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    if (!name) {
      setNameError("請填寫攝影機名稱");
      return;
    }
    const values = { name, area: String(data.get("area")) };
    if (editing === "new") {
      const id = `CAM-${String(cameras.length + 1).padStart(2, "0")}`;
      setCameras((all) => [...all, { id, online: true, enabled: true, ...values }]);
      toast.success(`已新增${name}`);
    } else {
      setCameras((all) => all.map((item) => (item.id === editing.id ? { ...item, ...values } : item)));
      toast.success("已儲存");
    }
    setEditOpen(false);
  };

  const remove = (camera: Camera) => {
    setDeleting(camera);
    setDeleteOpen(true);
  };

  const open = (camera: Camera | "new") => {
    setNameError(undefined);
    setEditing(camera);
    setEditOpen(true);
  };

  return (
    <div className="flex h-dvh min-h-160 bg-bg-canvas">
      <SkipLink href="#main" />
      <Sidebar
        logo={<ScanFace />}
        product="C-LINK Face"
        version="v1.0.0"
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
        <SidebarSection label="監控">
          <SidebarItem href="#overview" icon={<LayoutDashboard />} label="總覽" />
          <SidebarItem href="#live" icon={<MonitorPlay />} label="即時事件" count={3} />
        </SidebarSection>
        <SidebarSection label="人員">
          <SidebarItem href="#people" icon={<Users />} label="人員管理" />
          <SidebarItem href="#lists" icon={<ListChecks />} label="名單管理" />
        </SidebarSection>
        <SidebarSection label="裝置與規則">
          <SidebarItem href="#cameras" icon={<Cctv />} label="攝影機管理" active />
          <SidebarItem href="#settings" icon={<Settings />} label="系統設定" />
        </SidebarSection>
      </Sidebar>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar section="裝置與規則" page="攝影機管理">
          <SystemHealth status={offline ? "attention" : "normal"}>
            {offline ? `${offline} 項需注意` : "系統正常"}
          </SystemHealth>
          <LanguageSwitch value={language} onValueChange={setLanguage} />
        </Topbar>
        <main id="main" tabIndex={-1} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6 outline-hidden">
          <PageHeader
            title="攝影機管理"
            subtitle="新增攝影機，並查看連線狀態"
            actions={
              <Button icon={<Plus />} onClick={() => open("new")}>
                新增攝影機
              </Button>
            }
          />
          {offline > 0 && (
            <Alert
              tone="warning"
              title={`${offline} 台攝影機離線`}
              action={<TextLink render={<button type="button" onClick={() => setView("offline")} />}>查看</TextLink>}
            >
              離線期間不會產生事件，請檢查電源與網路。
            </Alert>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Input
              aria-label="搜尋攝影機"
              placeholder="搜尋攝影機"
              icon={<Search />}
              className="w-70"
              value={query}
              onValueChange={setQuery}
            />
            <Select
              aria-label="區域"
              className="w-40"
              options={[{ value: "all", label: "全部區域" }, ...areas]}
              value={area}
              onValueChange={setArea}
            />
            <ToggleGroup aria-label="連線狀態" value={view} onValueChange={setView} className="ml-auto">
              <ToggleGroupItem value="all">全部</ToggleGroupItem>
              <ToggleGroupItem value="offline">離線</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <Table aria-label="攝影機">
            <TableHeader>
              <TableRow>
                <TableHead>名稱</TableHead>
                <TableHead>編號</TableHead>
                <TableHead>區域</TableHead>
                <TableHead>連線</TableHead>
                <TableHead>啟用</TableHead>
                <TableHead className="w-17">
                  <span className="sr-only">動作</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((camera) => (
                <TableRow key={camera.id} onOpen={() => open(camera)}>
                  <TableCell className="type-body-default-strong">{camera.name}</TableCell>
                  <TableCell className="type-mono-code text-text-secondary">{camera.id}</TableCell>
                  <TableCell>
                    <Badge color={camera.area === "gate" ? "blue" : camera.area === "indoor" ? "teal" : "violet"}>
                      {areas.find((item) => item.value === camera.area)?.label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Status type={camera.online ? "online" : "offline"}>{camera.online ? "已連線" : "已離線"}</Status>
                  </TableCell>
                  <TableCell>
                    <Switch
                      aria-label={`啟用${camera.name}`}
                      checked={camera.enabled}
                      onCheckedChange={(on) => enable(camera, on)}
                    />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <IconButton size="sm" label={`${camera.name}的更多動作`}>
                            <EllipsisVertical />
                          </IconButton>
                        }
                      />
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem icon={<Pencil />} onClick={() => open(camera)}>
                          編輯
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem icon={<Trash2 />} danger onClick={() => remove(camera)}>
                          刪除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {shown.length === 0 && (
            <p className="py-6 text-center type-body-default text-text-secondary">找不到符合條件的攝影機</p>
          )}
          <Pagination page={page} pageSize={20} total={shown.length} onPageChange={setPage} />
        </main>
      </div>
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent
          title={editing === "new" ? "新增攝影機" : "編輯攝影機"}
          onSubmit={save}
          footer={
            <>
              <DialogClose render={<Button variant="secondary">取消</Button>} />
              <Button type="submit">儲存</Button>
            </>
          }
        >
          <Field label="攝影機名稱" name="name" error={nameError} required>
            <Input defaultValue={editing !== "new" ? editing.name : ""} placeholder="例如：大門" />
          </Field>
          <Field label="區域" name="area">
            <Select options={areas} defaultValue={editing !== "new" ? editing.area : "gate"} />
          </Field>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`刪除攝影機「${deleting?.name}」？`}
        description="刪除後無法復原。過去的事件紀錄會保留。"
        confirmLabel="永久刪除"
        onConfirm={() => {
          setCameras((all) => all.filter((item) => item.id !== deleting?.id));
          toast.success(`已刪除${deleting?.name}`);
        }}
      />
    </div>
  );
}

export const CameraManagement: StoryObj = {
  name: "Camera management",
  render: () => <CameraPage />,
};

export const Tasks: StoryObj = {
  name: "Camera management, tested",
  tags: ["!autodocs"],
  render: () => <CameraPage />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("switch", { name: "啟用側門" }));
    await userEvent.click(await screen.findByRole("button", { name: "復原" }));
    await expect(canvas.getByRole("switch", { name: "啟用側門" })).toBeChecked();

    await userEvent.click(canvas.getByRole("button", { name: "大門的更多動作" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "刪除" }));
    await userEvent.click(await screen.findByRole("button", { name: "永久刪除" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await expect(canvas.queryByText("CAM-01")).toBeNull();

    // Opening a row, saving without a name, then with one.
    await userEvent.click(canvas.getByText("CAM-04"));
    const name = await screen.findByLabelText("攝影機名稱");
    await expect(name).toHaveValue("電梯口");
    await userEvent.clear(name);
    await userEvent.click(screen.getByRole("button", { name: "儲存" }));
    await expect(await screen.findByText("請填寫攝影機名稱")).toBeVisible();
    await userEvent.type(name, "二樓電梯口");
    await userEvent.click(screen.getByRole("button", { name: "儲存" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "編輯攝影機" })).toBeNull());
    await expect(canvas.getByText("二樓電梯口")).toBeVisible();
  },
};
