import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, userEvent } from "storybook/test";
import {
  Avatar,
  Badge,
  Checkbox,
  CountBadge,
  IconButton,
  Pagination,
  Status,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type SortDirection,
} from "../src/index.js";
import { EllipsisVertical } from "../src/icons.js";

const meta = { title: "Components/Data" } satisfies Meta;
export default meta;
type Story = StoryObj;

const people = [
  { name: "王小明", email: "ming@example.com", role: "管理員", active: true },
  { name: "陳怡君", email: "yi@example.com", role: "編輯者", active: true },
  { name: "林志豪", email: "hao@example.com", role: "檢視者", active: false },
  { name: "張雅婷", email: "ting@example.com", role: "編輯者", active: true },
];

export const Badges: Story = {
  name: "Badge",
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <div className="flex gap-2">
        {(["red", "green", "amber", "violet", "blue", "teal", "gray"] as const).map((color) => (
          <Badge key={color} color={color}>
            標籤
          </Badge>
        ))}
        <Badge color="blue" dot={false}>
          無圓點
        </Badge>
      </div>
      <div className="flex gap-6">
        <Status type="online">已連線</Status>
        <Status type="offline">已離線</Status>
        <Status type="warning">訊號不穩</Status>
        <Status type="disabled">已停用</Status>
      </div>
      <div className="flex items-center gap-3">
        <CountBadge label="有未讀通知" />
        <CountBadge count={3} label="3 則未讀通知" />
        <CountBadge count={12} label="12 則未讀通知" />
        <CountBadge count={128} label="128 則未讀通知" />
      </div>
      <div className="flex items-center gap-3">
        <Avatar name="陳怡君" size="sm" />
        <Avatar name="陳怡君" size="md" />
        <Avatar name="陳怡君" size="lg" />
      </div>
    </div>
  ),
};

function PeopleTable({ density }: { density?: "default" | "compact" }) {
  const [sort, setSort] = React.useState<SortDirection>("asc");
  const rows = [...people].sort((a, b) => a.name.localeCompare(b.name, "zh-Hant") * (sort === "desc" ? -1 : 1));
  return (
    <Table density={density} aria-label="成員" className="table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead sort={sort} onSortChange={setSort}>
            姓名
          </TableHead>
          <TableHead className="w-60">電子郵件</TableHead>
          <TableHead className="w-28">角色</TableHead>
          <TableHead className="w-28">狀態</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((person) => (
          <TableRow key={person.email}>
            <TableCell>
              <span className="flex items-center gap-2 type-body-default-strong">
                <Avatar name={person.name} />
                {person.name}
              </span>
            </TableCell>
            <TableCell className="text-text-secondary">{person.email}</TableCell>
            <TableCell>{person.role}</TableCell>
            <TableCell>
              <Status type={person.active ? "online" : "disabled"}>{person.active ? "啟用中" : "已停用"}</Status>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export const TableDefault: Story = {
  name: "Table",
  render: () => (
    <div className="w-190">
      <PeopleTable />
    </div>
  ),
  play: async ({ canvas }) => {
    // Names of columns start where their values start, also without sorting.
    for (const name of canvas.getAllByRole("columnheader")) await expect(name).toHaveStyle({ textAlign: "start" });
    const header = canvas.getByRole("columnheader", { name: "姓名" });
    await expect(header).toHaveAttribute("aria-sort", "ascending");
    await expect(canvas.getAllByRole("row").map((row) => row.offsetHeight)).toEqual([40, 52, 52, 52, 52]);
    await userEvent.click(canvas.getByRole("button", { name: "姓名" }));
    await expect(header).toHaveAttribute("aria-sort", "descending");
    await userEvent.click(canvas.getByRole("button", { name: "姓名" }));
  },
};

export const TableCompact: Story = {
  name: "Table, compact",
  render: () => (
    <div className="w-190">
      <PeopleTable density="compact" />
    </div>
  ),
};

const onOpen = fn();

export const TableSelection: Story = {
  name: "Table, rows that open and select",
  render: () => {
    const [selected, setSelected] = React.useState(["yi@example.com"]);
    return (
      <div className="w-190">
        <Table aria-label="成員" className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  aria-label="全選"
                  checked={selected.length === people.length}
                  indeterminate={selected.length > 0 && selected.length < people.length}
                  onCheckedChange={(on) => setSelected(on ? people.map((person) => person.email) : [])}
                />
              </TableHead>
              <TableHead>姓名</TableHead>
              <TableHead className="w-40">電子郵件</TableHead>
              <TableHead className="w-17">
                <span className="sr-only">動作</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {people.map((person) => (
              <TableRow
                key={person.email}
                selected={selected.includes(person.email)}
                onOpen={() => onOpen(person.name)}
              >
                <TableCell>
                  <Checkbox
                    aria-label={`選取${person.name}`}
                    checked={selected.includes(person.email)}
                    onCheckedChange={(on) =>
                      setSelected((all) =>
                        on ? [...all, person.email] : all.filter((email) => email !== person.email),
                      )
                    }
                  />
                </TableCell>
                <TableCell className="type-body-default-strong">{person.name}</TableCell>
                <TableCell truncate>{`long-department-name.${person.email}`}</TableCell>
                <TableCell>
                  <IconButton size="sm" label={`${person.name}的更多動作`}>
                    <EllipsisVertical />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  },
  play: async ({ canvas }) => {
    onOpen.mockClear();
    // A checkbox in the row does not open the row.
    await userEvent.click(canvas.getByRole("checkbox", { name: "選取林志豪" }));
    await expect(canvas.getByRole("checkbox", { name: "選取林志豪" })).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "林志豪的更多動作" }));
    await expect(onOpen).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByText("張雅婷"));
    await expect(onOpen).toHaveBeenLastCalledWith("張雅婷");

    canvas.getByRole("row", { name: /王小明/ }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(onOpen).toHaveBeenLastCalledWith("王小明");

    // Text that is cut shows in full in a tooltip.
    await userEvent.hover(canvas.getByText("long-department-name.ming@example.com"));
    await expect((await screen.findAllByText("long-department-name.ming@example.com")).length).toBe(2);
    await userEvent.unhover(canvas.getAllByText("long-department-name.ming@example.com")[0]!);
  },
};

export const Paginations: Story = {
  name: "Pagination",
  render: () => {
    const [page, setPage] = React.useState(1);
    const props = { page, onPageChange: setPage, pageSize: 20, total: 1284 };
    return (
      <div className="flex w-180 flex-col gap-6">
        <Pagination {...props} />
        <Pagination {...props} aria-label="簡易分頁" type="simple" />
        <Pagination {...props} aria-label="精簡分頁" type="compact" />
      </div>
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("共 1,284 筆・第 1–20 筆")).toBeVisible();
    await expect(canvas.getAllByRole("button", { name: "上一頁" })[0]).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "第 65 頁" }));
    await expect(canvas.getByRole("button", { name: "第 65 頁" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByText("共 1,284 筆・第 1,281–1,284 筆")).toBeVisible();
    await expect(canvas.getAllByRole("button", { name: "下一頁" })[0]).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "第 63 頁" }));
    await userEvent.click(canvas.getAllByRole("button", { name: "上一頁" })[0]!);
    await expect(canvas.getByText("62 / 65")).toBeVisible();
  },
};
