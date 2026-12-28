import { Button, Card, IconButton } from "@c-link/webui";
import { Ellipsis } from "@c-link/webui/icons";

export default function Example() {
  return (
    <Card
      className="max-w-90"
      title="每週報表"
      description="每週一早上寄出"
      menu={
        <IconButton size="sm" label="報表動作">
          <Ellipsis />
        </IconButton>
      }
      footer={<Button size="sm">立即寄出</Button>}
    >
      <p className="type-body-default text-text-secondary">寄給 12 位成員，內容是上週的數量和狀態。</p>
    </Card>
  );
}
