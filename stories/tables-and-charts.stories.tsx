import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  Avatar,
  BarChart,
  Button,
  DataTable,
  DonutChart,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  HorizontalBarChart,
  IconButton,
  Input,
  LineChart,
  Select,
  Status,
  type DataTableColumn,
  type DataTableSort,
} from "../src/index.js";
import { Download, EllipsisVertical, Pencil, Plus, Search, Trash2 } from "../src/icons.js";

const meta = { title: "Components/Data Table and charts" } satisfies Meta;
export default meta;
type Story = StoryObj;

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  files: number;
  active: boolean;
}

const names = ["王小明", "陳怡君", "林志豪", "張雅婷", "李家豪", "黃淑芬", "吳俊傑", "蔡佩珊", "劉建宏", "許雅雯", "鄭文傑", "謝欣怡"];
const roles = ["管理員", "編輯者", "檢視者"];
const members: Member[] = names.map((name, index) => ({
  id: String(index + 1),
  name,
  email: `member${index + 1}@example.com`,
  role: roles[index % 3]!,
  files: (index * 37) % 101,
  active: index % 4 !== 2,
}));

const columns: DataTableColumn<Member>[] = [
  {
    key: "name",
    header: "姓名",
    sortValue: (member) => member.name,
    cell: (member) => (
      <span className="inline-flex items-center gap-2 type-body-default-strong">
        <Avatar name={member.name} size="sm" />
        {member.name}
      </span>
    ),
  },
  { key: "email", header: "電子郵件", cell: (member) => member.email, width: 220, truncate: true },
  { key: "role", header: "角色", cell: (member) => member.role, width: 120 },
  { key: "files", header: "檔案", align: "end", sortValue: (member) => member.files, cell: (member) => member.files },
  {
    key: "status",
    header: "狀態",
    cell: (member) => <Status type={member.active ? "online" : "disabled"}>{member.active ? "啟用中" : "已停用"}</Status>,
  },
];

const shared = {
  label: "成員",
  columns,
  rowKey: (member: Member) => member.id,
  rowName: (member: Member) => member.name,
};

const onDelete = fn();
const onRetry = fn();
export const DataTableStory: Story = {
  name: "Data Table",
  render: () => {
    const [query, setQuery] = React.useState("");
    const [role, setRole] = React.useState("all");
    const rows = members.filter(
      (member) =>
        (role === "all" || member.role === role) && (member.name.includes(query) || member.email.includes(query)),
    );
    return (
      <DataTable
        {...shared}
        rows={rows}
        pageSize={5}
        defaultSort={{ key: "files", direction: "desc" }}
        toolbar={
          <>
            <Input
              icon={<Search />}
              aria-label="搜尋成員"
              placeholder="搜尋姓名或電子郵件"
              value={query}
              onValueChange={setQuery}
              className="w-65"
            />
            <Select
              aria-label="角色"
              className="w-32"
              value={role}
              onValueChange={setRole}
              options={[{ value: "all", label: "所有角色" }, ...roles.map((value) => ({ value, label: value }))]}
            />
          </>
        }
        actions={
          <>
            <Button variant="secondary" icon={<Download />}>
              匯出
            </Button>
            <Button icon={<Plus />}>新增成員</Button>
          </>
        }
        bulkActions={(selected) => (
          <>
            <Button size="sm" variant="secondary" icon={<Plus />}>
              加入分類
            </Button>
            <Button size="sm" variant="danger-soft" icon={<Trash2 />} onClick={() => onDelete(selected)}>
              刪除
            </Button>
          </>
        )}
        rowActions={(member) => (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <IconButton size="sm" label={`${member.name}的動作`}>
                  <EllipsisVertical />
                </IconButton>
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem icon={<Pencil />}>編輯</DropdownMenuItem>
              <DropdownMenuItem icon={<Trash2 />} danger>
                刪除
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        empty={{ title: `找不到符合「${query}」的成員`, description: "試試其他關鍵字，或清除篩選條件。" }}
      />
    );
  },
  play: async ({ canvas }) => {
    onDelete.mockClear();
    const bodyRows = () => canvas.getAllByRole("row").slice(1);
    const cell = (row: number, column: number) => within(bodyRows()[row]!).getAllByRole("cell")[column]!;
    await expect(canvas.getByRole("columnheader", { name: "檔案" })).toHaveAttribute("aria-sort", "descending");
    const counts = () => bodyRows().map((_, index) => Number(cell(index, 4).textContent));
    await expect(counts()).toEqual([...counts()].sort((a, b) => b - a));
    const sort = canvas.getByRole("button", { name: "檔案" });
    await userEvent.click(sort);
    await expect(counts()).toEqual([...counts()].sort((a, b) => a - b));

    // The header selects the rows of this page, and they stay selected on the next one.
    await userEvent.click(canvas.getByRole("checkbox", { name: "選取這一頁的所有列" }));
    await expect(canvas.getByRole("group", { name: "已選 5 筆" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "第 2 頁" }));
    const page = canvas.getByRole("checkbox", { name: "選取這一頁的所有列" });
    await expect(page).not.toBeChecked();
    const member = within(bodyRows()[0]!).getByRole("checkbox");
    await userEvent.click(member);
    await expect(page).toBePartiallyChecked();
    await expect(canvas.getByRole("group", { name: "已選 6 筆" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "刪除" }));
    await expect(onDelete.mock.lastCall![0]).toHaveLength(6);

    // Sorting goes back to the first page.
    await userEvent.click(canvas.getByRole("button", { name: "姓名" }));
    await expect(canvas.getByRole("button", { name: "第 1 頁" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(canvas.getByRole("button", { name: "取消選取" }));
    await expect(canvas.queryByRole("group", { name: /已選/ })).toBeNull();

    const search = canvas.getByRole("textbox", { name: "搜尋成員" });
    await userEvent.type(search, "火星");
    await expect(await canvas.findByText("找不到符合「火星」的成員")).toBeVisible();
    await expect(canvas.getByText("0 筆結果")).toBeInTheDocument();
    await userEvent.clear(search);
    await expect(bodyRows()).toHaveLength(5);
  },
};

export const DataTableServer: Story = {
  name: "Data Table, data from a server",
  render: () => {
    const [sort, setSort] = React.useState<DataTableSort>({ key: "name", direction: "asc" });
    const [page, setPage] = React.useState(1);
    // Your app asks its server for these rows.
    const start = (page - 1) * 4;
    const rows = [...members]
      .sort((a, b) => a.name.localeCompare(b.name, "zh-TW") * (sort.direction === "asc" ? 1 : -1))
      .slice(start % 12, (start % 12) + 4);
    return (
      <DataTable
        {...shared}
        columns={columns.map((column) => (column.key === "files" ? { ...column, sortValue: undefined } : column))}
        rows={rows}
        total={1284}
        pageSize={4}
        page={page}
        onPageChange={setPage}
        sort={sort}
        onSortChange={setSort}
        onOpenRow={(member) => {
          location.hash = `members/${member.id}`;
        }}
        density="compact"
      />
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("共 1,284 筆・第 1–4 筆")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "第 2 頁" }));
    await expect(canvas.getByText("共 1,284 筆・第 5–8 筆")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "姓名" }));
    await expect(canvas.getByText("共 1,284 筆・第 1–4 筆")).toBeVisible();
    await expect(canvas.getByRole("columnheader", { name: "姓名" })).toHaveAttribute("aria-sort", "descending");
  },
};

export const DataTableStates: Story = {
  name: "Data Table, loading, error, empty and fixed header",
  render: () => (
    <div className="flex flex-col gap-6">
      <DataTable {...shared} label="載入中的成員" rows={[]} loading pageSize={3} />
      <DataTable {...shared} label="讀取失敗的成員" rows={[]} error onRetry={onRetry} />
      <DataTable
        {...shared}
        label="沒有成員"
        rows={[]}
        empty={{ title: "還沒有成員", description: "新增第一位成員後會顯示在這裡。", action: <Button size="sm">新增成員</Button> }}
      />
      <DataTable {...shared} label="全部成員" rows={members} pageSize={50} maxHeight={240} onOpenRow={() => {}} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("table", { name: "載入中的成員" })).toHaveAttribute("aria-busy", "true");
    const failed = within(canvas.getByRole("table", { name: "讀取失敗的成員" }));
    await expect(failed.getByText("讀不到資料")).toBeVisible();
    await userEvent.click(failed.getByRole("button", { name: "重新載入" }));
    await expect(onRetry).toHaveBeenCalled();
    const table = canvas.getByRole("table", { name: "全部成員" });
    const box = table.parentElement!;
    await expect(box.clientHeight).toBeLessThanOrEqual(240);
    box.scrollTop = 300;
    const head = within(table).getAllByRole("columnheader")[0]!;
    await waitFor(() =>
      expect(Math.abs(head.getBoundingClientRect().top - box.getBoundingClientRect().top)).toBeLessThanOrEqual(1),
    );
    box.scrollTop = 0;
  },
};

const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0"));
// It is 14:00. The hours still to come have no value yet.
const now = 14;
const past = (values: number[]) => values.map((value, hour) => (hour > now ? null : value));
const done = [3, 2, 2, 2, 2, 5, 12, 42, 86, 64, 52, 48, 62, 56, 92, 36, 44, 58, 28, 10, 7, 6, 4, 3];
const waiting = [1, 1, 1, 1, 1, 1, 3, 8, 16, 11, 10, 9, 11, 10, 20, 7, 8, 11, 4, 3, 2, 1, 1, 1];
const hourly = {
  title: "每小時數量",
  labels: hours,
  series: [
    { name: "已完成", values: past(done) },
    { name: "待處理", values: past(waiting) },
  ],
  current: now,
  formatLabel: (label: string) => `${label}:00 – ${String(Number(label) + 1).padStart(2, "0")}:00`,
};

export const BarChartStory: Story = {
  name: "Bar Chart",
  render: () => (
    <div className="grid max-w-5xl gap-4 md:grid-cols-2">
      <BarChart {...hourly} />
      <BarChart title="每小時數量，沒有資料" labels={hours} series={[]} />
      <BarChart
        title="這週的訂單"
        labels={["一", "二", "三", "四", "五", "六", "日"]}
        series={[{ name: "訂單", values: [128, 142, 96, 57, null, null, null] }]}
        current={3}
        currentLabel="今天"
      />
      <BarChart
        title="每季訂單"
        height={160}
        labels={["第一季", "第二季", "第三季", "第四季"]}
        series={[
          { name: "線上", values: [320, 380, 410, 520] },
          { name: "門市", values: [210, 190, 230, 260] },
          { name: "電話", values: [60, 52, 48, 40] },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const chart = canvas.getByRole("img", { name: /^每小時數量・/ });
    chart.focus();
    await userEvent.keyboard("{Home}{ArrowRight}");
    await expect(await canvas.findByRole("status")).toHaveTextContent("01:00 – 02:00");
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("status")).toHaveTextContent("23:00 – 24:00已完成—待處理—");
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("status")).toBeNull();
    // The same numbers as a table, for screen readers.
    const table = within(canvas.getByRole("table", { name: "每小時數量" }));
    await expect(table.getByRole("row", { name: /^14:00/ })).toHaveTextContent("9220");
    await expect(table.getByRole("row", { current: "time" })).toHaveTextContent("14:00");
    await expect(canvas.getByText("現在")).toBeVisible();
    await expect(canvas.getByText("今天")).toBeVisible();
    // Every day of a week fits, also those without a value yet.
    await expect(canvas.getAllByText("六").some((label) => label.checkVisibility())).toBe(true);
    await expect(canvas.getByText("還沒有資料")).toBeVisible();
  },
};

const months = Array.from({ length: 12 }, (_, month) => `${month + 1} 月`);
const online = [60, 72, 66, 90, 84, 102, 96, 118, 110, 128, 122, 140];
const shop = [40, 44, 38, 52, 60, 54, 62, 58, 70, 64, 72, 68];

export const LineChartStory: Story = {
  name: "Line Chart",
  render: () => (
    <div className="grid max-w-5xl gap-4 md:grid-cols-2">
      <LineChart
        title="每月訂單"
        labels={months}
        series={[
          { name: "線上", values: online },
          { name: "門市", values: shop },
        ]}
      />
      <LineChart area title="每月線上訂單" labels={months} series={[{ name: "線上", values: online }]} />
      <LineChart
        title="每月訂單，缺少三個月"
        labels={months}
        series={[{ name: "線上", values: online.map((value, index) => (index > 3 && index < 7 ? null : value)) }]}
      />
      <LineChart title="每月訂單，沒有資料" labels={months} series={[]} />
    </div>
  ),
  play: async ({ canvas }) => {
    const chart = canvas.getByRole("img", { name: /^每月訂單・/ });
    const box = chart.getBoundingClientRect();
    await userEvent.pointer({ target: chart, coords: { clientX: box.left + (box.width * 7) / 11, clientY: box.top + 40 } });
    await expect(await canvas.findByRole("status")).toHaveTextContent("8 月線上118門市58");
    await userEvent.unhover(chart);
    await expect(canvas.queryByRole("status")).toBeNull();
  },
};

export const DonutChartStory: Story = {
  name: "Donut Chart and Horizontal Bar Chart",
  render: () => (
    <div className="grid max-w-5xl items-start gap-4 md:grid-cols-2">
      <DonutChart
        title="案件來源"
        unit="件"
        parts={[
          { name: "電子郵件", value: 590 },
          { name: "電話", value: 360 },
          { name: "線上客服", value: 205 },
          { name: "其他", value: 129 },
        ]}
      />
      <HorizontalBarChart
        title="各地區訂單"
        parts={[
          { name: "台中", value: 310 },
          { name: "台北", value: 420 },
          { name: "高雄", value: 265 },
          { name: "花蓮", value: 62 },
          { name: "新竹", value: 148 },
        ]}
      />
      <DonutChart title="單一來源" unit="件" parts={[{ name: "電話", value: 12 }]} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("1,284")).toBeVisible();
    await expect(canvas.getByText("46%")).toBeVisible();
    canvas.getByRole("img", { name: /^案件來源/ }).focus();
    await userEvent.keyboard("{Home}");
    await expect(await canvas.findByRole("status")).toHaveTextContent("590電子郵件");
    await userEvent.keyboard("{Escape}");
    const bars = canvas.getAllByRole("listitem").map((item) => item.textContent);
    await expect(bars.indexOf("台北420")).toBeLessThan(bars.indexOf("台中310"));
  },
};
