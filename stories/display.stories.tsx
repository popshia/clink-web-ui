import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, spyOn, userEvent, waitFor, within } from "storybook/test";
import {
  CodeBlock,
  NotificationPanel,
  Progress,
  Stat,
  StatCard,
  Stepper,
  Tab,
  TabPanel,
  Tabs,
  TabsList,
  Input,
  UsageCard,
  type Notification,
} from "../src/index.js";
import { Activity, Cpu, HardDrive, TriangleAlert, WifiOff } from "../src/icons.js";

const meta = { title: "Components/Display" } satisfies Meta;
export default meta;
type Story = StoryObj;

export const StatCards: Story = {
  name: "Stat Card",
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="本月新增" value="1,284" meta="較上月增加 12%" icon={<Activity />} href="#events" />
        <StatCard label="離線" value="2" icon={<WifiOff />} tone="danger" />
        <StatCard label="待處理" value="38" icon={<TriangleAlert />} tone="warning" />
        <StatCard label="已完成" value="96%" icon={<Activity />} tone="success" />
      </div>
      <div className="grid max-w-4xl gap-4 md:grid-cols-3">
        <UsageCard label="CPU" value={42} meta="6 核・58°C" icon={<Cpu />} />
        <UsageCard label="儲存空間" value={86} meta="剩下 14%" icon={<HardDrive />} high />
        <UsageCard label="GPU" value={null} icon={<Cpu />} />
      </div>
      <div className="flex gap-8">
        <Stat label="待處理" value="38" />
        <Stat label="今日" value="1,284" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /本月新增/ })).toHaveAttribute("href", "#events");
    await expect(canvas.getByRole("link").offsetHeight).toBe(114);
    await expect(canvas.getByRole("progressbar", { name: "儲存空間" })).toHaveAttribute("aria-valuenow", "86");
    await expect(canvas.getByText("讀取不到數值")).toBeVisible();
  },
};

export const ProgressStory: Story = {
  name: "Progress",
  render: () => (
    <div className="grid max-w-80 gap-4">
      <Progress label="匯入進度" value={60} />
      <Progress label="備份" value={100} tone="success" />
      <Progress label="儲存空間" value={86} tone="warning" />
      <Progress label="授權" value={97} tone="danger" />
      <Progress label="正在檢查" value={null} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "匯入進度" })).toHaveAttribute("aria-valuenow", "60");
    await expect(canvas.getByRole("progressbar", { name: "正在檢查" })).not.toHaveAttribute("aria-valuenow");
  },
};

export const StepperStory: Story = {
  name: "Stepper",
  render: () => {
    const [step, setStep] = React.useState(1);
    return (
      <div className="flex max-w-160 flex-col gap-8">
        <Stepper
          aria-label="新增人員"
          current={step}
          onStepClick={setStep}
          steps={[{ label: "基本資料" }, { label: "權限" }, { label: "確認" }]}
        />
        <Stepper
          aria-label="系統更新"
          direction="vertical"
          className="max-w-80"
          current={1}
          steps={[
            { label: "下載更新", meta: "完成" },
            { label: "安裝新版本", meta: "45%" },
            { label: "重新啟動", meta: "等待中" },
          ]}
        />
        <Stepper
          aria-label="備份"
          direction="vertical"
          className="max-w-80"
          current={1}
          steps={[{ label: "建立備份檔" }, { label: "上傳到備份主機", meta: "失敗", failed: true }]}
        />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const steps = within(canvas.getByRole("list", { name: "新增人員" }));
    await expect(steps.getByText("權限").closest("li")).toHaveAttribute("aria-current", "step");
    await userEvent.click(steps.getByRole("button", { name: /基本資料/ }));
    await expect(steps.getByText("基本資料").closest("li")).toHaveAttribute("aria-current", "step");
    await expect(steps.queryByRole("button")).toBeNull();
  },
};

export const TabsStory: Story = {
  name: "Tabs",
  render: () => (
    <div className="flex max-w-140 flex-col gap-8">
      {(["line", "pill"] as const).map((variant) => (
        <Tabs key={variant} variant={variant} defaultValue="overview">
          <TabsList aria-label={`人員資料 ${variant}`}>
            <Tab value="overview">總覽</Tab>
            <Tab value="members">成員</Tab>
            <Tab value="logs">紀錄</Tab>
            <Tab value="locked" disabled>
              權限
            </Tab>
          </TabsList>
          <TabPanel value="overview" className="type-body-default text-text-secondary">
            這裡放選取頁籤的內容
          </TabPanel>
          <TabPanel value="members">
            <Input aria-label="搜尋成員" placeholder="搜尋成員" />
          </TabPanel>
          <TabPanel value="logs" className="type-body-default text-text-secondary">
            目前沒有紀錄
          </TabPanel>
        </Tabs>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const list = within(canvas.getByRole("tablist", { name: "人員資料 line" }));
    await userEvent.click(list.getByRole("tab", { name: "成員" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "搜尋成員" }), "王");
    list.getByRole("tab", { name: "成員" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(list.getByRole("tab", { name: "紀錄" })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowLeft}");
    // A view keeps what people did in it.
    await expect(canvas.getByRole("textbox", { name: "搜尋成員" })).toHaveValue("王");
  },
};

const onNotification = fn();
const sample: Notification[] = [
  {
    id: "1",
    title: "報表匯出失敗",
    message: "「12 月月報」沒有匯出成功，請再試一次。",
    time: "5 分鐘前",
    action: "重新匯出",
    tone: "danger",
  },
  {
    id: "2",
    title: "備份延遲",
    message: "今天的備份還沒完成，系統會每 30 分鐘重試。",
    time: "12 分鐘前",
    action: "查看備份",
    tone: "danger",
    icon: <WifiOff />,
  },
  {
    id: "3",
    title: "儲存空間剩下 14%",
    message: "系統會先刪除最舊的備份。",
    time: "今天 08:00",
    action: "查看儲存空間",
    tone: "warning",
    read: true,
  },
  {
    id: "4",
    title: "資料清理完成",
    message: "已刪除 90 天以前的紀錄，共 1,240 筆。",
    time: "今天 03:00",
    action: "查看紀錄",
    tone: "success",
    read: true,
  },
];

export const NotificationPanelStory: Story = {
  name: "Notification Panel",
  render: () => {
    const [items, setItems] = React.useState(sample);
    return (
      <div className="flex max-w-140 justify-end gap-2">
        <NotificationPanel
          notifications={items}
          onSelect={onNotification}
          onMarkAllAsRead={() => setItems(items.map((item) => ({ ...item, read: true })))}
          footer="已處理的通知會自動移除。"
        />
        <NotificationPanel notifications={[]} onSelect={onNotification} />
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "通知" }));
    await expect(await screen.findByText("目前沒有通知")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    await userEvent.click(canvas.getByRole("button", { name: "2 則未讀通知" }));
    const panel = await screen.findByRole("dialog", { name: "通知" });
    await userEvent.click(within(panel).getByRole("button", { name: /備份延遲/ }));
    await expect(onNotification).toHaveBeenLastCalledWith(sample[1]);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    await userEvent.click(canvas.getByRole("button", { name: "2 則未讀通知" }));
    const again = await screen.findByRole("dialog", { name: "通知" });
    await waitFor(() => expect(again).toBeVisible());
    await expect(within(again).getAllByRole("listitem")).toHaveLength(4);
  },
};

export const CodeBlockStory: Story = {
  name: "Code Block",
  render: () => (
    <div className="max-w-160">
      <CodeBlock
        language="JSON"
        code={`{
  "id": "ORD-20261211-0045",
  "customer": { "id": "C1001", "name": "王小明" },
  "total": 1284
}`}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    // The test browser does not let a script write to the clipboard.
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await userEvent.click(canvas.getByRole("button", { name: "複製" }));
    await expect(write).toHaveBeenCalledWith(expect.stringContaining("ORD-20261211-0045"));
    write.mockRestore();
    await expect(await canvas.findByRole("button", { name: "已複製" })).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent("已複製");
  },
};
