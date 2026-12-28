import { Button } from "@c-link/webui";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="ghost">不儲存</Button>
      <Button variant="secondary">取消</Button>
      <Button>儲存</Button>
    </div>
  );
}
