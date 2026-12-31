import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  ChoiceCardGroup,
  ColorChoiceGroup,
  Field,
  FilePicker,
  NumberField,
  RadioGroup,
  Slider,
  Questionnaire,
  Textarea,
} from "../src/index.js";
import { FileSpreadsheet } from "../src/icons.js";

const meta = { title: "Components/More form controls" } satisfies Meta;
export default meta;
type Story = StoryObj;

const column = "grid max-w-80 gap-5";

export const TextareaStory: Story = {
  name: "Textarea",
  render: () => (
    <div className={column}>
      <Field label="備註">
        <Textarea placeholder="請輸入備註" limit={20} hint="只有管理員看得到" />
      </Field>
      <Field label="原因" error="請填寫原因">
        <Textarea />
      </Field>
      <Field label="停用" disabled>
        <Textarea defaultValue="不能修改" />
      </Field>
      <Field label="說明">
        <Textarea readOnly defaultValue="只能閱讀" />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const note = canvas.getByLabelText("備註");
    await userEvent.type(note, "這是一段剛好十九個字的備註內容給大家看");
    await expect(note).toBeValid();
    await userEvent.type(note, "超過了");
    // Nothing is cut off. The field shows the error instead.
    await expect(note).toHaveValue("這是一段剛好十九個字的備註內容給大家看超過了");
    await expect(note).toBeInvalid();
    await expect(canvas.getByText("超過 2 個字")).toBeInTheDocument();
    await expect(canvas.getByLabelText("原因")).toBeInvalid();
    await expect(canvas.getByLabelText("停用")).toBeDisabled();
  },
};

const onDays = fn();

export const NumberFieldStory: Story = {
  name: "Number Field",
  render: () => (
    <div className={column}>
      <Field label="保留天數" description="1 到 365，超過天數的資料會自動刪除">
        <NumberField defaultValue={2} min={1} max={365} unit="天" onValueChange={onDays} />
      </Field>
      <Field label="重試次數" error="請輸入 1 到 10">
        <NumberField defaultValue={0} unit="次" />
      </Field>
      <Field label="停用" disabled>
        <NumberField defaultValue={10} unit="天" />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const days = canvas.getByLabelText("保留天數");
    await userEvent.click(canvas.getAllByRole("button", { name: "減少" })[0]!);
    await expect(days).toHaveValue("1");
    await expect(canvas.getAllByRole("button", { name: "減少" })[0]).toBeDisabled();
    await expect(canvas.getAllByRole("button", { name: "增加" })[0]).toBeEnabled();
    await userEvent.click(days);
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    await expect(days).toHaveValue("3");
    await expect(onDays).toHaveBeenLastCalledWith(3);
    await expect(days.closest("[role=group]")).toHaveProperty("offsetHeight", 36);
  },
};

export const RadioGroupStory: Story = {
  name: "Radio Group",
  render: () => (
    <div className="flex flex-col gap-6">
      <RadioGroup
        label="通知方式"
        defaultValue="email"
        options={[
          { value: "email", label: "電子郵件" },
          { value: "sms", label: "簡訊" },
          { value: "none", label: "不通知" },
          { value: "fax", label: "傳真", disabled: true },
        ]}
      />
      <RadioGroup
        label="頻率"
        direction="horizontal"
        defaultValue="day"
        options={[
          { value: "day", label: "每天" },
          { value: "week", label: "每週" },
          { value: "month", label: "每月" },
        ]}
      />
      <RadioGroup
        label="收件人"
        error="請選一個選項"
        options={[
          { value: "me", label: "只有我" },
          { value: "team", label: "整個團隊" },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText("簡訊"));
    await expect(canvas.getByRole("radio", { name: "簡訊" })).toBeChecked();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("radio", { name: "不通知" })).toBeChecked();
    await expect(canvas.getByRole("radiogroup", { name: "頻率" })).toBeVisible();
    const people = canvas.getByRole("radiogroup", { name: "收件人" });
    await expect(people).toBeInvalid();
    await expect(people).toHaveAccessibleDescription("請選一個選項");
  },
};

export const ChoiceCards: Story = {
  name: "Choice Card",
  render: () => (
    <div className="flex max-w-140 flex-col gap-6">
      <ChoiceCardGroup
        label="角色"
        defaultValue="viewer"
        options={[
          { value: "admin", label: "系統管理員", description: "可以修改所有設定，並管理其他人的帳號與權限。" },
          { value: "viewer", label: "檢視者", description: "只能查看。" },
          { value: "editor", label: "編輯者", description: "可以新增與修改資料。" },
          { value: "owner", label: "擁有者", description: "只能有一位。", disabled: true },
        ]}
      />
      <ChoiceCardGroup
        label="方案"
        error="請選一個方案"
        options={[
          { value: "month", label: "每月付款", description: "隨時可以取消。" },
          { value: "year", label: "每年付款", description: "一次付一整年，比較便宜。" },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const cards = within(canvas.getByRole("radiogroup", { name: "角色" })).getAllByRole("radio").map((radio) => radio.closest("label")!);
    const sizes = new Set(cards.map((card) => `${card.offsetWidth}x${card.offsetHeight}`));
    await expect(sizes.size).toBe(1);
    await userEvent.click(canvas.getByText("可以新增與修改資料。"));
    await expect(canvas.getByRole("radio", { name: /編輯者/ })).toBeChecked();
    // Picking a card must not change its size.
    await expect(new Set(cards.map((card) => `${card.offsetWidth}x${card.offsetHeight}`))).toEqual(sizes);
    await expect(canvas.getByRole("radiogroup", { name: "方案" })).toHaveAccessibleDescription("請選一個方案");
  },
};

export const ColorChoices: Story = {
  name: "Color Choice",
  render: () => (
    <div className="flex flex-col gap-6">
      <ColorChoiceGroup
        label="標籤顏色"
        defaultValue="violet"
        options={[
          { value: "violet", label: "紫色" },
          { value: "blue", label: "藍色" },
          { value: "teal", label: "青色" },
          { value: "amber", label: "橘色" },
        ]}
      />
      <ColorChoiceGroup
        disabled
        label="停用"
        defaultValue="green"
        options={[
          { value: "green", label: "綠色" },
          { value: "red", label: "紅色" },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "綠色" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(canvas.getByText("藍色"));
    await expect(canvas.getByRole("radio", { name: "藍色" })).toBeChecked();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("radio", { name: "青色" })).toBeChecked();
  },
};

const onCommit = fn();

export const SliderStory: Story = {
  name: "Slider",
  render: () => (
    <div className={column}>
      <Slider
        label="信心值門檻"
        defaultValue={0.62}
        min={0}
        max={1}
        step={0.01}
        format={{ minimumFractionDigits: 2 }}
        onValueCommitted={onCommit}
      />
      <Slider label="音量" defaultValue={40} disabled />
    </div>
  ),
  play: async ({ canvas }) => {
    const slider = canvas.getByRole("slider", { name: "信心值門檻" });
    slider.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(slider).toHaveValue("0.63");
    await userEvent.keyboard("{PageDown}");
    await expect(slider).toHaveValue("0.53");
    await expect(canvas.getAllByText("0.53")[0]).toBeVisible();
    await expect(onCommit).toHaveBeenLastCalledWith(0.53);
    await expect(canvas.getByRole("slider", { name: "音量" })).toBeDisabled();
  },
};

export const FilePickerStory: Story = {
  name: "File Picker",
  render: () => {
    const [file, setFile] = React.useState<File | null>(null);
    const [error, setError] = React.useState<string>();
    const shared = { accept: ".pdf,.csv", icon: <FileSpreadsheet />, onFileSelect: () => {} };
    return (
      <div className="grid max-w-108 gap-5">
        <Field label="名單檔案" error={error}>
          <FilePicker
            {...shared}
            file={file}
            onFileSelect={(next) => {
              setError(undefined);
              setFile(next);
            }}
            onFileReject={() => setError("只接受 PDF 或 CSV")}
            hint="PDF 或 CSV，每個檔案 20 MB 以內"
          />
        </Field>
        <FilePicker {...shared} aria-label="上傳中" file={{ name: "2026-12-report.pdf" }} status="uploading" onCancel={() => {}} />
        <FilePicker {...shared} aria-label="完成" file={{ name: "2026-12-report.pdf", size: 2516582 }} />
        <FilePicker
          {...shared}
          aria-label="失敗"
          file={{ name: "2026-12-report.pdf" }}
          status="error"
          statusText="檔案讀取失敗，請重新選擇"
        />
        <FilePicker {...shared} disabled aria-label="停用" file={null} hint="上傳完成後才能再選一個檔案" />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("名單檔案");
    const area = input.closest("label")!;
    const drop = (file: File) => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      area.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer }));
    };
    drop(new File(["x"], "photo.png", { type: "image/png" }));
    await expect(await canvas.findByText("只接受 PDF 或 CSV")).toBeVisible();
    await userEvent.upload(input, new File(["a,b"], "people.csv", { type: "text/csv" }));
    await expect(await canvas.findByText("people.csv")).toBeVisible();
    await expect(canvas.getByText("3 B・上傳完成")).toBeVisible();
    await waitFor(() => expect(canvas.queryByText("只接受 PDF 或 CSV")).toBeNull());
    await expect(canvas.getByText("2.4 MB・上傳完成")).toBeVisible();
  },
};

const onComplete = fn();
export const QuestionnaireStory: Story = {
  name: "Questionnaire",
  render: () => (
    <Questionnaire
      className="max-w-120"
      onComplete={onComplete}
      questions={[
        {
          id: "reader",
          title: "這份報表要給誰看？",
          hint: "選一個最接近的答案。",
          options: [
            { value: "manager", label: "主管" },
            { value: "team", label: "團隊成員" },
            { value: "client", label: "外部客戶" },
          ],
        },
        {
          id: "content",
          title: "報表要包含哪些內容？",
          hint: "可以選多個。",
          type: "multiple",
          options: [
            { value: "count", label: "每週數量" },
            { value: "issues", label: "異常清單" },
            { value: "compare", label: "與上月比較" },
          ],
        },
        {
          id: "note",
          title: "還有什麼需要注意的嗎？",
          hint: "用一兩句話說明，也可以略過。",
          type: "text",
          placeholder: "例如：只看上班時間",
          limit: 200,
        },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    onComplete.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "下一題" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("請選一個答案再繼續");
    await expect(canvas.getByRole("radio", { name: "主管" })).toHaveFocus();
    // Letters pick an answer, Enter goes on.
    await userEvent.keyboard("b");
    await expect(canvas.getByRole("radio", { name: "團隊成員" })).toBeChecked();
    await expect(canvas.queryByRole("alert")).toBeNull();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("第 2 題，共 3 題")).toBeVisible();
    await waitFor(() => expect(canvas.getByText("報表要包含哪些內容？")).toHaveFocus());
    await userEvent.keyboard("ca");
    await expect(canvas.getAllByRole("checkbox", { checked: true })).toHaveLength(2);
    // Going back keeps the answer.
    await userEvent.click(canvas.getByRole("button", { name: "上一題" }));
    await expect(canvas.getByRole("radio", { name: "團隊成員" })).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "下一題" }));
    await userEvent.click(canvas.getByRole("button", { name: "下一題" }));
    await expect(canvas.getByRole("textbox", { name: "還有什麼需要注意的嗎？" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "略過" }));
    await expect(onComplete).toHaveBeenCalledExactlyOnceWith({ reader: "team", content: ["count", "compare"] });
  },
};
