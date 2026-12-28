import * as React from "react";
import { Button, DataTable, Input, Status, toast, type DataTableColumn } from "@c-link/webui";
import { Search, Trash2 } from "@c-link/webui/icons";

interface Person {
  id: string;
  name: string;
  orders: number;
  active: boolean;
}

const people: Person[] = [
  { id: "1", name: "王小明", orders: 12, active: true },
  { id: "2", name: "陳怡君", orders: 48, active: true },
  { id: "3", name: "林志豪", orders: 7, active: false },
  { id: "4", name: "張雅婷", orders: 31, active: true },
];

const columns: DataTableColumn<Person>[] = [
  { key: "name", header: "姓名", sortValue: (person) => person.name, cell: (person) => person.name },
  { key: "orders", header: "訂單", align: "end", sortValue: (person) => person.orders, cell: (person) => person.orders },
  {
    key: "active",
    header: "狀態",
    cell: (person) => (
      <Status type={person.active ? "online" : "disabled"}>{person.active ? "啟用中" : "已停用"}</Status>
    ),
  },
];

export default function Example() {
  const [query, setQuery] = React.useState("");
  return (
    <DataTable
      label="成員"
      columns={columns}
      rows={people.filter((person) => person.name.includes(query))}
      rowKey={(person) => person.id}
      rowName={(person) => person.name}
      pageSize={3}
      toolbar={
        <Input
          icon={<Search />}
          aria-label="搜尋成員"
          placeholder="搜尋姓名"
          value={query}
          onValueChange={setQuery}
        />
      }
      bulkActions={(selected) => (
        <Button
          size="sm"
          variant="danger-soft"
          icon={<Trash2 />}
          onClick={() => toast.info(`選了 ${selected.length} 筆`)}
        >
          刪除
        </Button>
      )}
      empty={{ title: `找不到符合「${query}」的成員`, description: "試試其他關鍵字。" }}
    />
  );
}
