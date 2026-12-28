import { Button, Empty } from "@c-link/webui";
import { FileText, Plus } from "@c-link/webui/icons";

export default function Example() {
  return (
    <Empty
      icon={<FileText />}
      title="還沒有訂單"
      description="新增第一筆訂單後會顯示在這裡。"
      action={<Button icon={<Plus />}>新增訂單</Button>}
    />
  );
}
