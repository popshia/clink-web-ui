import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import {
  Alert,
  AlertDialog,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  IconButton,
  InlineNote,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Input,
  Select,
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
  TextLink,
  toast,
} from "../src/index.js";
import { Copy, Ellipsis, Pencil, Plus, Trash2, UserLock } from "../src/icons.js";

const meta = { title: "Components/Overlays and feedback" } satisfies Meta;
export default meta;
type Story = StoryObj;

const onSave = fn();

export const DialogStory: Story = {
  name: "Dialog",
  render: () => {
    const [open, setOpen] = React.useState(false);
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button icon={<Plus />}>新增攝影機</Button>} />
        <DialogContent
          title="新增攝影機"
          onSubmit={(event) => {
            event.preventDefault();
            onSave(Object.fromEntries(new FormData(event.currentTarget)));
            setOpen(false);
          }}
          footer={
            <>
              <DialogClose render={<Button variant="secondary">取消</Button>} />
              <Button type="submit">儲存</Button>
            </>
          }
        >
          <Field label="攝影機名稱" name="name" required>
            <Input placeholder="例如：大門" />
          </Field>
          <Field label="地點" name="location">
            <Select
              options={[
                { value: "gate", label: "大門" },
                { value: "lobby", label: "大廳" },
              ]}
              defaultValue="gate"
            />
          </Field>
        </DialogContent>
      </Dialog>
    );
  },
  play: async ({ canvas }) => {
    onSave.mockClear();
    const trigger = canvas.getByRole("button", { name: "新增攝影機" });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "新增攝影機" });
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(dialog.offsetWidth).toBe(480);
    // Focus starts on the first field, not on the close button.
    await waitFor(() => expect(screen.getByLabelText("攝影機名稱")).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());

    await userEvent.click(trigger);
    await userEvent.type(await screen.findByLabelText("攝影機名稱"), "側門");
    await userEvent.click(screen.getByRole("button", { name: "儲存" }));
    await expect(onSave).toHaveBeenCalledWith({ name: "側門", location: "gate" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};

export const LongDialog: Story = {
  name: "Dialog, long content",
  render: () => (
    <Dialog defaultOpen>
      <DialogTrigger render={<Button>編輯人員</Button>} />
      <DialogContent
        title="編輯人員"
        size="lg"
        footer={
          <>
            <DialogClose render={<Button variant="secondary">取消</Button>} />
            <Button>儲存</Button>
          </>
        }
      >
        {Array.from({ length: 16 }, (_, i) => (
          <Field key={i} label={`欄位 ${i + 1}`}>
            <Input placeholder="請輸入" />
          </Field>
        ))}
      </DialogContent>
    </Dialog>
  ),
  play: async () => {
    const dialog = await screen.findByRole("dialog", { name: "編輯人員" });
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(dialog.offsetWidth).toBe(560);
    // The title and buttons stay in view, only the body scrolls.
    await expect(dialog.offsetHeight).toBeLessThanOrEqual(window.innerHeight - 48);
    const bottom = screen.getByRole("button", { name: "儲存" }).getBoundingClientRect().bottom;
    await expect(bottom).toBeLessThanOrEqual(window.innerHeight);
  },
};

const remove = fn(() => new Promise((resolve) => setTimeout(resolve, 200)));

export const AlertDialogStory: Story = {
  name: "Alert Dialog",
  render: () => (
    <div className="flex gap-3">
      <AlertDialog
        trigger={
          <Button variant="danger-soft" icon={<Trash2 />}>
            刪除攝影機
          </Button>
        }
        title="刪除攝影機「大門」？"
        description="刪除後無法復原。相關的事件紀錄會保留。"
        confirmLabel="永久刪除"
        onConfirm={remove}
      />
      <AlertDialog
        trigger={<Button variant="secondary">登出其他裝置</Button>}
        tone="default"
        title="登出其他裝置？"
        description="其他裝置需要重新登入。"
        confirmLabel="登出"
        onConfirm={() => {}}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    remove.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "刪除攝影機" }));
    const dialog = await screen.findByRole("alertdialog", { name: "刪除攝影機「大門」？" });
    await expect(dialog).toHaveAccessibleDescription("刪除後無法復原。相關的事件紀錄會保留。");
    // Focus starts on Cancel, so Enter does not delete anything.
    await waitFor(() => expect(screen.getByRole("button", { name: "取消" })).toHaveFocus());
    const confirm = screen.getByRole("button", { name: "永久刪除" });
    await userEvent.click(confirm);
    await expect(remove).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(confirm).toHaveAttribute("aria-busy", "true"));
    await userEvent.keyboard("{Escape}");
    await expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  },
};

export const Alerts: Story = {
  name: "Alert",
  render: () => (
    <div className="grid w-140 gap-3">
      <Alert tone="info" title="有新版本可更新" action={<TextLink href="#update">查看</TextLink>}>
        更新時辨識會暫停約 3 分鐘。
      </Alert>
      <Alert tone="success" title="備份已完成" />
      <Alert tone="warning" title="儲存空間剩下 14%" action={<TextLink href="#storage">查看</TextLink>}>
        空間不足時，系統會先刪除最舊的備份。
      </Alert>
      <Alert tone="danger" title="2 台攝影機離線">
        離線期間不會產生事件。
      </Alert>
      {(["neutral", "info", "success", "warning", "danger"] as const).map((tone) => (
        <InlineNote key={tone} tone={tone}>
          儲存後立即生效。
        </InlineNote>
      ))}
    </div>
  ),
};

const undo = fn();

export const ToastStory: Story = {
  name: "Toast",
  render: () => (
    <div className="flex h-40 gap-3">
      <Button
        variant="secondary"
        onClick={() => toast.success("攝影機已停用", { action: { label: "復原", onClick: undo } })}
      >
        成功
      </Button>
      <Button variant="secondary" onClick={() => toast.info("已複製連結")}>
        資訊
      </Button>
      <Button variant="secondary" onClick={() => toast.warning("已儲存，但有 2 筆資料不完整")}>
        注意
      </Button>
      <Button variant="secondary" onClick={() => toast.error("無法儲存，請再試一次")}>
        錯誤
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    undo.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "成功" }));
    await userEvent.click(await screen.findByRole("button", { name: "復原" }));
    await expect(undo).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("button", { name: "復原" })).toBeNull());

    // A new toast replaces the old one.
    await userEvent.click(canvas.getByRole("button", { name: "資訊" }));
    await userEvent.click(canvas.getByRole("button", { name: "注意" }));
    await waitFor(() => expect(screen.getAllByText("已儲存，但有 2 筆資料不完整")[0]).toBeVisible());
    await userEvent.click(canvas.getByRole("button", { name: "錯誤" }));
    await waitFor(() => expect(document.querySelectorAll("button[aria-label=關閉]")).toHaveLength(1));
    await expect(screen.getAllByText("無法儲存，請再試一次")[0]).toBeVisible();
    await userEvent.click(document.querySelector("button[aria-label=關閉]")!);
    await waitFor(() => expect(document.querySelector("button[aria-label=關閉]")).toBeNull());
  },
};

const onDelete = fn();

export const ActionMenu: Story = {
  name: "Dropdown Menu, actions",
  render: () => (
    <div className="h-56">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <IconButton label="更多動作">
              <Ellipsis />
            </IconButton>
          }
        />
        <DropdownMenuContent>
          <DropdownMenuItem icon={<Pencil />}>編輯</DropdownMenuItem>
          <DropdownMenuItem icon={<Copy />}>建立副本</DropdownMenuItem>
          <DropdownMenuItem icon={<UserLock />} disabled>
            停用
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem icon={<Trash2 />} danger onClick={onDelete}>
            刪除
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
  play: async ({ canvas }) => {
    onDelete.mockClear();
    const trigger = canvas.getByRole("button", { name: "更多動作" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "編輯" })).toHaveFocus());
    await userEvent.keyboard("{End}{Enter}");
    await expect(onDelete).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
  },
};

export const FilterMenus: Story = {
  name: "Dropdown Menu, filters",
  render: () => {
    const [list, setList] = React.useState("all");
    const [cameras, setCameras] = React.useState(["gate", "lobby"]);
    const toggle = (name: string) => (on: boolean) =>
      setCameras((all) => (on ? [...all, name] : all.filter((camera) => camera !== name)));
    return (
      <div className="flex h-64 gap-60">
        <DropdownMenu defaultOpen modal={false}>
          <DropdownMenuTrigger render={<Button variant="secondary">名單</Button>} />
          <DropdownMenuContent className="w-60 gap-0">
            <DropdownMenuRadioGroup value={list} onValueChange={setList}>
              <DropdownMenuRadioItem value="all">全部</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="block" dot="red" meta={8}>
                黑名單
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="staff" dot="green" meta={126}>
                員工
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary">攝影機（{cameras.length}）</Button>} />
          <DropdownMenuContent className="w-60 gap-0">
            {[
              ["gate", "大門"],
              ["lobby", "大廳"],
              ["parking", "停車場"],
            ].map(([value, label]) => (
              <DropdownMenuCheckboxItem
                key={value}
                checked={cameras.includes(value!)}
                onCheckedChange={toggle(value!)}
              >
                {label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(await screen.findByRole("menuitemradio", { name: /黑名單/ }));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "攝影機（2）" }));
    await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: "停車場" }));
    // Picking several keeps the menu open.
    await expect(screen.getByRole("menuitemcheckbox", { name: "停車場" })).toBeChecked();
    await expect(canvas.getByText("攝影機（3）")).toBeInTheDocument();
  },
};

export const PopoverStory: Story = {
  name: "Popover",
  render: () => (
    <div>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary">快速編輯</Button>} />
        <PopoverContent
          title="快速編輯"
          description="按下「套用」後才會生效。"
          actions={
            <>
              <PopoverClose
                render={
                  <Button variant="ghost" size="sm">
                    取消
                  </Button>
                }
              />
              <PopoverClose render={<Button size="sm">套用</Button>} />
            </>
          }
        >
          <Field label="名稱">
            <Input defaultValue="大門" />
          </Field>
        </PopoverContent>
      </Popover>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "快速編輯" });
    await userEvent.click(button);
    const popover = await screen.findByRole("dialog", { name: "快速編輯" });
    await expect(popover).toHaveAccessibleDescription("按下「套用」後才會生效。");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(button).toHaveFocus());
    await userEvent.click(button);
    await waitFor(async () => expect(await screen.findByRole("dialog")).toBeVisible());
    await expect(screen.getByRole("dialog").offsetWidth).toBe(280);
  },
};

export const SheetStory: Story = {
  name: "Sheet",
  render: () => {
    const [open, setOpen] = React.useState(false);
    const [asking, setAsking] = React.useState(false);
    const [name, setName] = React.useState("");
    const close = () => {
      setAsking(false);
      setOpen(false);
      setName("");
    };
    return (
      <>
        <Sheet open={open} onOpenChange={(next) => (!next && name ? setAsking(true) : setOpen(next))}>
          <SheetTrigger render={<Button>新增人員</Button>} />
          <SheetContent
            title="新增人員"
            subtitle="儲存後立即生效"
            note={name ? undefined : "還有必填欄位未填寫"}
            onSubmit={(event) => {
              event.preventDefault();
              close();
            }}
            footer={
              <>
                <SheetClose render={<Button variant="secondary">取消</Button>} />
                <Button type="submit" disabled={!name}>
                  儲存
                </Button>
              </>
            }
          >
            <Field label="姓名" required>
              <Input value={name} onChange={(event) => setName(event.currentTarget.value)} required />
            </Field>
            {["編號", "部門", "職稱", "電子郵件", "電話", "分機", "備註"].map((label) => (
              <Field key={label} label={label} optional>
                <Input />
              </Field>
            ))}
          </SheetContent>
        </Sheet>
        <AlertDialog
          open={asking}
          onOpenChange={setAsking}
          title="要放棄變更嗎？"
          description="你輸入的內容還沒有儲存。"
          confirmLabel="放棄變更"
          onConfirm={close}
        />
      </>
    );
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "新增人員" });
    await userEvent.click(button);
    const sheet = await screen.findByRole("dialog", { name: "新增人員" });
    const name = within(sheet).getByRole("textbox", { name: /姓名/ });
    await waitFor(() => expect(name).toHaveFocus());
    await userEvent.type(name, "王小明");
    await userEvent.keyboard("{Escape}");
    const question = await screen.findByRole("alertdialog", { name: "要放棄變更嗎？" });
    await userEvent.click(within(question).getByRole("button", { name: "取消" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await expect(name).toHaveValue("王小明");
    await userEvent.click(within(sheet).getByRole("button", { name: "儲存" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
  },
};
