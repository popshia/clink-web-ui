import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import {
  Button,
  Checkbox,
  CheckboxGroup,
  Field,
  Input,
  PasswordInput,
  Select,
  Switch,
  ToggleGroup,
  ToggleGroupItem,
} from "../src/index.js";
import { Bold, Italic, Search, Underline } from "../src/icons.js";

const meta = { title: "Components/Forms" } satisfies Meta;
export default meta;
type Story = StoryObj;

const locations = [
  { value: "gate", label: "大門" },
  { value: "lobby", label: "大廳" },
  { value: "parking", label: "停車場" },
  { value: "warehouse", label: "倉庫" },
  { value: "office", label: "辦公室" },
  { value: "server", label: "機房", disabled: true },
  { value: "roof", label: "頂樓" },
];

const column = "grid w-80 gap-5";

export const InputField: Story = {
  name: "Input",
  render: () => (
    <div className={column}>
      <Input aria-label="搜尋" placeholder="搜尋姓名或編號" icon={<Search />} />
      <Field label="攝影機名稱" description="顯示在事件與通知中" required>
        <Input placeholder="例如：大門" required />
      </Field>
      <Field label="連線網址" error="網址需以 rtsp:// 開頭">
        <Input defaultValue="http://192.168.1.20" />
      </Field>
      <Field label="備註" optional disabled>
        <Input placeholder="請輸入" />
      </Field>
      <Field label="序號">
        <Input defaultValue="CL-2026-0148" readOnly />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("連線網址");
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription("網址需以 rtsp:// 開頭");
    await expect(canvas.getByLabelText("攝影機名稱")).toHaveAccessibleDescription("顯示在事件與通知中");
    await expect(canvas.getByLabelText("備註")).toBeDisabled();
    await expect(input.offsetHeight).toBe(36);
  },
};

export const Password: Story = {
  render: () => (
    <div className={column}>
      <Field label="密碼">
        <PasswordInput defaultValue="Tx7#pQ2m" />
      </Field>
      <Field label="目前密碼" error="密碼不正確，請再試一次">
        <PasswordInput defaultValue="Tx7#pQ2m" />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("密碼");
    await expect(input).toHaveAttribute("type", "password");
    await userEvent.click(canvas.getAllByRole("button", { name: "顯示密碼" })[0]!);
    await expect(input).toHaveAttribute("type", "text");
    await userEvent.click(canvas.getByRole("button", { name: "隱藏密碼" }));
    await expect(input).toHaveAttribute("type", "password");
  },
};

export const HorizontalField: Story = {
  name: "Field, horizontal",
  render: () => (
    <div className="grid w-140 gap-6">
      <Field layout="horizontal" label="裝置名稱" description="顯示在登入頁與報表">
        <Input defaultValue="總部一樓" />
      </Field>
      <Field layout="horizontal" label="保留天數" description="超過後自動刪除" error="請填 1 到 365">
        <Input defaultValue="0" />
      </Field>
    </div>
  ),
};

export const SelectField: Story = {
  name: "Select",
  render: () => {
    const [value, setValue] = React.useState<string>();
    return (
      <div className={column}>
        <Field label="地點">
          <Select options={locations} value={value ?? null} onValueChange={setValue} />
        </Field>
        <Field label="名單" error="請選擇名單">
          <Select
            options={[
              { value: "vip", label: "貴賓", dot: "violet", meta: 24 },
              { value: "block", label: "黑名單", dot: "red", meta: 8 },
            ]}
            defaultValue="block"
          />
        </Field>
        <Field label="停用" disabled>
          <Select options={locations} />
        </Field>
        <Field label="唯讀">
          <Select options={locations} defaultValue="gate" readOnly />
        </Field>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "地點" });
    await expect(trigger).toHaveTextContent("請選擇");

    // The label moves focus and does not open the list.
    await userEvent.click(canvas.getByText("地點"));
    await expect(trigger).toHaveFocus();
    await expect(screen.queryByRole("listbox")).toBeNull();

    await userEvent.click(trigger);
    const list = await screen.findByRole("listbox");
    await waitFor(() => expect(list).toBeVisible());
    await userEvent.click(screen.getByRole("option", { name: "停車場" }));
    await waitFor(() => expect(trigger).toHaveTextContent("停車場"));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

export const SelectOpen: Story = {
  name: "Select, open",
  render: () => (
    <div className="h-72 w-70">
      <Select aria-label="地點" options={locations} defaultValue="lobby" />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "地點" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const list = await screen.findByRole("listbox");
    await expect(screen.getByRole("option", { name: "大廳" })).toHaveAttribute("aria-selected", "true");
    // The list is as wide as the field.
    await expect(list.parentElement!.offsetWidth).toBe(trigger.offsetWidth);
  },
};

export const Checkboxes: Story = {
  name: "Checkbox",
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <Checkbox label="寄送每日報表" />
      <Checkbox label="顯示信心值" defaultChecked />
      <Checkbox label="部分已選" indeterminate />
      <Checkbox label="停用" disabled />
      <Checkbox label="停用且已選" disabled defaultChecked />
      <div className="flex flex-col gap-1">
        <Checkbox label="我同意使用條款" invalid aria-describedby="terms-error" />
        <span id="terms-error" className="type-caption text-status-danger-text">
          請先同意使用條款
        </span>
      </div>
      <CheckboxGroup
        className="mt-4"
        label="要匯出的欄位"
        selectAll="全選"
        defaultValue={["name", "email"]}
        options={[
          { value: "name", label: "姓名" },
          { value: "email", label: "電子郵件" },
          { value: "phone", label: "電話" },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const report = canvas.getByRole("checkbox", { name: "寄送每日報表" });
    await userEvent.click(canvas.getByText("寄送每日報表"));
    await expect(report).toBeChecked();

    const terms = canvas.getByRole("checkbox", { name: "我同意使用條款" });
    await expect(terms).toBeInvalid();
    await expect(terms).toHaveAccessibleDescription("請先同意使用條款");

    const all = canvas.getByRole("checkbox", { name: "全選" });
    await expect(all).toBePartiallyChecked();
    await userEvent.click(all);
    await expect(canvas.getByRole("checkbox", { name: "電話" })).toBeChecked();
    await expect(all).toBeChecked();
  },
};

export const Switches: Story = {
  name: "Switch",
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <Switch label="啟用推送" />
      <Switch label="顯示系統狀態" defaultChecked />
      <Switch label="停用" disabled />
      <Switch label="停用且開啟" disabled defaultChecked />
    </div>
  ),
  play: async ({ canvas }) => {
    const push = canvas.getByRole("switch", { name: "啟用推送" });
    push.focus();
    await userEvent.keyboard(" ");
    await expect(push).toBeChecked();
  },
};

export const ToggleGroups: Story = {
  name: "Toggle Group",
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup aria-label="檢視方式" defaultValue="list">
        <ToggleGroupItem value="list">列表</ToggleGroupItem>
        <ToggleGroupItem value="card">卡片</ToggleGroupItem>
        <ToggleGroupItem value="map">地圖</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label="時間範圍" size="sm" defaultValue="day">
        <ToggleGroupItem value="day">今天</ToggleGroupItem>
        <ToggleGroupItem value="week">本週</ToggleGroupItem>
        <ToggleGroupItem value="month" disabled>
          本月
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label="文字格式" type="outline" defaultValue={["bold"]}>
        <ToggleGroupItem value="bold" aria-label="粗體">
          <Bold />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="斜體">
          <Italic />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="底線">
          <Underline />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole("button", { name: "列表" });
    const card = canvas.getByRole("button", { name: "卡片" });
    // One option is always on.
    await userEvent.click(list);
    await expect(list).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(card);
    await expect(card).toHaveAttribute("aria-pressed", "true");
    await expect(list).toHaveAttribute("aria-pressed", "false");
    // Outline can have several, or none.
    const bold = canvas.getByRole("button", { name: "粗體" });
    await userEvent.click(canvas.getByRole("button", { name: "斜體" }));
    await expect(bold).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(bold);
    await expect(bold).toHaveAttribute("aria-pressed", "false");
  },
};

export const SignInForm: Story = {
  name: "In a form",
  render: () => {
    const [error, setError] = React.useState<string>();
    const [sent, setSent] = React.useState<string>();
    return (
      <form
        className={column}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setError(data.get("name") ? undefined : "請填寫攝影機名稱");
          setSent(data.get("name") ? JSON.stringify(Object.fromEntries(data)) : undefined);
        }}
      >
        <Field label="攝影機名稱" error={error} name="name">
          <Input />
        </Field>
        <Field label="地點" name="location">
          <Select options={locations} defaultValue="gate" />
        </Field>
        <Checkbox name="active" label="啟用辨識" defaultChecked />
        <Button type="submit">儲存</Button>
        <output className="type-mono-code">{sent}</output>
      </form>
    );
  },
  play: async ({ canvas }) => {
    // A stretched grid cell must not move the checkbox away from the left edge.
    const left = (element: HTMLElement) => Math.round(element.getBoundingClientRect().left);
    await expect(left(canvas.getByRole("checkbox"))).toBe(left(canvas.getByLabelText("攝影機名稱")));
    const save = canvas.getByRole("button", { name: "儲存" });
    await userEvent.click(save);
    await expect(await canvas.findByText("請填寫攝影機名稱")).toBeVisible();
    await userEvent.type(canvas.getByLabelText("攝影機名稱"), "大門");
    await userEvent.click(save);
    await expect(canvas.getByText(/"name":"大門","location":"gate","active":"on"/)).toBeVisible();
  },
};
