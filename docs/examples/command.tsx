import * as React from "react";
import { Button, Command, toast } from "@c-link/webui";
import { FileText, Plus, Search, Users } from "@c-link/webui/icons";

const groups = [
  {
    label: "頁面",
    items: [
      { value: "orders", label: "訂單", icon: <FileText />, onSelect: () => toast.info("開啟訂單") },
      { value: "members", label: "成員", icon: <Users />, onSelect: () => toast.info("開啟成員") },
    ],
  },
  {
    label: "動作",
    items: [{ value: "new", label: "新增訂單", icon: <Plus />, onSelect: () => toast.success("已新增訂單") }],
  },
];

export default function Example() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="secondary" icon={<Search />} onClick={() => setOpen(true)}>
        搜尋頁面和動作
      </Button>
      <Command groups={groups} open={open} onOpenChange={setOpen} />
    </>
  );
}
