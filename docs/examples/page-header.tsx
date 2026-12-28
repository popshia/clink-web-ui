import { Button, PageHeader } from "@c-link/webui";
import { Download, Plus } from "@c-link/webui/icons";

export default function Example() {
  return (
    <PageHeader
      title="訂單"
      subtitle="查看與處理所有訂單"
      actions={
        <>
          <Button variant="secondary" icon={<Download />}>
            匯出
          </Button>
          <Button icon={<Plus />}>新增訂單</Button>
        </>
      }
    />
  );
}
