import { Button, Tooltip } from "@c-link/webui";

export default function Example() {
  return (
    <Tooltip content="檔案會寄到你的信箱">
      <Button variant="secondary">匯出報表</Button>
    </Tooltip>
  );
}
