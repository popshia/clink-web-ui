import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  Accordion,
  AccordionItem,
  AspectRatio,
  Avatar,
  Badge,
  Button,
  Card,
  Carousel,
  Collapsible,
  DescriptionList,
  Empty,
  IconButton,
  Item,
  ItemGroup,
  Kbd,
  ListCard,
  ListRow,
  Resizable,
  ScrollArea,
  Separator,
  Skeleton,
  SkeletonGroup,
  Status,
  Switch,
} from "../src/index.js";
import { Bell, Camera, Ellipsis, FileText, Image, Lock, Mail, Search } from "../src/icons.js";

const meta = { title: "Components/Content" } satisfies Meta;
export default meta;
type Story = StoryObj;

export const CardStory: Story = {
  name: "Card",
  render: () => (
    <div className="grid max-w-4xl gap-4 md:grid-cols-3">
      <Card
        title="每週報表"
        description="每週一早上寄出"
        menu={
          <IconButton size="sm" label="報表動作">
            <Ellipsis />
          </IconButton>
        }
        footer={
          <>
            <Button size="sm" variant="secondary">
              編輯
            </Button>
            <Button size="sm">立即寄出</Button>
          </>
        }
      >
        <p className="type-body-default text-text-secondary">寄給 12 位成員，內容是上週的數量和狀態。</p>
      </Card>
      <Card title="使用說明" description="從這裡開始" href="#guide" variant="raised">
        <p className="type-body-default text-text-secondary">整張卡片都可以點。</p>
      </Card>
      <Card title="目前方案" variant="muted" selected>
        <p className="type-body-default text-text-secondary">標準版，2027 年 3 月到期。</p>
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "每週報表" })).toBeVisible();
    const link = canvas.getByRole("link", { name: /使用說明/ });
    await expect(link).toHaveAttribute("href", "#guide");
    // A click anywhere on the card reaches the link.
    const text = canvas.getByText("整張卡片都可以點。").getBoundingClientRect();
    await expect(document.elementFromPoint(text.x + 5, text.y + 5)?.closest("a")).toBe(link);
    // The menu of the first card stays reachable.
    const menu = canvas.getByRole("button", { name: "報表動作" }).getBoundingClientRect();
    await expect(document.elementFromPoint(menu.x + 10, menu.y + 10)?.closest("button")).toBe(
      canvas.getByRole("button", { name: "報表動作" }),
    );
  },
};

export const ItemStory: Story = {
  name: "Item",
  render: () => (
    <div className="grid max-w-3xl gap-6 md:grid-cols-2">
      <ItemGroup aria-label="通知方式">
        <Item
          icon={<Mail />}
          title="電子郵件"
          description="每天早上九點寄出"
          actions={
            <Button size="sm" variant="secondary">
              編輯
            </Button>
          }
        />
        <Item icon={<Bell />} title="站內通知" description="立即顯示" actions={<Switch aria-label="站內通知" defaultChecked />} />
      </ItemGroup>
      <div className="flex flex-col gap-3">
        <Item
          variant="outline"
          media={<Avatar name="陳怡君" />}
          title="陳怡君"
          description="編輯者"
          href="#members/2"
        />
        <Item variant="muted" size="sm" icon={<FileText />} title="使用手冊" description="PDF，2.4 MB" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
    await expect(canvas.getByRole("link", { name: /陳怡君/ })).toHaveAttribute("href", "#members/2");
  },
};

export const ListRowStory: Story = {
  name: "List Row and List Card",
  render: () => {
    const [selected, setSelected] = React.useState("a");
    const [expanded, setExpanded] = React.useState(true);
    return (
      <div className="flex flex-wrap items-start gap-8">
        <div className="flex w-72 flex-col gap-1">
          <ListRow
            label="訪客"
            description="前台登記的人"
            dot="blue"
            icon={<Bell />}
            count={24}
            selected={selected === "a"}
            onClick={() => setSelected("a")}
          />
          <ListRow label="員工" dot="green" count={318} expanded={expanded} onClick={() => setExpanded(!expanded)} />
          {expanded && (
            <ListRow label="早班" count={96} nested selected={selected === "b"} onClick={() => setSelected("b")} />
          )}
        </div>
        <div className="flex w-90 flex-col gap-3">
          <ListCard
            title="一樓大廳"
            description="每 5 分鐘檢查一次"
            icon={<Camera />}
            control={<Switch aria-label="一樓大廳" defaultChecked />}
            status={<Status type="online">正常</Status>}
            href="#lobby"
            selected
          />
          <ListCard
            title="停車場"
            description="每 5 分鐘檢查一次"
            icon={<Camera />}
            control={<Switch aria-label="停車場" />}
            status={<Status type="disabled">已停用</Status>}
            href="#parking"
          />
        </div>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const parent = canvas.getByRole("button", { name: /員工/ });
    await expect(parent).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(canvas.getByRole("button", { name: /早班/ }));
    await userEvent.click(parent);
    await expect(canvas.queryByRole("button", { name: /早班/ })).toBeNull();
    // The switch works without opening the card.
    const toggle = canvas.getByRole("switch", { name: "停車場" });
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(location.hash).not.toBe("#parking");
  },
};

export const DescriptionListStory: Story = {
  name: "Description List",
  render: () => (
    <div className="flex max-w-3xl flex-col gap-8">
      <DescriptionList
        items={[
          { label: "姓名", value: "陳怡君" },
          { label: "角色", value: <Badge color="blue">編輯者</Badge> },
          { label: "電話" },
          {
            label: "密碼",
            value: "2026/12/01 更新",
            action: (
              <Button size="sm" variant="ghost">
                重設密碼
              </Button>
            ),
          },
        ]}
      />
      <DescriptionList
        layout="columns"
        items={[
          { label: "名稱", value: "一樓大廳" },
          { label: "狀態", value: <Status type="online">已連線</Status> },
          { label: "型號", value: "A200" },
          { label: "解析度", value: "1920 × 1080" },
          { label: "安裝日期", value: "2026/03/14" },
          { label: "備註" },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("term")[0]).toHaveTextContent("姓名");
    await expect(canvas.getAllByText("沒有資料", { exact: false }).length).toBe(2);
  },
};

export const EmptyStory: Story = {
  name: "Empty",
  render: () => (
    <div className="grid max-w-3xl gap-4 md:grid-cols-2">
      <Empty
        icon={<Search />}
        title="找不到符合「火星」的成員"
        description="試試其他關鍵字，或清除篩選條件。"
        action={
          <Button size="sm" variant="secondary">
            清除篩選
          </Button>
        }
      />
      <Empty icon={<Lock />} title="你沒有權限查看這一頁" description="需要的話，請聯絡管理員。" />
    </div>
  ),
};

export const SkeletonStory: Story = {
  name: "Skeleton",
  render: () => (
    <SkeletonGroup className="grid max-w-3xl gap-6 md:grid-cols-2">
      <div className="flex items-center gap-3">
        <Skeleton type="avatar" />
        <Skeleton />
      </div>
      <Skeleton type="card" />
      <Skeleton type="image" />
      <Skeleton type="table-row" />
    </SkeletonGroup>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("載入中");
  },
};

export const KbdStory: Story = {
  name: "Kbd and Separator",
  render: () => (
    <div className="flex max-w-80 flex-col gap-5">
      <div className="flex items-center gap-4">
        <Kbd keys="Esc" />
        <Kbd keys="Ctrl+K" />
        <Kbd keys="Ctrl+Shift+P" size="sm" />
      </div>
      <Separator />
      <Separator label="或" />
      <div className="flex h-5 items-center gap-3 type-body-small text-text-secondary">
        <span>12 筆</span>
        <Separator direction="vertical" />
        <span>已更新</span>
      </div>
    </div>
  ),
};

export const AspectRatioStory: Story = {
  name: "Aspect Ratio",
  render: () => (
    <div className="grid max-w-2xl grid-cols-3 items-start gap-4">
      {(["16:9", "4:3", "1:1"] as const).map((ratio) => (
        <AspectRatio key={ratio} ratio={ratio}>
          <div className="flex size-full flex-col items-center justify-center gap-1 bg-bg-subtle type-caption text-text-secondary">
            <Image aria-hidden className="size-icon-md" />
            {ratio}
          </div>
        </AspectRatio>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByText("16:9").getBoundingClientRect();
    await expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
  },
};

const answers = [
  { value: "export", title: "可以匯出哪些格式？", text: "CSV 和 Excel。一次最多十萬筆。" },
  { value: "delete", title: "刪除的資料可以找回來嗎？", text: "三十天內可以從垃圾桶還原。" },
  { value: "invite", title: "怎麼邀請新成員？", text: "在成員頁按「新增成員」，輸入對方的電子郵件。" },
];

export const AccordionStory: Story = {
  name: "Accordion",
  render: () => (
    <div className="grid max-w-4xl items-start gap-8 md:grid-cols-2">
      {(["plain", "bordered"] as const).map((variant) => (
        <Accordion key={variant} variant={variant} defaultValue={[variant === "plain" ? "export" : "invite"]}>
          {answers.map(({ value, title, text }) => (
            <AccordionItem key={value} value={value} title={title}>
              {text}
            </AccordionItem>
          ))}
        </Accordion>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const first = canvas.getAllByRole("button", { name: "可以匯出哪些格式？" })[0]!;
    const second = canvas.getAllByRole("button", { name: "刪除的資料可以找回來嗎？" })[0]!;
    await expect(first).toHaveAttribute("aria-expanded", "true");
    second.focus();
    await userEvent.keyboard("{Enter}");
    await expect(second).toHaveAttribute("aria-expanded", "true");
    await expect(first).toHaveAttribute("aria-expanded", "true");
    await expect(await canvas.findByText("三十天內可以從垃圾桶還原。")).toBeVisible();
  },
};

const onOpenChange = fn();
export const CollapsibleStory: Story = {
  name: "Collapsible",
  render: () => (
    <Collapsible
      className="max-w-100"
      title="版本紀錄"
      onOpenChange={onOpenChange}
      preview={<Item variant="outline" size="sm" title="2.4.0" description="2026/12/18" />}
    >
      <div className="flex flex-col gap-2">
        <Item variant="outline" size="sm" title="2.3.1" description="2026/11/30" />
        <Item variant="outline" size="sm" title="2.3.0" description="2026/11/02" />
      </div>
    </Collapsible>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("2.4.0")).toBeVisible();
    await expect(canvas.queryByText("2.3.1")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /版本紀錄/ }));
    await expect(await canvas.findByText("2.3.1")).toBeVisible();
    await expect(onOpenChange).toHaveBeenLastCalledWith(true);
  },
};

export const ScrollAreaStory: Story = {
  name: "Scroll Area",
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <ScrollArea aria-label="更新紀錄" className="h-45 w-70" contentClassName="p-4">
        <ul className="flex flex-col gap-2 type-body-default text-text-primary">
          {Array.from({ length: 20 }, (_, index) => (
            <li key={index}>更新紀錄 {index + 1}</li>
          ))}
        </ul>
      </ScrollArea>
      <ScrollArea aria-label="圖片" scrollbar="horizontal" className="w-70" contentClassName="flex gap-3 p-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex size-20 shrink-0 items-center justify-center rounded-md bg-bg-subtle type-caption text-text-secondary">
            {index + 1}
          </div>
        ))}
      </ScrollArea>
    </div>
  ),
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", { name: "更新紀錄" });
    await expect(region).toHaveAttribute("tabindex", "0");
    await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
  },
};

const onSizeChange = fn();
export const ResizableStory: Story = {
  name: "Resizable",
  render: () => (
    <div className="flex max-w-3xl flex-col gap-4">
      <Resizable label="清單寬度" defaultSize={35} min={25} max={70} onSizeChange={onSizeChange} className="h-48">
        <div className="p-4 type-body-default">清單</div>
        <div className="p-4 type-body-default">內容</div>
      </Resizable>
      <Resizable label="編輯區高度" direction="vertical" defaultSize={60} className="h-48">
        <div className="p-4 type-body-default">編輯區</div>
        <div className="p-4 type-body-default">結果</div>
      </Resizable>
    </div>
  ),
  play: async ({ canvas }) => {
    const handle = canvas.getByRole("separator", { name: "清單寬度" });
    handle.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(handle).toHaveAttribute("aria-valuenow", "40");
    await userEvent.keyboard("{Home}{ArrowLeft}");
    await expect(handle).toHaveAttribute("aria-valuenow", "25");
    await userEvent.keyboard("{End}");
    await expect(onSizeChange).toHaveBeenLastCalledWith(70);
    await userEvent.dblClick(handle);
    await expect(handle).toHaveAttribute("aria-valuenow", "35");
    await expect(within(document.body).getByRole("separator", { name: "編輯區高度" })).toHaveAttribute(
      "aria-orientation",
      "horizontal",
    );
  },
};

const onIndexChange = fn();
export const CarouselStory: Story = {
  name: "Carousel",
  render: () => (
    <div className="grid max-w-5xl gap-8 md:grid-cols-2">
      {[1, 3].map((perView) => (
        <Carousel
          key={perView}
          aria-label={perView === 1 ? "辦公室照片" : "產品照片"}
          perView={perView}
          onIndexChange={perView === 1 ? onIndexChange : undefined}
        >
          {Array.from({ length: perView === 1 ? 4 : 6 }, (_, index) => (
            <div key={index} className="flex h-45 flex-col items-center justify-center gap-2 bg-accent-subtle">
              <Image aria-hidden className="size-icon-lg text-icon-secondary" />
              <span className="type-caption text-text-secondary">照片 {index + 1}</span>
            </div>
          ))}
        </Carousel>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    onIndexChange.mockClear();
    const photos = within(canvas.getByRole("region", { name: "辦公室照片" }));
    const [back, next] = [photos.getByRole("button", { name: "上一張" }), photos.getByRole("button", { name: "下一張" })];
    await expect(back).toBeDisabled();
    await userEvent.click(next);
    await waitFor(() => expect(photos.getByRole("status")).toHaveTextContent("第 2 張，共 4 張"));
    await userEvent.click(photos.getByRole("button", { name: "第 4 張，共 4 張" }));
    await waitFor(() => expect(next).toBeDisabled());
    await expect(onIndexChange).toHaveBeenLastCalledWith(3);
    await expect(back).toBeEnabled();
  },
};
