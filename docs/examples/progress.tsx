import { Progress } from "@c-link/webui";

export default function Example() {
  return (
    <div className="grid max-w-80 gap-2">
      <div className="flex justify-between type-body-small text-text-secondary">
        <span>正在匯入</span>
        <span>60%</span>
      </div>
      <Progress label="匯入進度" value={60} />
    </div>
  );
}
