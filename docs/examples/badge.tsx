import { Badge, CountBadge, Status } from "@c-link/webui";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Badge color="violet">貴賓</Badge>
      <Status type="online">已連線</Status>
      <CountBadge count={3} label="3 則未讀通知" />
    </div>
  );
}
