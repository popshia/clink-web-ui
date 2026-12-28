import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import {
  Button,
  ButtonGroup,
  ButtonGroupItem,
  Field,
  IconButton,
  Input,
  InputGroup,
  InputOTP,
  Label,
  NativeSelect,
  PasswordInput,
  PasswordRule,
  Toggle,
} from "../src/index.js";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  Copy,
  Italic,
  Search,
  Star,
  Underline,
} from "../src/icons.js";

const meta = { title: "Components/Actions and fields" } satisfies Meta;
export default meta;
type Story = StoryObj;

export const ButtonGroupStory: Story = {
  name: "Button Group",
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <ButtonGroup aria-label="檢視">
        <ButtonGroupItem>上一筆</ButtonGroupItem>
        <ButtonGroupItem>編輯</ButtonGroupItem>
        <ButtonGroupItem>下一筆</ButtonGroupItem>
      </ButtonGroup>
      <ButtonGroup aria-label="對齊文字">
        <ButtonGroupItem label="靠左">
          <AlignLeft />
        </ButtonGroupItem>
        <ButtonGroupItem label="置中">
          <AlignCenter />
        </ButtonGroupItem>
        <ButtonGroupItem label="靠右">
          <AlignRight />
        </ButtonGroupItem>
      </ButtonGroup>
      <ButtonGroup aria-label="匯出">
        <ButtonGroupItem>匯出</ButtonGroupItem>
        <ButtonGroupItem label="其他格式">
          <ChevronDown />
        </ButtonGroupItem>
      </ButtonGroup>
      <ButtonGroup aria-label="順序" direction="vertical">
        <ButtonGroupItem>移到最前</ButtonGroupItem>
        <ButtonGroupItem disabled>移到最後</ButtonGroupItem>
      </ButtonGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "對齊文字" })).toBeVisible();
    const button = canvas.getByRole("button", { name: "靠左" });
    await expect(button.offsetHeight).toBe(36);
    // Neighbors share one line.
    const [first, second] = [canvas.getByRole("button", { name: "上一筆" }), canvas.getByRole("button", { name: "編輯" })];
    await expect(second.getBoundingClientRect().left - first.getBoundingClientRect().right).toBeCloseTo(1);
  },
};

export const ToggleStory: Story = {
  name: "Toggle",
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      <div className="flex gap-1">
        <Toggle label="粗體" icon={<Bold />} defaultPressed />
        <Toggle label="斜體" icon={<Italic />} />
        <Toggle label="底線" icon={<Underline />} disabled />
      </div>
      <Toggle label="加入最愛" icon={<Star />} variant="outline" showLabel />
      <Toggle label="只看未讀" variant="outline" size="sm" showLabel defaultPressed />
    </div>
  ),
  play: async ({ canvas }) => {
    const italic = canvas.getByRole("button", { name: "斜體" });
    await expect(italic).toHaveAttribute("aria-pressed", "false");
    italic.focus();
    await userEvent.keyboard(" ");
    await expect(italic).toHaveAttribute("aria-pressed", "true");
  },
};

const onInput = fn();
export const InputGroupStory: Story = {
  name: "Input Group",
  render: () => (
    <div className="grid max-w-3xl gap-5 md:grid-cols-2">
      <Field label="網址" description="開頭不用輸入。">
        <InputGroup prefix="https://" placeholder="example.com" onValueChange={onInput} />
      </Field>
      <Field label="保留容量" error="最多 500 GB">
        <InputGroup suffix="GB" defaultValue="800" inputMode="numeric" />
      </Field>
      <Field label="金鑰">
        <InputGroup
          readOnly
          defaultValue="key-0000-0000"
          action={
            <IconButton size="sm" label="複製金鑰">
              <Copy />
            </IconButton>
          }
        />
      </Field>
      <Field label="月費" disabled>
        <InputGroup prefix="NT$" suffix="元" defaultValue="1,200" />
      </Field>
      <InputGroup aria-label="搜尋" icon={<Search />} placeholder="搜尋" shortcut="Ctrl+K" />
      <InputGroup aria-label="折扣" suffix="%" defaultValue="15" invalid />
    </div>
  ),
  play: async ({ canvas }) => {
    const url = canvas.getByRole("textbox", { name: "網址" });
    await expect(url).toHaveAccessibleDescription(/https:\/\/.*開頭不用輸入/);
    await userEvent.type(url, "a.b");
    await expect(onInput).toHaveBeenLastCalledWith("a.b", expect.anything());
    await expect(canvas.getByRole("textbox", { name: "保留容量" })).toBeInvalid();
    await expect(canvas.getByRole("textbox", { name: "月費" })).toBeDisabled();
    await expect(canvas.getByRole("textbox", { name: "折扣" })).toBeInvalid();
    // A click on the fixed part goes to the field.
    await expect(url.closest("div.overflow-hidden")!.getBoundingClientRect().height).toBe(36);
  },
};

const onComplete = fn();
export const InputOTPStory: Story = {
  name: "Input OTP",
  render: () => (
    <div className="flex flex-col gap-6">
      <Field label="驗證碼" description="已寄到你的電子郵件。">
        <InputOTP onValueComplete={onComplete} />
      </Field>
      <Field label="備用驗證碼" error="驗證碼不正確，請再試一次。">
        <InputOTP defaultValue="482913" />
      </Field>
      <InputOTP aria-label="四位數密碼" length={4} />
      <InputOTP aria-label="停用的驗證碼" disabled defaultValue="1234" length={4} />
    </div>
  ),
  play: async ({ canvas }) => {
    const first = canvas.getByRole("textbox", { name: "驗證碼" });
    await userEvent.click(first);
    await userEvent.keyboard("12");
    await userEvent.keyboard("{Backspace}");
    await userEvent.keyboard("23456");
    await expect(onComplete).toHaveBeenCalledTimes(1);
    await expect(onComplete).toHaveBeenLastCalledWith("123456");
    await expect(canvas.getByRole("textbox", { name: "備用驗證碼" })).toBeInvalid();
    await expect(canvas.getByRole("group", { name: "四位數密碼" })).toBeVisible();
  },
};

const onPick = fn();
export const NativeSelectStory: Story = {
  name: "Native Select",
  render: () => {
    const units = [
      { value: "day", label: "每天" },
      { value: "week", label: "每週" },
      { value: "month", label: "每月", disabled: true },
    ];
    return (
      <div className="grid max-w-3xl gap-5 md:grid-cols-2">
        <Field label="頻率">
          <NativeSelect options={units} placeholder="請選擇頻率" onValueChange={onPick} />
        </Field>
        <Field label="備份頻率" error="請選擇備份頻率">
          <NativeSelect options={units} placeholder="請選擇" />
        </Field>
        <NativeSelect aria-label="停用的頻率" options={units} defaultValue="week" disabled />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "頻率" });
    await userEvent.selectOptions(select, "week");
    await expect(select).toHaveValue("week");
    await expect(onPick).toHaveBeenLastCalledWith("week");
    await expect(select.offsetHeight).toBe(36);
    await expect(canvas.getByRole("combobox", { name: "備份頻率" })).toBeInvalid();
  },
};

export const LabelStory: Story = {
  name: "Label",
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <Label>姓名</Label>
      <Label required>電子郵件</Label>
      <Label optional>備註</Label>
      <Label invalid required>
        密碼
      </Label>
      <span className="flex items-center gap-3">
        <Label disabled htmlFor="label-account" className="shrink-0">
          帳號
        </Label>
        <Input id="label-account" disabled defaultValue="chen" />
      </span>
      <Button size="sm" variant="ghost">
        在 Field 裡不需要另外使用 Label
      </Button>
    </div>
  ),
};

export const PasswordRuleStory: Story = {
  name: "Password Rule",
  render: function PasswordRules() {
    const [password, setPassword] = React.useState("");
    const [left, setLeft] = React.useState(false);
    const rules = [
      ["至少 8 個字", password.length >= 8],
      ["包含英文字母", /[a-z]/i.test(password)],
      ["包含數字", /\d/.test(password)],
    ] as const;
    return (
      <div className="flex max-w-80 flex-col gap-2">
        <Field label="新密碼">
          <PasswordInput value={password} onValueChange={setPassword} onBlur={() => setLeft(true)} autoComplete="new-password" />
        </Field>
        <ul className="flex flex-col gap-1">
          {rules.map(([text, met]) => (
            <PasswordRule key={text} state={met ? "met" : left ? "not-met" : "default"}>
              {text}
            </PasswordRule>
          ))}
        </ul>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("新密碼");
    await userEvent.type(field, "clink");
    await expect(canvas.getAllByRole("listitem")[0]).toHaveTextContent(/^至少 8 個字$/);
    // What is missing turns red only after people leave the field.
    await userEvent.tab();
    await expect(canvas.getAllByRole("listitem").map((rule) => rule.textContent)).toEqual([
      "不符合：至少 8 個字",
      "符合：包含英文字母",
      "不符合：包含數字",
    ]);
    await userEvent.type(field, "2026");
    await expect(canvas.getAllByRole("listitem").map((rule) => rule.textContent)).toEqual([
      "符合：至少 8 個字",
      "符合：包含英文字母",
      "符合：包含數字",
    ]);
  },
};
